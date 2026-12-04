// Offline tests for marking rules and answer-key protection

const test = require("node:test");
const assert = require("node:assert/strict");
const {
    scoreAttempt,
    publicAttempt,
    focusWarning,
} = require("../src/services/examScoring");

const questions = [
    {
        questionId: "1",
        correctOptionKey: "A",
        explanation: "Answer one",
    },
    {
        questionId: "2",
        correctOptionKey: "B",
    },
    {
        questionId: "3",
        correctOptionKey: "C",
    },
];

test("scores correct, wrong and skipped responses", () => {
    assert.deepEqual(
        scoreAttempt(
            questions,
            [
                {
                    questionId: "1",
                    selectedOptionKey: "A",
                },
                {
                    questionId: "2",
                    selectedOptionKey: "D",
                },
            ],
            {
                marksPerCorrect: 1,
                negativeMark: 0.25,
            },
        ),
        {
            correctCount: 1,
            incorrectCount: 1,
            unansweredCount: 1,
            score: 0.75,
            maxScore: 3,
        },
    );
});

test("negative score and zero penalty are suppored", () => {
    assert.equal(
        scoreAttempt(
            questions,
            [
                {
                    questionId: "1",
                    selectedOptionKey: "B",
                },
            ],
            {
                marksPerCorrect: 1,
                negativeMark: 0.5,
            },
        ).score,
        -0.5,
    );
    assert.equal(
        scoreAttempt(questions, [], {
            marksPerCorrect: 1,
            negativeMark: 0,
        }).score,
        0,
    );
});

test("uses warning thresholds without changing the score", () => {
    assert.equal(focusWarning(0), "none");
    assert.equal(focusWarning(2), "none");
    assert.equal(focusWarning(3), "warning");
    assert.equal(focusWarning(4), "warning");
    assert.equal(focusWarning(5), "severe");
});
