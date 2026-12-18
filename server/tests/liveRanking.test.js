// Offline tests for live model test phases, entry rules and the ranking engine.

const test = require("node:test");
const assert = require("node:assert/strict");
const { phase, canEnter, accuracy, rankResults } = require("../src/services/liveRanking");

const start = new Date("2027-01-10T04:00:00Z");
const end = new Date("2027-01-10T04:30:00Z");
const scheduled = { status: "scheduled", startsAt: start, endsAt: end, lateEntrySeconds: 600 };
const at = minutes => new Date(start.getTime() + minutes * 60000);

test("moves through upcoming, live, closed and results", () => {
    assert.equal(phase(scheduled, at(-1)), "upcoming");
    assert.equal(phase(scheduled, at(0)), "live");
    assert.equal(phase(scheduled, at(29)), "live");
    assert.equal(phase(scheduled, at(30)), "closed");
    assert.equal(phase({ ...scheduled, status: "completed", resultsPublishedAt: at(31) }, at(40)), "results");
    assert.equal(phase({ ...scheduled, status: "draft" }, at(5)), "draft");
    assert.equal(phase({ ...scheduled, status: "cancelled" }, at(5)), "cancelled");
});

test("entry is allowed only during the late-entry period", () => {
    assert.equal(canEnter(scheduled, at(-1)), false);
    assert.equal(canEnter(scheduled, at(0)), true);
    assert.equal(canEnter(scheduled, at(10)), true);
    assert.equal(canEnter(scheduled, at(11)), false);
    assert.equal(canEnter({ ...scheduled, lateEntrySeconds: 0 }, at(1)), false);
});

test("accuracy ignores unanswered questions", () => {
    assert.equal(accuracy(3, 1), 75);
    assert.equal(accuracy(0, 0), 0);
    assert.equal(accuracy(2, 1), 66.67);
});

const rows = [
    { id: "a", userId: "1", name: "A", boardCode: "dhaka", score: 20, accuracy: 80 },
    { id: "b", userId: "2", name: "B", boardCode: "rajshahi", score: 24, accuracy: 96 },
    { id: "c", userId: "3", name: "C", boardCode: "dhaka", score: 20, accuracy: 90 },
    { id: "d", userId: "4", name: "D", boardCode: "dhaka", score: 20, accuracy: 80 },
    { id: "e", userId: "5", name: "E", boardCode: "sylhet", score: 5.5, accuracy: 40 }
];

test("ranks nationally by score, then accuracy, with shared ranks for exact ties", () => {
    const { results } = rankResults(rows);
    const byId = Object.fromEntries(results.map(r => [r.id, r]));
    assert.equal(byId.b.nationalRank, 1);
    assert.equal(byId.c.nationalRank, 2);
    assert.equal(byId.a.nationalRank, 3);
    assert.equal(byId.d.nationalRank, 3);
    assert.equal(byId.e.nationalRank, 5);
});

test("percentile is the share scoring the same or lower", () => {
    const { results } = rankResults(rows);
    const byId = Object.fromEntries(results.map(r => [r.id, r]));
    assert.equal(byId.b.percentile, 100);
    assert.equal(byId.a.percentile, 80);
    assert.equal(byId.c.percentile, 80);
    assert.equal(byId.e.percentile, 20);
    assert.ok(results.every(r => r.nationalParticipants === 5));
});

test("builds board-wise position lists and summary", () => {
    const ranking = rankResults(rows, { boardTop: 2 });
    const dhaka = ranking.boardResults.find(b => b.boardCode === "dhaka");
    assert.equal(dhaka.participants, 3);
    assert.equal(dhaka.highestScore, 20);
    assert.equal(dhaka.averageScore, 20);
    assert.deepEqual(dhaka.positions.map(p => [p.name, p.boardRank, p.nationalRank]), [["C", 1, 2], ["A", 2, 3]]);
    assert.equal(ranking.boardResults[0].boardCode, "dhaka");
    assert.equal(ranking.participantCount, 5);
    assert.equal(ranking.highestScore, 24);
    assert.equal(ranking.averageScore, 17.9);
    assert.equal(ranking.nationalTop[0].name, "B");
});

test("handles an empty test", () => {
    const ranking = rankResults([]);
    assert.equal(ranking.participantCount, 0);
    assert.deepEqual(ranking.nationalTop, []);
    assert.deepEqual(ranking.boardResults, []);
});
