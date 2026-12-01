const Question = require("../src/models/Question");
const Chapter = require("../src/models/Chapter");
const User = require("../src/models/User");

async function seedQuestions(subjects) {
    const educator = await User.findOne({ email: "educator@example.test" });
    const admin = await User.findOne({ email: "admin@example.test" });
    const samples = [
        { subject: "HSC:physics-1", chapter: 2, stem: "Which is a vector quantity?", choices: ["Mass", "Speed", "Velocity", "Time"], correctOptionKey: "C", explanation: "Velocity has magnitude and direction." },
        { subject: "HSC:physics-1", chapter: 4, stem: "What is the SI unit of force?", choices: ["Joule", "Newton", "Watt", "Pascal"], correctOptionKey: "B", explanation: "Force is measured in newtons." },
        { subject: "SSC:mathematics", chapter: 1, stem: "Which number is irrational?", choices: ["2", "1/2", "0.5", "√2"], correctOptionKey: "D", explanation: "The square root of two cannot be expressed as a ratio of integers." }
    ];

    for (const sample of samples) {
        const chapter = await Chapter.findOne({
            subjectId: subjects[sample.subject]._id,
            chapterNumber: sample.chapter
        });
        if (!chapter || !educator || !admin) throw new Error("Seed references are missing");

        const existing = await Question.exists({ chapterId: chapter._id, stem: sample.stem });
        if (existing) continue;

        await Question.create({
            chapterId: chapter._id,
            stem: sample.stem,
            options: sample.choices.map((text, index) => ({ key: "ABCD"[index], text })),
            correctOptionKey: sample.correctOptionKey,
            explanation: sample.explanation,
            createdBy: educator._id,
            status: "published",
            approvedBy: admin._id,
            approvedAt: new Date()
        });
        console.log("Created question:", sample.stem);
    }
}

module.exports = seedQuestions;
