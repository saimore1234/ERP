import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, roles }) {
  const isAuth = localStorage.getItem("isAuth");
  const userRole = localStorage.getItem("role");

  if (!isAuth) return <Navigate to="/login" />;

  if (roles && !roles.includes(userRole)) {
    return <div className="p-6 text-red-600">Access Denied</div>;
  }

  return children;
}