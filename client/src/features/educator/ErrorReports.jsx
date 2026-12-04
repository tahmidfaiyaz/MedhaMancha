// Inspect and resolve or dismiss reported content errors.

import { useState } from "react";
import { Link } from "react-router";
import {
    Page,
    Panel,
    Field,
    Area,
    choices,
    useData,
    useAction,
    Feedback,
    Button,
    request,
    get,
    query,
    useAuth
} from "../module1Shared";

export default function ErrorReports() {
    const { user } = useAuth();
    const [status, setStatus] = useState("");
    const list = useData(query("/error-reports", { status }));
    const [detail, setDetail] = useState(null);
    const [note, setNote] = useState("");
    const [answer, setAnswer] = useState("A");
    const [stem, setStem] = useState("");
    const [explanation, setExplanation] = useState("");
    const action = useAction();
    function open(id) {
        action.run(async () => {
            const item = await get(`/error-reports/${id}`);
            setDetail(item);
            setNote("");
            setAnswer(item.target.correctOptionKey || "A");
            setStem(item.target.stem || "");
            setExplanation(item.target.explanation || "");
        }, "Report opened");
    }
    // Validate edits or approval and save the new version.
    function update(kind) {
        action.run(async () => {
            const body = kind === "resolve" ? {
                correctOptionKey: answer,
                stem,
                explanation,
                resolutionNote: note
            } : { resolutionNote: note };
            await request("patch", `/error-reports/${detail._id}/${kind}`, body);
            setDetail(await get(`/error-reports/${detail._id}`));
            list.reload();
        }, kind === "resolve" ? "Correction saved; admin approval required" : "Report updated");
    }
    const isOpen = detail && ["pending", "under_review"].includes(detail.status);
    return <Page title="Content quality audit">
        <Panel>
            <Field
                label="Report status"
                options={choices(["pending", "under_review", "resolved", "dismissed"])}
                value={status}
                onChange={setStatus}
            />
        </Panel>
        <Feedback action={action} error={list.error} />
        <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
                <h2 className="font-bold">Reports inbox</h2>
                {(list.data || []).map(item => <div key={item._id} className="border-t pt-3 space-y-2">
                    <p className="font-medium">{item.reason.replaceAll("_", " ")} · {item.targetType}</p>
                    <p>{item.description}</p>
                    <p className="text-sm text-slate-500">{item.status} · reported version {item.targetVersion}</p>
                    <Button disabled={action.busy} onClick={() => open(item._id)}>Inspect</Button>
                </div>)}
                {list.data?.length === 0 && <p>No reports found.</p>}
            </Panel>
            {detail && <Panel>
                <h2 className="font-bold">Report details</h2>
                <p>{detail.description}</p>
                <p>Reported version {detail.targetVersion} · Current version {detail.target.version} · {detail.status}</p>
                <p className="font-medium">{detail.target.stem || detail.target.title}</p>
                {detail.target.options?.map(o => <p key={o.key}>{o.key}. {o.text}</p>)}
                {detail.targetType === "question" && <p>Current correct option: {detail.target.correctOptionKey}</p>}
                {detail.resolutionNote && <p>Resolution: {detail.resolutionNote}</p>}
                {detail.previousAnswer && <p>Audit: {detail.previousAnswer} → {detail.correctedAnswer}</p>}
                {isOpen && <>
                    <Area
                        label="Resolution / review note"
                        value={note}
                        onChange={setNote}
                        required
                    />
                    {detail.status === "pending" && <Button disabled={action.busy} onClick={() => update("review")}>Mark under review</Button>}
                    {detail.targetType === "question" && <>
                        <Area
                            label="Corrected stem"
                            value={stem}
                            onChange={setStem}
                        />
                        <Field
                            label="Corrected answer"
                            options={choices(["A", "B", "C", "D"])}
                            value={answer}
                            onChange={setAnswer}
                            required
                        />
                        <Area
                            label="Corrected explanation"
                            value={explanation}
                            onChange={setExplanation}
                        />
                        <Button disabled={action.busy || !note.trim() || detail.target.version !== detail.targetVersion} onClick={() => update("resolve")}>Save correction</Button>
                        <p className="text-sm text-slate-500">A correction creates a new version and sends it to the admin for approval. Stale reports cannot overwrite a newer question.</p>
                    </>}
                    {detail.targetType === "studyMaterial" && <Link className="primary-link" to={`${user.role === "admin" ? "/admin" : "/educator"}/material-revisions?materialId=${detail.targetId}&reportId=${detail._id}`}>Propose material revision</Link>}
                    <Button disabled={action.busy || !note.trim()} onClick={() => update("dismiss")}>Dismiss report</Button>
                </>}
            </Panel>}
        </div>
    </Page>;
}
