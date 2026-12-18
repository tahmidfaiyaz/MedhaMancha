import { useState } from "react";
import { Link } from "react-router";
import {
    ArrowRight, ArrowUpRight, Bookmark, CalendarCheck, ChartNoAxesCombined, ChevronDown, CirclePlay, ClipboardCheck,
    GraduationCap, ListChecks, MessagesSquare, Plus, Sigma, Trophy
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import dashboardPath from "../utils/dashboardPath";
import StudyArt from "../components/StudyArt";
import QuickQuiz from "../components/QuickQuiz";
import { Brand } from "../layouts/AppLayout";
import study from "../assets/study.webp";
import "./home.css";

const tools = [
    { title: "Study materials", path: "/study-materials", art: "books", text: "Find notes and summaries by subject and chapter." },
    { title: "Mock exams", path: "/mock-exams", art: "exam", text: "Race the clock and review your answers." },
    { title: "Past papers", path: "/past-papers", art: "papers", text: "Practice with questions from previous board exams." },
    { title: "MedhaBot", path: "/medhabot", art: "bot", text: "Get step-by-step explanations from your AI tutor." },
    { title: "Study plan", path: "/study-plan", icon: CalendarCheck, text: "Turn your exam date into daily study goals." },
    { title: "Formula vault", path: "/formula-vault", icon: Sigma, text: "Look up key formulas before a test." },
    { title: "Discussion forum", path: "/discussion-forum", icon: MessagesSquare, text: "Ask questions and compare approaches." },
    { title: "Performance analytics", path: "/performance-analytics", icon: ChartNoAxesCombined, text: "See which subjects need more practice." },
    { title: "Live model tests", path: "/live-tests", icon: Trophy, text: "Join a scheduled test and see how you rank nationwide." },
    { title: "CQ practice", path: "/cq-practice", icon: ClipboardCheck, text: "Check your creative answers against a marking guide." },
    { title: "Syllabus checklist", path: "/syllabus-checklist", icon: ListChecks, text: "Track the topics you’ve covered in each chapter." },
    { title: "Bookmarks", path: "/bookmarks", icon: Bookmark, text: "Return to resources you saved for revision." }
];

const faqs = [
    ["Who can use MedhaMancha?", "Students preparing for SSC and HSC exams in Bangladesh can choose their education board, level and group when signing up."],
    ["Can I practice for free?", "Yes. Try the quick quiz here without an account. A free student account also gives you access to study notes, past papers and mock exams. MedhaBot requires Premium."],
    ["How do I track my progress?", "Open Study plan to set your goals, then mark topics as you revise. After a mock exam, open Exam results to review answers or Performance analytics to see trends across subjects."],
    ["Can I change my education board later?", "Yes. Open Profile, update your board, academic level or group, then select Save changes."]
];

function StudyTools({ user }) {
    const [expanded, setExpanded] = useState(false);
    return <section id="tools" aria-labelledby="tools-heading">
        <div className="tool-heading">
            <h2 id="tools-heading">Explore study tools
                <svg viewBox="0 0 36 36" aria-hidden="true">
                    <path d="M6 19 10 5m6 17L28 9m-7 22 12-3" stroke="#f7ae19" strokeWidth="4.5" strokeLinecap="round" />
                </svg>
            </h2>
            <button aria-expanded={expanded} aria-controls="tool-list" onClick={() => setExpanded(!expanded)}>
                {expanded ? "Show less" : "View all tools"} {expanded ? <ChevronDown className="rotate-180" size={19}/> : <ArrowRight size={19}/>}
            </button>
        </div>
        <div className="tool-grid" id="tool-list">
            {tools.slice(0, expanded ? tools.length : 4).map(({ title, path, text, art, icon: Icon }) =>
                <Link key={path} className="tool-card" to={path}>
                    <span className="tool-arrow"><ArrowUpRight size={20} /></span>
                    {art ? <StudyArt name={art}/> : <Icon size={42} className="mb-5"/>}
                    <h3>{title}{art === "bot" && <small>Premium</small>}</h3>
                    <p>{text}</p>
                </Link>
            )}
        </div>
        {user && <Link className="mt-5 inline-flex items-center gap-2 font-bold text-brand-700" to={dashboardPath(user)}>
            All dashboard tools <ArrowRight size={18} />
        </Link>}
    </section>;
}

export default function Home() {
    const { user } = useAuth();
    return (
        <main className="home">
            <div className="wrap">
                <section className="hero">
                    <div className="hero-copy">
                        <span className="prep-label"><GraduationCap size={21} /> SSC &amp; HSC Exam Prep</span>
                        <h1>Study smarter.<br/><span>Score <span className="underline-word">higher.
                            <svg viewBox="0 0 250 22" aria-hidden="true" preserveAspectRatio="none">
                                <path fill="#ffbf29" d="M3 16Q91-8 235 7Q246 8 249 15Q134 7 15 21Q-2 22 3 16Z"/>
                            </svg>
                        </span></span></h1>
                        <p>Master your syllabus with chapter-wise notes, past board papers, and timed mock exams, all in one place.</p>
                        <div className="hero-actions">
                            <Link className="primary-link" to={user ? dashboardPath(user) : "/register"}>
                                {user ? "Go to dashboard" : "Get started free"} <ArrowRight size={20} />
                            </Link>
                            <Link to="/#quiz" className="secondary-link"><CirclePlay size={21} /> Try a quick quiz</Link>
                        </div>
                    </div>
                    <img className="hero-art" src={study} alt="" width="1536" height="1024" fetchPriority="high" />
                </section>
                {(!user || user.role === "student") && <StudyTools user={user} />}
                <QuickQuiz />
                <section id="faq">
                    <h2>Frequently asked questions</h2>
                    {faqs.map(([question, answer]) => <details key={question}>
                        <summary>{question}<Plus size={21}/></summary>
                        <p>{answer}</p>
                    </details>)}
                </section>
                <footer><Brand /><Link to="/">Back to top ↑</Link></footer>
            </div>
        </main>
    );
}
