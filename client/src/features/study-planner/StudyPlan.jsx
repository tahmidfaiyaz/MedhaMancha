// Set study goals and display the remaining pace and progress.

import PersonalTracks from "./PersonalTracks";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
    Page,
    Panel,
    Field,
    useData,
    useAction,
    Feedback,
    useAuth,
    Button,
    request,
    query
} from "../module1Shared";

export default function StudyPlan() {
    const { user } = useAuth();
    const plan = useData("/study-plans/me");
    const progress = useData("/chapter-progress");
    const subjects = useData(query("/subjects", {
        level: user.academicProfile.level,
        group: user.academicProfile.group
    }));
    const chapters = useData("/chapters");
    const [sessionOpen, setSessionOpen] = useState(false);
    const [title, setTitle] = useState("My exam preparation");
    const [date, setDate] = useState("");
    const [minutes, setMinutes] = useState("60");
    const [selected, setSelected] = useState([]);
    const action = useAction();
    const relevant = (chapters.data || []).filter(c => (subjects.data || []).some(s => s._id === c.subjectId));
    useEffect(() => {
        const saved = plan.data?.examTargetDate ? plan.data : null;
        setTitle(saved?.title || "My exam preparation");
        setDate(saved?.examTargetDate.slice(0, 10) || "");
        setMinutes(String(saved?.dailyStudyMinutes ?? 60));
        setSelected((saved?.targetChapterIds || []).filter(Boolean).map(c => c._id));
    }, [plan.data]);
    const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const days = date ? Math.max(0, Math.ceil((Date.parse(date) - Date.parse(today)) / 86400000)) : null;
    const completed = selected.filter(id => progress.data?.some(p => p.chapterId === id && p.completionStatus === "completed")).length;

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            await request("put", "/study-plans/me", {
                title,
                examTargetDate: date,
                dailyStudyMinutes: Number(minutes),
                targetChapterIds: selected
            });
            plan.reload();
        });
    }
    function deleteChapterPlan() {
        if (!window.confirm(`Delete the chapter plan “${plan.data.title}”? Your personal study plans and chapter progress will be kept. This cannot be undone.`)) return;
        action.run(async () => {
            await request("delete", "/study-plans/me/chapter-plan");
            plan.reload();
        }, "Chapter plan deleted");
    }
    return <Page title="Personalized study plan">
        <PersonalTracks onSessionChange={open => {
            setSessionOpen(open);
            if (!open) { plan.reload(); progress.reload(); }
        }}/>
        {!sessionOpen && <details className="rounded-xl border bg-white p-4 space-y-3"><summary className="cursor-pointer font-semibold">Plan by chapter (optional)</summary>
        <Panel>
            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <strong className="text-2xl">{days ?? "—"}</strong>
                    <p>Days until exam</p>
                </div>
                <div>
                    <strong className="text-2xl">{completed}/{selected.length}</strong>
                    <p>Chapters completed</p>
                </div>
                <div>
                    <strong className="text-2xl">{minutes}</strong>
                    <p>Daily study minutes</p>
                </div>
            </div>
            <progress
                className="w-full"
                value={completed}
                max={selected.length || 1}
            />
        </Panel>
        <Feedback action={action} error={plan.error || subjects.error || chapters.error || progress.error} />
        <Panel>
            <form onSubmit={save} className="space-y-4">
                <Field
                    label="Plan title"
                    value={title}
                    onChange={setTitle}
                    required
                />
                <Field
                    label="Exam date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={setDate}
                    required
                />
                <Field
                    label="Daily study minutes"
                    type="number"
                    min="5"
                    max="1440"
                    value={minutes}
                    onChange={setMinutes}
                    required
                />
                <h2 className="font-semibold">Target chapters</h2>
                {relevant.map(c => <label key={c._id} className="block">
                    <input
                        type="checkbox"
                        checked={selected.includes(c._id)}
                        onChange={e => setSelected(old => e.target.checked ? [...old, c._id] : old.filter(id => id !== c._id))}
                    /> {c.name}
                </label>)}
                <div className="flex flex-wrap items-center gap-4">
                    <Button type="submit" loading={action.busy}>Save plan</Button>
                    {plan.data?.examTargetDate && <button type="button" className="font-semibold text-red-700 hover:underline disabled:opacity-50" disabled={action.busy} onClick={deleteChapterPlan}>Delete chapter plan</button>}
                </div>
            </form>
        </Panel>
        <Panel>
            <h2 className="font-semibold">Suggested daily target</h2>
            <p>{days !== null && days > 0 ? `Review about ${Math.ceil((selected.length - completed) / days)} unfinished chapter(s) per day over the remaining ${days} day(s).` : "Choose a future exam date to see a suggested pace."}</p>
            <Link className="primary-link" to="/syllabus-checklist">Update syllabus progress</Link>
        </Panel>
        </details>}
    </Page>;
}
