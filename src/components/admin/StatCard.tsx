import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  subtitle?: string;
}

export function StatCard({ title, value, icon, subtitle }: StatCardProps) {
  return (
    <div className="rounded-xl border border-ink bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink">{title}</p>
        {icon && <div className="text-electric">{icon}</div>}
      </div>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-ink/75">{subtitle}</p>}
    </div>
  );
}
