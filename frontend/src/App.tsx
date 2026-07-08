import { Route, Routes } from "react-router-dom"
import { Dashboard } from "@/pages/Dashboard"
import { VehicleMaster } from "@/pages/VehicleMaster"
import { DriverMaster } from "@/pages/DriverMaster"
import { VehicleSchedule } from "@/pages/VehicleSchedule"
import { NewTransportRequest } from "@/pages/NewTransportRequest"
import { MatchAssign } from "@/pages/MatchAssign"
import { Requests } from "@/pages/Requests"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/fleet" element={<VehicleMaster />} />
      <Route path="/drivers" element={<DriverMaster />} />
      <Route path="/schedule" element={<VehicleSchedule />} />
      <Route path="/requests" element={<Requests />} />
      <Route path="/requests/new" element={<NewTransportRequest />} />
      <Route path="/match" element={<MatchAssign />} />
    </Routes>
  )
}

export default App
