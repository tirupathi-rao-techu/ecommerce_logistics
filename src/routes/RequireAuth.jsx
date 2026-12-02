import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function RequireAuth({ children, allowedRole }) {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && user.role !== allowedRole) {
    return <div style={{ padding: 40, textAlign: "center" }}>403 — Unauthorized for this portal</div>;
  }
  return children;
}
