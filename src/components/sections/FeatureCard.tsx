import { ReactNode } from "react";

interface FeatureCardProps {
  icon?: ReactNode;
  title: string;
  description: string;
  footer?: ReactNode;
}

export function FeatureCard({ icon, title, description, footer }: FeatureCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div>
        {icon && (
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric/10 text-electric">
            {icon}
          </div>
        )}
        <h3 className="text-lg font-semibold text-navy">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
      {footer && <div className="mt-5 pt-4 border-t border-slate-100">{footer}</div>}
    </div>
  );
}
