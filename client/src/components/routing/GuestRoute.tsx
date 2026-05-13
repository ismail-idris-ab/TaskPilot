import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { RouteLoader } from "./RouteLoader";

export const GuestRoute = () => {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <RouteLoader label="Checking session" />;
  }

  if (user) {
    return <Navigate replace to="/dashboard" />;
  }

  return <Outlet />;
};
