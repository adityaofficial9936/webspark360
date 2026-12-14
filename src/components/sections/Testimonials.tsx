import { Star } from "lucide-react";

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  text: string;
  rating: number;
}

export function Testimonials({ items }: { items: TestimonialItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="relative flex flex-col justify-between rounded-[20px] border-2 border-ink bg-white p-6 shadow-hard"
        >
          <div>
            <div className="flex gap-1 text-coral-dark">
              {Array.from({ length: item.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink">
              &ldquo;{item.text}&rdquo;
            </p>
          </div>
          <div className="mt-6 border-t-2 border-ink/10 pt-4">
            <p className="font-heading text-base font-bold text-ink">{item.name}</p>
            <p className="text-xs font-medium text-ink/70">
              {item.role}, {item.company}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
