import { Outlet } from "react-router";
import study from "../assets/study.webp";

export default function AuthLayout() {
    return (
        <main className="wrap grid min-h-[calc(100vh-85px)] items-center justify-center gap-12 py-9 lg:grid-cols-2 lg:py-14">
            <div className="hidden text-center lg:block">
                <img src={study} alt="" width="1536" height="1024" />
                <p className="mt-6 text-3xl font-extrabold tracking-tight">Study smarter. <span className="text-brand-700">Score higher.</span></p>
            </div>
            <section className="mx-auto w-full max-w-lg rounded-3xl border bg-white p-6 shadow-sm sm:p-9">
                <Outlet />
            </section>
        </main>
    );
}
