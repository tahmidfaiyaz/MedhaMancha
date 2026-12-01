import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";

export default function Home() {
    const { user, loading } = useAuth();
    return (
        <main className="mx-auto max-w-4xl px-5 py-24 text-center">
            <h1 className="text-5xl font-bold text-brand-700 sm:text-6xl">MedhaMancha</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Your companion for smarter SSC and HSC exam preparation.
            </p>
            {!loading && <div className="mt-8 flex flex-wrap justify-center gap-3">
                {user ? <Link className="primary-link" to={dashboardPath(user)}>Go to dashboard</Link> : <>
                    <Link className="primary-link" to="/register">Get started</Link>
                    <Link className="rounded-lg border border-brand-700 px-6 py-3 font-semibold text-brand-700" to="/login">Login</Link>
                </>}
            </div>}
        </main>
    );
}
