import { Link } from "react-router-dom";
import { homeFor, useAuth } from "../context/AuthContext";
import { Logo } from "../components/AppLayout";

function NotFound() {
  const { user } = useAuth();
  return (
    <div className="not-found">
      <Logo />
      <div className="not-found-seat" aria-hidden="true">
        404
      </div>
      <h1>This seat is empty</h1>
      <p className="muted">The page you're looking for doesn't exist or has moved.</p>
      <Link to={user ? homeFor(user) : "/login"} className="btn btn-primary">
        {user ? "Back to dashboard" : "Go to sign in"}
      </Link>
    </div>
  );
}

export default NotFound;
