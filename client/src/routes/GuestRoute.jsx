import { Navigate, Outlet } from "react-router";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";

export default function GuestRoute() {
    const { user } = useAuth();
    return user ? <Navigate to={dashboardPath(user)} replace /> : <Outlet />;
}
