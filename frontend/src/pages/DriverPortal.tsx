import { Loader2 } from "lucide-react"
import { useDriverPortal } from "@/hooks/useDriverPortal"
import { LoginScreen } from "@/components/driver-portal/LoginScreen"
import { PortalSidebar, PortalTabBar } from "@/components/driver-portal/PortalNav"
import { HomeView } from "@/components/driver-portal/HomeView"
import { ScheduleView } from "@/components/driver-portal/ScheduleView"
import { HistoryView } from "@/components/driver-portal/HistoryView"
import { NotificationsView } from "@/components/driver-portal/NotificationsView"
import { ProfileView } from "@/components/driver-portal/ProfileView"
import { DeliverSheet } from "@/components/driver-portal/DeliverSheet"
import { IssueSheet } from "@/components/driver-portal/IssueSheet"
import { TripDetailSheet } from "@/components/driver-portal/TripDetailSheet"
import { ChangePasswordSheet } from "@/components/driver-portal/ChangePasswordSheet"
import { PortalToast } from "@/components/driver-portal/PortalToast"

export function DriverPortal() {
  const dp = useDriverPortal()

  // Wait for the mount-time session bootstrap before deciding whether to show the login
  // screen — otherwise an already-logged-in driver would flash the login form on refresh.
  if (dp.authLoading) return null

  if (dp.screen === "login") {
    return <LoginScreen dp={dp} />
  }

  if (dp.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef1f4]">
        <Loader2 className="size-7 animate-spin text-[#2563eb]" strokeWidth={2.4} />
      </div>
    )
  }

  return (
    <div className="flex justify-center bg-[#e7ebf0] min-[900px]:bg-[#e7ebf0]">
      <div className="relative flex min-h-screen w-full flex-col bg-[#eef1f4]">
        <div className="flex min-h-screen w-full">
          <PortalSidebar dp={dp} />

          <div className="flex min-w-0 flex-1 flex-col bg-[#eef1f4] min-[900px]:bg-[#f4f6f8]">
            <div className="min-h-0 flex-1 overflow-y-auto pb-21 min-[900px]:pb-0">
              <div className="animate-in fade-in mx-auto w-full max-w-[460px] px-4 py-4.5 duration-200 min-[900px]:max-w-[720px] min-[900px]:px-8 min-[900px]:py-7">
                {dp.tab === "home" && <HomeView dp={dp} />}
                {dp.tab === "schedule" && <ScheduleView dp={dp} />}
                {dp.tab === "history" && <HistoryView dp={dp} />}
                {dp.tab === "notif" && <NotificationsView dp={dp} />}
                {dp.tab === "profile" && <ProfileView dp={dp} />}
              </div>
            </div>

            <PortalTabBar dp={dp} />
          </div>
        </div>

        <DeliverSheet dp={dp} />
        <IssueSheet dp={dp} />
        <TripDetailSheet dp={dp} />
        <ChangePasswordSheet dp={dp} />
        <PortalToast message={dp.toast} />
      </div>
    </div>
  )
}
