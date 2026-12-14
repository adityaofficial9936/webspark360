import { ReactNode } from "react";

interface NeoTableProps {
  headers: string[];
  rows: ReactNode[][];
}

export function NeoTable({ headers, rows }: NeoTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={headers[0] + " table"}
      className="overflow-x-auto rounded-[16px] border-2 border-ink bg-white shadow-hard"
    >
      <table className="w-full min-w-xl text-left text-sm">
        <thead className="bg-ink text-cream">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-ink">
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 1 ? "bg-cream" : "bg-white"}>
              {row.map((cell, j) => (
                <td key={j} className="max-w-64 px-4 py-3 text-ink">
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
