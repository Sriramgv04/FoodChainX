import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export type UserRole =
  | "ADMIN"
  | "FARMER"
  | "DISTRIBUTOR"
  | "RETAILER"
  | "REGULATOR"
  | "CONSUMER";

interface Props {
  allowedRoles: UserRole[];
}

export const ProtectedRoute: React.FC<Props> = ({ allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole") as UserRole | null;
  const location = useLocation();

  if (!token)
    return <Navigate to="/login" state={{ from: location }} replace />;
  if (!userRole || !allowedRoles.includes(userRole))
    return <Navigate to="/unauthorized" replace />;

  return <Outlet />;
};
