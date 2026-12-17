// Rubric, self-scoring and answer-protection rules for CQ self-evaluation.

const { CQ_PARTS, CQ_CRITERIA, BOARD_GRADES } = require("../constants/cqRubric");

// Build the marks ladder for one part: 0 marks, then one step per cognitive level reached.
function rubricFor(marks) {
    const steps = CQ_CRITERIA.slice(0, marks).map((criterion, index) => ({
        score: index + 1,
        level: criterion.level,
        title: criterion.title,
        guideline: criterion.guideline
    }));
    return [{ score: 0, level: "none", title: "No relevant answer", guideline: "The answer does not address the question." }, ...steps];
}

// Return the board label (ক, খ, গ, ঘ) and level name for a part key.
function partInfo(key) {
    return CQ_PARTS.find(part => part.key === key) || { key, label: key, level: "", marks: 0 };
}

// Check that the parts follow the board format: ক 1, খ 2, গ 3, ঘ 4.
function isBoardFormat(parts) {
    return Array.isArray(parts)
        && parts.length === CQ_PARTS.length
        && CQ_PARTS.every((expected, i) => parts[i]?.key === expected.key && parts[i]?.marks === expected.marks);
}

// Convert a percentage to the board letter grade.
function gradeFor(percentage) {
    return BOARD_GRADES.find(band => percentage >= band.min).grade;
}

// Validate the student's self-scores against each part's marks and calculate totals.
// Throws an Error with status 400 for an invalid or missing score.
function scoreEvaluation(parts, scores) {
    const invalid = message => Object.assign(new Error(message), { status: 400 });
    if (!Array.isArray(scores))
        throw invalid("Provide a score for every part");

    const byKey = new Map(scores.map(item => [item?.partKey, item?.selfScore]));
    const results = parts.map(part => {
        const selfScore = byKey.get(part.key);
        if (!Number.isInteger(selfScore) || selfScore < 0 || selfScore > part.marks)
            throw invalid(`Score for part ${partInfo(part.key).label} must be between 0 and ${part.marks}`);
        return { partKey: part.key, selfScore };
    });

    const totalScore = results.reduce((sum, item) => sum + item.selfScore, 0);
    const maxScore = parts.reduce((sum, part) => sum + part.marks, 0);
    const percentage = maxScore ? Math.round((totalScore / maxScore) * 1000) / 10 : 0;
    return { results, totalScore, maxScore, percentage, grade: gradeFor(percentage) };
}

// Hide model answers until the student submits, and attach board labels and the rubric.
function publicAttempt(attempt) {
    const obj = typeof attempt.toObject === "function" ? attempt.toObject() : { ...attempt };
    const revealed = obj.status !== "in_progress";
    obj.snapshot = {
        ...obj.snapshot,
        parts: (obj.snapshot?.parts || []).map(part => {
            const info = partInfo(part.key);
            const out = {
                key: part.key,
                label: info.label,
                level: info.level,
                prompt: part.prompt,
                marks: part.marks,
                rubric: rubricFor(part.marks)
            };
            if (revealed)
                out.modelAnswer = part.modelAnswer;
            return out;
        })
    };
    return obj;
}

module.exports = {
    rubricFor,
    partInfo,
    isBoardFormat,
    gradeFor,
    scoreEvaluation,
    publicAttempt
};
