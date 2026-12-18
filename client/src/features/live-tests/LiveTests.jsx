// Student page: scheduled nationwide live model tests, a live countdown, and published ranks.

import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { Page, Panel, useData, useAction, Feedback, Button, request } from "../module1Shared";
import { dhakaTime, useServerNow, countdown, minutes, ordinal, PHASE_TEXT, PHASE_STYLE } from "./liveTestUtils";

// Work out the phase from the server-synced clock, so the page changes on time.
function localPhase(test, now) {
    if (now < new Date(test.startsAt).getTime()) return "upcoming";
    if (now < new Date(test.endsAt).getTime()) return "live";
    return test.resultsPublishedAt ? "results" : "closed";
}

function TestCard({ test, now, onJoin, busy }) {
    const phase = localPhase(test, now);
    const mine = test.myAttempt;
    const entryCloses = new Date(test.startsAt).getTime() + test.lateEntrySeconds * 1000;
    const canEnter = phase === "live" && now <= entryCloses;

    return (
        <Panel>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold">{test.title}</h3>
                    <p className="text-sm text-slate-500">
                        {test.subjectId?.name} · {dhakaTime(test.startsAt)} · {minutes(test.durationSeconds)} minutes ·{" "}
                        {test.questionCount} MCQs · {test.negativeMark ? `−${test.negativeMark} per wrong answer` : "no negative marking"}
                    </p>
                </div>
                <div className="flex gap-2">
                    {test.premiumOnly && <span className="rounded-full bg-brand-700 px-3 py-1 text-xs font-semibold text-white">Premium</span>}
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${PHASE_STYLE[phase]}`}>{PHASE_TEXT[phase]}</span>
                </div>
            </div>
            {test.description && <p className="text-sm text-slate-600">{test.description}</p>}

            {phase === "upcoming" && (
                <p className="text-xl font-bold tabular-nums">Starts in {countdown(new Date(test.startsAt).getTime() - now)}</p>
            )}
            {phase === "live" && (
                <p className="text-xl font-bold tabular-nums text-red-700">
                    Ends in {countdown(new Date(test.endsAt).getTime() - now)}
                    {canEnter && !mine && (
                        <span className="ml-3 text-sm font-medium text-slate-600">
                            Entry closes in {countdown(entryCloses - now)}
                        </span>
                    )}
                </p>
            )}
            {phase === "closed" && <p className="text-sm text-slate-600">The window has closed. Ranks are being calculated…</p>}

            {phase === "results" && mine?.nationalRank && (
                <p className="text-slate-700">
                    You scored <strong>{mine.score}</strong> / {mine.maxScore} · <strong>{ordinal(mine.nationalRank)}</strong> of{" "}
                    {mine.nationalParticipants} nationwide · <strong>{mine.percentile}</strong> percentile
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                {phase === "live" && mine?.status === "in_progress" && (
                    <Link className="rounded-lg bg-brand-700 px-5 py-3 font-semibold text-white" to={`/live-tests/attempts/${mine._id}`}>
                        Resume test
                    </Link>
                )}
                {phase === "live" && !mine && canEnter && (
                    <Button loading={busy} onClick={() => onJoin(test._id)}>Enter test</Button>
                )}
                {phase === "live" && !mine && !canEnter && <p className="text-sm text-slate-500">Entry has closed for this test.</p>}
                {mine && mine.status !== "in_progress" && phase === "live" && (
                    <p className="text-sm text-slate-600">Submitted. Your rank appears when the window closes at {dhakaTime(test.endsAt)}.</p>
                )}
                {phase === "results" && (
                    <Link className="font-semibold text-brand-700" to={`/live-tests/${test._id}/ranking`}>View nationwide ranking →</Link>
                )}
                {phase === "results" && !mine && <p className="text-sm text-slate-500">You did not take this test.</p>}
            </div>
        </Panel>
    );
}

export default function LiveTests() {
    const navigate = useNavigate();
    const list = useData("/live-tests");
    const action = useAction();
    const now = useServerNow(list.data?.serverTime);
    const tests = list.data?.tests || [];

    // Reload when any test crosses its start or end time, so new results appear.
    const phaseKey = tests.map(test => localPhase(test, now)).join(",");
    const previousKey = useRef(phaseKey);
    useEffect(() => {
        if (previousKey.current && previousKey.current !== phaseKey) {
            const timer = setTimeout(list.reload, 2000);
            previousKey.current = phaseKey;
            return () => clearTimeout(timer);
        }
        previousKey.current = phaseKey;
    }, [phaseKey]);

    function join(id) {
        action.run(async () => {
            const attempt = await request("post", `/live-tests/${id}/join`);
            navigate(`/live-tests/attempts/${attempt._id}`);
        }, "Opening test…");
    }

    const groups = [
        ["Live now", tests.filter(t => localPhase(t, now) === "live")],
        ["Upcoming", tests.filter(t => localPhase(t, now) === "upcoming")],
        ["Past tests", tests.filter(t => ["closed", "results"].includes(localPhase(t, now))).reverse()]
    ];

    return (
        <Page title="Live model tests">
            <Panel>
                <p className="text-slate-600">
                    Nationwide board simulations held at the same time for every student in your level and group.
                    Everyone sits the same paper and stops at the same moment. When the window closes you get your
                    nationwide percentile, your national rank and your position on your education board.
                </p>
                <p className="text-sm text-slate-500">All times are Bangladesh time. You will get a reminder an hour before each test.</p>
            </Panel>
            <Feedback action={action} error={list.error} />
            {groups.map(([title, items]) => items.length > 0 && (
                <section key={title} className="space-y-3">
                    <h2 className="text-xl font-semibold">{title}</h2>
                    {items.map(test => (
                        <TestCard key={test._id} test={test} now={now} onJoin={join} busy={action.busy} />
                    ))}
                </section>
            ))}
            {list.data && tests.length === 0 && <Panel><p>No live model tests are scheduled for your level and group yet.</p></Panel>}
        </Page>
    );
}
