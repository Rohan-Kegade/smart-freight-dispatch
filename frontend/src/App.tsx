import { Route, Routes } from "react-router-dom"
import { Dashboard } from "@/pages/Dashboard"
import { VehicleMaster } from "@/pages/VehicleMaster"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/fleet" element={<VehicleMaster />} />
    </Routes>
  )
}

export default App
