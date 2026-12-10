// Turn a student's finished mock exam attempts into subject performance analytics.

// Accuracy limits (in %) used to label subjects.

const WEAK_BELOW = 50; // below 50% is weak
const STRONG_FROM = 80; // 80% or more is strong (the A+ range)
const TREND_MARGIN = 5; // The latest test must differ by at least 5% to count as a change

// Round to one decimal place (example: 66.666 -> 66.7)
const round = (value) => Math.round(value * 10) / 10;

// Percentage of correct answers, or 0 when there were no questions.
const percent = (correct, total) =>
    total ? round((correct / total) * 100) : 0;

// Read the subject of an attempt (subjectId is populated with { _id, name }).

function subjectOf(attempt) {
    return {
        subjectId: String(attempt.subjectId?._id ?? "unknown"),
        subjectName: attempt.subjectId?.name ?? "Unknwon subject",
    };
}

// Label an accuracy value as weak, average or strong.
function statusOf(accuracy) {
    if (accuracy < WEAK_BELLOW) return "weak";
    if (accuracy < STRONG_FROM) return "average";
    return "strong";
}

// Compare the latest test with the average of the earlier tests of one subject
function trendOf(accuracies) {
    if (accuracies.length < 2) return { trend: "new", change: 0 };

    const latest = accuracies[accuracies.length - 1];
    const earlier = accuracies.slice(0, -1);
    const earlierAverage =
        earlier.reduce((sum, value) => sum + value, 0) / earlier.length;
    /* array.reduce((acumulator, currentValue) => { return the updated accumulator }, initialValue);
        "reduce" method iterates over an array, combines the elements into a single output value in accumulator
        initialValue = initial value of the accumulator (defaults to first element of array if not mentioned)
        */

    const change = round(latest - earlierAverage);

    if (change >= TREND_MARGIN) return { trend: "improving", change };
    if (change <= -TREND_MARGIN) return { trend: "declining", change };
    return { trend: "stable", change };
}

// Calculate the accuracy of every chapter tested in a list of attempts, weakest first.
function chapterStats(attempts) {
    const chapters = new Map();

    for (const attempt of attempts) {
        // questionId -> option the student selected
        const selected = new Map(
            attempt.answers.map((a) => [
                String(a.questionId),
                a.selectedOptionKey,
            ]),
        );

        for (const question of attempt.questionSnapshots) {
            const key = String(question.chapterId);
            if (!chapters.has(key)) {
                chapters.set(key, {
                    chapterName: question.chapterName || "Chapter",
                    correct: 0,
                    total: 0,
                });
            }

            const chapter = chapters.get(key);
            chapter.total++;
            if (
                selected.get(String(question.questionId)) ===
                question.correctOptionKey
            ) {
                chapter.correct++;
            }
        }
    }

    // the spread operator "..." is used to turn the Map's values into a normal array, so we ccan use .map and .sort on it
    return [...chapters.values()]
        .map((c) => ({
            chapterName: c.chapterName,
            questions: c.total,
            accuracy: percent(c.correct, c.total),
        }))
        .sort((a, b) => a.accuracy - b.accuracy);

    // .sort((a, b) => a.accuracy - b.accuracy) sorts in ascending order (weakest first). The comparator returns a negative number when a should come first
}

// Create a revision advicce for one subject, or null when no advice is needed.
function recommendationFor(subject, chapters) {
    const { subjectId, subjectName, averageAccuracy, change } = subject;
    let priority;
    let message;

    if (subject.status === "weak") {
        priority = "high";
        message = `Your accuracy in ${subjectName} is only ${averageAccuracy}%. Make it your top revision priority: re-read the chapters below, then take a short mock test on them.`;
    } else if (subject.trend === "declining") {
        priority = "medium";
        message = `Your latest ${subjectName} test was ${Math.abs(change)}% below your earlier average. Review the explanations of the questions you got wrong in that test.`;
    } else if (subject.status === "average") {
        priority = "medium";
        message = `Keep practising ${subjectName} to raise your accuracy from ${averageAccuracy}% to ${STRONG_FROM}% or more.`;
    } else {
        return null; // strong and not declining
    }

    return {
        subjectId,
        subjectName,
        priority,
        message,
        // Up to three chapters that are not strong yet
        focusChapters: chapters
            .filter((c) => c.accuracy < STRONG_FROM)
            .slice(0, 3),
    };
}

// Main function: attempts must be finished and sorted from oldest to newest.
function buildAnalytics(attempts) {
    // 1. One point per test for the trend chart
    const trend = attempts.map((attempt) => ({
        attemptId: attempt._id,
        subjectId: subjectOf(attempt).subjectId,
        date: attempt.submittedAt,
        accuracy: percent(
            attempt.correctCount,
            attempt.questionSnapshots.length,
        ),
    }));

    // 2. Group the attempts by subject: subjectId -> [attempts]
    const groups = new Map();
    for (const attempt of attempts) {
        const key = subjectOf(attempt).subjectId;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(attempt);
    }

    // 3. Summarise each subject, weakest first
    const subjects = [...groups.values()]
        .map((list) => {
            const correct = list.reduce((sum, a) => sum + a.correctCount, 0);
            const questions = list.reduce(
                (sum, a) => sum + a.questionSnapshots.length,
                0,
            );
            const accuracies = list.map((a) =>
                percent(a.correctCount, a.questionSnapshots.length),
            );
            const averageAccuracy = percent(correct, questions);

            return {
                ...subjectOf(list[0]),
                testsTaken: list.length,
                averageAccuracy,
                latestAccuracy: accuracies[accuracies.lenght - 1],
                ...trendOf(accuracies),
                status: statusOf(averageAccuracy),
            };
        })
        .sort((a, b) => a.averageAccuracy - b.averageAccuracy);

    // 4. Revision advice for the subjects that need it (already weakest first)
    const recommendations = subjects
        .map((s) => recommendationFor(s, chapterStats(groups.get(s.subjectId))))
        .filter(Boolean);

    // 5. Overall numbers for the summary cards
    const totalCorrect = attempts.reduce((sum, a) => sum + a.correctCount, 0);
    const totalQuestions = attempts.reduce(
        (sum, a) => sum + a.questionSnapshots.length,
        0,
    );
    const compare = subjects.length > 1; // weakest / strongest need two subjects

    return {
        overview: {
            totalTests: attempts.length,
            averageAccuracy: percent(totalCorrect, totalQuestions),
            weakestSubject: compare ? subjects[0].subjectName : null,
            strongestSubject: compare
                ? subjects[subjects.length - 1].subjectName
                : null,
        },
        thresholds: { weak: WEAK_BELOW, strong: STRONG_FROM },
        trend,
        subjects,
        recommendations,
    };
}

module.exports = { buildAnalytics };
