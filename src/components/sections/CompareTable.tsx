import { Check, Minus } from "lucide-react";

export function CompareTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  const proIndex = headers.findIndex((h) => h.toLowerCase().includes("professional"));

  return (
    <div id="compare" className="overflow-x-auto rounded-card border border-border bg-bg shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-footer-bg text-white">
          <tr>
            {headers.map((h, i) => (
              <th
                key={h}
                className={`px-4 py-3.5 font-semibold ${
                  i === 0 ? "sticky left-0 z-20 bg-footer-bg" : ""
                } ${i === proIndex ? "bg-accent/90" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-bg-soft/60" : "bg-bg"}>
              {row.map((cell, cIdx) => {
                const isDash = cell === "-" || cell === "—";
                const isCheck = cell.toLowerCase() === "included";
                return (
                  <td
                    key={cIdx}
                    className={`h-11 px-4 py-2.5 ${
                      cIdx === 0
                        ? "sticky left-0 z-10 bg-inherit font-medium text-text"
                        : "text-muted"
                    } ${cIdx === proIndex ? "bg-accent/5 font-medium text-text" : ""}`}
                  >
                    {isCheck ? (
                      <Check className="h-4 w-4 text-accent" aria-label="Included" />
                    ) : isDash ? (
                      <Minus className="h-4 w-4 text-muted/50" aria-label="Not included" />
                    ) : (
                      cell
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
