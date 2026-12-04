// Propose corrections to material, review and apply approved revisions.

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
    Page,
    Panel,
    Field,
    Area,
    options,
    useData,
    useAction,
    Feedback,
    useAuth,
    Button,
    request,
    readFile,
    openPdf
} from "../module1Shared";

export default function MaterialRevisions() {
    const { user } = useAuth();
    const [params] = useSearchParams();
    const [materialId, setMaterial] = useState(params.get("materialId") || "");
    const [reportId, setReport] = useState(params.get("reportId") || "");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [note, setNote] = useState("");
    const [file, setFile] = useState(null);
    const materials = useData("/material-revisions/materials");
    const revisions = useData("/material-revisions");
    const action = useAction();
    const selected = materials.data?.find(item => item._id === materialId);
    useEffect(() => {
        if (selected) {
            setTitle(selected.title);
            setDescription(selected.description);
        }
    }, [selected]);

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const proposedChanges = {
                title,
                description
            };
            if (file)
                proposedChanges.fileUrl = await readFile(file, 2 * 1024 * 1024);
            await request("post", "/material-revisions", {
                materialId,
                ...(reportId ? { errorReportId: reportId } : {}),
                baseVersion: selected.version,
                proposedChanges,
                revisionNote: note
            });
            setNote("");
            setFile(null);
            e.target.reset();
            revisions.reload();
        }, "Revision proposed");
    }
    // Apply the authorized review or approval decision.
    function review(id, status) {
        action.run(async () => {
            await request("patch", `/material-revisions/${id}/review`, { status });
            revisions.reload();
        }, "Review saved");
    }
    // Apply an approved revision using a version guard and record the result.
    function apply(id) {
        action.run(async () => {
            await request("post", `/material-revisions/${id}/apply`);
            materials.reload();
            revisions.reload();
        }, "Revision applied");
    }
    return <Page title="Verified material revisions">
        <Feedback action={action} error={materials.error || revisions.error} />
        <Panel>
            <h2 className="font-semibold">Propose a revision</h2>
            <form className="space-y-4" onSubmit={save}>
                <Field
                    label="Published material"
                    options={options(materials.data)}
                    value={materialId}
                    onChange={v => {
                        setMaterial(v);
                        setReport("");
                    }}
                    required
                />
                {selected && <>
                    <p>Base version: {selected.version}</p>
                    <Button onClick={() => action.run(() => openPdf(`/study-materials/${selected._id}/file`), "Current PDF opened")}>Preview current PDF</Button>
                </>}
                {reportId && <p className="text-sm">Linked error report: {reportId}</p>}
                <Field
                    label="Revised title"
                    value={title}
                    onChange={setTitle}
                    required
                />
                <Area
                    label="Revised description"
                    value={description}
                    onChange={setDescription}
                />
                <label className="block">Replacement PDF (optional, max 2 MB)<input
                    className="form-input"
                    type="file"
                    accept="application/pdf"
                    onChange={e => setFile(e.target.files[0] || null)}
                /></label>
                <Area
                    label="Reason for revision"
                    value={note}
                    onChange={setNote}
                    required
                />
                <Button
                    type="submit"
                    loading={action.busy}
                    disabled={!selected}
                >Submit revision</Button>
            </form>
        </Panel>
        <Panel>
            <h2 className="font-bold">Revision history</h2>
            {(revisions.data || []).map(item => <article key={item._id} className="border-t pt-3 space-y-2">
                <p className="font-medium">{item.proposedChanges.title} · {item.status}</p>
                <p>{item.proposedChanges.description}</p>
                <Button onClick={() => action.run(() => openPdf(`/material-revisions/${item._id}/file`), "Replacement preview opened (if attached)")}>Preview replacement PDF (if attached)</Button>
                <p className="text-sm">Base version {item.baseVersion}{item.appliedVersion ? ` → ${item.appliedVersion}` : ""} · {item.revisionNote}</p>
                {user.role === "admin" && <div className="flex flex-wrap gap-2">
                    {item.status === "pending" && ["approved", "rejected"].map(status => <Button
                        key={status}
                        disabled={action.busy}
                        onClick={() => review(item._id, status)}
                    >{status === "approved" ? "Approve" : "Reject"}</Button>)}
                    {["approved", "applied"].includes(item.status) && <Button disabled={action.busy} onClick={() => apply(item._id)}>{item.status === "applied" ? "Reconcile linked report" : "Apply approved revision"}</Button>}
                </div>}
            </article>)}
            {revisions.data?.length === 0 && <p>No revisions yet.</p>}
        </Panel>
    </Page>;
}
