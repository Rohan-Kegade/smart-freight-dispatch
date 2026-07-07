import type { DriverForm } from "@/types/driver"

interface TripHistoryTabProps {
  form: DriverForm
}

const miniTh = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[#8b96a5] uppercase"
const miniTd = "px-3 py-[9px] align-top text-[12.5px] text-[#475467]"

export function TripHistoryTab({ form }: TripHistoryTabProps) {
  const st = form.stats

  return (
    <>
      <div className="mb-[18px] grid grid-cols-2 gap-2.5">
        <div className="rounded-[11px] border border-[#eef1f4] bg-[#f8fafc] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{st.trips}</div>
          <div className="mt-[3px] text-[11px] text-[#98a2b3]">Trips this month</div>
        </div>
        <div className="rounded-[11px] border border-[#eef1f4] bg-[#f8fafc] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{st.distance.toLocaleString()}</div>
          <div className="mt-[3px] text-[11px] text-[#98a2b3]">km this month</div>
        </div>
        <div className="rounded-[11px] border border-[#eef1f4] bg-[#f8fafc] p-3.5">
          <div className="font-mono text-[22px] font-semibold text-[#15803d]">{st.onTime}%</div>
          <div className="mt-[3px] text-[11px] text-[#98a2b3]">On-time rate</div>
        </div>
        <div className="rounded-[11px] border border-[#eef1f4] bg-[#f8fafc] p-3.5">
          <div className="font-mono text-[22px] font-semibold" style={{ color: st.incidents > 0 ? "#c0261c" : "#15803d" }}>
            {st.incidents}
          </div>
          <div className="mt-[3px] text-[11px] text-[#98a2b3]">Incidents / violations</div>
        </div>
      </div>

      <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Recent Trips</div>
      {form.trips.length > 0 ? (
        <div className="overflow-hidden rounded-[11px] border border-[#e8ebef]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#f8fafc]">
                <th className={miniTh}>Date</th>
                <th className={miniTh}>Route</th>
                <th className={miniTh}>Vehicle</th>
                <th className={`${miniTh} text-right`}>Dist.</th>
                <th className={`${miniTh} text-center`}>On-time</th>
                <th className={`${miniTh} text-right`}>Rating</th>
              </tr>
            </thead>
            <tbody>
              {form.trips.map((t, i) => (
                <tr key={i} className="border-t border-[#f0f2f5]">
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{t.date}</td>
                  <td className={`${miniTd} font-semibold text-[#344054]`}>{t.route}</td>
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{t.vehicle}</td>
                  <td className={`${miniTd} font-mono text-right whitespace-nowrap`}>{t.distance}</td>
                  <td className={`${miniTd} text-center`}>
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
                      style={t.onTime ? { background: "#e7f6ec", color: "#15803d" } : { background: "#fbe9e9", color: "#c0261c" }}
                    >
                      {t.onTime ? "On-time" : "Late"}
                    </span>
                  </td>
                  <td className={`${miniTd} font-mono text-right text-[#344054]`}>{t.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[#e0e4e9] p-6 text-center text-[12.5px] text-[#98a2b3]">
          No trip history yet.
        </div>
      )}
    </>
  )
}
