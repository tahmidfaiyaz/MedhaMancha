// One-time curriculum setup. Shared names are suggested; progress stays private.
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import StudySession from "./StudySession";
import { Panel, Field, Area, Button, useData, useAction, Feedback, request, query, useAuth } from "../module1Shared";

const main = ["SSC", "HSC", "IAL", "IGCSE"];
const other = ["SAT", "IELTS", "TOEFL", "GRE", "PTE"];
const programmes = [...main, ...other];
const opts = names => names.map(name => ({ label: name, value: name }));
const normalize = value => value.trim().replace(/\s+/g, " ").toLowerCase();
const blank = level => ({ curriculum: programmes.includes(level) ? level : "HSC", privateCurriculum: false, examDate: "", dailyMinutes: 60, courses: [] });
export function MasteryButtons({ value, disabled, onChange }) {
    const [open, setOpen] = useState(false);
    return <div className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
        <button type="button" disabled={disabled} className={`rounded-lg border px-3 py-2 text-sm ${value ? `m3-${value}` : ""}`} onClick={() => setOpen(true)} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} aria-expanded={open}>{value ? value[0].toUpperCase() + value.slice(1) : "Rate understanding"} ▾</button>
        {open && <div className="absolute right-0 z-20 flex gap-1 rounded-lg border bg-white p-2 shadow-lg">
            {[["weak", "Weak"], ["reviewed", "Reviewed"], ["mastered", "Mastered"]].map(([key, label]) => <button key={key} type="button" disabled={disabled} className={`rounded border px-2 py-1 text-sm hover:bg-slate-100 m3-${key}`} onClick={() => { onChange(key); setOpen(false); }}>{label}</button>)}
        </div>}
    </div>;
}
export default function PersonalTracks({ checklist = false, onSessionChange }) {
    const { user } = useAuth();
    const plan = useData("/study-plans/me");
    const progress = useData("/chapter-progress");
    const action = useAction();
    const [draft, setDraft] = useState(null);
    const [session, setSession] = useState(null);
    // Keep the selected plan in this tab's URL so it survives a refresh.
    const [params, setParams] = useSearchParams();
    const active = params.get("planId") || "";
    function setActive(id) {
        setParams(previous => {
            const next = new URLSearchParams(previous);
            if (id) next.set("planId", id);
            else next.delete("planId");
            return next;
        }, { replace: true });
    }
    const [courseName, setCourseName] = useState("");
    const [share, setShare] = useState(false);
    const [topicInput, setTopicInput] = useState({});
    const tracks = plan.data?.tracks || [];
    const track = tracks.find(t => t._id === active) || tracks[0];
    const catalogue = useData(draft && !draft.privateCurriculum && programmes.includes(draft.curriculum) ? query("/study-catalog", { curriculum: draft.curriculum }) : null);
    const rows = catalogue.data || [];
    const updateDraft = patch => setDraft(old => ({ ...old, ...patch }));
    function start(t) {
        setDraft(t ? { ...t, examDate: t.examDate?.slice(0, 10) || "" } : blank(user.academicProfile.level));
        setShare(false); setCourseName(""); setTopicInput({});
    }
    function changeProgramme(value) {
        updateDraft({ curriculum: value, privateCurriculum: false, courses: [] });
        setShare(false); setCourseName(""); setTopicInput({});
    }
    function selectCourse(row) {
        const exists = draft.courses.some(c => normalize(c.name) === normalize(row.name));
        updateDraft({ courses: exists ? draft.courses.filter(c => normalize(c.name) !== normalize(row.name)) : [...draft.courses, { name: row.name, catalogId: row._id, tasks: (row.topics || []).map(t => ({ title: t.name })) }] });
    }
    function setTasks(index, tasks) {
        setDraft(old => ({ ...old, courses: old.courses.map((c, i) => i === index ? { ...c, tasks } : c) }));
    }
    function addCourse() {
        const name = courseName.trim();
        if (!name || draft.courses.some(c => normalize(c.name) === normalize(name))) return;
        action.run(async () => {
            let row = rows.find(c => normalize(c.name) === normalize(name));
            if (!row && share && !draft.privateCurriculum) row = await request("post", "/study-catalog", { curriculum: draft.curriculum, name, share: true });
            const added = row ? { name: row.name, catalogId: row._id, tasks: row.topics.map(t => ({ title: t.name })) } : { name, tasks: [] };
            updateDraft({ courses: [...draft.courses, added] }); setCourseName(""); catalogue.reload();
        }, "Course added");
    }
    function addTopic(course, index) {
        const names = (topicInput[index] || "").split("\n").map(t => t.trim()).filter(Boolean);
        const unique = [...new Map(names.map(t => [normalize(t), t])).values()].filter(title => !course.tasks.some(t => normalize(t.title) === normalize(title)));
        if (!unique.length) return;
        action.run(async () => {
            if (share && !draft.privateCurriculum) {
                let row;
                for (const title of unique) row = await request("post", "/study-catalog", { curriculum: draft.curriculum, name: course.name, topic: title, share: true });
                setDraft(old => ({ ...old, courses: old.courses.map((c,i) => i === index ? { ...c, catalogId: row._id, tasks: [...c.tasks, ...unique.map(title => ({ title }))] } : c) }));
                catalogue.reload();
            } else setTasks(index, [...course.tasks, ...unique.map(title => ({ title }))]);
            setTopicInput(old => ({ ...old, [index]: "" }));
        }, "Topic added");
    }
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const result = await request("put", "/study-plans/me/tracks", { ...draft, dailyMinutes: Number(draft.dailyMinutes) });
            const saved = result.tracks.find(t => t._id === draft._id || (t.curriculum === draft.curriculum && t.privateCurriculum === draft.privateCurriculum));
            setActive(saved?._id || ""); setDraft(null); plan.reload(); progress.reload();
        });
    }
    function deleteTrack() {
        const name = track.curriculum + (track.privateCurriculum ? " (private)" : "");
        if (!window.confirm(`Delete the ${name} study plan and its tasks? Your other plans and chapter progress will be kept. This cannot be undone.`)) return;
        action.run(async () => {
            await request("delete", `/study-plans/me/tracks/${track._id}`);
            setActive("");
            plan.reload();
        }, "Study plan deleted");
    }
    const done = task => task.chapterId ? progress.data?.some(p => p.chapterId === task.chapterId && p.completionStatus === "completed") : task.completed;
    function updateTask(task, patch) {
        action.run(async () => { await request("patch", `/study-plans/me/tasks/${task._id}`, patch); plan.reload(); progress.reload(); });
    }
    const tasks = track?.courses.flatMap(c => c.tasks.map(t => ({ ...t, courseName: c.name }))) || [];
    const completed = tasks.filter(done).length;
    const today = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);
    const days = track?.examDate ? Math.max(0, Math.ceil((Date.parse(track.examDate.slice(0,10)) - Date.parse(today)) / 86400000)) : null;
    // Keep a finite queue. Resume starts at the first unfinished task.
    function openSession(taskId) {
        const queue = tasks.map(t => ({ ...t, done: Boolean(done(t)) }));
        const selected = taskId ? queue.find(t => t._id === taskId) : null;
        const unfinished = queue.filter(t => !t.done);
        const sessionTasks = selected ? [selected, ...unfinished.filter(t => t._id !== selected._id)] : unfinished.length ? unfinished : queue;
        if (sessionTasks.length) {
            setSession({ curriculum: track.curriculum, tasks: sessionTasks.slice(0, 5) });
            onSessionChange?.(true);
        }
    }
    if (session && !checklist) return <StudySession curriculum={session.curriculum} initialTasks={session.tasks} onClose={() => { setSession(null); onSessionChange?.(false); plan.reload(); progress.reload(); }} onSaved={() => { plan.reload(); progress.reload(); }}/>;
    const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    return <>
        <Feedback action={action} error={plan.error || catalogue.error || progress.error}/>
        {!checklist && <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div><h2 className="font-semibold">Your personal study plans</h2><p className="text-sm text-slate-500">Choose once, then continue studying.</p></div>
                <Button disabled={action.busy} onClick={() => start(null)}>Add study plan</Button>
            </div>
            {!tracks.length && !draft && <p>Start by choosing an examination and the subjects you study.</p>}
        </Panel>}
        {draft && !checklist && <Panel>
            <form onSubmit={save} className="space-y-4">
                <h2 className="font-semibold">{draft._id ? "Edit study plan" : "Set up your study plan"}</h2>
                {!draft._id && <>
                    <Field label="Curriculum" options={opts([...main, "Other"])} value={main.includes(draft.curriculum) && !draft.privateCurriculum ? draft.curriculum : "Other"} onChange={v => {if (v) changeProgramme(v === "Other" ? "IELTS" : v);}}/>
                    {(!main.includes(draft.curriculum) || draft.privateCurriculum) && <>
                        <Field label="Other examination" options={opts([...other, "Custom"])} value={draft.privateCurriculum ? "Custom" : draft.curriculum} onChange={v => { if (v === "Custom") updateDraft({ curriculum: "", privateCurriculum: true, courses: [] }); else if (v) changeProgramme(v); }}/>
                        {draft.privateCurriculum && <Field label="Your examination name (private)" value={draft.curriculum} onChange={curriculum => updateDraft({ curriculum })} required/>}
                    </>}
                </>}
                {draft._id && <p>{draft.curriculum}{draft.privateCurriculum ? " · Private" : ""}</p>}
                <div className="grid gap-3 sm:grid-cols-2"><Field label="Exam date (optional)" type="date" value={draft.examDate} onChange={examDate => updateDraft({ examDate })}/><Field label="Daily study minutes" type="number" min="5" max="1440" value={draft.dailyMinutes} onChange={dailyMinutes => updateDraft({ dailyMinutes })} required/></div>
                {!draft.privateCurriculum && <><h3 className="font-semibold">Choose courses</h3><div className="grid gap-2 sm:grid-cols-2">{rows.map(row => <label key={row._id} className="rounded border p-2"><input type="checkbox" checked={draft.courses.some(c => normalize(c.name) === normalize(row.name))} onChange={() => selectCourse(row)}/> {row.name}{row.suggested && <small className="block text-slate-500">Community suggestion</small>}</label>)}</div><p className="text-xs text-slate-500">Starter choices and community suggestions are not exhaustive official syllabuses.</p><label className="block"><input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)}/> Share new course/topic names with other students in this curriculum (optional; never share personal information)</label></>}
                <div className="flex items-end gap-2"><div className="flex-1"><Field label="Add a missing course" value={courseName} onChange={setCourseName}/></div><Button disabled={!courseName.trim() || action.busy} onClick={addCourse}>Add</Button></div>
                {draft.courses.map((course,i) => {
                    const row = rows.find(r => r._id === course.catalogId);
                    const available = (row?.topics || []).filter(t => !course.tasks.some(x => normalize(x.title) === t.key));
                    return <div key={course.name} className="space-y-2 rounded border p-3">
                        <div className="flex justify-between"><strong>{course.name}</strong><button type="button" className="text-sm underline" onClick={() => updateDraft({ courses: draft.courses.filter((_,j) => i !== j) })}>Remove course</button></div>
                        {course.tasks.map(t => <label className="block" key={t.title}><input type="checkbox" checked onChange={() => setTasks(i, course.tasks.filter(x => x.title !== t.title))}/> {t.title}</label>)}
                        {available.map(t => <label className="block" key={t._id}><input type="checkbox" checked={false} onChange={() => setTasks(i, [...course.tasks, { title: t.name }])}/> {t.name}{t.suggested ? " (suggested)" : ""}</label>)}
                        <div className="flex items-end gap-2"><div className="flex-1"><Area label="Add study tasks (one topic per line)" value={topicInput[i] || ""} onChange={v => setTopicInput(old => ({ ...old, [i]: v }))}/></div><Button disabled={action.busy || !(topicInput[i] || "").trim()} onClick={() => addTopic(course,i)}>Add</Button></div>
                    </div>;
                })}
                <div className="flex gap-2"><Button type="submit" loading={action.busy} disabled={!draft.curriculum.trim() || !draft.courses.length}>Save study plan</Button><Button onClick={() => setDraft(null)}>Cancel</Button></div>
            </form>
        </Panel>}
        {!draft && track && <Panel>
            <Field label="Study plan" options={tracks.map(t => ({ value: t._id, label: t.curriculum + (t.privateCurriculum ? " (private)" : "") }))} value={track._id} onChange={setActive} disabled={action.busy}/>
            <div className="flex flex-wrap justify-between gap-3"><div><strong className="text-2xl">{completed}/{tasks.length}</strong><p>Tasks completed</p></div><div><strong className="text-2xl">{days ?? "—"}</strong><p>Days until exam</p></div><div><strong className="text-2xl">{track.dailyMinutes}</strong><p>Daily study minutes</p></div></div>
            <div className="flex justify-between text-sm"><span>Plan progress</span><strong>{percent}%</strong></div>
            <div className="m3-progress" role="progressbar" aria-label="Study plan completion" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{width: `${percent}%`}}/></div>
            {tasks.length > 0 && completed === tasks.length ? <p className="font-semibold text-emerald-700">✓ All planned tasks completed!</p> : days > 0 && <p>Suggested pace: {Math.ceil((tasks.length-completed)/days)} unfinished task(s) per day.</p>}
            {!checklist && tasks.length > 0 && <Button disabled={action.busy || !progress.data} onClick={() => openSession()}>{completed === tasks.length ? "Review again" : "Continue studying →"}</Button>}
            {track.courses.map(course => <div key={course._id} className="space-y-2 border-t pt-3"><h3 className="font-semibold">{course.name}</h3>
                {!course.tasks.length && <p className="text-sm text-slate-500">No topics yet. Edit the plan to add topics.</p>}
                {course.tasks.map(task => <div className="flex flex-wrap items-center justify-between gap-2" key={task._id}>
                    <label><input type="checkbox" checked={Boolean(done(task))} disabled={action.busy || (task.chapterId && !progress.data)} onChange={e => updateTask(task, { completed: e.target.checked })}/> {task.title} {done(task) && <span className="text-sm font-semibold text-emerald-700">✓ Completed</span>}</label>
                    <div className="flex items-center gap-2">{!checklist && <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100" disabled={action.busy || !progress.data} onClick={() => openSession(task._id)}>{done(task) ? "Review" : "Study →"}</button>}<MasteryButtons value={task.rating} disabled={action.busy} onChange={rating => updateTask(task, { rating })}/></div>
                </div>)}
            </div>)}
            {!checklist && <div className="flex flex-wrap items-center gap-4">
                <Button disabled={action.busy} onClick={() => start(track)}>Edit plan</Button>
                <button type="button" className="font-semibold text-red-700 hover:underline disabled:opacity-50" disabled={action.busy} onClick={deleteTrack}>Delete plan</button>
            </div>}
        </Panel>}
        {checklist && !track && <Panel><Link className="primary-link" to="/study-plan">Set up a personal study plan</Link></Panel>}
    </>;
}
