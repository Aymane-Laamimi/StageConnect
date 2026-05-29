import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Redirige l'utilisateur connecté vers le tableau de bord de son rôle. */
export default function DashboardRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === "COMPANY" ? "/company/dashboard" : "/student/dashboard"}
      replace
    />
  );
}
