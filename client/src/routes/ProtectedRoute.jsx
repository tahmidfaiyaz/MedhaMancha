import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({ roles, requireVerified = false }) {
    const { user } = useAuth();
    const { pathname } = useLocation();
    if (!user) return <Navigate to="/login" state={{ tool: pathname }} replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
    if (requireVerified && user.educatorProfile?.verificationStatus !== "verified") {
        return <Navigate to="/educator/pending" replace />;
    }
    return <Outlet />;
}
