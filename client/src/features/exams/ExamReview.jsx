// Show completed attempts and answer explanations.

import { Link, useParams } from "react-router";
import { Check, X } from "lucide-react";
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
import AttemptRow from "./AttemptRow";

export function ExamHistory() {
    const list = useData("/exam-attempts");
    return (
        <Page title="Exam results & review">
            <Feedback error={list.error} />
            {list.data?.length > 0 && (
                <Panel>
                    <ul className="-my-3 divide-y">
                        {list.data.map((a) => (
                            <AttemptRow key={a._id} attempt={a} showScore />
                        ))}
                    </ul>
                </Panel>
            )}
            {list.data?.length === 0 && (
                <Panel>
                    <p className="text-slate-600">No exam results yet.</p>
                </Panel>
            )}
        </Page>
    );
}

export function ExamReview() {
    const { id } = useParams();
    const result = useData(`/exam-attempts/${id}/result`);
    const a = result.data;
    const action = useAction();

    // Bookmark one question of this exam
    function bookmark(questionId) {
        action.run(
            () =>
                request("post", "/bookmarks", {
                    targetType: "question",
                    targetId: questionId,
                }),
            "Bookmarked",
        );
    }

    return (
        <Page title="Instant scoring & answer review">
            {a && (
                <>
                    <Panel>
                        <div className="grid items-center gap-5 md:grid-cols-[180px_minmax(0,1fr)]">
                            <div>
                                <p className="text-sm text-slate-600">Score</p>
                                <p className="text-4xl font-bold text-brand-700">
                                    {a.score}
                                    <span className="text-2xl text-slate-500">
                                        {" "}
                                        / {a.maxScore}
                                    </span>
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <ResultTile
                                    label="Correct"
                                    value={a.correctCount}
                                    style="bg-green-50 text-green-800"
                                />
                                <ResultTile
                                    label="Wrong"
                                    value={a.incorrectCount}
                                    style="bg-red-50 text-red-800"
                                />
                                <ResultTile
                                    label="Skipped"
                                    value={a.unansweredCount}
                                    style="bg-slate-100 text-slate-700"
                                />
                                <ResultTile
                                    label="Focus changes"
                                    value={a.blurCount}
                                    style="bg-slate-100 text-slate-700"
                                />
                            </div>
                        </div>
                        <p className="text-sm text-slate-600">
                            Penalty per wrong answer:{" "}
                            {a.markingRules.negativeMark} · Status: {a.status}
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
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-sm font-semibold text-brand-700">
                                        Question {i + 1}
                                    </p>
                                    <ResultBadge
                                        answer={answer}
                                        correct={q.correctOptionKey}
                                    />
                                </div>
                                <h2 className="leading-relaxed font-semibold tracking-normal">
                                    {q.stem}
                                </h2>
                                {q.diagrams?.map((d, j) => (
                                    <img
                                        key={j}
                                        src={d.url}
                                        alt={d.caption || "Question diagram"}
                                        className="max-h-48"
                                    />
                                ))}
                                <ul className="grid gap-2 sm:grid-cols-2">
                                    {q.options.map((o) => (
                                        <ReviewOption
                                            key={o.key}
                                            option={o}
                                            isCorrect={
                                                o.key === q.correctOptionKey
                                            }
                                            isChosen={o.key === answer}
                                        />
                                    ))}
                                </ul>
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-sm font-semibold">
                                        Explanation
                                    </p>
                                    <p className="mt-1 leading-relaxed whitespace-pre-wrap">
                                        {q.explanation ||
                                            "No explanation supplied."}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm text-slate-600">
                                        Chapter: {q.chapterName}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-4">
                                        {hasMember(4) && (
                                            <Link
                                                className="text-sm font-semibold text-brand-700 hover:underline"
                                                to={`/report-content?targetType=question&targetId=${q.questionId}&targetVersion=${q.version}`}
                                            >
                                                Report an error
                                            </Link>
                                        )}
                                        {hasMember(3) && (
                                            <Button
                                                variant="secondary"
                                                disabled={action.busy}
                                                onClick={() =>
                                                    bookmark(q.questionId)
                                                }
                                            >
                                                Bookmark question
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Panel>
                        );
                    })}
                </>
            )}
            <div className="sticky bottom-4 z-10 empty:hidden">
                <Feedback error={result.error} action={action} />
            </div>
            <Link className="primary-link" to="/exam-results">
                All results
            </Link>
        </Page>
    );
}

// Small coloured box with one number of the result
function ResultTile({ label, value, style }) {
    return (
        <div className={"rounded-xl px-4 py-3 " + style}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm">{label}</p>
        </div>
    );
}

// Label beside the question number: Correct, Wrong or Skipped
function ResultBadge({ answer, correct }) {
    let text = "Wrong";
    let style = "bg-red-100 text-red-800";

    if (!answer) {
        text = "Skipped";
        style = "bg-slate-100 text-slate-700";
    } else if (answer === correct) {
        text = "Correct";
        style = "bg-green-100 text-green-800";
    }

    return (
        <span
            className={"rounded-full px-3 py-1 text-xs font-semibold " + style}
        >
            {text}
        </span>
    );
}

// One answer option: green when correct, red when it was a wrong choice
function ReviewOption({ option, isCorrect, isChosen }) {
    let style = "";
    if (isCorrect) style = "border-green-600 bg-green-50 text-green-800";
    else if (isChosen) style = "border-red-400 bg-red-50 text-red-800";

    return (
        <li
            className={
                "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 " +
                style
            }
        >
            <span className={isCorrect || isChosen ? "font-semibold" : ""}>
                {option.key}. {option.text}
            </span>
            {(isCorrect || isChosen) && (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold">
                    {isCorrect ? <Check size={16} /> : <X size={16} />}
                    {isChosen ? "Your answer" : "Correct answer"}
                </span>
            )}
        </li>
    );
}

function focusWarningText(level) {
    if (level === "severe")
        return "Severe warning: 5 or more focus changes detected.";
    if (level === "warning")
        return "Warning: 3 or more focus changes detected.";
    return "";
}
