import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import OperaLibrary from "@/pages/OperaLibrary";
import Schedule from "@/pages/Schedule";
import Staff from "@/pages/Staff";
import Costumes from "@/pages/Costumes";
import Tour from "@/pages/Tour";
import Ticketing from "@/pages/Ticketing";
import Finance from "@/pages/Finance";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<OperaLibrary />} />
          <Route path="opera" element={<OperaLibrary />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="staff" element={<Staff />} />
          <Route path="costumes" element={<Costumes />} />
          <Route path="tour" element={<Tour />} />
          <Route path="ticketing" element={<Ticketing />} />
          <Route path="finance" element={<Finance />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
