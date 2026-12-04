// Compose MCQs, preview answers, attach diagrams and manage approval.

import { useState } from "react";
import {
    Page,
    Panel,
    Field,
    Area,
    AcademicPicker,
    choices,
    options,
    useData,
    useAction,
    Feedback,
    useAuth,
    Button,
    request,
    get,
    query,
    readFile
} from "../module1Shared";

const keys = ["A", "B", "C", "D"];

const blank = () => ({
    stem: "",
    options: keys.map(key => ({
        key,
        text: ""
    })),
    correctOptionKey: "A",
    explanation: "",
    difficulty: "medium",
    status: "pending"
});

export default function QuestionEditor() {
    const { user } = useAuth();
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState("");
    // Store the selected chapter ID.
    const [chapterId, setChapter] = useState("");
    // Store the selected subtopic ID.
    const [subtopicId, setSubtopic] = useState("");
    const [status, setStatus] = useState("");
    const [q, setQ] = useState("");

    // Hold the current form values in React state.
    const [form, setForm] = useState(blank);
    // Track the record being edited; null means a new record.
    const [editing, setEditing] = useState(null);
    // Store the chosen image until it is uploaded.
    const [imageFile, setImage] = useState(null);
    // Store the diagram caption.
    const [caption, setCaption] = useState("");
    const chapter = useData(chapterId ? `/chapters/${chapterId}` : null);
    const list = useData(query("/questions", {
        subjectId,
        chapterId,
        status,
        q
    }));
    const action = useAction();

    // Update one property in the form without losing the other values.
    const set = (key, value) => setForm(old => ({
        ...old,
        [key]: value
    }));

    // Load the selected record into the edit form.
    function edit(item) {
        action.run(async () => {
            const data = await get(`/questions/${item._id}`);
            setSubject(item.chapterId.subjectId);
            setChapter(item.chapterId._id);
            setSubtopic(data.subtopicId || "");
            setEditing(data);
            setForm({
                stem: data.stem,
                options: data.options,
                correctOptionKey: data.correctOptionKey || "A",
                explanation: data.explanation,
                difficulty: data.difficulty,
                status: data.status === "draft" ? "draft" : "pending"
            });
        }, "Question loaded");
    }

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const payload = {
                ...form,
                chapterId,
                subtopicId,
                ...(editing ? { version: editing.version } : {})
            };
            const data = await request(editing ? "patch" : "post", "/questions" + (editing ? "/" + editing._id : ""), payload);
            setEditing(data);
            list.reload();
        }, "Question saved. Attach diagrams below if needed.");
    }

    // Read the chosen image, send it to the backend and refresh the question.
    function attach(e) {
        e.preventDefault();
        action.run(async () => {
            const dataUrl = await readFile(imageFile, 1024 * 1024);
            const data = await request("post", `/questions/${editing._id}/diagrams`, {
                version: editing.version,
                dataUrl,
                caption
            });
            setEditing(data);
            setImage(null);
            setCaption("");
            e.target.reset();
            list.reload();
        }, "Diagram uploaded");
    }
    return <Page title="Educator question editor">
        <Panel>
            <AcademicPicker
                subjectId={subjectId}
                chapterId={chapterId}
                onSubject={setSubject}
                onChapter={v => {
                    setChapter(v);
                    setSubtopic("");
                }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
                <Field
                    label="Filter status"
                    options={choices(["draft", "pending", "published", "rejected", "archived"])}
                    value={status}
                    onChange={setStatus}
                />
                <Field
                    label="Search questions"
                    value={q}
                    onChange={setQ}
                />
            </div>
        </Panel>
        <Feedback action={action} error={chapter.error || list.error} />
        <Panel>
            <h2 className="text-xl font-bold">{editing ? `Edit MCQ · version ${editing.version}` : "Compose MCQ"}</h2>
            <form className="space-y-4" onSubmit={save}>
                <Field
                    label="Subtopic (optional)"
                    options={options(chapter.data?.subtopics)}
                    value={subtopicId}
                    onChange={setSubtopic}
                />
                <Area
                    label="Question stem"
                    value={form.stem}
                    onChange={v => set("stem", v)}
                    required
                />
                <div className="flex flex-wrap gap-1">{["²", "³", "√", "π", "Δ", "θ", "±", "×", "÷", "→", "≤", "≥", "₁", "₂"].map(symbol => <button
                    type="button"
                    key={symbol}
                    className="rounded border px-3 py-1"
                    onClick={() => set("stem", form.stem + symbol)}
                >{symbol}</button>)}</div>
                {form.options.map((o, i) => <Field
                    key={o.key}
                    label={`Option ${o.key}`}
                    value={o.text}
                    onChange={v => set("options", form.options.map((item, j) => j === i ? {
                        ...item,
                        text: v
                    } : item))}
                    required
                />)}
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                        label="Correct option"
                        options={choices(keys)}
                        value={form.correctOptionKey}
                        onChange={v => set("correctOptionKey", v)}
                        required
                    />
                    <Field
                        label="Difficulty"
                        options={choices(["easy", "medium", "hard"])}
                        value={form.difficulty}
                        onChange={v => set("difficulty", v)}
                        required
                    />
                </div>
                <Area
                    label="Solution explanation (math symbols supported)"
                    value={form.explanation}
                    onChange={v => set("explanation", v)}
                />
                <Field
                    label="Save as"
                    options={choices(["draft", "pending"])}
                    value={form.status}
                    onChange={v => set("status", v)}
                    required
                />
                <Button
                    type="submit"
                    loading={action.busy}
                    disabled={!chapterId}
                >Save question</Button> <Button disabled={action.busy} onClick={() => {
                    setEditing(null);
                    setForm(blank());
                    setSubtopic("");
                }}>New question</Button>
            </form>
            <div className="rounded border bg-slate-50 p-4">
                <h3 className="font-semibold">Preview</h3>
                <p className="whitespace-pre-wrap">{form.stem || "Question text"}</p>
                {form.options.map(o => <p key={o.key}>{o.key}. {o.text}</p>)}
                <p className="whitespace-pre-wrap text-green-700">Answer: {form.correctOptionKey} · {form.explanation}</p>
            </div>
            {editing && <div className="border-t pt-4 space-y-3">
                <h3 className="font-semibold">Diagrams (up to 2, PNG/JPEG, 1 MB each)</h3>
                {editing.diagrams?.map((d, i) => <div key={i}>
                    <img
                        src={d.url}
                        alt={d.caption || "Diagram"}
                        className="max-h-48"
                    />
                    <Button disabled={action.busy} onClick={() => action.run(async () => {
                        setEditing(await request("delete", `/questions/${editing._id}/diagrams/${i}`, { version: editing.version }));
                        list.reload();
                    }, "Diagram removed")}>Remove diagram</Button>
                </div>)}
                {editing.diagrams?.length < 2 && <form onSubmit={attach} className="space-y-3">
                    <input
                        className="form-input"
                        type="file"
                        accept="image/png,image/jpeg"
                        required
                        onChange={e => setImage(e.target.files[0] || null)}
                    />
                    <Field
                        label="Caption"
                        value={caption}
                        onChange={setCaption}
                    />
                    <Button type="submit" loading={action.busy}>Attach diagram</Button>
                </form>}
            </div>}
        </Panel>
        <Panel>
            <h2 className="text-xl font-bold">Question bank</h2>
            {(list.data || []).map(item => <div key={item._id} className="border-t pt-3 space-y-2">
                <p className="font-medium">{item.stem}</p>
                <p className="text-sm text-slate-500">{item.chapterId?.name} · {item.status} · v{item.version}</p>
                <div className="flex flex-wrap gap-2">
                    <Button disabled={action.busy} onClick={() => edit(item)}>Edit / inspect</Button>
                    {user.role === "admin" && item.status === "pending" && ["published", "rejected"].map(s => <Button
                        key={s}
                        disabled={action.busy}
                        onClick={() => action.run(async () => {
                            const updated = await request("patch", `/questions/${item._id}`, {
                                status: s,
                                version: item.version
                            });
                            if (editing?._id === item._id)
                                setEditing(updated);
                            list.reload();
                        }, "Approval saved")}
                    >{s === "published" ? "Approve" : "Reject"}</Button>)}
                </div>
            </div>)}
            {list.data?.length === 0 && <p>No matching questions.</p>}
        </Panel>
    </Page>;
}
