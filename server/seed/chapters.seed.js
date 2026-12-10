const Chapter = require("../src/models/Chapter");

const chapterData = [
    {
        subjectKey: "HSC:physics-1",
        name: "Vectors",
        chapterNumber: 2,
        description: "Sample chapter for vector concepts",
        subtopics: [
            { name: "Scalars and Vectors" },
            { name: "Vector Addition" },
            { name: "Vector Components" }
        ]
    },
    {
        subjectKey: "HSC:physics-1",
        name: "Newtonian Mechanics",
        chapterNumber: 4,
        description: "Sample mechanics chapter",
        subtopics: [
            { name: "Newton's First Law" },
            { name: "Newton's Second Law" },
            { name: "Momentum" }
        ]
    },
    {
        subjectKey: "SSC:mathematics",
        name: "Real Numbers",
        chapterNumber: 1,
        description: "Sample mathematics chapter",
        subtopics: [
            { name: "Rational Numbers" },
            { name: "Irrational Numbers" },
            { name: "Number Systems" }
        ]
    }
];

const seedChapters = async (subjects) => {
    for (const data of chapterData) {
        const subject = subjects[data.subjectKey];
        if (!subject) {
            throw new Error(`Subject not found: ${data.subjectKey}`);
        }

        const existingChapter = await Chapter.findOne({
            subjectId: subject._id,
            chapterNumber: data.chapterNumber
        });

        if (!existingChapter) {
            await Chapter.create({
                subjectId: subject._id,
                name: data.name,
                chapterNumber: data.chapterNumber,
                description: data.description,
                subtopics: data.subtopics
            });
            console.log(`Created chapter: ${data.name}`);
        }
    }

    // Ensure every seeded subject has at least a Chapter 1 so Study Materials can be uploaded
    for (const [key, subject] of Object.entries(subjects)) {
        const hasAnyChapter = await Chapter.exists({ subjectId: subject._id });
        if (!hasAnyChapter) {
            await Chapter.create({
                subjectId: subject._id,
                name: `Chapter 1: Introduction to ${subject.name}`,
                chapterNumber: 1,
                description: `Core concepts of ${subject.name}`,
                subtopics: [{ name: "Overview & Fundamentals" }]
            });
            console.log(`Created default chapter for: ${key}`);
        }
    }
};

module.exports = seedChapters;