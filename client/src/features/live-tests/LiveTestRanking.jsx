// Published results of a live model test: the student's percentile and ranks,
// board-wise position lists and the nationwide top list.

import { useState } from "react";
import { Link, useParams } from "react-router";
import { Page, Panel, Field, useData, Feedback, useAuth } from "../module1Shared";
import { dhakaTime, boardName, ordinal } from "./liveTestUtils";

function Stat({ label, value, note }) {
    return (
        <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold text-brand-700">{value}</p>
            {note && <p className="text-xs text-slate-500">{note}</p>}
        </div>
    );
}

// A position list table; the signed-in student's row is highlighted.
function Positions({ rows, me, rankField, showBoard }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-slate-500">
                    <tr>
                        <th className="py-2 pr-3">Position</th>
                        <th className="py-2 pr-3">Student</th>
                        {showBoard && <th className="py-2 pr-3">Board</th>}
                        <th className="py-2 pr-3">Score</th>
                        <th className="py-2 pr-3">Accuracy</th>
                        <th className="py-2 pr-3">{rankField === "boardRank" ? "National rank" : "Percentile"}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => (
                        <tr key={row.userId} className={`border-t ${row.userId === me ? "bg-green-50 font-semibold" : ""}`}>
                            <td className="py-2 pr-3">{ordinal(row[rankField])}</td>
                            <td className="py-2 pr-3">{row.name}{row.userId === me ? " (you)" : ""}</td>
                            {showBoard && <td className="py-2 pr-3">{boardName(row.boardCode)}</td>}
                            <td className="py-2 pr-3">{row.score}</td>
                            <td className="py-2 pr-3">{row.accuracy}%</td>
                            <td className="py-2 pr-3">{rankField === "boardRank" ? ordinal(row.nationalRank) : row.percentile}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function LiveTestRanking() {
    const { id } = useParams();
    const { user } = useAuth();
    const { data, error } = useData(`/live-tests/${id}/ranking`);
    const [board, setBoard] = useState("");

    const test = data?.test;
    const me = data?.me;
    const boards = test?.boardResults || [];
    const selectedBoard = board || me?.boardCode || boards[0]?.boardCode || "";
    const boardResult = boards.find(b => b.boardCode === selectedBoard);
    const backPath = user.role === "student" ? "/live-tests" : `/${user.role}/live-tests`;

    return (
        <Page title={test ? test.title : "Live test ranking"}>
            <Link className="font-semibold text-brand-700" to={backPath}>← Back to live model tests</Link>
            <Feedback error={error} />
            {test && (
                <>
                    <Panel>
                        <p className="text-slate-600">
                            {test.subjectId?.name} · held {dhakaTime(test.startsAt)} · results published {dhakaTime(test.resultsPublishedAt)}
                        </p>
                        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                            <Stat label="Participants" value={test.participantCount} note={`${boards.length} education boards`} />
                            <Stat label="Highest score" value={test.highestScore} note={`out of ${test.maxScore}`} />
                            <Stat label="Average score" value={test.averageScore} />
                            <Stat label="Questions" value={test.questionCount} note={test.negativeMark ? `−${test.negativeMark} per wrong answer` : "no negative marking"} />
                        </div>
                    </Panel>

                    {user.role === "student" && !me && <Panel><p>You did not take this test, so you have no rank.</p></Panel>}
                    {me?.nationalRank && (
                        <Panel>
                            <h2 className="text-xl font-semibold">Your result</h2>
                            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                                <Stat label="Score" value={`${me.score} / ${me.maxScore}`} note={`Accuracy ${me.accuracy}%`} />
                                <Stat label="Nationwide percentile" value={me.percentile} note={`Same as or higher than ${me.percentile}% of students`} />
                                <Stat label="National rank" value={ordinal(me.nationalRank)} note={`of ${me.nationalParticipants} students`} />
                                <Stat label={`${boardName(me.boardCode)} board position`} value={ordinal(me.boardRank)} note={`of ${me.boardParticipants} students`} />
                            </div>
                            <p className="text-sm text-slate-600">
                                Correct {me.correctCount} · Wrong {me.incorrectCount} · Skipped {me.unansweredCount}.{" "}
                                <Link className="font-semibold text-brand-700" to={`/live-tests/attempts/${me._id}`}>Review your answers →</Link>
                            </p>
                        </Panel>
                    )}

                    <Panel>
                        <h2 className="text-xl font-semibold">Board-wise position list</h2>
                        <div className="max-w-xs">
                            <Field
                                label="Education board"
                                value={selectedBoard}
                                onChange={setBoard}
                                options={boards.map(b => ({ value: b.boardCode, label: `${boardName(b.boardCode)} (${b.participants})` }))}
                            />
                        </div>
                        {boardResult && (
                            <>
                                <p className="text-sm text-slate-600">
                                    {boardResult.participants} students · highest {boardResult.highestScore} · average {boardResult.averageScore}
                                </p>
                                <Positions rows={boardResult.positions} me={user._id} rankField="boardRank" />
                            </>
                        )}
                    </Panel>

                    <Panel>
                        <h2 className="text-xl font-semibold">Boards compared</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[520px] text-left text-sm">
                                <thead className="text-slate-500">
                                    <tr>
                                        <th className="py-2 pr-3">Board</th>
                                        <th className="py-2 pr-3">Students</th>
                                        <th className="py-2 pr-3">Average</th>
                                        <th className="py-2 pr-3">Highest</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {boards.map(b => (
                                        <tr key={b.boardCode} className={`border-t ${b.boardCode === me?.boardCode ? "font-semibold" : ""}`}>
                                            <td className="py-2 pr-3">{boardName(b.boardCode)}</td>
                                            <td className="py-2 pr-3">{b.participants}</td>
                                            <td className="py-2 pr-3">{b.averageScore}</td>
                                            <td className="py-2 pr-3">{b.highestScore}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Panel>

                    <Panel>
                        <h2 className="text-xl font-semibold">Nationwide top {test.nationalTop.length}</h2>
                        <p className="text-sm text-slate-500">Ranked by score, then accuracy. Equal score and accuracy share a position.</p>
                        <Positions rows={test.nationalTop} me={user._id} rankField="nationalRank" showBoard />
                    </Panel>
                </>
            )}
        </Page>
    );
}
