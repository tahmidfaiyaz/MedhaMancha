// Mock exam question bank for every seeded subject.
// Shape: { "LEVEL:subject-code": [{ number, name, questions: [[stem, [A, B, C, D], correctKey, explanation]] }] }
// Chapters are created by chapters.seed.js and questions by questions.seed.js.

module.exports = {
    ...require("./hscCommon"),
    ...require("./hscScience"),
    ...require("./hscBusiness"),
    ...require("./hscHumanities"),
    ...require("./sscCommon"),
    ...require("./sscScience"),
    ...require("./sscBusiness"),
    ...require("./sscHumanities")
};
