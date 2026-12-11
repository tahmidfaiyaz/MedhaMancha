// Find and save resources to the current student’s private collection.

import { useState } from "react";
import {
    Page,
    Panel,
    Field,
    Area,
    choices,
    options,
    query,
    useData,
    useAction,
    Feedback,
    Button,
    request,
    hasMember,
    openPdf
} from "../module1Shared";

export default function Bookmarks() {
    const [filter, setFilter] = useState("");
    const [type, setType] = useState("question");
    const [q, setQ] = useState("");
    const [targetId, setTargetId] = useState("");
    const [note, setNote] = useState("");
    const list = useData("/bookmarks");
    const targets = useData(query("/bookmarks/targets", {
        targetType: type,
        q
    }));
    const action = useAction();

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            await request("post", "/bookmarks", {
                targetType: type,
                targetId,
                personalNote: note
            });
            setTargetId("");
            setNote("");
            list.reload();
        });
    }
    return <Page title="My bookmarks">
        <details className="rounded-xl border bg-white p-4"><summary className="cursor-pointer font-semibold">Add bookmark manually (optional)</summary>
        <Panel>
            <form className="space-y-4" onSubmit={save}>
                <Field
                    label="Content type"
                    options={choices(["question", "formula", "studyMaterial"])}
                    value={type}
                    onChange={v => {
                        setType(v);
                        setTargetId("");
                    }}
                    required
                />
                <Field
                    label="Search content"
                    value={q}
                    onChange={v => {
                        setQ(v);
                        setTargetId("");
                    }}
                />
                <Field
                    label="Item"
                    options={options(targets.data)}
                    value={targetId}
                    onChange={setTargetId}
                    required
                />
                <Area
                    label="Personal note"
                    value={note}
                    onChange={setNote}
                />
                <Button loading={action.busy} type="submit">Save bookmark</Button>
            </form>
        </Panel></details>
        <Panel><Field label="Filter saved bookmarks" options={choices(["question", "formula", "studyMaterial"])} value={filter} onChange={setFilter}/></Panel>
        <Feedback action={action} error={list.error || targets.error} />
        {(list.data || []).filter(item => !filter || item.targetType === filter).map(item => <Panel key={item._id}>
            <h2 className="font-semibold">{item.title}</h2>
            <p className="text-sm text-slate-500">{item.targetType}</p>
            <p>{item.personalNote}</p>
            {item.target && <>
                <p className="whitespace-pre-wrap">{item.target.expression || item.target.description || item.target.explanation}</p>
                {item.targetType === "question" && <p>Correct option: {item.target.correctOptionKey || "See explanation"}</p>}
                {item.targetType === "studyMaterial" && hasMember(1) && <Button onClick={() => action.run(() => openPdf(`/study-materials/${item.targetId}/file`), "PDF opened")}>Open saved PDF</Button>}
            </>}
            <Button disabled={action.busy} onClick={() => action.run(async () => {
                await request("delete", `/bookmarks/${item._id}`);
                list.reload();
            }, "Removed")}>Remove</Button>
        </Panel>)}
        {list.data?.length === 0 && <p>No saved bookmarks.</p>}
    </Page>;
}
