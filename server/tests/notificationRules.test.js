const { test } = require("node:test");
const assert = require("node:assert/strict");
const { syllabusReminder, syncSyllabusReminders, previousWeek, weeklyReport } = require("../src/services/notificationRules");
const now = new Date("2026-12-10T20:00:00Z"); // already Dec 11 in Dhaka
const plan = { userId: "student", _id: "plan", examTargetDate: "2026-12-18", targetChapterIds: ["a", "b"] };

const chapters = [{ _id: "bio1", subjectId: { name: "Physics" }, chapterNumber: 2, name: "Vectors" }];

test("syllabus reminder includes the 7-day boundary and has a stable key", () => {
    const alert = syllabusReminder(plan, chapters, now);
    assert.equal(alert.eventKey, "syllabus:plan:2026-12-18");
    assert.match(alert.message, /Physics · Chapter 2: Vectors/);
    assert.equal(syllabusReminder({ ...plan, examTargetDate: "2026-12-19" }, chapters, now), null);
});

test("past and completed plans do not notify", () => {
    assert.equal(syllabusReminder(plan, [], now), null);
    assert.equal(syllabusReminder({ ...plan, examTargetDate: "2026-12-10" }, chapters, now), null);
});

test("weekly range is the last completed Monday-to-Monday week in Dhaka", () => {
    const week = previousWeek(new Date("2026-12-06T18:00:00Z"));
    assert.equal(week.key, "2026-11-30");
    assert.equal(week.start.toISOString(), "2026-11-29T18:00:00.000Z");
    assert.equal(week.end.toISOString(), "2026-12-06T18:00:00.000Z");
});

test("no inactive-week alert; accuracy is weighted by question count", () => {
    const week = previousWeek(now);
    assert.equal(weeklyReport("student", week, [], 0, now), null);
    const report = weeklyReport("student", week, [{ correctCount: 2, questionSnapshots: [1, 2, 3] },
        { correctCount: 0, questionSnapshots: [1] }], 1, now);
    assert.match(report.message, /50%/);
});


const activeRows = rows => ({
    select() { return this; },
    sort() { return this; },
    async lean() { return rows; }
});

test("a seeded Chapter 1 prefix is not repeated", () => {
    const alert = syllabusReminder(plan, [{
        _id: "chem1", subjectId: { name: "Chemistry First Paper" }, chapterNumber: 1,
        name: "Chapter 1: Introduction to Chemistry"
    }], now);
    assert.match(alert.message, /Chemistry First Paper · Chapter 1: Introduction to Chemistry/);
    assert.equal((alert.message.match(/Chapter 1/g) || []).length, 1);
});

test("an unchanged syllabus reminder retains its read state", async () => {
    const event = syllabusReminder(plan, chapters, now);
    const writes = [];
    const Notification = {
        find: () => activeRows([event]),
        updateOne: async (...args) => writes.push(args),
        updateMany: async (...args) => writes.push(args),
        create: async () => assert.fail("Routine scans must not make new cards")
    };
    await syncSyllabusReminders(Notification, plan.userId, [event], now);
    assert.deepEqual(writes[0][1].$set, { message: event.message, syllabusDetails: event.syllabusDetails, syllabusSignature: event.syllabusSignature });
    assert.deepEqual(writes[1][0].eventKey, { $nin: [event.eventKey] });
});

test("adding a chapter saves a distinct current card and archives the old one", async () => {
    const old = syllabusReminder(plan, chapters, now);
    const next = syllabusReminder(plan, [...chapters, {
        _id: "chem1", subjectId: { name: "Chemistry" }, chapterNumber: 1, name: "Atomic Structure"
    }], now);
    let created;
    const Notification = {
        find: () => activeRows([old]),
        updateOne: async () => assert.fail("Do not rewrite the old snapshot"),
        create: async event => { created = event; },
        updateMany: async (filter, update) => {
            assert.equal(filter.type, "syllabus");
            assert.deepEqual(filter.eventKey, { $nin: [created.eventKey] });
            assert.equal(update.$set.archivedAt, now);
        }
    };
    await syncSyllabusReminders(Notification, plan.userId, [next], now);
    assert.notEqual(created.eventKey, old.eventKey);
    assert.match(created.message, /Vectors.*Atomic Structure/);
    assert.deepEqual(created.syllabusDetails.chapters, [
        { subject: "Physics", title: "Chapter 2: Vectors" },
        { subject: "Chemistry", title: "Chapter 1: Atomic Structure" }
    ]);
    assert.equal(created.readAt, undefined); // the model defaults to unread
});

test("all-complete plan archives its current card without creating another", async () => {
    const Notification = {
        find: () => activeRows([]),
        create: async () => assert.fail("No reminder to create"),
        updateMany: async (filter) => {
            assert.deepEqual(filter.eventKey, { $nin: [] });
            assert.equal(filter.type, "syllabus");
        }
    };
    await syncSyllabusReminders(Notification, plan.userId, [], now);
});

test("all six chapter names are included in inbox details", () => {
    const six = Array.from({ length: 6 }, (_, i) => ({
        _id: "chapter-" + i, subjectId: { name: "Subject " + i },
        chapterNumber: 1, name: "Measurements"
    }));
    const alert = syllabusReminder(plan, six, now);
    assert.equal(alert.syllabusDetails.chapters.length, 6);
    assert.equal(alert.syllabusDetails.chapters[5].subject, "Subject 5");
    assert.equal(alert.syllabusDetails.more, 0);
    assert.match(alert.message, /and 3 more/);
});
