const { test } = require("node:test");
const assert = require("node:assert/strict");
const StudyPlan = require("../src/models/StudyPlan");
const Notification = require("../src/models/Notification");
const { deleteTrack, deleteChapterPlan } = require("../src/controllers/studyPlanController");

const userId = "111111111111111111111111";
const trackId = "222222222222222222222222";
const planId = "333333333333333333333333";

async function remove(handler, params = {}) {
    const req = { method: "DELETE", user: { _id: userId }, params, body: { userId: "someone-else" } };
    const res = { set() {}, status(code) { this.code = code; return this; }, json() {} };
    await handler(req, res, error => { throw error; });
    return res.code;
}

test("deletion targets only the signed-in student's selected track and its reminders", async t => {
    const update = t.mock.method(StudyPlan, "updateOne", async () => ({ matchedCount: 1 }));
    const archive = t.mock.method(Notification, "updateMany", async () => ({}));
    assert.equal(await remove(deleteTrack, { trackId }), 200);
    const [filter, change] = update.mock.calls[0].arguments;
    assert.deepEqual(filter, { userId, "tracks._id": trackId });
    assert.deepEqual(change.$pull, { tracks: { _id: trackId } });
    const [cards, patch] = archive.mock.calls[0].arguments;
    assert.deepEqual(cards, { userId, type: "syllabus", archivedAt: null,
        eventKey: { $regex: `^syllabus:track:${trackId}:` } });
    assert.ok(patch.$set.archivedAt instanceof Date);
});

test("invalid, missing or unowned tracks cannot trigger notification changes", async t => {
    const update = t.mock.method(StudyPlan, "updateOne", async () => ({ matchedCount: 0 }));
    const archive = t.mock.method(Notification, "updateMany", async () => ({}));
    assert.equal(await remove(deleteTrack, { trackId: "invalid" }), 400);
    assert.equal(update.mock.callCount(), 0);
    assert.equal(await remove(deleteTrack, { trackId }), 404);
    assert.equal(archive.mock.callCount(), 0);
});

test("deleting the chapter plan resets chapter goals without modifying personal tracks", async t => {
    const update = t.mock.method(StudyPlan, "findOneAndUpdate", async () => ({ _id: planId }));
    const archive = t.mock.method(Notification, "updateMany", async () => ({}));
    assert.equal(await remove(deleteChapterPlan), 200);
    const [filter, change] = update.mock.calls[0].arguments;
    assert.deepEqual(filter, { userId, examTargetDate: { $ne: null } });
    assert.deepEqual(change.$unset, { examTargetDate: 1 });
    assert.deepEqual(change.$set.targetChapterIds, []);
    assert.ok(!("tracks" in change.$set));
    assert.equal(archive.mock.calls[0].arguments[0].eventKey.$regex, `^syllabus:${planId}:`);
});

test("a student without a saved chapter plan gets a 404 and keeps all reminders", async t => {
    t.mock.method(StudyPlan, "findOneAndUpdate", async () => null);
    const archive = t.mock.method(Notification, "updateMany", async () => ({}));
    assert.equal(await remove(deleteChapterPlan), 404);
    assert.equal(archive.mock.callCount(), 0);
});
