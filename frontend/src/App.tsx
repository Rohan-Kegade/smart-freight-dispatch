import { Route, Routes } from "react-router-dom"
import { RequireAuth } from "@/components/auth/RequireAuth"
import { Landing } from "@/pages/Landing"
import { Login } from "@/pages/Login"
import { Signup } from "@/pages/Signup"
import { ForgotPassword } from "@/pages/ForgotPassword"
import { DriverPortal } from "@/pages/DriverPortal"
import { Dashboard } from "@/pages/Dashboard"
import { VehicleMaster } from "@/pages/VehicleMaster"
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
      <Route path="/driver-portal" element={<DriverPortal />} />

      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/fleet" element={<VehicleMaster />} />
        <Route path="/drivers" element={<DriverMaster />} />
        <Route path="/driver-schedule" element={<DriverSchedule />} />
        <Route path="/schedule" element={<VehicleSchedule />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/requests/new" element={<NewTransportRequest />} />
        <Route path="/match" element={<MatchAssign />} />
        <Route path="/tracking" element={<TripTracking />} />
        <Route path="/clients" element={<ClientMaster />} />
        <Route path="/recurring-routes" element={<ScheduledRouteMaster />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/:tab" element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  )
}

export default App
