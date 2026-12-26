import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";
import { module1Routes } from "../features/module1Registry";

export default function GuestRoute() {
    const { user } = useAuth();
    const { state } = useLocation();
    if (!user) return <Outlet />;

    // Only return to a known, accessible tool after authentication.
    const tool = module1Routes.find(item =>
        item.path === state?.tool && !item.hidden && item.roles.includes(user.role) &&
        (!item.verified || user.educatorProfile?.verificationStatus === "verified")
    );
    return <Navigate to={tool?.path || dashboardPath(user)} replace />;
}
