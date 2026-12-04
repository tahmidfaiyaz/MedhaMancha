// Configure a mock exam and answer timed questions.

import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router";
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
    get,
    Alert,
} from "../module1Shared";

export function MockExam() {
    // Store the selected subject ID for filtering.
    const [subjectId, setSubject] = useState("");
    // Store the selected chapter ID.
    const [chapterId, setChapter] = useState("");
    const [count, setCount] = useState("2");
    const [minutes, setMinutes] = useState("2");
    const [negative, setNegative] = useState("0.25");
    const action = useAction();
    const navigate = useNavigate();
    const attempts = useData("/exam-attempts");

    // Create the exam configuration, start an attempt and navigate to the timer.
    function start(e) {
        e.preventDefault();
        action.run(async () => {
            const exam = await request("post", "/exams", {
                subjectId,
                chapterIds: chapterId ? [chapterId] : [],
                questionCount: Number(count),
                durationSeconds: Number(minutes) * 60,
                negativeMark: Number(negative),
            });
            const attempt = await request("post", `/exams/${exam._id}/start`);
            navigate(`/mock-exams/${attempt._id}`);
        }, "Exam started");
    }
    return (
        <Page title="Timed mock exams">
            <Panel>
                <p className="text-sm text-slate-600">
                    Choose a subject and question count. Available questions are
                    drawn randomly from the published bank. Each correct answer
                    earns 1 mark.
                </p>
                <form onSubmit={start} className="space-y-4">
                    <AcademicPicker
                        subjectId={subjectId}
                        chapterId={chapterId}
                        onSubject={setSubject}
                        onChapter={setChapter}
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                        <Field
                            label="Questions"
                            type="number"
                            min="1"
                            max="30"
                            value={count}
                            onChange={setCount}
                            required
                        />
                        <Field
                            label="Minutes"
                            type="number"
                            min="1"
                            max="120"
                            value={minutes}
                            onChange={setMinutes}
                            required
                        />
                        <Field
                            label="Penalty per wrong answer"
                            options={[0, 0.25, 0.5, 1].map((value) => ({
                                value: String(value),
                                label: String(value),
                            }))}
                            value={negative}
                            onChange={setNegative}
                            required
                        />
                    </div>
                    <Button type="submit" loading={action.busy}>
                        Start exam
                    </Button>
                </form>
            </Panel>
            <Feedback action={action} error={attempts.error} />
            <Panel>
                <h2 className="font-semibold">Previous attempts</h2>
                {(attempts.data || []).map((a) => (
                    <div
                        key={a._id}
                        className="flex justify-between gap-3 border-t py-3"
                    >
                        <span>
                            {a.title} · {a.status.replaceAll("_", " ")}
                        </span>
                        <Link
                            className="text-brand-700 font-semibold"
                            to={
                                a.status === "in_progress"
                                    ? `/mock-exams/${a._id}`
                                    : `/exam-results/${a._id}`
                            }
                        >
                            {a.status === "in_progress" ? "Resume" : "Review"}
                        </Link>
                    </div>
                ))}
                {attempts.data?.length === 0 && <p>No attempts yet.</p>}
            </Panel>
        </Page>
    );
}

export function ExamSession() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [attempt, setAttempt] = useState(null);
    const [seconds, setSeconds] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const action = useAction();
    const actionRef = useRef(false);
    const submitting = useRef(false);

    // Load the saved attempt whenever its route ID changes.
    useEffect(() => {
        let active = true;
        get(`/exam-attempts/${id}`)
            .then((a) => {
                if (active) setAttempt(a);
            })
            .catch((error) => {
                if (active)
                    action.run(async () => {
                        throw error;
                    });
            });
        return () => {
            active = false;
        };
    }, [id]); // load only when attempt changes

    // Recompute the countdown using the server deadline, and clear the timer on cleanup.
    useEffect(() => {
        if (!attempt) return;
        if (attempt.status !== "in_progress") {
            navigate(`/exam-results/${id}`, { replace: true });
            return;
        }
        const tick = () =>
            setSeconds(
                Math.max(
                    0,
                    Math.ceil(
                        (new Date(attempt.deadlineAt).getTime() - Date.now()) /
                            1000,
                    ),
                ),
            );
        tick();
        const timer = setInterval(tick, 500);
        return () => clearInterval(timer);
    }, [attempt?.deadlineAt, attempt?.status, id, navigate]);

    // Record focus-change events while the exam is active.
    useEffect(() => {
        if (
            !attempt ||
            attempt.status !== "in_progress" ||
            !attempt.antiCheatEnabled
        )
            return;
        const onBlur = () => {
            request("post", `/exam-attempts/${id}/events`, { type: "blur" })
                .then((result) =>
                    setAttempt((previous) =>
                        previous
                            ? {
                                  ...previous,
                                  blurCount: Math.max(
                                      previous.blurCount,
                                      result.blurCount,
                                  ),
                              }
                            : previous,
                    ),
                )
                .catch(() => {});
        };
        window.addEventListener("blur", onBlur);
        return () => window.removeEventListener("blur", onBlur);
    }, [attempt?.status, attempt?.antiCheatEnabled, id]);

    // Finalize the current student’s attempt and return the result.
    async function submit() {
        if (submitting.current || actionRef.current) return;
        submitting.current = true;
        await action.run(async () => {
            await request("post", `/exam-attempts/${id}/submit`);
            navigate(`/exam-results/${id}`, { replace: true });
        }, "Exam evaluated");
        submitting.current = false;
    }

    // Request submission when the displayed time reaches zero.
    useEffect(() => {
        if (
            seconds === 0 &&
            attempt?.status === "in_progress" &&
            !action.busy &&
            !action.error
        )
            submit();
    }, [seconds, attempt?.status, action.busy, action.error]);

    // Save the selected answer on the server, then update the displayed attempt.
    async function save(questionId, selectedOptionKey) {
        if (actionRef.current || submitting.current) return;
        actionRef.current = true;
        await action.run(async () => {
            const updated = await request(
                "patch",
                `/exam-attempts/${id}/answers`,
                { questionId, selectedOptionKey },
            );
            setAttempt((previous) => ({
                ...updated,
                blurCount: Math.max(
                    previous?.blurCount || 0,
                    updated.blurCount,
                ),
            }));
        }, "Answer saved");
        actionRef.current = false;
    }

    function focusWarningText(level) {
        if (level === "severe")
            return "Severe warning: 5 or more focus changes detected.";
        if (level === "warning")
            return "Warning: 3 or more focus changes detected.";
        return "";
    }

    return (
        <Page title={attempt?.title || "Mock exam"}>
            <Feedback action={action} />
            {attempt && attempt.status === "in_progress" && (
                <>
                    <div className="sticky top-0 z-20 -mx-5 px-5 py-3">
                        <Panel>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <strong className="text-xl tabular-nums">
                                    Time left:{" "}
                                    {seconds === null
                                        ? "…"
                                        : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}
                                </strong>
                                <span>Focus changes: {attempt.blurCount}</span>
                            </div>
                            <p className="text-sm text-slate-500">
                                Switching windows is recorded as a warning. It
                                is not proof of cheating. Answers are saved
                                after selection.
                            </p>
                            <Alert
                                message={focusWarningText(
                                    attempt.focusWarningLevel,
                                )}
                            />
                        </Panel>
                    </div>

                    {(() => {
                        const questions = attempt.questionSnapshots;
                        const answeredCount = questions.filter((question) =>
                            attempt.answers.some(
                                (answer) =>
                                    answer.questionId === question.questionId &&
                                    answer.selectedOptionKey,
                            ),
                        ).length;
                        const progress = questions.length
                            ? (answeredCount / questions.length) * 100
                            : 0;
                        const question = questions[currentIndex];
                        const selected = question
                            ? attempt.answers.find(
                                  (answer) =>
                                      answer.questionId === question.questionId,
                              )?.selectedOptionKey
                            : null;

                        return (
                            <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
                                <Panel>
                                    <h2 className="font-semibold">
                                        Question navigator
                                    </h2>
                                    <div className="grid grid-cols-5 gap-2 lg:grid-cols-4">
                                        {questions.map((item, index) => {
                                            const answered =
                                                attempt.answers.some(
                                                    (answer) =>
                                                        answer.questionId ===
                                                            item.questionId &&
                                                        answer.selectedOptionKey,
                                                );
                                            const isCurrent =
                                                index === currentIndex;
                                            const className = isCurrent
                                                ? "border-brand-700 bg-brand-700 text-white"
                                                : answered
                                                  ? "border-green-500 bg-green-100 text-green-800"
                                                  : "border-slate-300 bg-slate-100 text-slate-700";
                                            return (
                                                <button
                                                    key={item.questionId}
                                                    type="button"
                                                    onClick={() =>
                                                        setCurrentIndex(index)
                                                    }
                                                    className={`rounded-lg border px-2 py-2 text-sm font-semibold ${className}`}
                                                    aria-label={`Go to question ${index + 1}${answered ? ", answered" : ""}`}
                                                >
                                                    {index + 1}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div>
                                        <div className="mb-2 flex justify-between text-sm">
                                            <span>Answered</span>
                                            <strong>
                                                {answeredCount} /{" "}
                                                {questions.length}
                                            </strong>
                                        </div>
                                        <div
                                            className="h-3 overflow-hidden rounded-full bg-slate-200"
                                            role="progressbar"
                                            aria-valuemin="0"
                                            aria-valuemax="100"
                                            aria-valuenow={Math.round(progress)}
                                        >
                                            <div
                                                className="h-full rounded-full bg-green-500 transition-all"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-xs text-slate-600">
                                        <p>
                                            <span className="mr-2 inline-block h-3 w-3 rounded bg-brand-700" />
                                            Current
                                        </p>
                                        <p>
                                            <span className="mr-2 inline-block h-3 w-3 rounded bg-green-200" />
                                            Answered
                                        </p>
                                        <p>
                                            <span className="mr-2 inline-block h-3 w-3 rounded bg-slate-200" />
                                            Unanswered
                                        </p>
                                    </div>
                                </Panel>

                                {question && (
                                    <Panel>
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-sm font-semibold text-brand-700">
                                                Question {currentIndex + 1} of{" "}
                                                {questions.length}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {selected
                                                    ? "Answered"
                                                    : "Unanswered"}
                                            </p>
                                        </div>
                                        <h2 className="font-semibold">
                                            {question.stem}
                                        </h2>
                                        {question.diagrams?.map(
                                            (diagram, index) => (
                                                <img
                                                    key={index}
                                                    src={diagram.url}
                                                    alt={
                                                        diagram.caption ||
                                                        "Question diagram"
                                                    }
                                                    className="max-h-48"
                                                />
                                            ),
                                        )}
                                        {question.options.map((option) => (
                                            <label
                                                key={option.key}
                                                className="block rounded border border-slate-200 p-3"
                                            >
                                                <input
                                                    type="radio"
                                                    name={question.questionId}
                                                    checked={
                                                        selected === option.key
                                                    }
                                                    disabled={
                                                        action.busy ||
                                                        seconds === 0
                                                    }
                                                    onChange={() =>
                                                        save(
                                                            question.questionId,
                                                            option.key,
                                                        )
                                                    }
                                                />{" "}
                                                {option.key}. {option.text}
                                            </label>
                                        ))}
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <Button
                                                disabled={
                                                    currentIndex === 0 ||
                                                    action.busy
                                                }
                                                onClick={() =>
                                                    setCurrentIndex(
                                                        (index) => index - 1,
                                                    )
                                                }
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                disabled={
                                                    currentIndex ===
                                                        questions.length - 1 ||
                                                    action.busy
                                                }
                                                onClick={() =>
                                                    setCurrentIndex(
                                                        (index) => index + 1,
                                                    )
                                                }
                                            >
                                                Next
                                            </Button>
                                        </div>
                                        <Button
                                            disabled={
                                                action.busy ||
                                                seconds === 0 ||
                                                !selected
                                            }
                                            onClick={() =>
                                                save(question.questionId, null)
                                            }
                                        >
                                            Clear answer
                                        </Button>
                                    </Panel>
                                )}
                            </div>
                        );
                    })()}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-500">
                            If the connection fails, return to this page and
                            submit again.
                        </p>
                        <Button
                            loading={action.busy}
                            onClick={() => {
                                if (
                                    seconds === 0 ||
                                    window.confirm("Submit this exam now?")
                                )
                                    submit();
                            }}
                        >
                            Submit exam
                        </Button>
                    </div>
                </>
            )}
        </Page>
    );
}
