import { Bell, Clock, MessageSquare, Truck, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"
import type { NotificationKind } from "@/types/driver-portal"

const KIND_META: Record<NotificationKind, { icon: LucideIcon; bg: string; color: string }> = {
  trip: { icon: Truck, bg: "#e6effd", color: "#1d4ed8" },
  alert: { icon: Bell, bg: "#fbf1e0", color: "#b45309" },
  msg: { icon: MessageSquare, bg: "#f0eafc", color: "#6d28d9" },
  reminder: { icon: Clock, bg: "#e7f6ec", color: "#15803d" },
}

interface NotificationsViewProps {
  dp: UseDriverPortal
}

export function NotificationsView({ dp }: NotificationsViewProps) {
  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold tracking-tight">Notifications</div>
          <div className="mt-0.5 text-[13.5px] text-[#98a2b3]">{dp.unreadCount} unread</div>
        </div>
        <button onClick={dp.markAllRead} className="flex-shrink-0 rounded-[9px] border border-[#dfe3e8] bg-white px-3.25 py-2 text-[12.5px] font-bold text-[#475467]">
          Mark all read
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {dp.notifications.map((n) => {
          const meta = KIND_META[n.kind]
          return (
            <div
              key={n.id}
              onClick={() => dp.onNotificationClick(n.id)}
              className={cn(
                "flex cursor-pointer gap-3 rounded-[14px] border p-3.75",
                n.unread ? "border-[#e3e7ec] bg-white shadow-[0_1px_3px_rgba(16,24,40,.05)]" : "border-[#eef1f4] bg-[#fafbfc]"
              )}
            >
              <div className="flex size-9.5 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: meta.bg, color: meta.color }}>
                <meta.icon className="size-4.5" strokeWidth={1.8} />
              </div>
              <div className="min-w-0 flex-1">
                <div className={cn("text-sm", n.unread ? "font-extrabold text-[#14171c]" : "font-semibold text-[#475467]")}>{n.title}</div>
                <div className="mt-0.5 text-[12.5px] leading-relaxed text-[#98a2b3]">{n.body}</div>
                <div className="mt-1.25 text-[11px] text-[#b4bdc9]">{n.time}</div>
              </div>
              {n.unread && <span className="mt-1 size-2.25 flex-shrink-0 rounded-full bg-[#2563eb]" />}
            </div>
          )
        })}
      </div>
    </>
  )
}
