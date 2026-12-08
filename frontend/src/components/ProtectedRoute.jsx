import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, roles }) {
  const { user, role } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(role)) {
    const destination = role === "doctor" ? "/doctor" : role === "patient" ? "/book" : "/";
    return <Navigate to={destination} replace />;
  }
  return children;
}
