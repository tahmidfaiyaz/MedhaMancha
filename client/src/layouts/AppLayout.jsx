import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";
import getApiError from "../utils/getApiError";
import Button from "../components/Button";
import Alert from "../components/Alert";

export default function AppLayout() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleLogout() {
        setBusy(true);
        setError("");
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            setError(getApiError(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-screen">
            <header className="border-b border-slate-200 bg-white">
                <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <Link to="/" className="text-xl font-bold text-brand-700">MedhaMancha</Link>
                    <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                        <Link to="/">Home</Link>
                        {!loading && (user ? <>
                            <Link to={dashboardPath(user)}>Dashboard</Link>
                            <Link to="/profile">Profile</Link>
                            <Button loading={busy} onClick={handleLogout} className="py-2">Logout</Button>
                        </> : <>
                            <Link to="/login">Login</Link>
                            <Link to="/register" className="rounded-lg bg-brand-700 px-4 py-2 text-white">Register</Link>
                        </>)}
                    </div>
                </nav>
            </header>
            {error && <div className="mx-auto max-w-3xl p-4"><Alert message={error} /></div>}
            <Outlet />
        </div>
    );
}
