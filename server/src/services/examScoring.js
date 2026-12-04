// Count correct, wrong and skipped answers, apply the configured penalty

function scoreAttempt(questions, answers, rules) {
    const selected = new Map(
        answers.map((answers) => [
            String(answers.questionId),
            answers.selectedOptionKey,
        ]),
    );
    let correctCount = 0,
        incorrectCount = 0,
        unansweredCount = 0;
    for (const question of questions) {
        const answer = selected.get(String(question.questionId));
        if (!answer) {
            unansweredCount++;
        } else if (answer === question.correctOptionKey) {
            correctCount++;
        } else {
            incorrectCount++;
        }
    }
    return {
        correctCount,
        incorrectCount,
        unansweredCount,
        score:
            Math.round(
                (correctCount * rules.marksPerCorrect -
                    incorrectCount * rules.negativeMark) *
                    100,
            ) / 100,
        maxScore: questions.length * rules.marksPerCorrect,
    };
}

// Hide answer keys and explanations from an active exam response
function publicAttempt(attempt) {
    const value =
        typeof attempt.toObject === "function" ? attempt.toObject() : attempt;
    if (value.status !== "in_progress") return value;
    return {
        ...value,
        questionSnapshots: value.questionSnapshots.map(
            ({
                questionId,
                version,
                stem,
                options,
                diagrams,
                chapterId,
                chapterName,
            }) => ({
                questionId,
                version,
                stem,
                options,
                diagrams,
                chapterId,
                chapterName,
            }),
        ),
    };
}

module.exports = {
    scoreAttempt,
    publicAttempt,
};
