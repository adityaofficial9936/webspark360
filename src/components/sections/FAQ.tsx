import { ChevronDown } from "lucide-react";

export interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
}

export function FAQ({ items }: FAQProps) {
  if (!items.length) return null;

  return (
    <div className="divide-y divide-border rounded-card border border-border bg-surface shadow-sm">
      {items.map((item, idx) => (
        <details
          key={item.question}
          open={idx === 0}
          className="group p-5 sm:p-6"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-left font-heading text-base font-bold text-ink-950 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent sm:text-lg [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent"
            />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
