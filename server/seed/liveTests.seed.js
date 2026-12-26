// Demo data for the Live Model Test & Nationwide Peer Ranking Engine (Module 3, Member 1).
// Creates one HSC science peer student per education board, a finished live test with
// published ranks, and an upcoming test that starts a few minutes after seeding.

const LiveTest = require("../src/models/LiveTest");
const Attempt = require("../src/models/LiveTestAttempt");
const User = require("../src/models/User");
const ROLES = require("../src/constants/roles");
const { hashPassword } = require("../src/utils/password");
const { BOARD_CODES } = require("../src/constants/academic");
const { scoreAttempt } = require("../src/services/examScoring");
const { accuracy } = require("../src/services/liveRanking");
const { buildPaper, scheduleTest, publishResults, shuffled, pickQuestions, questionBank } = require("../src/services/liveTestService");

const FINISHED_TITLE = "Grand HSC Model Test – Physics 1st Paper (Demo, finished)";
const UPCOMING_TITLE = "Grand HSC Model Test – Physics 1st Paper";
const capital = value => value[0].toUpperCase() + value.slice(1);

// One HSC science student on each board, so board-wise lists have data.
async function seedPeers() {
    const peers = [];
    for (const boardCode of BOARD_CODES) {
        const email = `peer.${boardCode}@example.test`;
        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                name: `Demo Peer ${capital(boardCode)}`,
                email,
                passwordHash: await hashPassword(process.env.SEED_PASSWORD),
                role: ROLES.STUDENT,
                emailVerified: true,
                academicProfile: { boardCode, level: "HSC", group: "science" }
            });
            console.log(`Created user: ${email}`);
        }
        peers.push(user);
    }
    return peers;
}

// A test that finished yesterday, with submitted attempts and published ranks.
async function seedFinished(subject, admin, educator, students, picked) {
    if (await LiveTest.exists({ title: FINISHED_TITLE }))
        return console.log("Live test already exists:", FINISHED_TITLE);

    const startsAt = new Date(Date.now() - 24 * 3600 * 1000);
    const test = new LiveTest({
        title: FINISHED_TITLE,
        description: "Seeded example with published nationwide and board-wise ranks.",
        subjectId: subject._id,
        level: subject.level,
        groups: subject.groups,
        ...picked,
        durationSeconds: 30 * 60,
        lateEntrySeconds: 10 * 60,
        negativeMark: 0.25,
        startsAt,
        createdBy: educator._id
    });
    test.paper = await buildPaper(test);
    test.status = "scheduled";
    test.scheduledBy = admin._id;
    test.scheduledAt = new Date(startsAt.getTime() - 3 * 24 * 3600 * 1000);
    await test.save();

    // Each student gets a different, repeatable share of correct answers.
    for (const [index, student] of students.entries()) {
        const questionSnapshots = shuffled(test.paper.map(q => q.toObject()));
        const answers = questionSnapshots.flatMap((q, n) => {
            if ((n + index) % 7 === 0)
                return [];
            const correct = (n * 3 + index * 5) % 10 < 9 - (index % 6);
            const wrong = q.options.find(o => o.key !== q.correctOptionKey).key;
            return [{ questionId: q.questionId, selectedOptionKey: correct ? q.correctOptionKey : wrong }];
        });
        const markingRules = { marksPerCorrect: test.marksPerCorrect, negativeMark: test.negativeMark };
        const scores = scoreAttempt(questionSnapshots, answers, markingRules);
        const startedAt = new Date(startsAt.getTime() + (index % 4) * 60000);
        await Attempt.create({
            liveTestId: test._id,
            userId: student._id,
            subjectId: subject._id,
            title: test.title,
            boardCode: student.academicProfile.boardCode,
            questionSnapshots,
            answers,
            markingRules,
            startedAt,
            deadlineAt: test.endsAt,
            submittedAt: new Date(startedAt.getTime() + (18 + index) * 60000),
            status: "submitted",
            ...scores,
            accuracy: accuracy(scores.correctCount, scores.incorrectCount)
        });
    }

    const published = await publishResults(test._id);
    console.log(`Created live test with ${published.participantCount} ranked attempts:`, FINISHED_TITLE);
}

// An upcoming test, scheduled the same way an administrator schedules one.
async function seedUpcoming(subject, admin, educator, picked) {
    if (await LiveTest.exists({ title: UPCOMING_TITLE, status: "scheduled", startsAt: { $gt: new Date() } }))
        return console.log("Upcoming live test already exists:", UPCOMING_TITLE);

    const minutes = Math.max(2, Number(process.env.LIVE_TEST_DEMO_START_MINUTES) || 5);
    const test = await LiveTest.create({
        title: UPCOMING_TITLE,
        description: "Seeded demo. Join from the Live model tests page once it starts.",
        subjectId: subject._id,
        level: subject.level,
        groups: subject.groups,
        ...picked,
        durationSeconds: 15 * 60,
        lateEntrySeconds: 10 * 60,
        negativeMark: 0.25,
        startsAt: new Date(Date.now() + minutes * 60000),
        createdBy: educator._id
    });
    const { notified } = await scheduleTest(test, admin);
    console.log(`Scheduled live test starting in ${minutes} minutes (${notified} reminders):`, UPCOMING_TITLE);
}

async function seedLiveTests(subjects) {
    const admin = await User.findOne({ email: "admin@example.test" });
    const educator = await User.findOne({ email: "educator@example.test" });
    const subject = subjects["HSC:physics-1"];
    if (!admin || !educator || !subject)
        throw new Error("Live test seed references are missing");

    await Promise.all([LiveTest.init(), Attempt.init()]);

    // Hand-pick questions the way staff do: the first 25 for the finished test,
    // the next 10 for the upcoming one.
    const bank = await questionBank(subject._id);
    if (bank.length < 2)
        throw new Error("Seed the HSC Physics 1st Paper MCQs before live tests");
    const finishedIds = bank.slice(0, 25).map(q => q._id);
    const upcomingIds = bank.slice(25, 35).length ? bank.slice(25, 35).map(q => q._id) : finishedIds.slice(0, 10);

    const peers = await seedPeers();
    const demoStudents = await User.find({ email: { $in: ["student@example.test", "premium@example.test"] } });

    await seedFinished(subject, admin, educator, [...demoStudents, ...peers], await pickQuestions(subject._id, finishedIds));
    await seedUpcoming(subject, admin, educator, await pickQuestions(subject._id, upcomingIds));
}

module.exports = seedLiveTests;
