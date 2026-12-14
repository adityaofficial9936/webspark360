import { ReactNode } from "react";

interface NeoTableProps {
  headers: string[];
  rows: ReactNode[][];
}

export function NeoTable({ headers, rows }: NeoTableProps) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-ink-950 text-white">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 1 ? "bg-subtle/60" : "bg-surface"}>
              {row.map((cell, j) => (
                <td key={j} className="h-11 px-4 py-2.5 text-ink-950">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
