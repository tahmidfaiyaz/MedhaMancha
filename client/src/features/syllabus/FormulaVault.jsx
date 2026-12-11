// Find formulas and manage or approve formula records.

import { useState } from "react";
import { useSearchParams } from "react-router";
import RevisionReader from "./RevisionReader";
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
    query
} from "../module1Shared";

const categories = choices(["formula", "equation", "grammar_rule"]);

export default function FormulaVault() {
    const { user } = useAuth();
    const staff = user.role !== "student";
    const [params] = useSearchParams();
    const [reading, setReading] = useState(null);
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState(params.get("subjectId") || "");
    // Store the selected chapter ID.
    const [chapterId, setChapter] = useState(params.get("chapterId") || "");
    // Store the selected subtopic ID.
    const [subtopicId, setSubtopic] = useState("");
    const [category, setCategory] = useState("");
    const [q, setQ] = useState("");
    const [title, setTitle] = useState("");
    const [expression, setExpression] = useState("");
    const [description, setDescription] = useState("");
    // Track the record being edited; null means a new record.
    const [editing, setEditing] = useState("");
    const chapter = useData(chapterId ? `/chapters/${chapterId}` : null);
    const list = useData(query("/formulas", {
        subjectId,
        chapterId,
        category,
        q,
        mine: staff ? 1 : ""
    }));
    const action = useAction();

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            await request(editing ? "patch" : "post", "/formulas" + (editing ? "/" + editing : ""), {
                chapterId,
                subtopicId,
                category: category || "formula",
                title,
                expression,
                format: "plain_text",
                description
            });
            setEditing("");
            setTitle("");
            setExpression("");
            setDescription("");
            list.reload();
        }, "Submitted for approval");
    }
    return <Page title="Formula quick-vault">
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
            <Field
                label="Category"
                options={categories}
                value={category}
                onChange={setCategory}
            />
            <Field
                label="Search formula"
                value={q}
                onChange={setQ}
            />
        </Panel>
        <Feedback action={action} error={list.error || chapter.error} />
        {staff && <Panel>
            <h2 className="font-semibold">{editing ? "Edit formula" : "Add formula"}</h2>
            <form onSubmit={save} className="space-y-3">
                <Field
                    label="Subtopic (optional)"
                    options={options(chapter.data?.subtopics)}
                    value={subtopicId}
                    onChange={setSubtopic}
                />
                <Field
                    label="Title"
                    value={title}
                    onChange={setTitle}
                    required
                />
                <Area
                    label="Formula / equation / grammar rule"
                    value={expression}
                    onChange={setExpression}
                    required
                />
                <Area
                    label="Explanation"
                    value={description}
                    onChange={setDescription}
                />
                <Button
                    type="submit"
                    loading={action.busy}
                    disabled={!chapterId}
                >Submit</Button>
            </form>
        </Panel>}
        {!staff && !reading && <Panel><Button disabled={!list.data?.length} onClick={() => setReading(list.data || [])}>Start quick revision</Button></Panel>}
        {!staff && reading && <RevisionReader formulas={reading} onClose={() => setReading(null)}/>}
        {!reading && (list.data || []).map(item => <Panel key={item._id}>
            <h2 className="font-semibold">{item.title}</h2>
            <p className="text-sm text-slate-500">{item.chapterId?.name} · {item.category} · {item.status}</p>
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-4 text-lg">{item.expression}</pre>
            <p>{item.description}</p>
            <div className="flex flex-wrap gap-2">
                {!staff && <Button disabled={action.busy} onClick={() => action.run(() => request("post", "/bookmarks", {
                    targetType: "formula",
                    targetId: item._id
                }), "Bookmarked")}>Bookmark</Button>}
                {staff && <Button onClick={() => {
                    setEditing(item._id);
                    setSubject(item.chapterId.subjectId);
                    setChapter(item.chapterId._id);
                    setSubtopic(item.subtopicId || "");
                    setCategory(item.category);
                    setTitle(item.title);
                    setExpression(item.expression);
                    setDescription(item.description);
                }}>Edit</Button>}
                {user.role === "admin" && item.status === "pending" && ["published", "rejected"].map(status => <Button
                    key={status}
                    disabled={action.busy}
                    onClick={() => action.run(async () => {
                        await request("patch", `/formulas/${item._id}`, { status });
                        list.reload();
                    })}
                >{status === "published" ? "Approve" : "Reject"}</Button>)}
            </div>
        </Panel>)}
        {list.data?.length === 0 && <p>No matching formulas.</p>}
    </Page>;
}
