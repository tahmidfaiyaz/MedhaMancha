import { Outlet } from "react-router";

export default function AuthLayout() {
    return (
        <main className="mx-auto max-w-lg px-4 py-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <Outlet />
            </section>
        </main>
    );
}
