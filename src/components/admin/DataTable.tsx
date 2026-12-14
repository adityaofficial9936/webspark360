import type { ReactNode } from "react";

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: { id: string; cells: ReactNode[] }[];
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-ink bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-ink text-cream">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id} className="border-t border-ink/15 even:bg-cream/60">
              {cells.map((cell, i) => (
                <td
                  key={headers[i]}
                  className="max-w-sm px-4 py-3 wrap-break-word"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-6 text-sm">No matching records.</p>}
    </div>
  );
}
