// Manage the student’s study plan and syllabus progress.

const StudyPlan = require("../models/StudyPlan");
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
    ok(res, item);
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
    ok(res, item);
});

module.exports = {
    getPlan,
    savePlan,
    progress,
    setProgress
};
