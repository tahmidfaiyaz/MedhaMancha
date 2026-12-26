import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { ArrowRight, Bell, LogOut, Menu, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";
import getApiError from "../utils/getApiError";
import Alert from "../components/Alert";

const guestLinks = [["Home", "/"], ["Study tools", "/#tools"], ["Quick quiz", "/#quiz"], ["FAQs", "/#faq"]];

export function Brand() {
    return <Link to="/" className="brand">
        <img src="/favicon.svg" width="42" height="39" alt="" />
        MedhaMancha
    </Link>;
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname, hash, key } = useLocation();
    const homeKey = pathname === "/" ? key : null;
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [open, setOpen] = useState(false);
    const toggle = useRef(null);
    const student = user?.role === "student";
    const links = user ? [
        ["Dashboard", dashboardPath(user)],
        ...(student ? [["Study plan", "/study-plan"], ["Mock exams", "/mock-exams"]] : []),
        ["Profile", "/profile"]
    ] : guestLinks;

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname, hash, homeKey]);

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
            <a href="#content" className="skip">Skip to content</a>
            <header className="site-header">
                <nav className="wrap navbar" aria-label="Main" onKeyDown={event => {
                    if (open && event.key === "Escape") {
                        setOpen(false);
                        toggle.current.focus();
                    }
                }} onClick={event => {
                    if (event.target.closest("a")) setOpen(false);
                }}>
                    <Brand />
                    <button className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="nav-links"
                        aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
                        {open ? <X /> : <Menu />}
                    </button>
                    <div id="nav-links" className={open ? "nav-links expanded" : "nav-links"}>
                        {links.map(([label, to]) => <Link key={to} to={to}
                            aria-current={pathname + hash === to ? "page" : undefined}>{label}</Link>)}
                    </div>
                    <div className="nav-actions">
                        {user ? <>
                            {student && <Link className="bell" aria-label="Notifications" to="/student/notifications"><Bell size={21} /></Link>}
                            <button className="logout" disabled={busy} onClick={() => { setOpen(false); handleLogout(); }}>
                                <LogOut size={18} />{busy ? "Leaving…" : "Log out"}
                            </button>
                        </> : <>
                            <Link className="nav-login" to="/login">Log in</Link>
                            <Link to="/register" className="primary-link">Get started <ArrowRight size={18} /></Link>
                        </>}
                    </div>
                </nav>
            </header>
            {error && <div className="mx-auto max-w-3xl p-4"><Alert message={error} /></div>}
            <div id="content" tabIndex={-1} className="outline-none"><Outlet /></div>
        </div>
    );
}
