import { Link, Navigate } from "react-router";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";

function MessagePage({ title, message, children }) {
    return <main className="mx-auto max-w-lg px-5 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand-700">{title}</h1>
        <p className="my-5 text-slate-600">{message}</p>
        {children}
    </main>;
}

export function LoadingPage() {
    return <p role="status" className="flex items-center justify-center gap-3 py-24 font-semibold text-brand-700">
        <span className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" /> Loading…
    </p>;
}

export function SessionErrorPage({ message }) {
    return <MessagePage title="Connection problem" message={message}>
        <div className="flex justify-center gap-3">
            <Link className="secondary-link" to="/">Home</Link>
            <button className="primary-link" onClick={() => window.location.reload()}>Try again</button>
        </div>
    </MessagePage>;
}

export function UnauthorizedPage() {
    const { user } = useAuth();
    return <MessagePage title="Access denied" message="You do not have permission to access this page.">
        <Link className="primary-link" to={dashboardPath(user)}>Go back</Link>
    </MessagePage>;
}

export function PendingEducatorPage() {
    const { user } = useAuth();
    if (user.educatorProfile?.verificationStatus === "verified") {
        return <Navigate to="/educator/dashboard" replace />;
    }
    return <MessagePage title="Educator verification" message={user.educatorProfile?.verificationStatus === "rejected"
        ? "Your verification was rejected." : "Your account is awaiting approval."} />;
}

export function NotFoundPage() {
    return <MessagePage title="Page not found" message="The requested page does not exist.">
        <Link className="primary-link" to="/">Home</Link>
    </MessagePage>;
}
