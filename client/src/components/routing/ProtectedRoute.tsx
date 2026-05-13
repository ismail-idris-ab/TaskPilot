import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { RouteLoader } from "./RouteLoader";

export const ProtectedRoute = () => {
  const location = useLocation();
  const { status, user } = useAuth();

  if (status === "loading") {
    return <RouteLoader label="Opening workspace" />;
  }

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return <Outlet />;
};
