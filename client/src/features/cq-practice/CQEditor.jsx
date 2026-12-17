// Verified educators write board-format CQs; administrators approve or reject them.

import { useState } from "react";
import {
    Page,
    Panel,
    Field,
    Area,
    AcademicPicker,
    useData,
    useAction,
    Feedback,
    Button,
    useAuth,
    request,
    query,
    choices
} from "../module1Shared";

const PARTS = [
    { label: "ক", level: "জ্ঞান (Knowledge)", marks: 1 },
    { label: "খ", level: "অনুধাবন (Comprehension)", marks: 2 },
    { label: "গ", level: "প্রয়োগ (Application)", marks: 3 },
    { label: "ঘ", level: "উচ্চতর দক্ষতা (Higher-order skills)", marks: 4 }
];
const STATUSES = ["draft", "pending", "published", "rejected", "archived"];
const emptyParts = () => PARTS.map(() => ({ prompt: "", modelAnswer: "" }));

export default function CQEditor() {
    const { user } = useAuth();
    const admin = user.role === "admin";
    const [status, setStatus] = useState(admin ? "pending" : "");
    const [q, setQ] = useState("");
    const list = useData(query("/cq/manage", { status, q }));
    const action = useAction();

    // Form state; editing holds the question being changed, or null for a new one.
    const [editing, setEditing] = useState(null);
    const [subjectId, setSubject] = useState("");
    const [chapterId, setChapter] = useState("");
    const [stem, setStem] = useState("");
    const [difficulty, setDifficulty] = useState("medium");
    const [parts, setParts] = useState(emptyParts);

    function reset() {
        setEditing(null);
        setSubject("");
        setChapter("");
        setStem("");
        setDifficulty("medium");
        setParts(emptyParts());
    }

    function edit(item) {
        setEditing(item);
        setSubject(item.chapterId?.subjectId || "");
        setChapter(item.chapterId?._id || "");
        setStem(item.stem);
        setDifficulty(item.difficulty || "medium");
        setParts(PARTS.map((_, i) => ({
            prompt: item.cqParts[i]?.prompt || "",
            modelAnswer: item.cqParts[i]?.modelAnswer || ""
        })));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const setPart = (i, field, value) =>
        setParts(prev => prev.map((p, j) => (j === i ? { ...p, [field]: value } : p)));

    function save(nextStatus) {
        action.run(async () => {
            const data = { chapterId, stem, difficulty, cqParts: parts, status: nextStatus };
            if (editing)
                await request("patch", `/cq/manage/${editing._id}`, { ...data, version: editing.version });
            else
                await request("post", "/cq/manage", data);
            reset();
            list.reload();
        }, nextStatus === "draft" ? "Draft saved" : "Submitted for approval");
    }

    function reviewItem(item, decision) {
        action.run(async () => {
            await request("post", `/cq/manage/${item._id}/review`, { status: decision, version: item.version });
            list.reload();
        }, decision === "published" ? "Question published" : "Question rejected");
    }

    return (
        <Page title={admin ? "CQ approvals" : "CQ question bank"}>
            <Panel>
                <h2 className="text-xl font-semibold">{editing ? "Edit creative question" : "New creative question"}</h2>
                <AcademicPicker
                    subjectId={subjectId}
                    chapterId={chapterId}
                    onSubject={setSubject}
                    onChapter={setChapter}
                    chapterRequired
                />
                <Area label="উদ্দীপক (Stimulus)" value={stem} onChange={setStem} required />
                {PARTS.map((part, i) => (
                    <div key={part.label} className="rounded-lg border border-slate-200 p-4 space-y-3">
                        <p className="font-semibold">
                            {part.label}. {part.level} · {part.marks} {part.marks === 1 ? "mark" : "marks"}
                        </p>
                        <Field label="Question" value={parts[i].prompt} onChange={v => setPart(i, "prompt", v)} required />
                        <Area label="Model standard answer" value={parts[i].modelAnswer} onChange={v => setPart(i, "modelAnswer", v)} required />
                    </div>
                ))}
                <Field
                    label="Difficulty"
                    value={difficulty}
                    onChange={setDifficulty}
                    options={choices(["easy", "medium", "hard"])}
                />
                <Feedback action={action} />
                <div className="flex flex-wrap gap-3">
                    <Button className="bg-slate-600 hover:bg-slate-700" loading={action.busy} onClick={() => save("draft")}>
                        Save draft
                    </Button>
                    <Button loading={action.busy} onClick={() => save("pending")}>
                        Submit for approval
                    </Button>
                    {editing && (
                        <Button className="bg-slate-400 hover:bg-slate-500" onClick={reset}>
                            Cancel edit
                        </Button>
                    )}
                </div>
            </Panel>

            <Panel>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Status" value={status} onChange={setStatus} options={choices(STATUSES)} />
                    <Field label="Search stimulus" value={q} onChange={setQ} />
                </div>
            </Panel>
            <Feedback error={list.error} />
            {(list.data || []).map(item => (
                <Panel key={item._id}>
                    <p className="text-sm text-slate-500">
                        {item.chapterId?.name} · {item.status} · v{item.version}
                        {admin && item.createdBy?.name ? ` · by ${item.createdBy.name}` : ""}
                    </p>
                    <p className="whitespace-pre-line">{item.stem}</p>
                    <ol className="list-none space-y-2 text-sm">
                        {item.cqParts.map((part, i) => (
                            <li key={part.key}>
                                <span className="font-semibold">{PARTS[i]?.label}.</span> {part.prompt} ({part.marks})
                                <span className="block text-slate-600">Model answer: {part.modelAnswer}</span>
                            </li>
                        ))}
                    </ol>
                    <div className="flex flex-wrap gap-3">
                        {(admin || item.createdBy?._id === user._id || item.createdBy === user._id) && (
                            <Button className="bg-slate-600 hover:bg-slate-700" onClick={() => edit(item)}>Edit</Button>
                        )}
                        {admin && item.status === "pending" && (
                            <>
                                <Button loading={action.busy} onClick={() => reviewItem(item, "published")}>Publish</Button>
                                <Button className="bg-red-700 hover:bg-red-800" loading={action.busy} onClick={() => reviewItem(item, "rejected")}>
                                    Reject
                                </Button>
                            </>
                        )}
                    </div>
                </Panel>
            ))}
            {list.data?.length === 0 && <p>No creative questions found.</p>}
        </Page>
    );
}
