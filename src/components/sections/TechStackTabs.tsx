"use client";

import { useState } from "react";

const TABS = {
  Frontend: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  Backend: ["Node.js", "Next.js API Routes", "Prisma ORM", "Zod"],
  Mobile: ["Responsive Web Apps", "Cross-Platform Mobile"],
  "Cloud & DevOps": ["Vercel", "SSL & DNS", "Hostinger Deployment"],
  Databases: ["PostgreSQL", "Neon"],
} as const;

type TabKey = keyof typeof TABS;

export function TechStackTabs() {
  const [active, setActive] = useState<TabKey>("Frontend");

  return (
    <div>
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {(Object.keys(TABS) as TabKey[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={`min-h-11 rounded-btn px-4 text-sm font-semibold transition-colors ${
              active === tab
                ? "bg-accent text-white"
                : "bg-bg-soft text-text hover:text-accent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {TABS[active].map((tech) => (
          <span
            key={tech}
            className="rounded-btn border border-border bg-bg px-4 py-2.5 font-mono text-sm font-medium text-text shadow-sm"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}
