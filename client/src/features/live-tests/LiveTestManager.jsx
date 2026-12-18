// Staff page: verified educators build live model test drafts by hand-picking questions
// from the published MCQ bank; administrators schedule them (which freezes the paper for
// the whole country and queues reminders) or cancel them.

import { useState } from "react";
import { Link } from "react-router";
import { Page, Panel, Field, Area, AcademicPicker, useData, useAction, Feedback, Button, request, get, query, options, useAuth } from "../module1Shared";
import { dhakaTime, minutes, PHASE_TEXT, PHASE_STYLE } from "./liveTestUtils";

const DHAKA_OFFSET = 6 * 3600 * 1000;

// The start time field is always Bangladesh time (UTC+6, no daylight saving).
const toDhakaInput = iso => new Date(new Date(iso).getTime() + DHAKA_OFFSET).toISOString().slice(0, 16);
const fromDhakaInput = value => new Date(value + ":00+06:00").toISOString();

const EMPTY = {
    title: "",
    description: "",
    startsAt: "",
    minutes: "25",
    lateMinutes: "10",
    negativeMark: "0",
    premiumOnly: false
};

// Pick questions from the published MCQ bank and set their order on the paper.
function QuestionPicker({ subjectId, selected, onChange }) {
    const [chapterId, setChapter] = useState("");
    const [q, setQ] = useState("");
    const bank = useData(subjectId ? query("/live-tests/manage/question-bank", { subjectId, chapterId, q }) : null);
    const chapters = useData(subjectId ? query("/chapters", { subjectId }) : null);
    const picked = new Set(selected.map(item => item._id));

    const add = item => onChange([...selected, item]);
    const remove = itemId => onChange(selected.filter(item => item._id !== itemId));
    const move = (index, step) => {
        const next = [...selected];
        [next[index], next[index + step]] = [next[index + step], next[index]];
        onChange(next);
    };
    const addAll = () => onChange([...selected, ...(bank.data || []).filter(item => !picked.has(item._id))].slice(0, 100));

    if (!subjectId)
        return <p className="text-sm text-slate-500">Choose a subject to see its published MCQs.</p>;

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
                <h3 className="font-semibold">Question bank</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Chapter filter" value={chapterId} onChange={setChapter} options={options((chapters.data || []).filter(row => row.subjectId === subjectId))} />
                    <Field label="Search question text" value={q} onChange={setQ} placeholder="e.g. momentum" />
                </div>
                <Feedback error={bank.error} />
                <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>{bank.data ? `${bank.data.length} published MCQs` : "Loading…"}</span>
                    {bank.data?.some(item => !picked.has(item._id)) && (
                        <button type="button" className="font-semibold text-brand-700" onClick={addAll}>Add all shown</button>
                    )}
                </div>
                <div className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
                    {(bank.data || []).map(item => (
                        <div key={item._id} className="rounded-lg border border-slate-200 p-3 text-sm">
                            <p className="text-xs text-slate-500">{item.chapterName} · {item.difficulty}{item.hasDiagram ? " · diagram" : ""}</p>
                            <p className="font-medium">{item.stem}</p>
                            <p className="text-slate-600">
                                {item.options.map(o => `${o.key}. ${o.text}`).join("   ")}
                                <span className="ml-2 font-semibold text-green-700">Answer: {item.correctOptionKey}</span>
                            </p>
                            <div className="mt-2">
                                {picked.has(item._id)
                                    ? <button type="button" className="font-semibold text-red-700" onClick={() => remove(item._id)}>Remove</button>
                                    : <button type="button" className="font-semibold text-brand-700" disabled={selected.length >= 100} onClick={() => add(item)}>+ Add to paper</button>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-3">
                <h3 className="font-semibold">Paper ({selected.length} {selected.length === 1 ? "question" : "questions"}, max 100)</h3>
                <p className="text-xs text-slate-500">Every student gets these questions. The order is shuffled for each student to make copying harder.</p>
                {selected.length === 0 && <p className="text-sm text-slate-500">No questions picked yet.</p>}
                <ol className="max-h-[36rem] space-y-2 overflow-y-auto pr-1">
                    {selected.map((item, index) => (
                        <li key={item._id} className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                            <span className="font-semibold text-brand-700">{index + 1}.</span>
                            <div className="flex-1">
                                <p>{item.stem}</p>
                                <p className="text-xs text-slate-500">{item.chapterName}</p>
                            </div>
                            <div className="flex gap-2 text-xs font-semibold">
                                <button type="button" disabled={index === 0} className="disabled:opacity-30" onClick={() => move(index, -1)} aria-label="Move up">↑</button>
                                <button type="button" disabled={index === selected.length - 1} className="disabled:opacity-30" onClick={() => move(index, 1)} aria-label="Move down">↓</button>
                                <button type="button" className="text-red-700" onClick={() => remove(item._id)} aria-label="Remove">✕</button>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}

export default function LiveTestManager() {
    const { user } = useAuth();
    const admin = user.role === "admin";
    const list = useData("/live-tests/manage");
    const action = useAction();
    const [editing, setEditing] = useState(null);
    const [subjectId, setSubject] = useState("");
    const [form, setForm] = useState(EMPTY);
    const [questions, setQuestions] = useState([]);
    const set = key => value => setForm(previous => ({ ...previous, [key]: value }));

    function reset() {
        setEditing(null);
        setSubject("");
        setForm(EMPTY);
        setQuestions([]);
    }

    function edit(test) {
        action.run(async () => {
            const detail = await get(`/live-tests/manage/${test._id}`);
            setQuestions(detail.questions);
        }, "Draft loaded");
        setEditing(test._id);
        setSubject(test.subjectId?._id || test.subjectId);
        setForm({
            title: test.title,
            description: test.description || "",
            startsAt: toDhakaInput(test.startsAt),
            minutes: String(minutes(test.durationSeconds)),
            lateMinutes: String(minutes(test.lateEntrySeconds)),
            negativeMark: String(test.negativeMark),
            premiumOnly: test.premiumOnly
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const body = {
                subjectId,
                questionIds: questions.map(item => item._id),
                title: form.title,
                description: form.description,
                startsAt: fromDhakaInput(form.startsAt),
                durationSeconds: Number(form.minutes) * 60,
                lateEntrySeconds: Number(form.lateMinutes) * 60,
                negativeMark: Number(form.negativeMark),
                premiumOnly: form.premiumOnly
            };
            if (editing)
                await request("patch", `/live-tests/manage/${editing}`, body);
            else
                await request("post", "/live-tests/manage", body);
            reset();
            list.reload();
        }, editing ? "Draft updated" : "Draft saved");
    }

    function schedule(test) {
        if (!window.confirm(`Schedule "${test.title}"? The paper is frozen and every eligible student gets a reminder.`)) return;
        action.run(async () => {
            await request("post", `/live-tests/manage/${test._id}/schedule`);
            list.reload();
        }, "Test scheduled and reminders queued");
    }

    function cancel(test) {
        if (!window.confirm(`Cancel "${test.title}"?`)) return;
        action.run(async () => {
            await request("post", `/live-tests/manage/${test._id}/cancel`);
            list.reload();
        }, "Test cancelled");
    }

    const mine = test => admin || (test.createdBy?._id || test.createdBy) === user._id;

    return (
        <Page title={admin ? "Live model tests (scheduling)" : "Live model test drafts"}>
            <Panel>
                <h2 className="text-xl font-semibold">{editing ? "Edit draft" : "New live model test"}</h2>
                <p className="text-sm text-slate-600">
                    {admin
                        ? "Pick the questions, save a draft, then schedule it. Scheduling freezes the paper and notifies every eligible student."
                        : "Pick the questions and save a draft. An administrator schedules it, which freezes the paper and notifies students."}
                </p>
                <form onSubmit={save} className="space-y-4">
                    <AcademicPicker
                        subjectId={subjectId}
                        onSubject={value => {
                            if (value !== subjectId) setQuestions([]);
                            setSubject(value);
                        }}
                        showChapter={false}
                    />
                    <Field label="Title" value={form.title} onChange={set("title")} placeholder="Grand HSC Model Test – Physics 1st Paper" maxLength={150} />
                    <Area label="Instructions for students (optional)" value={form.description} onChange={set("description")} />
                    <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="Start time (Bangladesh time)" type="datetime-local" value={form.startsAt} onChange={set("startsAt")} required />
                        <Field label="Duration (minutes)" type="number" min="1" max="180" value={form.minutes} onChange={set("minutes")} required />
                        <Field label="Late entry allowed (minutes)" type="number" min="0" max="60" value={form.lateMinutes} onChange={set("lateMinutes")} required />
                        <Field
                            label="Penalty per wrong answer"
                            value={form.negativeMark}
                            onChange={set("negativeMark")}
                            options={[0, 0.25, 0.5, 1].map(v => ({ value: String(v), label: String(v) }))}
                            required
                        />
                        <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium">
                            <input type="checkbox" checked={form.premiumOnly} onChange={e => set("premiumOnly")(e.target.checked)} />
                            Premium students only
                        </label>
                    </div>
                    <QuestionPicker key={subjectId} subjectId={subjectId} selected={questions} onChange={setQuestions} />
                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" loading={action.busy} disabled={!questions.length}>{editing ? "Update draft" : "Save draft"}</Button>
                        {editing && <Button className="bg-slate-400 hover:bg-slate-500" onClick={reset}>Cancel edit</Button>}
                    </div>
                </form>
            </Panel>

            <Feedback action={action} error={list.error} />

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{admin ? "All live tests" : "Your live tests"}</h2>
                {(list.data || []).map(test => (
                    <Panel key={test._id}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h3 className="font-semibold">{test.title}</h3>
                                <p className="text-sm text-slate-500">
                                    {test.subjectId?.name} · {dhakaTime(test.startsAt)} · {minutes(test.durationSeconds)} min ·{" "}
                                    {test.questionCount} MCQs{test.premiumOnly ? " · Premium" : ""}
                                    {admin && test.createdBy?.name ? ` · by ${test.createdBy.name}` : ""}
                                </p>
                                {test.phase === "results" && (
                                    <p className="text-sm text-slate-600">
                                        {test.participantCount} participants · highest {test.highestScore} · average {test.averageScore}
                                    </p>
                                )}
                            </div>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${PHASE_STYLE[test.phase]}`}>{PHASE_TEXT[test.phase]}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            {test.phase === "draft" && mine(test) && (
                                <Button className="bg-slate-600 hover:bg-slate-700" onClick={() => edit(test)}>{admin ? "Review / edit" : "Edit"}</Button>
                            )}
                            {test.phase === "draft" && admin && <Button loading={action.busy} onClick={() => schedule(test)}>Schedule</Button>}
                            {["draft", "upcoming"].includes(test.phase) && mine(test) && (
                                <Button className="bg-red-700 hover:bg-red-800" loading={action.busy} onClick={() => cancel(test)}>Cancel test</Button>
                            )}
                            {["live", "closed", "results"].includes(test.phase) && (
                                <Link className="font-semibold text-brand-700" to={`/live-tests/${test._id}/ranking`}>View ranking →</Link>
                            )}
                        </div>
                    </Panel>
                ))}
                {list.data?.length === 0 && <Panel><p>No live tests yet.</p></Panel>}
            </section>
        </Page>
    );
}
