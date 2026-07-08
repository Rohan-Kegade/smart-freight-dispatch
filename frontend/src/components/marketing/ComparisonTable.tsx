import { Reveal } from "@/components/marketing/Reveal"
import { cn } from "@/lib/utils"
import { comparisonRows } from "@/lib/mock-data/landing"
import type { ComparisonCell } from "@/types/landing"

function Cell({ value }: { value: ComparisonCell }) {
  if (value === true) return <span className="text-[15px] font-extrabold text-[#16a34a]">✓</span>
  if (value === false) return <span className="text-[15px] font-bold text-[#cbd3de]">—</span>
  return <span className="text-[13px] font-bold text-[#344054]">{value}</span>
}

export function ComparisonTable() {
  return (
    <Reveal className="mt-10 overflow-hidden rounded-2xl border border-[#e8ebef] bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 min-w-[200px] bg-[#fafbfc] px-5 py-4 text-left text-[13px] font-extrabold text-[#0d1420] border-b border-[#e6e9ee]">
                Compare plans
              </th>
              <th className="min-w-[120px] bg-[#fafbfc] px-4 py-4 text-center text-[13px] font-extrabold text-[#344054] border-b border-[#e6e9ee]">
                Starter
              </th>
              <th className="min-w-[120px] bg-[#f5f9ff] px-4 py-4 text-center text-[13px] font-extrabold text-[#1d4ed8] border-b border-[#e6e9ee]">
                Growth
              </th>
              <th className="min-w-[120px] bg-[#fafbfc] px-4 py-4 text-center text-[13px] font-extrabold text-[#344054] border-b border-[#e6e9ee]">
                Enterprise
              </th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((r, i) => {
              const zebra = i % 2 === 1
              const last = i === comparisonRows.length - 1
              return (
                <tr key={r.feature} className={zebra ? "bg-[#fafbfc]" : "bg-white"}>
                  <td
                    className={cn(
                      "sticky left-0 px-5 py-3.25 text-left text-[13.5px] font-semibold text-[#344054]",
                      zebra ? "bg-[#fafbfc]" : "bg-white",
                      !last && "border-b border-[#f0f2f5]"
                    )}
                  >
                    {r.feature}
                  </td>
                  <td className={cn("px-4 py-3.25 text-center", !last && "border-b border-[#f0f2f5]")}>
                    <Cell value={r.starter} />
                  </td>
                  <td className={cn("bg-[#eff5ff] px-4 py-3.25 text-center", !last && "border-b border-[#f0f2f5]")}>
                    <Cell value={r.growth} />
                  </td>
                  <td className={cn("px-4 py-3.25 text-center", !last && "border-b border-[#f0f2f5]")}>
                    <Cell value={r.enterprise} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Reveal>
  )
}
