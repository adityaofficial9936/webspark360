export type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; children: InlineToken[] }
  | { type: "italic"; children: InlineToken[] }
  | { type: "code"; text: string }
  | { type: "link"; label: string; href: string; isExternal: boolean };

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3; id: string; text: string }
  | { type: "paragraph"; children: InlineToken[] }
  | { type: "list"; ordered: boolean; items: InlineToken[][] }
  | { type: "blockquote"; lines: InlineToken[][] }
  | { type: "code"; language: string; code: string }
  | { type: "table"; headers: InlineToken[][]; rows: InlineToken[][][] }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "hr" };

export interface TocItem {
  id: string;
  level: 2 | 3;
  text: string;
}

export interface MarkdownDiagnostics {
  hasBodyH1: boolean;
  hasSkippedOrDeepHeadings: boolean;
  headingCount: number;
  h2Count: number;
  missingInlineAltCount: number;
  blockedUrlCount: number;
  internalLinks: string[];
}

export interface ParsedArticle {
  blocks: MarkdownBlock[];
  toc: TocItem[];
  wordCount: number;
  readingTimeMin: number;
  plainSummary: string;
  diagnostics: MarkdownDiagnostics;
}

export function sanitizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 72) || "section"
  );
}

function stripRawHtmlTags(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "");
}

export function parseInlineTokens(
  rawInput: string,
  stats?: { blockedUrlCount: number; internalLinks: string[] },
  depth = 0,
): InlineToken[] {
  const input = stripRawHtmlTags(rawInput);
  if (!input) return [];
  if (depth > 4) return [{ type: "text", text: input }];

  const tokens: InlineToken[] = [];
  let i = 0;
  let textBuf = "";

  const flushText = () => {
    if (textBuf) {
      tokens.push({ type: "text", text: textBuf });
      textBuf = "";
    }
  };

  while (i < input.length) {
    // Inline code: `...`
    if (input[i] === "`") {
      const end = input.indexOf("`", i + 1);
      if (end > i + 1) {
        flushText();
        tokens.push({ type: "code", text: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Inline markdown link: [label](url)
    if (input[i] === "[" && input[i - 1] !== "!") {
      const closeBracket = input.indexOf("]", i + 1);
      if (closeBracket > i + 1 && input[closeBracket + 1] === "(") {
        const closeParen = input.indexOf(")", closeBracket + 2);
        if (closeParen > closeBracket + 2) {
          const label = input.slice(i + 1, closeBracket).trim();
          const rawHref = input.slice(closeBracket + 2, closeParen).trim();
          const safeHref = sanitizeSafeUrl(rawHref);
          if (safeHref && label) {
            flushText();
            const isExternal = safeHref.startsWith("https://");
            if (!isExternal && stats) {
              stats.internalLinks.push(safeHref);
            }
            tokens.push({ type: "link", label, href: safeHref, isExternal });
          } else {
            if (stats) stats.blockedUrlCount += 1;
            textBuf += label || "";
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold: **...**
    if (input.startsWith("**", i)) {
      const end = input.indexOf("**", i + 2);
      if (end > i + 2) {
        flushText();
        tokens.push({
          type: "bold",
          children: parseInlineTokens(input.slice(i + 2, end), stats, depth + 1),
        });
        i = end + 2;
        continue;
      }
    }

    // Italic: *...*
    if (input[i] === "*" && input[i + 1] !== "*") {
      const end = input.indexOf("*", i + 1);
      if (end > i + 1) {
        flushText();
        tokens.push({
          type: "italic",
          children: parseInlineTokens(input.slice(i + 1, end), stats, depth + 1),
        });
        i = end + 1;
        continue;
      }
    }

    textBuf += input[i];
    i += 1;
  }

  flushText();
  return tokens;
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = parseTableRow(line);
  return (
    cells.length >= 2 &&
    cells.every((c) => /^:?-{3,}:?$/.test(c))
  );
}

const STANDALONE_IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

export function parseMarkdownArticle(markdown: string): ParsedArticle {
  const normalized = (markdown || "").replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: MarkdownBlock[] = [];
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  const diagnostics: MarkdownDiagnostics = {
    hasBodyH1: false,
    hasSkippedOrDeepHeadings: false,
    headingCount: 0,
    h2Count: 0,
    missingInlineAltCount: 0,
    blockedUrlCount: 0,
    internalLinks: [],
  };

  let idx = 0;
  let lastHeadingLevel = 1;

  while (idx < lines.length) {
    const rawLine = lines[idx];
    const line = rawLine.trim();

    if (!line) {
      idx += 1;
      continue;
    }

    // Fenced code block (```lang)
    if (line.startsWith("```") || line.startsWith("~~~")) {
      const fence = line.startsWith("```") ? "```" : "~~~";
      const language = line.slice(3).trim().replace(/[^a-z0-9_-]/gi, "").slice(0, 24);
      const codeLines: string[] = [];
      idx += 1;
      while (idx < lines.length && !lines[idx].trim().startsWith(fence)) {
        codeLines.push(lines[idx]);
        idx += 1;
      }
      if (idx < lines.length) idx += 1;
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(line)) {
      blocks.push({ type: "hr" });
      idx += 1;
      continue;
    }

    // Standalone image line: ![alt](url "optional caption")
    const imgMatch = line.match(STANDALONE_IMAGE_RE);
    if (imgMatch) {
      const alt = stripRawHtmlTags(imgMatch[1]).trim();
      const safeSrc = sanitizeSafeUrl(imgMatch[2]);
      const caption = imgMatch[3] ? stripRawHtmlTags(imgMatch[3]).trim() : undefined;
      if (!safeSrc) {
        diagnostics.blockedUrlCount += 1;
      } else {
        if (!alt) diagnostics.missingInlineAltCount += 1;
        blocks.push({ type: "image", src: safeSrc, alt, caption });
      }
      idx += 1;
      continue;
    }

    // Headings (# .. ######)
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const rawLevel = headingMatch[1].length;
      const cleanText = stripRawHtmlTags(headingMatch[2]).trim();
      if (rawLevel === 1) diagnostics.hasBodyH1 = true;
      if (rawLevel >= 4 || (rawLevel === 3 && lastHeadingLevel === 1)) {
        diagnostics.hasSkippedOrDeepHeadings = true;
      }
      const level: 2 | 3 = rawLevel >= 3 ? 3 : 2;
      lastHeadingLevel = level;
      if (cleanText) {
        const baseId = slugifyHeading(cleanText);
        const count = usedIds.get(baseId) ?? 0;
        usedIds.set(baseId, count + 1);
        const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
        blocks.push({ type: "heading", level, id, text: cleanText });
        toc.push({ id, level, text: cleanText });
        diagnostics.headingCount += 1;
        if (level === 2) diagnostics.h2Count += 1;
      }
      idx += 1;
      continue;
    }

    // Pipe Table
    if (
      line.includes("|") &&
      idx + 1 < lines.length &&
      isTableSeparator(lines[idx + 1])
    ) {
      const headerCells = parseTableRow(line).map((cell) =>
        parseInlineTokens(cell, diagnostics),
      );
      idx += 2;
      const rows: InlineToken[][][] = [];
      while (idx < lines.length && lines[idx].trim().includes("|")) {
        const rowCells = parseTableRow(lines[idx]).map((cell) =>
          parseInlineTokens(cell, diagnostics),
        );
        rows.push(rowCells);
        idx += 1;
      }
      blocks.push({ type: "table", headers: headerCells, rows });
      continue;
    }

    // Blockquote (> ...)
    if (line.startsWith(">")) {
      const quoteLines: InlineToken[][] = [];
      while (idx < lines.length && lines[idx].trim().startsWith(">")) {
        const qText = lines[idx].trim().replace(/^>\s?/, "");
        if (qText) quoteLines.push(parseInlineTokens(qText, diagnostics));
        idx += 1;
      }
      if (quoteLines.length) {
        blocks.push({ type: "blockquote", lines: quoteLines });
      }
      continue;
    }

    // Ordered or Unordered list
    const isUl = /^[-*]\s+/.test(line);
    const isOl = /^\d+\.\s+/.test(line);
    if (isUl || isOl) {
      const items: InlineToken[][] = [];
      while (idx < lines.length) {
        const cur = lines[idx].trim();
        const match = isUl ? cur.match(/^[-*]\s+(.+)$/) : cur.match(/^\d+\.\s+(.+)$/);
        if (!match) break;
        items.push(parseInlineTokens(match[1], diagnostics));
        idx += 1;
      }
      if (items.length) {
        blocks.push({ type: "list", ordered: isOl, items });
      }
      continue;
    }

    // Paragraph (join contiguous non-block lines)
    const paraLines: string[] = [];
    while (idx < lines.length) {
      const cur = lines[idx].trim();
      if (
        !cur ||
        cur.startsWith("```") ||
        cur.startsWith("~~~") ||
        cur.startsWith(">") ||
        /^#{1,6}\s+/.test(cur) ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^(-{3,}|\*{3,})$/.test(cur) ||
        STANDALONE_IMAGE_RE.test(cur) ||
        (cur.includes("|") && idx + 1 < lines.length && isTableSeparator(lines[idx + 1]))
      ) {
        break;
      }
      paraLines.push(cur);
      idx += 1;
    }
    const children = parseInlineTokens(paraLines.join(" "), diagnostics);
    if (children.length) {
      blocks.push({ type: "paragraph", children });
    }
  }

  const plainText = stripRawHtmlTags(
    normalized
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[#>*`|_-]/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  return {
    blocks,
    toc,
    wordCount,
    readingTimeMin,
    plainSummary: plainText.slice(0, 300),
    diagnostics,
  };
}

export interface EditorialSeoWarning {
  severity: "warning" | "info";
  code: string;
  message: string;
}

export function evaluateEditorialSeoWarnings(params: {
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  excerpt: string;
  coverImage?: string | null;
  coverImageAlt?: string | null;
  primaryKeyword?: string | null;
  relatedServices?: string[];
  parsed: ParsedArticle;
}): EditorialSeoWarning[] {
  const warnings: EditorialSeoWarning[] = [];
  const effectiveTitle = (params.seoTitle || params.title || "").trim();
  const effectiveDesc = (params.seoDescription || params.excerpt || "").trim();

  if (!params.seoTitle?.trim()) {
    warnings.push({
      severity: "warning",
      code: "MISSING_SEO_TITLE",
      message: "SEO title is empty; article title will be used as fallback.",
    });
  } else if (effectiveTitle.length > 60) {
    warnings.push({
      severity: "info",
      code: "LONG_SEO_TITLE",
      message: `SEO title is ${effectiveTitle.length} chars (guideline: ~50–60 chars excluding brand suffix).`,
    });
  }

  if (!params.seoDescription?.trim()) {
    warnings.push({
      severity: "warning",
      code: "MISSING_META_DESC",
      message: "Meta description is empty; excerpt will be used as fallback.",
    });
  } else if (effectiveDesc.length < 70 || effectiveDesc.length > 160) {
    warnings.push({
      severity: "info",
      code: "META_DESC_LENGTH",
      message: `Meta description is ${effectiveDesc.length} chars (guideline: ~120–160 chars).`,
    });
  }

  if (params.coverImage?.trim() && !params.coverImageAlt?.trim()) {
    warnings.push({
      severity: "warning",
      code: "MISSING_FEATURED_ALT",
      message: "Featured image is set without descriptive alt text.",
    });
  }

  if (params.parsed.diagnostics.missingInlineAltCount > 0) {
    warnings.push({
      severity: "warning",
      code: "MISSING_INLINE_ALT",
      message: `${params.parsed.diagnostics.missingInlineAltCount} inline image(s) lack alt text.`,
    });
  }

  if (params.parsed.diagnostics.hasBodyH1) {
    warnings.push({
      severity: "warning",
      code: "BODY_H1_NORMALIZED",
      message: "Body `# H1` was auto-demoted to H2 so the page keeps a single primary H1.",
    });
  }

  if (params.parsed.diagnostics.hasSkippedOrDeepHeadings) {
    warnings.push({
      severity: "warning",
      code: "HEADING_HIERARCHY",
      message: "Use sequential H2 -> H3 headings without skipping levels or using H4+.",
    });
  }

  if (params.parsed.diagnostics.h2Count === 0 && params.parsed.wordCount > 120) {
    warnings.push({
      severity: "info",
      code: "NO_H2_SUBHEADINGS",
      message: "Add `## H2` subheadings to generate a Table of Contents and scannable sections.",
    });
  }

  const hasServiceLinks =
    (params.relatedServices?.length ?? 0) > 0 ||
    params.parsed.diagnostics.internalLinks.some(
      (link) => link.startsWith("/services/") || link.startsWith("/pricing"),
    );
  if (!hasServiceLinks) {
    warnings.push({
      severity: "info",
      code: "NO_INTERNAL_SERVICE_LINKS",
      message: "Connect at least one related WebSpark360 service page or link `/services/...` in the body.",
    });
  }

  if (params.primaryKeyword?.trim()) {
    const kw = params.primaryKeyword.trim().toLowerCase();
    if (!params.title.toLowerCase().includes(kw) && !effectiveTitle.toLowerCase().includes(kw)) {
      warnings.push({
        severity: "info",
        code: "KEYWORD_NOT_IN_TITLE",
        message: `Target planning keyword "${params.primaryKeyword.trim()}" does not appear in the title.`,
      });
    }
  }

  return warnings;
}
