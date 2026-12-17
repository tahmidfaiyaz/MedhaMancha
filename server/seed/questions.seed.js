const Question = require("../src/models/Question");
const Chapter = require("../src/models/Chapter");
const User = require("../src/models/User");
const questionBank = require("./questionBank");

// Insert the published MCQs of one chapter that are not in the database yet.
async function addQuestions(chapter, questions, educator, admin) {
    const existing = new Set(await Question.find({ chapterId: chapter._id }).distinct("stem"));
    const fresh = questions.filter(q => !existing.has(q.stem));
    if (!fresh.length) return 0;

    await Question.insertMany(fresh.map(q => ({
        chapterId: chapter._id,
        stem: q.stem,
        options: q.choices.map((text, index) => ({ key: "ABCD"[index], text })),
        correctOptionKey: q.correctOptionKey,
        explanation: q.explanation,
        createdBy: educator._id,
        status: "published",
        approvedBy: admin._id,
        approvedAt: new Date()
    })));
    return fresh.length;
}

async function seedQuestions(subjects) {
    const educator = await User.findOne({ email: "educator@example.test" });
    const admin = await User.findOne({ email: "admin@example.test" });
    if (!educator || !admin) throw new Error("Seed references are missing");

    const samples = [
        { subject: "HSC:physics-1", chapter: 2, stem: "Which is a vector quantity?", choices: ["Mass", "Speed", "Velocity", "Time"], correctOptionKey: "C", explanation: "Velocity has magnitude and direction." },
        { subject: "HSC:physics-1", chapter: 4, stem: "What is the SI unit of force?", choices: ["Joule", "Newton", "Watt", "Pascal"], correctOptionKey: "B", explanation: "Force is measured in newtons." },
        { subject: "SSC:mathematics", chapter: 1, stem: "Which number is irrational?", choices: ["2", "1/2", "0.5", "√2"], correctOptionKey: "D", explanation: "The square root of two cannot be expressed as a ratio of integers." }
    ];

    // Turn the sample list and the question bank into one list per chapter
    const byChapter = new Map();
    const add = (subjectKey, chapterNumber, question) => {
        const key = `${subjectKey}#${chapterNumber}`;
        if (!byChapter.has(key)) byChapter.set(key, { subjectKey, chapterNumber, questions: [] });
        byChapter.get(key).questions.push(question);
    };
    for (const sample of samples) add(sample.subject, sample.chapter, sample);
    for (const [subjectKey, chapters] of Object.entries(questionBank)) {
        for (const chapter of chapters) {
            for (const [stem, choices, correctOptionKey, explanation] of chapter.questions) {
                add(subjectKey, chapter.number, { stem, choices, correctOptionKey, explanation });
            }
        }
    }

    let created = 0;
    for (const { subjectKey, chapterNumber, questions } of byChapter.values()) {
        const chapter = await Chapter.findOne({
            subjectId: subjects[subjectKey]?._id,
            chapterNumber
        });
        if (!chapter) throw new Error(`Chapter ${chapterNumber} of ${subjectKey} is missing`);
        created += await addQuestions(chapter, questions, educator, admin);
    }
    console.log(`Created ${created} new MCQ question(s)`);
}

module.exports = seedQuestions;
