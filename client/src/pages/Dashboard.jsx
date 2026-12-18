import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { module1Routes } from "../features/module1Registry";
import { useData } from "../features/module1Shared";
import toolInfo from "../features/toolInfo";
import study from "../assets/study.webp";
import "./dashboard.css";

function StudentActions() {
    const attempts = useData("/exam-attempts");
    const active = attempts.data?.find(attempt => attempt.status === "in_progress");
    return <div className="mt-5 flex flex-wrap gap-3">
        <Link className="primary-link" to={active ? "/mock-exams/" + active._id : "/study-plan"}>
            {active ? "Resume mock exam" : "Open study plan"} <ArrowRight size={18}/>
        </Link>
        <Link className="secondary-link" to={active ? "/study-plan" : "/mock-exams"}>
            {active ? "Open study plan" : "Take a mock exam"}
        </Link>
    </div>;
}

export default function Dashboard() {
    const { user } = useAuth();
    const [group, setGroup] = useState("All");
    const [search, setSearch] = useState("");
    const available = module1Routes.filter(item =>
        !item.hidden && item.roles.includes(user.role) &&
        (!item.verified || user.educatorProfile?.verificationStatus === "verified")
    ).map(item => ({ ...item, ...toolInfo(item.path) }));
    const categories = ["All", ...new Set(available.map(tool => tool.group))];
    const matches = available.filter(tool => (group === "All" || tool.group === group) &&
        (tool.title + " " + tool.description).toLowerCase().includes(search.trim().toLowerCase())
    );

    return (
        <main className="wrap py-7 sm:py-11">
            <section className="welcome">
                <div>
                    <p className="font-bold text-brand-800">
                        <span className="capitalize">{user.role === "admin" ? "Administrator" : user.role}</span> dashboard
                        {user.academicProfile?.level && " · " + user.academicProfile.level}
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Welcome, {user.name}!</h1>
                    {user.role === "student" ? <StudentActions/> :
                        <Link className="primary-link mt-5" to="/discussion-forum">Visit discussion forum <ArrowRight size={18}/></Link>}
                </div>
                <img src={study} alt="" width="1536" height="1024" />
            </section>

            <section aria-labelledby="tools-heading" className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 id="tools-heading" className="text-2xl font-extrabold sm:text-3xl">Your tools</h2>
                    <div className="relative w-full sm:w-72">
                        <Search size={19} className="absolute top-4 left-4 text-slate-500"/>
                        <input aria-label="Search tools" placeholder="Search tools" className="form-input px-11"
                            value={search} onChange={event => setSearch(event.target.value)} />
                        {search && <button aria-label="Clear search" onClick={() => setSearch("")}
                            className="absolute inset-y-0 right-0 px-4"><X size={18}/></button>}
                    </div>
                </div>
                <div className="categories" role="group" aria-label="Filter by category">
                    {categories.map(category => <button key={category} aria-pressed={group === category}
                        onClick={() => setGroup(category)}>{category}</button>)}
                </div>
                <p role="status" className="sr-only">{matches.length} tools</p>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {matches.map(({ path, title, description, Icon, group }) =>
                        <Link key={path} to={path} className="dashboard-card">
                            <span className="tool-icon" data-group={group}><Icon size={23}/></span>
                            <div><h3>{title}</h3><p>{description}</p></div>
                            <ArrowUpRight className="ml-auto shrink-0 text-slate-500" size={18}/>
                        </Link>
                    )}
                </div>
                {!matches.length && <div className="rounded-xl border bg-white p-8 text-center">
                    <p>No tools match these filters.</p>
                    <button className="mt-3 font-bold text-brand-700" onClick={() => { setGroup("All"); setSearch(""); }}>Show all tools</button>
                </div>}
            </section>
        </main>
    );
}
