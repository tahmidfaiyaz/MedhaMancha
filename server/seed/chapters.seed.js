const Chapter = require("../src/models/Chapter");
const questionBank = require("./questionBank");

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

    // Create the chapters used by the mock exam question bank
    for (const [subjectKey, chapters] of Object.entries(questionBank)) {
        const subject = subjects[subjectKey];
        if (!subject) {
            throw new Error(`Subject not found: ${subjectKey}`);
        }

        for (const { number, name } of chapters) {
            const existingChapter = await Chapter.findOne({
                subjectId: subject._id,
                chapterNumber: number
            });

            if (!existingChapter) {
                await Chapter.create({
                    subjectId: subject._id,
                    name,
                    chapterNumber: number,
                    description: `${subject.name}: ${name}`
                });
                console.log(`Created chapter: ${subjectKey} ${number}. ${name}`);
            } else if (existingChapter.name === `Chapter 1: Introduction to ${subject.name}`) {
                // Give the placeholder chapter from earlier seeds its real name (its ID stays the same)
                existingChapter.name = name;
                existingChapter.description = `${subject.name}: ${name}`;
                await existingChapter.save();
                console.log(`Renamed placeholder chapter: ${subjectKey} ${number}. ${name}`);
            }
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