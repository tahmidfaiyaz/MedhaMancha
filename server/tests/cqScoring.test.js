// Offline tests for the CQ rubric, self-scoring and model-answer protection

const test = require("node:test");
const assert = require("node:assert/strict");
const {
    rubricFor,
    isBoardFormat,
    gradeFor,
    scoreEvaluation,
    publicAttempt
} = require("../src/services/cqScoring");

const parts = [
    { key: "a", prompt: "Define velocity.", marks: 1, modelAnswer: "Rate of change of displacement." },
    { key: "b", prompt: "Explain inertia.", marks: 2, modelAnswer: "Explanation" },
    { key: "c", prompt: "Find the force.", marks: 3, modelAnswer: "F = ma = 10 N" },
    { key: "d", prompt: "Evaluate the claim.", marks: 4, modelAnswer: "Analysis" }
];

test("rubric has one step per mark plus zero", () => {
    assert.deepEqual(rubricFor(3).map(step => step.score), [0, 1, 2, 3]);
    assert.equal(rubricFor(4)[4].level, "higher");
});

test("board format requires ক1 খ2 গ3 ঘ4", () => {
    assert.equal(isBoardFormat(parts), true);
    assert.equal(isBoardFormat(parts.slice(0, 3)), false);
    assert.equal(isBoardFormat([{ ...parts[0], marks: 2 }, ...parts.slice(1)]), false);
});

test("self-scores are totalled and graded", () => {
    const scores = [
        { partKey: "a", selfScore: 1 },
        { partKey: "b", selfScore: 2 },
        { partKey: "c", selfScore: 2 },
        { partKey: "d", selfScore: 3 }
    ];
    const result = scoreEvaluation(parts, scores);
    assert.equal(result.totalScore, 8);
    assert.equal(result.maxScore, 10);
    assert.equal(result.percentage, 80);
    assert.equal(result.grade, "A+");
});

test("a score above the part's marks or a missing part is rejected", () => {
    assert.throws(() => scoreEvaluation(parts, [{ partKey: "a", selfScore: 2 }]), /between 0 and 1/);
    assert.throws(() => scoreEvaluation(parts, [{ partKey: "a", selfScore: 1 }]), error => error.status === 400);
});

test("board grade bands", () => {
    assert.equal(gradeFor(33), "D");
    assert.equal(gradeFor(32.9), "F");
    assert.equal(gradeFor(69.9), "A-");
});

test("model answers are hidden until submission", () => {
    const attempt = { status: "in_progress", snapshot: { stem: "Stimulus", parts } };
    assert.equal(publicAttempt(attempt).snapshot.parts.some(p => "modelAnswer" in p), false);
    assert.equal(publicAttempt({ ...attempt, status: "submitted" }).snapshot.parts[2].modelAnswer, "F = ma = 10 N");
    assert.equal(publicAttempt(attempt).snapshot.parts[0].label, "ক");
});
