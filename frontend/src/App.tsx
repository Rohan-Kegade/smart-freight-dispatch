import { Navigate, Route, Routes } from "react-router-dom"
import { RequireAuth } from "@/components/auth/RequireAuth"
import { RequireModuleAccess } from "@/components/auth/RequireModuleAccess"
import { Landing } from "@/pages/Landing"
import { Login } from "@/pages/Login"
import { Signup } from "@/pages/Signup"
import { ForgotPassword } from "@/pages/ForgotPassword"
import { AcceptInvite } from "@/pages/AcceptInvite"
import { ResetPassword } from "@/pages/ResetPassword"
import { DriverPortal } from "@/pages/DriverPortal"
import { Dashboard } from "@/pages/Dashboard"
import { VehicleMaster } from "@/pages/VehicleMaster"
import { FleetYard } from "@/pages/FleetYard"
import { DriverMaster } from "@/pages/DriverMaster"
import { DriverSchedule } from "@/pages/DriverSchedule"
import { VehicleSchedule } from "@/pages/VehicleSchedule"
import { NewTransportRequest } from "@/pages/NewTransportRequest"
import { MatchAssign } from "@/pages/MatchAssign"
import { Requests } from "@/pages/Requests"
import { TripTracking } from "@/pages/TripTracking"
import { ClientMaster } from "@/pages/ClientMaster"
import { ScheduledRouteMaster } from "@/pages/ScheduledRouteMaster"
import { Settings } from "@/pages/Settings"
import { Notifications } from "@/pages/Notifications"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/accept-invite" element={<AcceptInvite />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/driver-portal" element={<DriverPortal />} />

      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/fleet" element={<RequireModuleAccess module="fleet"><VehicleMaster /></RequireModuleAccess>} />
        <Route path="/fleet-yard" element={<RequireModuleAccess module="fleet"><FleetYard /></RequireModuleAccess>} />
        <Route path="/drivers" element={<RequireModuleAccess module="drivers"><DriverMaster /></RequireModuleAccess>} />
        <Route path="/driver-schedule" element={<RequireModuleAccess module="drivers"><DriverSchedule /></RequireModuleAccess>} />
        <Route path="/schedule" element={<RequireModuleAccess module="fleet"><VehicleSchedule /></RequireModuleAccess>} />
        <Route path="/requests" element={<RequireModuleAccess module="requests"><Requests /></RequireModuleAccess>} />
        <Route path="/requests/new" element={<RequireModuleAccess module="requests" action="create"><NewTransportRequest /></RequireModuleAccess>} />
        <Route path="/requests/:id/edit" element={<RequireModuleAccess module="requests" action="edit"><NewTransportRequest /></RequireModuleAccess>} />
        {/* The sidebar's "Match Engine" link has no request in hand yet — matching always starts from a
            specific request, so send it to the Requests list (pre-filtered to Pending Match) to pick one. */}
        <Route path="/match" element={<Navigate to="/requests" state={{ presetTab: "pending" }} replace />} />
        <Route path="/match/:requestId" element={<RequireModuleAccess module="matching"><MatchAssign /></RequireModuleAccess>} />
        <Route path="/tracking" element={<RequireModuleAccess module="tripTracking"><TripTracking /></RequireModuleAccess>} />
        <Route path="/clients" element={<RequireModuleAccess module="clients"><ClientMaster /></RequireModuleAccess>} />
        <Route path="/recurring-routes" element={<RequireModuleAccess module="scheduledRoutes"><ScheduledRouteMaster /></RequireModuleAccess>} />
        {/* Not gated by RequireModuleAccess — My Profile and General Preferences are every
            user's own account and must stay reachable regardless of the "settings" module
            permission. Settings.tsx itself redirects away from the org-config tabs for
            anyone who lacks that permission. */}
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/:tab" element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  )
}

export default App
