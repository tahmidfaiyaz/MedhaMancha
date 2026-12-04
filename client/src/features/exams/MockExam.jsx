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
                    <Panel>
                        <div className="flex flex-wrap justify-between gap-3">
                            <strong className="text-xl tabular-nums">
                                Time left:{" "}
                                {seconds === null
                                    ? "…"
                                    : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}
                            </strong>
                            <span>Focus changes: {attempt.blurCount}</span>
                        </div>
                        <p className="text-sm text-slate-500">
                            Switching windows is recorded as a warning. It is
                            not proof of cheating. Answers are saved after
                            selection.
                        </p>
                        <Alert
                            message={focusWarningText(
                                attempt.focusWarningLevel,
                            )}
                        />
                    </Panel>
                    {attempt.questionSnapshots.map((question, i) => {
                        const selected = attempt.answers.find(
                            (a) => a.questionId === question.questionId,
                        )?.selectedOptionKey;
                        return (
                            <Panel key={question.questionId}>
                                <h2 className="font-semibold">
                                    {i + 1}. {question.stem}
                                </h2>
                                {question.diagrams?.map((d, index) => (
                                    <img
                                        key={index}
                                        src={d.url}
                                        alt={d.caption || "Question diagram"}
                                        className="max-h-48"
                                    />
                                ))}
                                {question.options.map((o) => (
                                    <label
                                        key={o.key}
                                        className="block rounded border border-slate-200 p-3"
                                    >
                                        <input
                                            type="radio"
                                            name={question.questionId}
                                            checked={selected === o.key}
                                            disabled={
                                                action.busy || seconds === 0
                                            }
                                            onChange={() =>
                                                save(question.questionId, o.key)
                                            }
                                        />{" "}
                                        {o.key}. {o.text}
                                    </label>
                                ))}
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
                        );
                    })}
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
                    <p className="text-sm text-slate-500">
                        If the connection fails, return to this page and submit
                        again. The backend rejects late answers.
                    </p>
                </>
            )}
        </Page>
    );
}
