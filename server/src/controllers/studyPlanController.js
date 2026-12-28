// Manage the student’s study plan and syllabus progress.

const Catalog = require("../models/StudyCatalog");
const { programmes, normalize } = require("../utils/studyCatalog");
const StudyPlan = require("../models/StudyPlan");
const Notification = require("../models/Notification");
const { onStudyPlanChanged } = require("../services/notificationScheduler");
const ChapterProgress = require("../models/ChapterProgress");
const { allowedChapters } = require("./bookmarkController");
const { check, id, text, integer, choice, same, ok, route, chapter, subtopic } = require("../utils/module1");

// Fetch the study plan for the current student.
const getPlan = route(async (req, res) => ok(res, await StudyPlan.findOne({ userId: req.user._id }).populate("targetChapterIds", "name subjectId chapterNumber").lean()));

// Validate the target date, study time and chapters, then save the plan.
const savePlan = route(async (req, res) => {
    const { title, examTargetDate, dailyStudyMinutes, targetChapterIds } = req.body;
    check(typeof examTargetDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(examTargetDate), 400, "Choose an exam date");
    const date = new Date(examTargetDate + "T00:00:00.000Z");
    check(!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === examTargetDate, 400, "Invalid exam date");
    const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
    check(examTargetDate >= today, 400, "Exam date must not be in the past");
    check(Array.isArray(targetChapterIds) && targetChapterIds.length > 0 && targetChapterIds.length <= 100, 400, "Choose at least one chapter");
    const allowed = await allowedChapters(req.user);
    const selected = [...new Set(targetChapterIds.map(id))];
    check(selected.every(value => allowed.some(x => same(x, value))), 400, "Chapter outside your academic profile");
    const item = await StudyPlan.findOneAndUpdate({ userId: req.user._id }, {
        $set: {
            title: text(title, 150),
            examTargetDate: date,
            dailyStudyMinutes: integer(dailyStudyMinutes, 5, 1440),
            targetChapterIds: selected
        }
    }, {
        upsert: true,
        new: true,
        runValidators: true
    });
    await onStudyPlanChanged(req.user._id);
    ok(res, item);
});

// Match the scheduler's plan key, including reminders with a revision suffix.
async function archiveReminders(userId, key) {
    try {
        await Notification.updateMany({
            userId, type: "syllabus", archivedAt: null,
            eventKey: { $regex: `^syllabus:${key}:` }
        }, { $set: { archivedAt: new Date() } });
    } catch (error) {
        // The plan is already deleted. The next scheduler scan reconciles old cards.
        console.warn("Study plan reminder cleanup deferred:", error.name);
    }
}

// Both kinds of plan share one document. Never delete the student's other plans.
const deleteTrack = route(async (req, res) => {
    const userId = req.user._id;
    const trackId = id(req.params.trackId).toLowerCase();
    const result = await StudyPlan.updateOne(
        { userId, "tracks._id": trackId },
        { $pull: { tracks: { _id: trackId } }, $inc: { __v: 1 } }
    );
    check(result.matchedCount, 404, "Study plan not found");
    await archiveReminders(userId, `track:${trackId}`);
    ok(res, null, "Study plan deleted");
});

const deleteChapterPlan = route(async (req, res) => {
    const userId = req.user._id;
    const plan = await StudyPlan.findOneAndUpdate(
        { userId, examTargetDate: { $ne: null } },
        {
            $unset: { examTargetDate: 1 },
            $set: { title: "My study plan", dailyStudyMinutes: 60, targetChapterIds: [] }
        },
        { projection: { _id: 1 } }
    );
    check(plan, 404, "Chapter plan not found");
    await archiveReminders(userId, plan._id);
    ok(res, null, "Chapter plan deleted");
});

// Return chapter and subtopic progress for this student.
const progress = route(async (req, res) => {
    const allowed = await allowedChapters(req.user);
    ok(res, await ChapterProgress.find({
        userId: req.user._id,
        chapterId: { $in: allowed }
    }).lean());
});

// Validate the chapter/subtopics and save the student’s progress.
const setProgress = route(async (req, res) => {
    const ch = await chapter(req.params.chapterId);
    const allowed = await allowedChapters(req.user);
    check(allowed.some(value => same(value, ch._id)), 403, "Chapter outside your profile");
    // Scrolling through a formula records reading only, never mastery.
    if (req.body.formulaRead) {
        const Formula = require("../models/Formula");
        const formulaId = id(req.body.formulaRead.id);
        check(typeof req.body.formulaRead.done === "boolean", 400, "Invalid reading status");
        check(await Formula.exists({ _id: formulaId, chapterId: ch._id, status: "published" }), 404, "Published formula not found");
        const op = req.body.formulaRead.done ? "$addToSet" : "$pull";
        const item = await ChapterProgress.findOneAndUpdate({ userId: req.user._id, chapterId: ch._id }, {
            [op]: { reviewedFormulaIds: formulaId }
        }, { upsert: req.body.formulaRead.done, new: true, runValidators: true });
        return ok(res, item);
    }
    const patch = {};
    if (req.body.completionStatus !== undefined)
        patch.completionStatus = choice(req.body.completionStatus, ["not_started", "in_progress", "completed"]);
    if (req.body.subtopicProgress !== undefined) {
        const rows = req.body.subtopicProgress;
        check(Array.isArray(rows) && rows.length <= ch.subtopics.length, 400, "Invalid subtopic progress");
        patch.subtopicProgress = rows.map(row => ({
            subtopicId: subtopic(ch, id(row.subtopicId)),
            masteryStatus: choice(row.masteryStatus, ["weak", "reviewed", "mastered"])
        }));
        check(new Set(rows.map(row => row.subtopicId)).size === rows.length, 400, "Duplicate subtopic");
    }
    check(Object.keys(patch).length, 400, "No progress changes supplied");
    const item = await ChapterProgress.findOneAndUpdate({
        userId: req.user._id,
        chapterId: ch._id
    }, { $set: patch }, {
        upsert: true,
        new: true,
        runValidators: true
    });
    if (patch.completionStatus !== undefined) await onStudyPlanChanged(req.user._id);
    ok(res, item);
});

// Validate dates once at the boundary. Empty dates are allowed for personal tracks.
function optionalDate(value) {
    if (!value) return undefined;
    check(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value), 400, "Invalid exam date");
    const date = new Date(value + "T00:00:00.000Z");
    check(!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value, 400, "Invalid exam date");
    return date;
}

// Save one track, leaving every other track and the old official plan intact.
const saveTrack = route(async (req, res) => {
    const body = req.body;
    const privateCurriculum = body.privateCurriculum === true;
    const curriculum = privateCurriculum ? text(body.curriculum, 100) : choice(body.curriculum, programmes);
    check(Array.isArray(body.courses) && body.courses.length > 0 && body.courses.length <= 30, 400, "Select 1–30 courses");
    const allowed = (await allowedChapters(req.user)).map(String);
    let plan = await StudyPlan.findOne({ userId: req.user._id });
    if (!plan) plan = new StudyPlan({ userId: req.user._id, title: "My study plan", dailyStudyMinutes: 60 });
    const previous = body._id ? plan.tracks.id(id(body._id)) : null;
    check(!body._id || previous, 404, "Study plan not found");
    check(!plan.tracks.some(t => String(t._id) !== String(previous?._id) && t.privateCurriculum === privateCurriculum && normalize(t.curriculum) === normalize(curriculum)), 409, "You already have this curriculum; edit it instead");
    check(previous || plan.tracks.length < 15, 400, "Maximum 15 study tracks");
    const courses = [];
    for (const input of body.courses) {
        check(input && typeof input === "object", 400, "Invalid course");
        const name = text(input.name, 150);
        check(!courses.some(c => normalize(c.name) === normalize(name)), 400, "Duplicate course");
        const catalog = !privateCurriculum && input.catalogId ? await Catalog.findOne({ _id: id(input.catalogId), curriculum }) : null;
        check(!input.catalogId || catalog, 400, "Course does not belong to this curriculum");
        check(!catalog || normalize(catalog.name) === normalize(name), 400, "Catalogue course name mismatch");
        check(Array.isArray(input.tasks) && input.tasks.length <= 100, 400, "Maximum 100 topics per course");
        const oldCourse = previous?.courses.find(c => normalize(c.name) === normalize(name));
        const tasks = [];
        for (const row of input.tasks) {
            check(row && typeof row === "object", 400, "Invalid topic");
            const title = text(row.title, 200);
            check(!tasks.some(t => normalize(t.title) === normalize(title)), 400, "Duplicate topic");
            const old = oldCourse?.tasks.find(t => normalize(t.title) === normalize(title));
            const topic = catalog?.topics.find(t => t.key === normalize(title));
            // Only a real, authorised platform chapter may link to shared progress.
            const chapterId = topic?.chapterId && allowed.includes(String(topic.chapterId)) ? topic.chapterId : undefined;
            tasks.push({ ...(old ? { _id: old._id } : {}), title, completed: old?.completed || false, rating: old?.rating || "", chapterId });
        }
        courses.push({ ...(oldCourse ? { _id: oldCourse._id } : {}), name, catalogId: catalog?._id, tasks });
    }
    const data = { curriculum, privateCurriculum, examDate: optionalDate(body.examDate), dailyMinutes: integer(body.dailyMinutes, 5, 1440), courses };
    if (previous) previous.set(data);
    else plan.tracks.push(data);
    await plan.save();
    await onStudyPlanChanged(req.user._id);
    ok(res, plan, "Study preferences saved");
});

// Save only the chosen task; never accept another student's user ID.
const updateTask = route(async (req, res) => {
    const plan = await StudyPlan.findOne({ userId: req.user._id });
    const taskId = id(req.params.taskId);
    const task = plan?.tracks.flatMap(t => t.courses).flatMap(c => c.tasks).find(t => same(t._id, taskId));
    check(task, 404, "Task not found");
    if (req.body.completed !== undefined) {
        check(typeof req.body.completed === "boolean", 400, "Invalid completion status");
        if (task.chapterId) {
            const allowed = await allowedChapters(req.user);
            check(allowed.some(x => same(x, task.chapterId)), 403, "Chapter outside your profile");
            await ChapterProgress.findOneAndUpdate({ userId: req.user._id, chapterId: task.chapterId }, {
                $set: { completionStatus: req.body.completed ? "completed" : "in_progress" }
            }, { upsert: true, runValidators: true });
        } else task.completed = req.body.completed;
    }
    if (req.body.rating !== undefined) task.rating = choice(req.body.rating, ["", "weak", "reviewed", "mastered"]);
    await plan.save();
    if (req.body.completed !== undefined) await onStudyPlanChanged(req.user._id);
    ok(res, plan);
});

module.exports = {
    deleteTrack,
    deleteChapterPlan,
    saveTrack,
    updateTask,
    getPlan,
    savePlan,
    progress,
    setProgress
};
