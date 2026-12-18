// Student page: sit a live model test against the common server deadline, then review it
// once the window has closed for everyone.

import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { Page, Panel, useAction, Feedback, Button, request, get, Alert } from "../module1Shared";
import { dhakaTime, useServerNow, countdown, ordinal } from "./liveTestUtils";

const FOCUS_TEXT = {
    warning: "Warning: 3 or more window switches recorded.",
    severe: "Severe warning: 5 or more window switches recorded."
};

// Questions with the student's answer, the key and the explanation (after the window closes).
function Review({ attempt }) {
    const chosen = questionId => attempt.answers.find(a => a.questionId === questionId)?.selectedOptionKey;
    return (
        <section className="space-y-3">
            <h2 className="text-xl font-semibold">Answer review</h2>
            {attempt.questionSnapshots.map((q, index) => {
                const mine = chosen(q.questionId);
                const verdict = !mine ? "Skipped" : mine === q.correctOptionKey ? "Correct" : "Wrong";
                const tone = !mine ? "text-slate-500" : mine === q.correctOptionKey ? "text-green-700" : "text-red-700";
                return (
                    <Panel key={q.questionId}>
                        <div className="flex justify-between gap-3 text-sm">
                            <span className="text-slate-500">Question {index + 1} · {q.chapterName}</span>
                            <strong className={tone}>{verdict}</strong>
                        </div>
                        <p className="font-semibold">{q.stem}</p>
                        <ul className="space-y-1">
                            {q.options.map(option => (
                                <li
                                    key={option.key}
                                    className={`rounded border p-2 ${option.key === q.correctOptionKey
                                        ? "border-green-300 bg-green-50"
                                        : option.key === mine ? "border-red-300 bg-red-50" : "border-slate-200"}`}
                                >
                                    {option.key}. {option.text}
                                    {option.key === mine && <span className="ml-2 text-xs text-slate-500">(your answer)</span>}
                                </li>
                            ))}
                        </ul>
                        {q.explanation && <p className="text-sm text-slate-600">{q.explanation}</p>}
                    </Panel>
                );
            })}
        </section>
    );
}

export default function LiveTestSession() {
    const { id } = useParams();
    const [attempt, setAttempt] = useState(null);
    const [current, setCurrent] = useState(0);
    const action = useAction();
    const saving = useRef(false);
    const now = useServerNow(attempt?.serverTime);

    useEffect(() => {
        let active = true;
        get(`/live-tests/attempts/${id}`)
            .then(a => { if (active) setAttempt(a); })
            .catch(error => { if (active) action.run(async () => { throw error; }); });
        return () => { active = false; };
    }, [id]);

    const active = attempt?.status === "in_progress";
    const msLeft = attempt ? new Date(attempt.deadlineAt).getTime() - now : null;
    const timeUp = active && msLeft !== null && msLeft <= 0;

    // At the common deadline the server closes the attempt; reload to show that.
    useEffect(() => {
        if (!timeUp) return;
        const timer = setTimeout(() => get(`/live-tests/attempts/${id}`).then(setAttempt).catch(() => {}), 1500);
        return () => clearTimeout(timer);
    }, [timeUp, id]);

    // After submitting, reload once the window closes so the score and review appear.
    const windowLeft = attempt ? new Date(attempt.liveTest.endsAt).getTime() - now : null;
    const waitingForClose = Boolean(attempt) && !active && !attempt.revealed;
    const windowClosed = windowLeft !== null && windowLeft <= 0;
    useEffect(() => {
        if (!waitingForClose || !windowClosed) return;
        const timer = setTimeout(() => get(`/live-tests/attempts/${id}`).then(setAttempt).catch(() => {}), 3000);
        return () => clearTimeout(timer);
    }, [waitingForClose, windowClosed, id]);

    // Record window switches while the test is active.
    useEffect(() => {
        if (!active || !attempt.antiCheatEnabled) return;
        const onBlur = () => {
            request("post", `/live-tests/attempts/${id}/events`, { type: "blur" })
                .then(result => setAttempt(previous => previous && {
                    ...previous,
                    blurCount: Math.max(previous.blurCount, result.blurCount),
                    focusWarningLevel: result.focusWarningLevel
                }))
                .catch(() => {});
        };
        window.addEventListener("blur", onBlur);
        return () => window.removeEventListener("blur", onBlur);
    }, [active, attempt?.antiCheatEnabled, id]);

    async function save(questionId, selectedOptionKey) {
        if (saving.current) return;
        saving.current = true;
        await action.run(async () => {
            const updated = await request("patch", `/live-tests/attempts/${id}/answers`, { questionId, selectedOptionKey });
            setAttempt(previous => ({ ...updated, blurCount: Math.max(previous?.blurCount || 0, updated.blurCount) }));
        }, "Answer saved");
        saving.current = false;
    }

    function submit() {
        if (!window.confirm("Submit your answers now? You cannot change them afterwards.")) return;
        action.run(async () => {
            setAttempt(await request("post", `/live-tests/attempts/${id}/submit`));
        }, "Answers submitted");
    }

    if (!attempt)
        return <Page title="Live model test"><Feedback action={action} /></Page>;

    const questions = attempt.questionSnapshots;
    const question = questions[current];
    const selectedFor = questionId => attempt.answers.find(a => a.questionId === questionId)?.selectedOptionKey;
    const answered = questions.filter(q => selectedFor(q.questionId)).length;

    return (
        <Page title={attempt.title}>
            <Feedback action={action} />

            {active && (
                <>
                    <div className="sticky top-0 z-20 -mx-5 px-5 py-3">
                        <Panel>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <strong className="text-xl tabular-nums">Time left: {countdown(msLeft)}</strong>
                                <span>Answered {answered} / {questions.length}</span>
                                <span>Window switches: {attempt.blurCount}</span>
                            </div>
                            <p className="text-sm text-slate-500">
                                Every student stops at {dhakaTime(attempt.deadlineAt)}. Answers save as you pick them.
                                Window switches are recorded as warnings, not as proof of cheating.
                            </p>
                            <Alert message={FOCUS_TEXT[attempt.focusWarningLevel]} />
                        </Panel>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
                        <Panel>
                            <h2 className="font-semibold">Questions</h2>
                            <div className="grid grid-cols-5 gap-2 lg:grid-cols-4">
                                {questions.map((q, index) => (
                                    <button
                                        key={q.questionId}
                                        type="button"
                                        onClick={() => setCurrent(index)}
                                        aria-label={`Go to question ${index + 1}${selectedFor(q.questionId) ? ", answered" : ""}`}
                                        className={`rounded-lg border px-2 py-2 text-sm font-semibold ${index === current
                                            ? "border-brand-700 bg-brand-700 text-white"
                                            : selectedFor(q.questionId)
                                                ? "border-green-500 bg-green-100 text-green-800"
                                                : "border-slate-300 bg-slate-100 text-slate-700"}`}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
                            </div>
                        </Panel>

                        {question && (
                            <Panel>
                                <p className="text-sm font-semibold text-brand-700">Question {current + 1} of {questions.length}</p>
                                <h2 className="font-semibold">{question.stem}</h2>
                                {question.diagrams?.map((diagram, index) => (
                                    <img key={index} src={diagram.url} alt={diagram.caption || "Question diagram"} className="max-h-48" />
                                ))}
                                {question.options.map(option => (
                                    <label key={option.key} className="block rounded border border-slate-200 p-3">
                                        <input
                                            type="radio"
                                            name={question.questionId}
                                            checked={selectedFor(question.questionId) === option.key}
                                            disabled={action.busy || timeUp}
                                            onChange={() => save(question.questionId, option.key)}
                                        />{" "}
                                        {option.key}. {option.text}
                                    </label>
                                ))}
                                <div className="flex flex-wrap justify-between gap-3">
                                    <Button disabled={current === 0} onClick={() => setCurrent(i => i - 1)}>Previous</Button>
                                    <Button
                                        className="bg-slate-600 hover:bg-slate-700"
                                        disabled={action.busy || timeUp || !selectedFor(question.questionId)}
                                        onClick={() => save(question.questionId, null)}
                                    >
                                        Clear answer
                                    </Button>
                                    <Button disabled={current === questions.length - 1} onClick={() => setCurrent(i => i + 1)}>Next</Button>
                                </div>
                            </Panel>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-500">If your connection drops, reopen this page before the deadline to continue.</p>
                        <Button loading={action.busy} disabled={timeUp} onClick={submit}>Submit answers</Button>
                    </div>
                </>
            )}

            {!active && !attempt.revealed && (
                <Panel>
                    <h2 className="text-xl font-semibold">
                        {attempt.status === "expired" ? "Time is up. Your saved answers were submitted." : "Your answers are submitted."}
                    </h2>
                    <p className="text-slate-600">
                        Scores, answer keys and ranks are hidden until every student has finished. The window closes at{" "}
                        {dhakaTime(attempt.liveTest.endsAt)}
                        {windowLeft > 0 ? ` (in ${countdown(windowLeft)})` : ""}.
                    </p>
                    <Link className="font-semibold text-brand-700" to="/live-tests">Back to live model tests</Link>
                </Panel>
            )}

            {!active && attempt.revealed && (
                <>
                    <Panel>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-xl font-semibold">Score: {attempt.score} / {attempt.maxScore}</h2>
                            {attempt.nationalRank && (
                                <span className="text-slate-700">
                                    {ordinal(attempt.nationalRank)} of {attempt.nationalParticipants} nationwide · {attempt.percentile} percentile
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-600">
                            Correct {attempt.correctCount} · Wrong {attempt.incorrectCount} · Skipped {attempt.unansweredCount} · Accuracy {attempt.accuracy}%
                        </p>
                        {attempt.liveTest.resultsPublishedAt
                            ? <Link className="font-semibold text-brand-700" to={`/live-tests/${attempt.liveTest._id}/ranking`}>View nationwide and board ranking →</Link>
                            : <p className="text-sm text-slate-500">Ranks are being calculated. Refresh in a minute.</p>}
                    </Panel>
                    <Review attempt={attempt} />
                </>
            )}
        </Page>
    );
}
