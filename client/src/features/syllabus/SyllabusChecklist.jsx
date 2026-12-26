// Track chapter completion and subtopic mastery.

import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import PersonalTracks, { MasteryButtons } from "../study-planner/PersonalTracks";
import {
    Page,
    Panel,
    Field,
    AcademicPicker,
    choices,
    query,
    useData,
    useAction,
    Feedback,
    request
} from "../module1Shared";

export default function SyllabusChecklist() {
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState("");
    // Store the selected chapter ID.
    const [chapterId, setChapter] = useState("");
    const [params] = useSearchParams();
    const linked = useData(params.get("chapterId") ? `/chapters/${params.get("chapterId")}` : null);
    useEffect(() => { if (linked.data) { setSubject(linked.data.subjectId); setChapter(linked.data._id); } }, [linked.data]);
    const chapters = useData(subjectId ? query("/chapters", { subjectId }) : null);
    const progress = useData("/chapter-progress");
    const action = useAction();
    const [savedProgress, setSavedProgress] = useState({});
    // Validate edits or approval and save the new version.
    function update(id, patch) {
        action.run(async () => {
            const saved = await request("patch", `/chapter-progress/${id}`, patch);
            setSavedProgress(old => ({ ...old, [id]: saved }));
            progress.reload();
        });
    }
    return <Page title="Syllabus checklist">
        <details className="rounded-xl border bg-white p-4"><summary className="cursor-pointer font-semibold">My personal study tasks</summary><PersonalTracks checklist/></details>
        <Panel>
            <AcademicPicker
                subjectId={subjectId}
                chapterId={chapterId}
                onSubject={setSubject}
                onChapter={setChapter}
            />
        </Panel>
        <Feedback action={action} error={chapters.error || progress.error} />
        {(chapters.data || []).filter(c => c.subjectId === subjectId && (!chapterId || c._id === chapterId)).map(c => {
            const p = savedProgress[c._id] || progress.data?.find(row => row.chapterId === c._id);
            return <Panel key={c._id}>
                <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{c.chapterNumber}. {c.name}</h2>{p?.completionStatus === "completed" && <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">✓ Completed</span>}</div>
                <Field
                    label="Chapter completion"
                    options={choices(["not_started", "in_progress", "completed"])}
                    value={p?.completionStatus || "not_started"}
                    disabled={action.busy || !progress.data}
                    onChange={completionStatus => update(c._id, { completionStatus })}
                />
                <Link className="primary-link" to={`/formula-vault?chapterId=${c._id}&subjectId=${c.subjectId}`}>Revise chapter formulas</Link>
                <p className="text-sm text-slate-500">Formulas read: {p?.reviewedFormulaIds?.length || 0}</p>
                {c.subtopics.map(s => <div className="flex flex-wrap items-center justify-between gap-2 border-t py-2" key={s._id}><span>{s.name}</span><MasteryButtons
                    value={p?.subtopicProgress.find(x => x.subtopicId === s._id)?.masteryStatus || ""}
                    disabled={action.busy || !progress.data}
                    onChange={masteryStatus => {
                        if (!masteryStatus)
                            return;
                        const old = p?.subtopicProgress || [];
                        update(c._id, {
                            subtopicProgress: [
                                ...old.filter(x => x.subtopicId !== s._id),
                                {
                                    subtopicId: s._id,
                                    masteryStatus
                                }
                            ]
                        });
                    }}
                /></div>)}
            </Panel>;
        })}
        {!subjectId && <p>Select a subject to view its chapters.</p>}
    </Page>;
}
