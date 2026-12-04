// Show completed attempts and answer explanations.

import { Link, useParams } from "react-router";
import {
    Page,
    Panel,
    useData,
    Feedback,
    hasMember,
    Button,
    useAction,
    request,
    Alert,
} from "../module1Shared";

export function ExamHistory() {
    const list = useData("/exam-attempts");
    return (
        <Page title="Exam results & review">
            <Feedback error={list.error} />
            {(list.data || []).map((a) => (
                <Panel key={a._id}>
                    <h2 className="font-semibold">{a.title}</h2>
                    <p>
                        {a.status.replaceAll("_", " ")} ·{" "}
                        {a.score == null
                            ? "Not submitted"
                            : `${a.score} / ${a.maxScore}`}
                    </p>
                    <Link
                        className="primary-link"
                        to={
                            a.status === "in_progress"
                                ? `/mock-exams/${a._id}`
                                : `/exam-results/${a._id}`
                        }
                    >
                        {a.status === "in_progress"
                            ? "Resume"
                            : "View explanation"}
                    </Link>
                </Panel>
            ))}
            {list.data?.length === 0 && <p>No exam results yet.</p>}
        </Page>
    );
}

export function ExamReview() {
    const { id } = useParams();
    const result = useData(`/exam-attempts/${id}/result`);
    const a = result.data;
    const action = useAction();
    return (
        <Page title="Instant scoring & answer review">
            <Feedback error={result.error} action={action} />
            {a && (
                <>
                    <Panel>
                        <h2 className="text-3xl font-bold text-brand-700">
                            {a.score} / {a.maxScore}
                        </h2>
                        <div className="grid gap-2 sm:grid-cols-4">
                            <span>Correct: {a.correctCount}</span>
                            <span>Wrong: {a.incorrectCount}</span>
                            <span>Skipped: {a.unansweredCount}</span>
                            <span>Focus changes: {a.blurCount}</span>
                        </div>
                        <p>
                            Penalty per wrong answer:{" "}
                            {a.markingRules.negativeMark} · {a.status}
                        </p>
                        <Alert
                            message={focusWarningText(a.focusWarningLevel)}
                        />
                    </Panel>
                    {a.questionSnapshots.map((q, i) => {
                        const answer = a.answers.find(
                            (x) => x.questionId === q.questionId,
                        )?.selectedOptionKey;
                        return (
                            <Panel key={q.questionId}>
                                <h2 className="font-semibold">
                                    {i + 1}. {q.stem}
                                </h2>
                                {q.diagrams?.map((d, j) => (
                                    <img
                                        key={j}
                                        src={d.url}
                                        alt={d.caption || "Question diagram"}
                                        className="max-h-48"
                                    />
                                ))}
                                {q.options.map((o) => (
                                    <p
                                        key={o.key}
                                        className={
                                            o.key === q.correctOptionKey
                                                ? "text-green-700 font-semibold"
                                                : o.key === answer
                                                  ? "text-red-700"
                                                  : ""
                                        }
                                    >
                                        {o.key}. {o.text}
                                    </p>
                                ))}
                                <p>
                                    Your answer: {answer || "Skipped"} · Correct
                                    answer: {q.correctOptionKey}
                                </p>
                                <p className="whitespace-pre-wrap">
                                    {q.explanation ||
                                        "No explanation supplied."}
                                </p>
                                <p className="text-sm text-slate-500">
                                    Chapter: {q.chapterName}
                                </p>
                                {hasMember(3) && (
                                    <Button
                                        disabled={action.busy}
                                        onClick={() =>
                                            action.run(
                                                () =>
                                                    request(
                                                        "post",
                                                        "/bookmarks",
                                                        {
                                                            targetType:
                                                                "question",
                                                            targetId:
                                                                q.questionId,
                                                        },
                                                    ),
                                                "Bookmarked",
                                            )
                                        }
                                    >
                                        Bookmark question
                                    </Button>
                                )}
                                {hasMember(4) && (
                                    <Link
                                        className="ml-3 text-brand-700 underline"
                                        to={`/report-content?targetType=question&targetId=${q.questionId}&targetVersion=${q.version}`}
                                    >
                                        Report an error
                                    </Link>
                                )}
                            </Panel>
                        );
                    })}
                </>
            )}
            <Link className="primary-link" to="/exam-results">
                All results
            </Link>
        </Page>
    );
}

function focusWarningText(level) {
    if (level === "severe")
        return "Severe warning: 5 or more focus changes detected.";
    if (level === "warning")
        return "Warning: 3 or more focus changes detected.";
    return "";
}
