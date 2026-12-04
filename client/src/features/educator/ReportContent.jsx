// Submit a report about a published question or note and see your reports.

import { useState } from "react";
import { useSearchParams } from "react-router";
import {
    Page,
    Panel,
    Field,
    Area,
    choices,
    options,
    useData,
    useAction,
    Feedback,
    Button,
    request,
    query
} from "../module1Shared";

export default function ReportContent() {
    const [params] = useSearchParams();
    const [type, setType] = useState(params.get("targetType") === "studyMaterial" ? "studyMaterial" : "question");
    const [q, setQ] = useState("");
    const [targetId, setTarget] = useState(params.get("targetId") || "");
    const [reason, setReason] = useState("incorrect_answer");
    const [description, setDescription] = useState("");
    const [initialVersion, setInitialVersion] = useState(params.get("targetVersion") ? Number(params.get("targetVersion")) : null);
    const targets = useData(query("/error-reports/targets", {
        targetType: type,
        q
    }));
    const reports = useData("/error-reports");
    const action = useAction();

    // Send the current form values to the backend and refresh the displayed records.
    function save(e) {
        e.preventDefault();
        action.run(async () => {
            const version = initialVersion || targets.data?.find(x => x._id === targetId)?.version;
            await request("post", "/error-reports", {
                targetType: type,
                targetId,
                ...(version ? { targetVersion: version } : {}),
                reason,
                description
            });
            setDescription("");
            setTarget("");
            setInitialVersion(null);
            reports.reload();
        }, "Error report sent");
    }
    const rows = [...(targets.data || [])];
    if (targetId && !rows.some(x => x._id === targetId))
        rows.unshift({
            _id: targetId,
            title: "Selected content from previous page"
        });
    return <Page title="Report a content error">
        <Panel>
            <form className="space-y-4" onSubmit={save}>
                <Field
                    label="Content type"
                    options={choices(["question", "studyMaterial"])}
                    value={type}
                    onChange={v => {
                        setType(v);
                        setTarget("");
                        setInitialVersion(null);
                    }}
                    required
                />
                <Field
                    label="Search"
                    value={q}
                    onChange={setQ}
                />
                <Field
                    label="Content"
                    options={options(rows)}
                    value={targetId}
                    onChange={v => {
                        setTarget(v);
                        setInitialVersion(null);
                    }}
                    required
                />
                <Field
                    label="Reason"
                    options={choices(["incorrect_answer", "typo", "ambiguous", "outdated_material", "other"])}
                    value={reason}
                    onChange={setReason}
                    required
                />
                <Area
                    label="Describe the issue"
                    value={description}
                    onChange={setDescription}
                    required
                />
                <Button type="submit" loading={action.busy}>Send report</Button>
            </form>
        </Panel>
        <Feedback action={action} error={reports.error || targets.error} />
        <Panel>
            <h2 className="font-semibold">My reports</h2>
            {(reports.data || []).map(item => <article key={item._id} className="border-t pt-3">
                <p className="font-medium">{item.reason.replaceAll("_", " ")} · {item.status.replaceAll("_", " ")}</p>
                <p>{item.description}</p>
                {item.resolutionNote && <p className="text-brand-700">Response: {item.resolutionNote}</p>}
            </article>)}
            {reports.data?.length === 0 && <p>No reports yet.</p>}
        </Panel>
    </Page>;
}
