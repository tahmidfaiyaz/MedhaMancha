// Module 3: pure rules for live model tests (no database access, easy to unit test).
//  - phase(): where a test is in its life cycle at a given moment
//  - canEnter(): whether a student may still enter
//  - rankResults(): nationwide rank, board rank, percentile and position lists

const round2 = value => Math.round(value * 100) / 100;

// Life-cycle phase shown to students and staff.
function phase(test, now = new Date()) {
    if (test.status === "draft" || test.status === "cancelled")
        return test.status;
    const time = new Date(now).getTime();
    if (time < new Date(test.startsAt).getTime())
        return "upcoming";
    if (time < new Date(test.endsAt).getTime())
        return "live";
    return test.resultsPublishedAt ? "results" : "closed";
}

// Students can enter only while the test is live and the late-entry period is open.
function canEnter(test, now = new Date()) {
    const entryCloses = new Date(test.startsAt).getTime() + (test.lateEntrySeconds || 0) * 1000;
    return phase(test, now) === "live" && new Date(now).getTime() <= entryCloses;
}

// Share of attempted questions answered correctly, as a percentage.
function accuracy(correctCount = 0, incorrectCount = 0) {
    const attempted = correctCount + incorrectCount;
    return attempted ? round2((correctCount / attempted) * 100) : 0;
}

// Higher score first; equal scores are separated by higher accuracy (fewer wrong answers).
const better = (a, b) => b.score - a.score || b.accuracy - a.accuracy;

// Standard competition ranking ("1, 2, 2, 4") over rows already sorted with better().
function assignRanks(sorted, field) {
    sorted.forEach((row, index) => {
        const previous = sorted[index - 1];
        row[field] = previous && better(previous, row) === 0 ? previous[field] : index + 1;
    });
}

const average = rows => rows.length ? round2(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : 0;

const positionRow = row => ({
    userId: row.userId,
    name: row.name,
    boardCode: row.boardCode,
    score: row.score,
    accuracy: row.accuracy,
    nationalRank: row.nationalRank,
    boardRank: row.boardRank,
    percentile: row.percentile
});

/**
 * Rank every finished attempt of one live test.
 * rows: [{ id, userId, name, boardCode, score, accuracy }]
 * Percentile = share of all participants who scored the same as or lower than this student
 * (the top scorer gets 100). Ranks use score, then accuracy.
 */
function rankResults(rows, { nationalTop = 20, boardTop = 10 } = {}) {
    const sorted = rows.map(row => ({ ...row })).sort(better);
    const total = sorted.length;

    assignRanks(sorted, "nationalRank");

    // Rows are sorted by score first, so the first index of a score group is the number
    // of participants with a strictly higher score.
    let groupStart = 0;
    sorted.forEach((row, index) => {
        if (index && row.score !== sorted[index - 1].score)
            groupStart = index;
        row.percentile = round2((100 * (total - groupStart)) / total);
        row.nationalParticipants = total;
    });

    const boards = new Map();
    for (const row of sorted) {
        if (!boards.has(row.boardCode))
            boards.set(row.boardCode, []);
        boards.get(row.boardCode).push(row);
    }

    const boardResults = [...boards.entries()].map(([boardCode, members]) => {
        assignRanks(members, "boardRank");
        members.forEach(row => { row.boardParticipants = members.length; });
        return {
            boardCode,
            participants: members.length,
            averageScore: average(members),
            highestScore: members[0].score,
            positions: members.slice(0, boardTop).map(positionRow)
        };
    }).sort((a, b) => b.participants - a.participants || a.boardCode.localeCompare(b.boardCode));

    return {
        results: sorted,
        participantCount: total,
        averageScore: average(sorted),
        highestScore: total ? sorted[0].score : 0,
        nationalTop: sorted.slice(0, nationalTop).map(positionRow),
        boardResults
    };
}

module.exports = {
    phase,
    canEnter,
    accuracy,
    rankResults
};
