// Answer a CQ, reveal model answers, and score yourself against the board rubric.

import { useState } from "react";
import { Link, useParams } from "react-router";
import {
    Page,
    Panel,
    Area,
    useData,
    useAction,
    Feedback,
    Button,
    request
} from "../module1Shared";
import RubricCard from "./RubricCard";

export default function CQSession() {
    const { id } = useParams();
    const loaded = useData(`/cq/attempts/${id}`);
    // Keep the latest server copy after each save so the page updates without reloading.
    const [latest, setLatest] = useState(null);
    const attempt = latest?._id === id && latest.revision >= (loaded.data?.revision ?? -1) ? latest : loaded.data;

    return (
        <Page title="CQ self-evaluation">
            <Link className="font-medium text-brand-700" to="/cq-practice">← All creative questions</Link>
            <Feedback error={loaded.error} />
            {!attempt && !loaded.error && <p>Loading…</p>}
            {attempt && (
                <>
                    <Panel>
                        <p className="text-sm text-slate-500">
                            {attempt.snapshot.subjectName} · {attempt.snapshot.chapterName}
                        </p>
                        <h2 className="font-semibold">উদ্দীপক (Stimulus)</h2>
                        <p className="whitespace-pre-line">{attempt.snapshot.stem}</p>
                        {attempt.snapshot.diagrams?.map((d, i) => (
                            <figure key={i}>
                                <img className="max-h-80 rounded-lg border" src={d.url} alt={d.caption || "Question diagram"} />
                                {d.caption && <figcaption className="text-sm text-slate-500">{d.caption}</figcaption>}
                            </figure>
                        ))}
                    </Panel>
                    {attempt.status === "in_progress"
                        ? <AnswerForm key={attempt.revision} attempt={attempt} onSaved={setLatest} />
                        : <SelfScore key={attempt.revision} attempt={attempt} onSaved={setLatest} />}
                </>
            )}
        </Page>
    );
}

// Step 1: write answers for each part, save as you go, then submit to reveal model answers.
function AnswerForm({ attempt, onSaved }) {
    const [answers, setAnswers] = useState(() =>
        Object.fromEntries(attempt.answers.map(a => [a.partKey, a.answerText || ""]))
    );
    const action = useAction();
    const payload = () => ({
        answers: attempt.snapshot.parts.map(p => ({ partKey: p.key, answerText: answers[p.key] || "" }))
    });

    function save() {
        action.run(async () => {
            onSaved(await request("patch", `/cq/attempts/${attempt._id}/answers`, payload()));
        }, "Answers saved");
    }

    function submit() {
        action.run(async () => {
            await request("patch", `/cq/attempts/${attempt._id}/answers`, payload());
            onSaved(await request("post", `/cq/attempts/${attempt._id}/submit`));
        }, "Model answers revealed. Now score your work.");
    }

    return (
        <>
            {attempt.snapshot.parts.map(part => (
                <Panel key={part.key}>
                    <h3 className="font-semibold">
                        {part.label}. {part.prompt} <span className="text-slate-500">({part.marks})</span>
                    </h3>
                    <p className="text-sm text-slate-500">{part.level}</p>
                    <Area
                        label="Your answer"
                        value={answers[part.key] || ""}
                        onChange={value => setAnswers(prev => ({ ...prev, [part.key]: value }))}
                    />
                    <RubricCard part={part} />
                </Panel>
            ))}
            <Feedback action={action} />
            <div className="flex flex-wrap gap-3">
                <Button className="bg-slate-600 hover:bg-slate-700" loading={action.busy} onClick={save}>
                    Save answers
                </Button>
                <Button loading={action.busy} onClick={submit}>
                    Submit and show model answers
                </Button>
            </div>
            <p className="text-sm text-slate-500">
                After you submit, your answers are locked so you can compare them fairly with the model answers.
            </p>
        </>
    );
}

// Step 2: compare with the model answer and pick a score for each part.
function SelfScore({ attempt, onSaved }) {
    const [scores, setScores] = useState(() =>
        Object.fromEntries(attempt.answers.map(a => [a.partKey, a.selfScore ?? null]))
    );
    const action = useAction();
    const parts = attempt.snapshot.parts;
    const complete = parts.every(p => Number.isInteger(scores[p.key]));
    const total = parts.reduce((sum, p) => sum + (scores[p.key] || 0), 0);
    const max = parts.reduce((sum, p) => sum + p.marks, 0);

    function save() {
        action.run(async () => {
            onSaved(await request("post", `/cq/attempts/${attempt._id}/evaluate`, {
                scores: parts.map(p => ({ partKey: p.key, selfScore: scores[p.key] }))
            }));
        }, "Self-evaluation saved");
    }

    return (
        <>
            {attempt.status === "evaluated" && (
                <Panel>
                    <h2 className="text-3xl font-bold text-brand-700">
                        {attempt.totalScore} / {attempt.maxScore}
                    </h2>
                    <p>
                        {attempt.percentage}% · Board grade {attempt.grade}. You can change your scores and save again.
                    </p>
                </Panel>
            )}
            {parts.map(part => {
                const answer = attempt.answers.find(a => a.partKey === part.key)?.answerText;
                return (
                    <Panel key={part.key}>
                        <h3 className="font-semibold">
                            {part.label}. {part.prompt} <span className="text-slate-500">({part.marks})</span>
                        </h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-slate-200 p-4">
                                <p className="text-sm font-semibold text-slate-500">Your answer</p>
                                <p className="whitespace-pre-line">{answer || <em className="text-slate-400">No answer written</em>}</p>
                            </div>
                            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                                <p className="text-sm font-semibold text-green-800">Model standard answer</p>
                                <p className="whitespace-pre-line">{part.modelAnswer}</p>
                            </div>
                        </div>
                        <RubricCard
                            part={part}
                            value={scores[part.key]}
                            onChange={value => setScores(prev => ({ ...prev, [part.key]: value }))}
                            disabled={action.busy}
                        />
                    </Panel>
                );
            })}
            <Feedback action={action} />
            <div className="flex flex-wrap items-center gap-4">
                <Button loading={action.busy} disabled={!complete} onClick={save}>
                    Save my self-evaluation
                </Button>
                <span className="font-medium">Running total: {total} / {max}</span>
            </div>
        </>
    );
}
