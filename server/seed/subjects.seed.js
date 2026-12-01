const Subject = require("../src/models/Subject");

const subjectData = [
    {
        name: "Physics 1st Paper",
        code: "physics-1",
        level: "HSC",
        groups: ["science"],
        paperNumber: 1,
        description: "Sample HSC Physics subject"
    },

    {
        name: "Mathematics",
        code: "mathematics",
        level: "SSC",
        groups: [
            "science",
            "humanities",
            "business_studies"
        ],
        description: "Sample SSC Mathematics subject"
    }
];

const seedSubjects = async () => {
    const subjects = {};

    for (const data of subjectData) {
        let subject = await Subject.findOne({
            code: data.code,
            level: data.level
        });

        if (!subject) {
            subject = await Subject.create(data);

            console.log(
                `Created subject: ${subject.name}`
            );
        } else {
            console.log(
                `Subject already exists: ${subject.name}`
            );
        }

        const key = `${subject.level}:${subject.code}`;

        subjects[key] = subject;
    }

    return subjects;
};

module.exports = seedSubjects;