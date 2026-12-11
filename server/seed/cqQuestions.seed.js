// Sample board-format Creative Questions for the CQ self-evaluation guide.

const Question = require("../src/models/Question");
const Chapter = require("../src/models/Chapter");
const User = require("../src/models/User");

const samples = [
    {
        subject: "HSC:physics-1",
        chapter: 4,
        stem: "A 2 kg trolley at rest on a smooth floor is pushed with a constant horizontal force of 10 N for 4 s. A second, identical trolley moving at 12 m/s collides with a wall and stops in 0.3 s.",
        parts: [
            ["What is inertia?", "Inertia is the tendency of a body to remain in its state of rest or uniform motion unless an external force acts on it."],
            ["Why is Newton's first law called the law of inertia?", "Because the first law describes how a body keeps its state of rest or uniform motion when no net force acts, which is exactly the property called inertia. So the law defines inertia and is named after it."],
            ["Find the velocity of the first trolley after 4 s.", "a = F / m = 10 / 2 = 5 m/s². v = u + at = 0 + 5 × 4 = 20 m/s. The velocity after 4 s is 20 m/s."],
            ["Compare the average force on the second trolley with the force on the first trolley, and explain what this means for safety.", "Change in momentum of the second trolley = 2 × 12 = 24 kg m/s. Average force = 24 / 0.3 = 80 N, which is 8 times the 10 N on the first trolley. A short stopping time gives a large force, so crumple zones and padding that increase the stopping time reduce the force and make collisions safer."]
        ]
    },
    {
        subject: "SSC:mathematics",
        chapter: 1,
        stem: "Consider the numbers √2, 0.3̇ (0.333…) and 5/8.",
        parts: [
            ["What is a rational number?", "A number that can be written as p/q, where p and q are integers and q ≠ 0."],
            ["Show that 0.3̇ is a rational number.", "Let x = 0.333… Then 10x = 3.333… Subtracting, 9x = 3, so x = 1/3, which is of the form p/q. Therefore 0.3̇ is rational."],
            ["Express 5/8 as a decimal and state whether it terminates.", "5/8 = 0.625. The denominator 8 = 2³ has only the prime factor 2, so the decimal terminates."],
            ["Prove that √2 is irrational and explain why √2 + 5/8 is also irrational.", "Suppose √2 = p/q in lowest terms. Then p² = 2q², so p is even; write p = 2k. Then 4k² = 2q², so q² = 2k² and q is even. Both even contradicts lowest terms, so √2 is irrational. If √2 + 5/8 were rational, then √2 = (√2 + 5/8) − 5/8 would be a difference of two rationals and so rational, which is a contradiction. Hence √2 + 5/8 is irrational."]
        ]
    }
];

async function seedCQQuestions(subjects) {
    const educator = await User.findOne({ email: "educator@example.test" });
    const admin = await User.findOne({ email: "admin@example.test" });

    for (const sample of samples) {
        const chapter = await Chapter.findOne({
            subjectId: subjects[sample.subject]?._id,
            chapterNumber: sample.chapter
        });
        if (!chapter || !educator || !admin) throw new Error("CQ seed references are missing");

        const existing = await Question.exists({ chapterId: chapter._id, type: "cq", stem: sample.stem });
        if (existing) continue;

        await Question.create({
            chapterId: chapter._id,
            type: "cq",
            stem: sample.stem,
            cqParts: sample.parts.map(([prompt, modelAnswer], i) => ({
                key: "abcd"[i],
                prompt,
                marks: i + 1,
                modelAnswer
            })),
            createdBy: educator._id,
            status: "published",
            approvedBy: admin._id,
            approvedAt: new Date()
        });
        console.log("Created CQ:", sample.stem.slice(0, 60));
    }
}

module.exports = seedCQQuestions;
