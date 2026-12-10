const Subject = require("../src/models/Subject");

const subjectData = [
    // ================= HSC SUBJECTS =================
    // HSC Common
    { name: "Bangla 1st Paper", code: "bangla-1", level: "HSC", groups: ["science", "humanities", "business_studies"], paperNumber: 1, description: "HSC Bangla 1st Paper" },
    { name: "Bangla 2nd Paper", code: "bangla-2", level: "HSC", groups: ["science", "humanities", "business_studies"], paperNumber: 2, description: "HSC Bangla 2nd Paper" },
    { name: "English 1st Paper", code: "english-1", level: "HSC", groups: ["science", "humanities", "business_studies"], paperNumber: 1, description: "HSC English 1st Paper" },
    { name: "English 2nd Paper", code: "english-2", level: "HSC", groups: ["science", "humanities", "business_studies"], paperNumber: 2, description: "HSC English 2nd Paper" },
    { name: "ICT", code: "ict", level: "HSC", groups: ["science", "humanities", "business_studies"], description: "HSC Information and Communication Technology" },

    // HSC Science
    { name: "Physics 1st Paper", code: "physics-1", level: "HSC", groups: ["science"], paperNumber: 1, description: "Sample HSC Physics subject" },
    { name: "Physics 2nd Paper", code: "physics-2", level: "HSC", groups: ["science"], paperNumber: 2, description: "HSC Physics 2nd Paper" },
    { name: "Chemistry 1st Paper", code: "chemistry-1", level: "HSC", groups: ["science"], paperNumber: 1, description: "HSC Chemistry 1st Paper" },
    { name: "Chemistry 2nd Paper", code: "chemistry-2", level: "HSC", groups: ["science"], paperNumber: 2, description: "HSC Chemistry 2nd Paper" },
    { name: "Higher Mathematics 1st Paper", code: "higher-math-1", level: "HSC", groups: ["science"], paperNumber: 1, description: "HSC Higher Mathematics 1st Paper" },
    { name: "Higher Mathematics 2nd Paper", code: "higher-math-2", level: "HSC", groups: ["science"], paperNumber: 2, description: "HSC Higher Mathematics 2nd Paper" },
    { name: "Biology 1st Paper", code: "biology-1", level: "HSC", groups: ["science"], paperNumber: 1, description: "HSC Biology 1st Paper" },
    { name: "Biology 2nd Paper", code: "biology-2", level: "HSC", groups: ["science"], paperNumber: 2, description: "HSC Biology 2nd Paper" },

    // HSC Business Studies
    { name: "Accounting 1st Paper", code: "accounting-1", level: "HSC", groups: ["business_studies"], paperNumber: 1, description: "HSC Accounting 1st Paper" },
    { name: "Accounting 2nd Paper", code: "accounting-2", level: "HSC", groups: ["business_studies"], paperNumber: 2, description: "HSC Accounting 2nd Paper" },
    { name: "Business Organization & Management 1st Paper", code: "management-1", level: "HSC", groups: ["business_studies"], paperNumber: 1, description: "HSC Business Organization & Management 1st Paper" },
    { name: "Business Organization & Management 2nd Paper", code: "management-2", level: "HSC", groups: ["business_studies"], paperNumber: 2, description: "HSC Business Organization & Management 2nd Paper" },
    { name: "Finance, Banking & Insurance 1st Paper", code: "finance-1", level: "HSC", groups: ["business_studies"], paperNumber: 1, description: "HSC Finance, Banking & Insurance 1st Paper" },
    { name: "Finance, Banking & Insurance 2nd Paper", code: "finance-2", level: "HSC", groups: ["business_studies"], paperNumber: 2, description: "HSC Finance, Banking & Insurance 2nd Paper" },
    { name: "Production Management & Marketing 1st Paper", code: "marketing-1", level: "HSC", groups: ["business_studies"], paperNumber: 1, description: "HSC Production Management & Marketing 1st Paper" },
    { name: "Production Management & Marketing 2nd Paper", code: "marketing-2", level: "HSC", groups: ["business_studies"], paperNumber: 2, description: "HSC Production Management & Marketing 2nd Paper" },

    // HSC Humanities
    { name: "Economics 1st Paper", code: "economics-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Economics 1st Paper" },
    { name: "Economics 2nd Paper", code: "economics-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Economics 2nd Paper" },
    { name: "Civics & Good Governance 1st Paper", code: "civics-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Civics & Good Governance 1st Paper" },
    { name: "Civics & Good Governance 2nd Paper", code: "civics-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Civics & Good Governance 2nd Paper" },
    { name: "History 1st Paper", code: "history-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC History 1st Paper" },
    { name: "History 2nd Paper", code: "history-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC History 2nd Paper" },
    { name: "Islamic History & Culture 1st Paper", code: "islamic-history-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Islamic History & Culture 1st Paper" },
    { name: "Islamic History & Culture 2nd Paper", code: "islamic-history-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Islamic History & Culture 2nd Paper" },
    { name: "Logic 1st Paper", code: "logic-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Logic 1st Paper" },
    { name: "Logic 2nd Paper", code: "logic-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Logic 2nd Paper" },
    { name: "Sociology 1st Paper", code: "sociology-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Sociology 1st Paper" },
    { name: "Sociology 2nd Paper", code: "sociology-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Sociology 2nd Paper" },
    { name: "Geography 1st Paper", code: "geography-1", level: "HSC", groups: ["humanities"], paperNumber: 1, description: "HSC Geography 1st Paper" },
    { name: "Geography 2nd Paper", code: "geography-2", level: "HSC", groups: ["humanities"], paperNumber: 2, description: "HSC Geography 2nd Paper" },

    // ================= SSC SUBJECTS =================
    // SSC Common
    { name: "Bangla 1st Paper", code: "bangla-1", level: "SSC", groups: ["science", "humanities", "business_studies"], paperNumber: 1, description: "SSC Bangla 1st Paper" },
    { name: "Bangla 2nd Paper", code: "bangla-2", level: "SSC", groups: ["science", "humanities", "business_studies"], paperNumber: 2, description: "SSC Bangla 2nd Paper" },
    { name: "English 1st Paper", code: "english-1", level: "SSC", groups: ["science", "humanities", "business_studies"], paperNumber: 1, description: "SSC English 1st Paper" },
    { name: "English 2nd Paper", code: "english-2", level: "SSC", groups: ["science", "humanities", "business_studies"], paperNumber: 2, description: "SSC English 2nd Paper" },
    { name: "Mathematics", code: "mathematics", level: "SSC", groups: ["science", "humanities", "business_studies"], description: "Sample SSC Mathematics subject" },
    { name: "ICT", code: "ict", level: "SSC", groups: ["science", "humanities", "business_studies"], description: "SSC Information and Communication Technology" },
    { name: "Bangladesh & Global Studies", code: "bgs", level: "SSC", groups: ["science"], description: "SSC Bangladesh and Global Studies" },
    { name: "General Science", code: "general-science", level: "SSC", groups: ["humanities", "business_studies"], description: "SSC General Science" },
    { name: "Religion & Moral Education", code: "religion", level: "SSC", groups: ["science", "humanities", "business_studies"], description: "SSC Religion and Moral Education" },

    // SSC Science
    { name: "Physics", code: "physics", level: "SSC", groups: ["science"], description: "SSC Physics" },
    { name: "Chemistry", code: "chemistry", level: "SSC", groups: ["science"], description: "SSC Chemistry" },
    { name: "Biology", code: "biology", level: "SSC", groups: ["science"], description: "SSC Biology" },
    { name: "Higher Mathematics", code: "higher-math", level: "SSC", groups: ["science"], description: "SSC Higher Mathematics" },

    // SSC Business Studies
    { name: "Accounting", code: "accounting", level: "SSC", groups: ["business_studies"], description: "SSC Accounting" },
    { name: "Business Entrepreneurship", code: "business-entrepreneurship", level: "SSC", groups: ["business_studies"], description: "SSC Business Entrepreneurship" },
    { name: "Finance & Banking", code: "finance-banking", level: "SSC", groups: ["business_studies"], description: "SSC Finance & Banking" },

    // SSC Humanities
    { name: "History of Bangladesh & World Civilization", code: "history", level: "SSC", groups: ["humanities"], description: "SSC History" },
    { name: "Geography & Environment", code: "geography", level: "SSC", groups: ["humanities"], description: "SSC Geography & Environment" },
    { name: "Civics & Citizenship", code: "civics", level: "SSC", groups: ["humanities"], description: "SSC Civics & Citizenship" },
    { name: "Economics", code: "economics", level: "SSC", groups: ["humanities"], description: "SSC Economics" }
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
            console.log(`Created subject: ${subject.level} - ${subject.name}`);
        } else {
            console.log(`Subject already exists: ${subject.level} - ${subject.name}`);
        }

        const key = `${subject.level}:${subject.code}`;
        subjects[key] = subject;
    }

    return subjects;
};

module.exports = seedSubjects;