import { Link } from "react-router";
import useAuth from "../hooks/useAuth";

// Module 1 feature registration
import { module1Routes } from "../features/module1Registry";

// Keep the original cards for features that have not been integrated yet.
const features = {
    student: ["Study materials", "Past papers", "Mock exams", "Bookmarks", "Study plan", "Syllabus checklist", "Formula vault"],
    educator: ["Question editor", "Error reports", "Material revisions"],
    admin: ["Educator verification", "Content approvals"]
};

export default function Dashboard() {
    const { user } = useAuth();

    // Only show links that are appropriate for the logged-in role.
    const available = module1Routes.filter(item =>
        !item.hidden &&
        item.roles.includes(user.role) &&
        (!item.verified || user.educatorProfile?.verificationStatus === "verified")
    );

    // Avoid showing a placeholder if a real page is already installed.
    const missing = features[user.role].filter(title =>
        !available.some(item => item.title === title)
    );

    return (
        <main className="mx-auto max-w-6xl px-5 py-10">
            <h1 className="text-3xl font-bold capitalize text-brand-700">
                {user.role === "admin" ? "Administrator" : user.role} dashboard
            </h1>

            <div className="mt-2 flex justify-between gap-4">
                <p className="text-slate-600">Welcome, {user.name}</p>
                <Link className="font-medium text-brand-700" to="/profile">My profile</Link>
            </div>

            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Installed features are clickable dashboard cards. */}
                {available.map(item => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className="rounded-xl border border-slate-200 bg-white p-6 hover:border-brand-600"
                    >
                        <h2 className="font-semibold">{item.title}</h2>
                        <p className="mt-2 text-sm text-brand-700">Open feature →</p>
                    </Link>
                ))}

                {/* Features not yet installed remain visible as placeholders. */}
                {missing.map(feature => (
                    <article key={feature} className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="font-semibold">{feature}</h2>
                        <p className="mt-2 text-sm text-slate-500">Coming soon</p>
                    </article>
                ))}
            </section>
        </main>
    );
}
