// Offline tests for the subject performance analytics calculations

const test = require("node:test");
const assert = require("node:assert/strict");
const { buildAnalytics } = require("../src/services/performanceAnalytics");

// Build a fake finished attempt: `correct` of `total` questions answered correctly.
function attempt(subjectId, name, correct, total, day) {
    const questionSnapshots = [];
    const answers = [];
    for (let i = 0; i < total; i++) {
        questionSnapshots.push({
            questionId: `${subjectId}-${day}-${i}`,
            correctOptionKey: "A",
            chapterId: `${subjectId}-chapter`,
            chapterName: `${name} chapter`,
        });
        answers.push({
            questionId: `${subjectId}-${day}-${i}`,
            selectedOptionKey: i < correct ? "A" : "B",
        });
    }
    return {
        _id: `${subjectId}-${day}`,
        subjectId: { _id: subjectId, name },
        submittedAt: new Date(2026, 11, day),
        correctCount: correct,
        questionSnapshots,
        answers,
    };
}

const attempts = [
    attempt("p", "Physics", 2, 10, 1),
    attempt("c", "Chemistry", 9, 10, 2),
    attempt("p", "Physics", 4, 10, 3),
];

test("calculates overall and subject accuracy", () => {
    const result = buildAnalytics(attempts);
    assert.equal(result.overview.totalTests, 3);
    assert.equal(result.overview.averageAccuracy, 50); // 15 of 30
    assert.equal(result.overview.weakestSubject, "Physics");
    assert.equal(result.overview.strongestSubject, "Chemistry");
    assert.deepEqual(
        result.subjects.map((s) => [
            s.subjectName,
            s.averageAccuracy,
            s.status,
        ]),
        [
            ["Physics", 30, "weak"],
            ["Chemistry", 90, "strong"],
        ],
    );
});

test("detects trends and recommends revision for weak subjects only", () => {
    const result = buildAnalytics(attempts);
    const physics = result.subjects[0];
    assert.equal(physics.trend, "improving"); // 40% after 20%
    assert.equal(physics.change, 20);
    assert.equal(result.subjects[1].trend, "new"); // one Chemistry test
    assert.equal(result.recommendations.length, 1);
    assert.equal(result.recommendations[0].priority, "high");
    assert.deepEqual(result.recommendations[0].focusChapters, [
        { chapterName: "Physics chapter", questions: 20, accuracy: 30 },
    ]);
});

test("returns empty analytics when no tests are finished", () => {
    const result = buildAnalytics([]);
    assert.equal(result.overview.totalTests, 0);
    assert.equal(result.overview.averageAccuracy, 0);
    assert.equal(result.overview.weakestSubject, null);
    assert.deepEqual(result.subjects, []);
    assert.deepEqual(result.recommendations, []);
});
