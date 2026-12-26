import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { InlineToken, MarkdownBlock } from "@/lib/blog-markdown";

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string): ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "text":
        return <span key={key}>{token.text}</span>;
      case "bold":
        return (
          <strong key={key} className="font-semibold text-text">
            {renderInlineTokens(token.children, key)}
          </strong>
        );
      case "italic":
        return (
          <em key={key} className="italic">
            {renderInlineTokens(token.children, key)}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded border border-border bg-bg-soft px-1.5 py-0.5 font-mono text-[0.875em] text-accent"
          >
            {token.text}
          </code>
        );
      case "link":
        if (token.isExternal) {
          return (
            <a
              key={key}
              href={token.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
            >
              {token.label}
            </a>
          );
        }
        return (
          <Link
            key={key}
            href={token.href}
            className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
          >
            {token.label}
          </Link>
        );
    }
  });
}

export function ArticleContent({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <div className="space-y-6 text-base leading-relaxed text-text/90">
      {blocks.map((block, idx) => {
        const key = `block-${idx}`;
        switch (block.type) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={block.id}
                  className="scroll-mt-24 pt-4 font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={key}
                id={block.id}
                className="scroll-mt-24 pt-2 font-heading text-xl font-bold text-text"
              >
                {block.text}
              </h3>
            );

          case "paragraph":
            return (
              <p key={key} className="leading-relaxed text-text/90">
                {renderInlineTokens(block.children, key)}
              </p>
            );

          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={key}
                className={`space-y-2 pl-6 ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`} className="leading-relaxed">
                    {renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </Tag>
            );
          }

          case "blockquote":
            return (
              <blockquote
                key={key}
                className="rounded-r-card border-l-4 border-accent bg-bg-soft px-5 py-4 text-text/90"
              >
                <div className="space-y-2">
                  {block.lines.map((lineTokens, lineIdx) => (
                    <p key={`${key}-q-${lineIdx}`} className="italic">
                      {renderInlineTokens(lineTokens, `${key}-q-${lineIdx}`)}
                    </p>
                  ))}
                </div>
              </blockquote>
            );

          case "code": {
            const captionId = `${key}-code-label`;
            return (
              <figure key={key} className="overflow-hidden rounded-card border border-border-dark bg-footer-bg text-white">
                <figcaption
                  id={captionId}
                  className="border-b border-white/10 px-4 py-2 font-mono text-xs uppercase tracking-wider text-white/70"
                >
                  {block.language || "Code snippet"}
                </figcaption>
                <pre
                  role="region"
                  aria-labelledby={captionId}
                  tabIndex={0}
                  className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-sm"
                >
                  <code className={block.language ? `language-${block.language}` : undefined}>
                    {block.code}
                  </code>
                </pre>
              </figure>
            );
          }

          case "table":
            return (
              <div
                key={key}
                className="overflow-x-auto rounded-card border border-border bg-bg shadow-xs"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-border bg-bg-soft text-xs font-semibold uppercase tracking-wider text-text">
                    <tr>
                      {block.headers.map((cell, hIdx) => (
                        <th key={`${key}-th-${hIdx}`} scope="col" className="px-4 py-3">
                          {renderInlineTokens(cell, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {block.rows.map((row, rIdx) => (
                      <tr key={`${key}-tr-${rIdx}`} className="hover:bg-bg-soft/60">
                        {row.map((cell, cIdx) => (
                          <td key={`${key}-td-${rIdx}-${cIdx}`} className="px-4 py-3">
                            {renderInlineTokens(cell, `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "image":
            return (
              <figure key={key} className="overflow-hidden rounded-card border border-border bg-bg-soft">
                <div className="relative aspect-[16/9] w-full bg-bg">
                  <Image
                    src={block.src}
                    alt={block.alt || "Article illustration"}
                    fill
                    unoptimized={block.src.startsWith("https:")}
                    sizes="(max-width: 768px) 100vw, 768px"
                    loading="lazy"
                    className="object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="border-t border-border px-4 py-2.5 text-center text-xs text-muted">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "hr":
            return <hr key={key} className="my-8 border-border" />;
        }
      })}
    </div>
  );
}
