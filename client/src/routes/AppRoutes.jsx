import { Route, Routes } from "react-router";
import useAuth from "../hooks/useAuth";
import AppLayout from "../layouts/AppLayout";
import AuthLayout from "../layouts/AuthLayout";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import Home from "../pages/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import { LoadingPage, SessionErrorPage, UnauthorizedPage, PendingEducatorPage, NotFoundPage } from "../pages/StatusPages";

export default function AppRoutes() {
    const { loading, sessionError } = useAuth();
    if (loading) return <LoadingPage />;
    if (sessionError) return <SessionErrorPage message={sessionError} />;

    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />
                <Route element={<GuestRoute />}>
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                    </Route>
                </Route>
                <Route element={<ProtectedRoute roles={["student"]} />}>
                    <Route path="/student/dashboard" element={<Dashboard />} />
                </Route>
                <Route element={<ProtectedRoute roles={["educator"]} requireVerified />}>
                    <Route path="/educator/dashboard" element={<Dashboard />} />
                </Route>
                <Route element={<ProtectedRoute roles={["educator"]} />}>
                    <Route path="/educator/pending" element={<PendingEducatorPage />} />
                </Route>
                <Route element={<ProtectedRoute roles={["admin"]} />}>
                    <Route path="/admin/dashboard" element={<Dashboard />} />
                </Route>
                <Route element={<ProtectedRoute />}>
                    <Route path="/profile" element={<Profile />} />
                </Route>
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
