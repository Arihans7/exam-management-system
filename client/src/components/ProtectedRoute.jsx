import { Navigate, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "../context/AuthContext";
import { PageLoader } from "./ui";

function ProtectedRoute({ children, role }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking && !user) return <PageLoader label="Checking your session" />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to={homeFor(user)} replace />;
  }

  return children;
}

export function GuestRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to={homeFor(user)} replace />;
  return children;
}

export default ProtectedRoute;
