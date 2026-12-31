import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

function ProtectedRoute({ adminOnly = false, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="py-20 text-center text-tertiary">Loading...</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;

  return children;
}

export default ProtectedRoute;
