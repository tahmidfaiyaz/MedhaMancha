// Track chapter completion and subtopic mastery.

import { useState } from "react";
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
    const chapters = useData(subjectId ? query("/chapters", { subjectId }) : null);
    const progress = useData("/chapter-progress");
    const action = useAction();
    // Validate edits or approval and save the new version.
    function update(id, patch) {
        action.run(async () => {
            await request("patch", `/chapter-progress/${id}`, patch);
            progress.reload();
        });
    }
    return <Page title="Syllabus checklist">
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
            const p = progress.data?.find(row => row.chapterId === c._id);
            return <Panel key={c._id}>
                <h2 className="font-semibold">{c.chapterNumber}. {c.name}</h2>
                <Field
                    label="Chapter completion"
                    options={choices(["not_started", "in_progress", "completed"])}
                    value={p?.completionStatus || "not_started"}
                    disabled={action.busy}
                    onChange={completionStatus => update(c._id, { completionStatus })}
                />
                {c.subtopics.map(s => <Field
                    key={s._id}
                    label={s.name}
                    options={choices(["weak", "reviewed", "mastered"])}
                    value={p?.subtopicProgress.find(x => x.subtopicId === s._id)?.masteryStatus || ""}
                    disabled={action.busy}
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
                />)}
            </Panel>;
        })}
        {!subjectId && <p>Select a subject to view its chapters.</p>}
    </Page>;
}
