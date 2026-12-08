import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import BookAppointmentPage from "./pages/BookAppointmentPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel.jsx"));

function RouteFallback() {
  return <div className="route-loading" role="status">Opening your clinic workspace…</div>;
}

function AppRoutes() {
  const { user, role } = useAuth();
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={user ? <Navigate to={role === "doctor" ? "/doctor" : "/book"} replace /> : <LoginPage />} />
        <Route path="/book" element={<ProtectedRoute roles={["patient"]}><BookAppointmentPage /></ProtectedRoute>} />
        <Route path="/my-appointments" element={<ProtectedRoute roles={["patient"]}><MyAppointmentsPage /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute roles={["doctor"]}><Suspense fallback={<RouteFallback />}><DoctorPanel /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer"><span>© {new Date().getFullYear()} MediSlot</span><span>Care, on your time.</span></footer>
    </>
  );
}

export default function App() {
  return <AppRoutes />;
}
