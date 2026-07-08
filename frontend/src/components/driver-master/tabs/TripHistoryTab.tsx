import type { DriverForm } from "@/types/driver"

interface TripHistoryTabProps {
  form: DriverForm
}

const miniTh = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase"
const miniTd = "px-3 py-[9px] align-top text-[12.5px] text-[var(--text-body)]"

export function TripHistoryTab({ form }: TripHistoryTabProps) {
  const st = form.stats

  return (
    <>
      <div className="mb-[18px] grid grid-cols-2 gap-2.5">
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{st.trips}</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">Trips this month</div>
        </div>
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{st.distance.toLocaleString()}</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">km this month</div>
        </div>
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold text-[var(--status-green-fg)]">{st.onTime}%</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">On-time rate</div>
        </div>
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold" style={{ color: st.incidents > 0 ? "var(--status-red-fg)" : "var(--status-green-fg)" }}>
            {st.incidents}
          </div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">Incidents / violations</div>
        </div>
      </div>

      <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">Recent Trips</div>
      {form.trips.length > 0 ? (
        <div className="overflow-hidden rounded-[11px] border border-[var(--border-subtle)]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[var(--surface-sidebar)]">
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
                <tr key={i} className="border-t border-[var(--border-subtle)]">
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{t.date}</td>
                  <td className={`${miniTd} font-semibold text-[var(--text-body)]`}>{t.route}</td>
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{t.vehicle}</td>
                  <td className={`${miniTd} font-mono text-right whitespace-nowrap`}>{t.distance}</td>
                  <td className={`${miniTd} text-center`}>
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
                      style={t.onTime ? { background: "var(--status-green-bg)", color: "var(--status-green-fg)" } : { background: "var(--status-red-bg)", color: "var(--status-red-fg)" }}
                    >
                      {t.onTime ? "On-time" : "Late"}
                    </span>
                  </td>
                  <td className={`${miniTd} font-mono text-right text-[var(--text-body)]`}>{t.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-6 text-center text-[12.5px] text-[var(--text-subtle)]">
          No trip history yet.
        </div>
      )}
    </>
  )
}
