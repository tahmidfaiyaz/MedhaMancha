const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const rules = require("../src/services/notificationRules");

function load(relative, dependencies, env = {}) {
    const module = { exports: {} };
    vm.runInNewContext(readFileSync(path.join(__dirname, "../src", relative), "utf8"), {
        module, require: name => {
            assert.ok(name in dependencies, "Unexpected dependency: " + name);
            return dependencies[name];
        },
        Date, setTimeout, process: { env }, console
    });
    return module.exports;
}

function fixture({ examDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10), email = true } = {}) {
    const userId = "student";
    const cards = [];
    const mail = [];
    const pending = [];
    const locks = new Map();
    const completed = new Set();
    const task = { _id: "task", title: "Review", completed: false };
    const track = { _id: "custom", curriculum: "Personal", privateCurriculum: true, examDate, courses: [{ name: "Physics", tasks: [task] }], set(data) { Object.assign(this, data); } };
    const plan = { _id: "official", userId, tracks: [track], targetChapterIds: [],
        async save() {} };
    plan.tracks.id = value => plan.tracks.find(t => t._id === value);
    const push = plan.tracks.push.bind(plan.tracks);
    plan.tracks.push = value => {
        value._id = "new-track";
        for (const course of value.courses) for (const topic of course.tasks) topic._id = "topic-" + topic.title;
        return push(value);
    };
    function query(rows) {
        return { select() { return this; }, sort() { return this; }, populate() { return this; },
            async lean() { return rows; }, limit(n) { return Promise.resolve(rows.slice(0, n)); } };
    }
    const match = (row, filter) => Object.entries(filter).every(([key, value]) => {
        if (key === "$or") return value.some(f => match(row, f));
        if (value && "$nin" in Object(value)) return !value.$nin.includes(row[key]);
        if (value && "$lte" in Object(value)) return row[key] != null && row[key] <= value.$lte;
        if (value && "$ne" in Object(value)) return row[key] !== value.$ne;
        return row[key] === value;
    });
    const Notification = {
        find: filter => query(cards.filter(row => match(row, filter))),
        exists: async filter => cards.some(row => match(row, filter)),
        create: async event => {
            assert.ok(!cards.some(row => row.userId === event.userId && row.eventKey === event.eventKey));
            const row = { ...event, _id: "card-" + cards.length, archivedAt: null, emailSentAt: null, emailRetryAt: null };
            row.updateOne = async patch => Object.assign(row, patch);
            cards.push(row);
            return row;
        },
        updateOne: async (filter, update) => {
            const row = cards.find(x => match(x, filter));
            if (row) Object.assign(row, update.$set);
            return { modifiedCount: row ? 1 : 0 };
        },
        updateMany: async (filter, update) => {
            cards.filter(row => match(row, filter)).forEach(row => Object.assign(row, update.$set));
        }
    };
    const StudyPlan = {
        find: filter => query(filter.userId === userId ? [plan] : []),
        findOne: async filter => filter.userId === userId ? plan : null,
        findOneAndUpdate: async (filter, update) => {
            assert.equal(filter.userId, userId);
            Object.assign(plan, update.$set);
            return plan;
        }
    };
    const JobLock = {
        async updateOne(filter, update) {
            if (locks.has(filter._id) && locks.get(filter._id) > filter.lastRunAt.$lte)
                throw Object.assign(new Error("locked"), { code: 11000 });
            locks.set(filter._id, update.$set.lastRunAt);
        },
        async deleteOne(filter) {
            if (locks.get(filter._id) === filter.lastRunAt) locks.delete(filter._id);
        }
    };
    const chapter = { _id: "chapter", name: "Motion", chapterNumber: 1, subjectId: { name: "Physics" }, subtopics: [] };
    const ChapterProgress = {
        find: filter => ({ async distinct() { assert.equal(filter.userId, userId); return [...completed]; } }),
        findOneAndUpdate: async (filter, update) => {
            if (update.$set.completionStatus === "completed") completed.add(filter.chapterId);
            else completed.delete(filter.chapterId);
            return {};
        }
    };
    const scheduler = load("services/notificationScheduler.js", {
        "../models/Notification": Notification,
        "../models/User": { findOne: filter => query(filter._id === userId ? { email: "student@example.test" } : null) },
        "../models/StudyPlan": StudyPlan,
        "../models/Chapter": { find: () => query([chapter]) },
        "../models/Subject": {}, "../models/ChapterProgress": ChapterProgress,
        "../models/ExamAttempt": {}, "../models/JobLock": JobLock,
        "@vercel/functions": { waitUntil: p => pending.push(p) },
        "./emailService": { sendMailtrapEmail: async msg => mail.push(msg) },
        "./notificationRules": rules
    }, { VERCEL: "1", NOTIFICATION_EMAIL: email ? "mailtrap" : "", MAILTRAP_API_TOKEN: "fake", MAILTRAP_FROM: "sender@example.test" });
    const controller = load("controllers/studyPlanController.js", {
        "../models/StudyCatalog": {}, "../utils/studyCatalog": { programmes: [], normalize: value => value.toLowerCase() },
        "../models/StudyPlan": StudyPlan, "../models/Notification": Notification,
        "../services/notificationScheduler": scheduler,
        "../models/ChapterProgress": ChapterProgress,
        "./bookmarkController": { allowedChapters: async () => ["chapter"] },
        "../utils/module1": {
            check: (condition, status, message) => { if (!condition) throw Object.assign(new Error(message), { status }); },
            id: x => x, text: x => x, integer: x => x, choice: x => x, same: (a, b) => a === b,
            ok: (_res, item) => item, route: handler => handler, chapter: async () => chapter
        }
    });
    return { userId, plan, task, cards, mail, completed, scheduler, controller, pending,
        active: () => cards.filter(c => !c.archivedAt),
        async drain() { await Promise.all(pending.splice(0)); }
    };
}

test("study plan changes immediately create both reminder types, preserve one email per card, and archive completed tasks", async () => {
    const f = fixture();
    const req = { user: { _id: f.userId }, body: {
        title: "Official plan", examTargetDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
        dailyStudyMinutes: 30, targetChapterIds: ["chapter"]
    } };
    await f.controller.savePlan(req, {});
    assert.equal(f.active().length, 2);
    await f.drain();
    assert.equal(f.mail.length, 2);
    assert.ok(f.mail.every(m => m.to === "student@example.test"));
    // Concurrent/repeated saves must not duplicate cards or send emails again.
    await Promise.all([f.controller.savePlan(req, {}), f.controller.savePlan(req, {})]);
    await f.drain();
    assert.equal(f.active().length, 2);
    assert.equal(f.cards.length, 2);
    assert.equal(f.mail.length, 2);
    await f.controller.updateTask({ user: req.user, params: { taskId: "task" }, body: { completed: true } }, {});
    assert.equal(f.active().length, 1);
    await f.controller.setProgress({ user: req.user, params: { chapterId: "chapter" }, body: { completionStatus: "completed" } }, {});
    assert.equal(f.active().length, 0);
    await f.drain();
    assert.equal(f.mail.length, 2);
});

test("a future track outside the seven-day window creates no card or email", async () => {
    const f = fixture({ examDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10) });
    await f.scheduler.onStudyPlanChanged(f.userId);
    await f.drain();
    assert.equal(f.active().length, 0);
    assert.equal(f.mail.length, 0);
});

test("email disabled still creates an in-app reminder", async () => {
    const f = fixture({ email: false });
    await f.scheduler.onStudyPlanChanged(f.userId);
    await f.drain();
    assert.equal(f.active().length, 1);
    assert.equal(f.mail.length, 0);
});

test("new personalized track save creates and emails its own reminder immediately", async () => {
    const f = fixture();
    f.plan.tracks.splice(0);
    await f.controller.saveTrack({ user: { _id: f.userId }, body: {
        privateCurriculum: true, curriculum: "Personal", dailyMinutes: 30,
        examDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
        courses: [{ name: "Physics", tasks: [{ title: "Review" }] }]
    } }, {});
    assert.equal(f.active().length, 1);
    assert.match(f.active()[0].eventKey, /^syllabus:track:new-track:/);
    await f.drain();
    assert.equal(f.mail.length, 1);
});
