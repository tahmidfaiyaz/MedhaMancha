// Read, rate and complete a finite set of planned tasks without changing pages.
import { useState, useRef } from "react";
import { Panel, Button, Feedback, useData, useAction, request, query } from "../module1Shared";
import "./studySession.css";

const ratings = [["weak", "Weak"], ["reviewed", "Reviewed"], ["mastered", "Mastered"]];

function completionMessage(done, total) {
    if (done === total) return "You did it!";
    if (done === total - 1) return "One more to go!";
    if (done / total >= 0.5) return "You're making great progress!";
    return "Great work!";
}

// The parent owns the session queue; each topic has its own reading state.
export default function StudySession({ curriculum, initialTasks, onClose, onSaved }) {
    const [tasks, setTasks] = useState(initialTasks);
    const [index, setIndex] = useState(0);
    const [celebratedId, setCelebratedId] = useState(null);
    const task = tasks[index];
    const completed = tasks.filter(t => t.done).length;
    const percent = Math.round(completed / tasks.length * 100);
    function saved(patch, celebrate = false) {
        setTasks(old => old.map(t => t._id === task._id ? { ...t, ...patch } : t));
        if (celebrate) setCelebratedId(task._id);
        if (patch.done === false) setCelebratedId(null);
        onSaved();
    }
    return <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-sm text-slate-500">{curriculum} · Study session</p><h2 className="text-xl font-semibold">{completed} of {tasks.length} topics completed</h2></div>
            <strong className="text-2xl text-emerald-700">{percent}%</strong>
        </div>
        <div className="m3-progress" role="progressbar" aria-label="Session completion" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${percent}%` }}/></div>
        <div className="flex gap-1" aria-hidden="true">{tasks.map((t,i) => <span key={t._id} className={`h-2 flex-1 rounded-full ${t.done ? "bg-emerald-600" : i === index ? "bg-blue-300" : "bg-slate-200"}`}/>)}</div>
        <StudyTopic key={task._id} task={task} index={index} total={tasks.length} completed={completed} celebrated={celebratedId === task._id} onSaved={saved} onClose={onClose} onPrevious={index > 0 ? () => { setCelebratedId(null); setIndex(i => i-1); } : null} onNext={index < tasks.length-1 ? () => { setCelebratedId(null); setIndex(i => i+1); } : null} nextName={tasks[index+1]?.title}/>
    </Panel>;
}

function StudyTopic({ task, index, total, completed, celebrated, onSaved, onClose, onPrevious, onNext, nextName }) {
    const formulas = useData(task.chapterId ? query("/formulas", { chapterId: task.chapterId }) : null);
    const progress = useData(task.chapterId ? "/chapter-progress" : null);
    const bookmarks = useData("/bookmarks");
    const action = useAction();
    const [savedBookmarks, setSavedBookmarks] = useState({});
    const [autoEnabled, setAutoEnabled] = useState(true);
    const lock = useRef(false);
    const rows = formulas.data || [];
    const ready = !task.chapterId || (Array.isArray(formulas.data) && Array.isArray(progress.data));
    const readIds = progress.data?.find(p => p.chapterId === task.chapterId)?.reviewedFormulaIds || [];

    // Mark available formula revision as read, then use the existing task API.
    // A completed task never changes its self-reported mastery automatically.
    function complete(done) {
        if (lock.current || action.busy || !ready || task.done === done) return;
        lock.current = true;
        action.run(async () => {
            try {
                if (done && task.chapterId) {
                    for (const formula of rows) {
                        if (!readIds.includes(formula._id)) await request("patch", `/chapter-progress/${task.chapterId}`, { formulaRead: { id: formula._id, done: true } });
                    }
                }
                await request("patch", `/study-plans/me/tasks/${task._id}`, { completed: done });
                if (!done) setAutoEnabled(false);
                onSaved({ done }, done);
            } finally { progress.reload(); lock.current = false; }
        }, done ? "Progress saved" : "Task completion undone");
    }
    function rate(rating) {
        action.run(async () => {
            await request("patch", `/study-plans/me/tasks/${task._id}`, { rating });
            onSaved({ rating });
        }, "Understanding rating saved");
    }
    function bookmark(formula) {
        action.run(async () => {
            await request("post", "/bookmarks", { targetType: "formula", targetId: formula._id });
            setSavedBookmarks(old => ({ ...old, [formula._id]: true }));
            bookmarks.reload();
        }, "Formula bookmarked");
    }
    function handleScroll(e) {
        const el = e.currentTarget;
        // Do not auto-complete short or empty content, or an explicitly undone task.
        if (autoEnabled && ready && rows.length && !task.done && el.scrollHeight > el.clientHeight + 10 && el.scrollTop + el.clientHeight >= el.scrollHeight - 10) complete(true);
    }
    return <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate-500">{task.courseName} · Topic {index+1} of {total}</p><button type="button" className="text-sm underline" disabled={action.busy} onClick={onClose}>Back to plan</button></div>
        <h3 className="text-2xl font-semibold">{task.title}</h3>
        <Feedback action={action} error={formulas.error || progress.error || bookmarks.error}/>
        {!ready && !formulas.error && !progress.error && <p>Loading study content…</p>}
        {ready && rows.length > 0 && <>
            <p className="text-sm text-slate-600">Review the available formulas below. Scroll to the end to complete this planned revision task.</p>
            <div className="m3-reading space-y-4" tabIndex={0} aria-label="Scrollable formula revision" onScroll={handleScroll}>
                {rows.map(f => {
                    const isSaved = savedBookmarks[f._id] || bookmarks.data?.some(b => b.targetType === "formula" && b.targetId === f._id);
                    return <article className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white" key={f._id}>
                        <div className="flex flex-wrap justify-between gap-2"><h4 className="font-semibold">{f.title}</h4><button type="button" disabled={action.busy || isSaved || !bookmarks.data} onClick={() => bookmark(f)} className="text-sm underline">{isSaved ? "✓ Bookmarked" : "Bookmark"}</button></div>
                        <pre className="whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-4 text-xl">{f.expression}</pre>
                        {f.description && <p className="whitespace-pre-wrap leading-relaxed">{f.description}</p>}
                    </article>;
                })}
                <p className="text-center text-sm text-slate-500">End of available revision content</p>
            </div>
        </>}
        {ready && !rows.length && <div className="rounded-xl border border-slate-200 p-4"><p>No published formulas are linked to this task yet.</p><p className="text-sm text-slate-600">Study using your own material, then mark the task complete when ready.</p></div>}
        {task.done && <div className={`m3-completion ${celebrated ? "m3-celebrate" : ""}`} role="status">
            {celebrated && <div className="m3-confetti" aria-hidden="true">{Array.from({length:12}, (_,i) => <span key={i} style={{"--dx": `${Math.cos(i*Math.PI/6)*90}px`, "--dy": `${Math.sin(i*Math.PI/6)*65}px`, background: ["#16a34a","#eab308","#60a5fa","#1e3a5f"][i%4]}}/>)}</div>}
            <div className="m3-tick" aria-hidden="true">✓</div><div><h4 className="text-xl font-semibold">{celebrated ? completionMessage(completed,total) : "Topic completed"}</h4><p>Progress saved · {task.title}</p>{completed === total && <p className="text-sm">Your session is complete. Take a break or return to your plan.</p>}</div>
        </div>}
        {!task.done && <Button disabled={!ready || action.busy} onClick={() => complete(true)}>{rows.length ? "Complete revision" : "Mark task complete"}</Button>}
        {task.done && <button type="button" className="text-sm underline" disabled={!ready || action.busy} onClick={() => complete(false)}>Undo task completion</button>}
        <div className="space-y-2"><p className="text-sm font-semibold">How well did you understand this? <span className="font-normal text-slate-500">(optional)</span></p><div className="grid grid-cols-3 gap-2">{ratings.map(([value,label]) => <button key={value} type="button" aria-pressed={task.rating===value} disabled={action.busy} className={`m3-rating m3-${value} ${task.rating===value ? "m3-selected" : ""}`} onClick={() => rate(value)}><span>{label}</span></button>)}</div></div>
        <div className="flex flex-wrap items-center justify-between gap-2">{onPrevious ? <button type="button" className="text-sm underline" disabled={action.busy} onClick={onPrevious}>← Previous topic</button> : <span/>}{onNext ? <Button disabled={action.busy} onClick={onNext}>{task.done ? `Next: ${nextName} →` : "Skip for now →"}</Button> : <Button disabled={action.busy} onClick={onClose}>{completed === total ? "Finish session" : "Return to plan"}</Button>}</div>
    </div>;
}
