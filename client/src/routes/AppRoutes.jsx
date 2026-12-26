import { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";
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
import {
    LoadingPage,
    SessionErrorPage,
    UnauthorizedPage,
    PendingEducatorPage,
    NotFoundPage
} from "../pages/StatusPages";

// Module 1 feature registration
import { module1Routes } from "../features/module1Registry";

export default function AppRoutes() {
    const { loading, sessionError } = useAuth();

    const { pathname } = useLocation();
    // The public quiz and FAQ work even if the session service is unavailable.
    if (pathname !== "/" && loading) return <LoadingPage />;
    if (sessionError && !["/", "/login", "/register"].includes(pathname)) {
        return <SessionErrorPage message={sessionError} />;
    }

    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />

                {/* Only guests can access the login and registration pages. */}
                <Route element={<GuestRoute />}>
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                    </Route>
                </Route>

                {/* Existing role dashboards and profile. */}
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

                {/* Register the pages supplied by the installed member packages. */}
                {module1Routes.map(({ path, roles, verified, Component }) => (
                    <Route
                        key={path}
                        element={<ProtectedRoute roles={roles} requireVerified={verified} />}
                    >
                        <Route path={path} element={<Suspense fallback={<LoadingPage />}><Component /></Suspense>} />
                    </Route>
                ))}

                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
