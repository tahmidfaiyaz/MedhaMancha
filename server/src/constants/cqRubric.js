// Board-standard Creative Question (CQ) structure and marks-distribution criteria.

// Every board CQ has one stimulus (উদ্দীপক) and four parts worth 1, 2, 3 and 4 marks.
const CQ_PARTS = Object.freeze([
    { key: "a", label: "ক", level: "জ্ঞান (Knowledge)", marks: 1 },
    { key: "b", label: "খ", level: "অনুধাবন (Comprehension)", marks: 2 },
    { key: "c", label: "গ", level: "প্রয়োগ (Application)", marks: 3 },
    { key: "d", label: "ঘ", level: "উচ্চতর দক্ষতা (Higher-order skills)", marks: 4 }
]);

// Each mark in a part is earned by reaching the next cognitive level, in this order.
const CQ_CRITERIA = Object.freeze([
    {
        level: "knowledge",
        title: "জ্ঞান · Knowledge",
        guideline: "States the correct fact, definition, term or formula that the part asks for."
    },
    {
        level: "comprehension",
        title: "অনুধাবন · Comprehension",
        guideline: "Explains the idea in your own words and shows why or how it works."
    },
    {
        level: "application",
        title: "প্রয়োগ · Application",
        guideline: "Uses the concept correctly on the stimulus, such as a correct calculation or a correctly applied rule."
    },
    {
        level: "higher",
        title: "উচ্চতর দক্ষতা · Higher-order skills",
        guideline: "Analyses or evaluates the situation and reaches a justified conclusion or decision."
    }
]);

// Board grading scale used to describe the percentage of a self-evaluated attempt.
const BOARD_GRADES = Object.freeze([
    { min: 80, grade: "A+" },
    { min: 70, grade: "A" },
    { min: 60, grade: "A-" },
    { min: 50, grade: "B" },
    { min: 40, grade: "C" },
    { min: 33, grade: "D" },
    { min: 0, grade: "F" }
]);

module.exports = {
    CQ_PARTS,
    CQ_CRITERIA,
    BOARD_GRADES
};
