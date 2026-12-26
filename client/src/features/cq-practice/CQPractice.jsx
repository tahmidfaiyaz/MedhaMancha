// Browse board-standard Creative Questions, start a practice and see past self-evaluations.

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    Page,
    Panel,
    Field,
    AcademicPicker,
    useData,
    useAction,
    Feedback,
    Button,
    request,
    query
} from "../module1Shared";

const STATUS_TEXT = {
    in_progress: "Writing answers",
    submitted: "Waiting for your self-score",
    evaluated: "Self-evaluated"
};

export default function CQPractice() {
    const navigate = useNavigate();
    const [subjectId, setSubject] = useState("");
    const [chapterId, setChapter] = useState("");
    const [q, setQ] = useState("");
    const questions = useData(query("/cq/questions", { subjectId, chapterId, q }));
    const history = useData("/cq/attempts");
    const action = useAction();

    // Create (or resume) an attempt and open it.
    function start(questionId) {
        action.run(async () => {
            const attempt = await request("post", `/cq/questions/${questionId}/attempts`);
            navigate(`/cq-practice/attempts/${attempt._id}`);
        }, "Opening practice…");
    }

    return (
        <Page title="CQ self-evaluation guide">
            <Panel>
                <p className="text-slate-600">
                    Write your answers to a board-standard Creative Question (ক জ্ঞান, খ অনুধাবন, গ প্রয়োগ,
                    ঘ উচ্চতর দক্ষতা), then compare them with the model answer and score yourself using the
                    official marks-distribution criteria.
                </p>
                <AcademicPicker
                    subjectId={subjectId}
                    chapterId={chapterId}
                    onSubject={setSubject}
                    onChapter={setChapter}
                />
                <Field label="Search stimulus text" value={q} onChange={setQ} placeholder="e.g. trolley, rational" />
            </Panel>

            <Feedback error={questions.error} action={action} />

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">Creative questions</h2>
                {(questions.data || []).map(item => (
                    <Panel key={item._id}>
                        <p className="text-sm text-slate-500">
                            {item.chapterId?.chapterNumber ? `Chapter ${item.chapterId.chapterNumber}: ` : ""}
                            {item.chapterId?.name} · {item.difficulty}
                        </p>
                        <p className="whitespace-pre-line">{item.stem}</p>
                        <ol className="list-none space-y-1 text-sm text-slate-700">
                            {item.cqParts.map((part, i) => (
                                <li key={part.key}>
                                    <span className="font-semibold">{"কখগঘ"[i]}.</span> {part.prompt}{" "}
                                    <span className="text-slate-500">({part.marks})</span>
                                </li>
                            ))}
                        </ol>
                        <Button loading={action.busy} onClick={() => start(item._id)}>
                            Practise this CQ
                        </Button>
                    </Panel>
                ))}
                {questions.data?.length === 0 && <p>No creative questions match these filters yet.</p>}
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">My CQ attempts</h2>
                <Feedback error={history.error} />
                {(history.data || []).map(a => (
                    <Panel key={a._id}>
                        <p className="text-sm text-slate-500">
                            {a.snapshot?.subjectName} · {a.snapshot?.chapterName} ·{" "}
                            {new Date(a.createdAt).toLocaleDateString()}
                        </p>
                        <p className="line-clamp-2">{a.snapshot?.stem}</p>
                        <p className="font-medium">
                            {STATUS_TEXT[a.status]}
                            {a.status === "evaluated" && ` · ${a.totalScore} / ${a.maxScore} (${a.percentage}%, ${a.grade})`}
                        </p>
                        <Link className="primary-link" to={`/cq-practice/attempts/${a._id}`}>
                            {a.status === "in_progress" ? "Continue writing" : a.status === "submitted" ? "Score yourself" : "Review"}
                        </Link>
                    </Panel>
                ))}
                {history.data?.length === 0 && <p>You have not practised any CQs yet.</p>}
            </section>
        </Page>
    );
}
