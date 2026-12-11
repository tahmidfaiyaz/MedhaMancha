const { createHash, randomUUID } = require("node:crypto");

const DAY = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET = 6 * 60 * 60 * 1000;
const dateOnly = date => new Date(date).toISOString().slice(0, 10);

function syllabusReminder(plan, unfinished, now) {
    // On dev, the StudyPlan saves its calendar date as a UTC date.
    const target = dateOnly(plan.examTargetDate);
    const today = dateOnly(now.getTime() + DHAKA_OFFSET);
    const days = (Date.parse(target) - Date.parse(today)) / DAY;
    if (!unfinished.length || days < 0 || days > 7) return null;
    const chapters = unfinished.map(chapter => {
        const subject = chapter.subjectId?.name || "";
        const number = "Chapter " + chapter.chapterNumber;
        const name = chapter.name.trim();
        const alreadyNumbered = new RegExp("^Chapter\\s+" + chapter.chapterNumber + "(?!\\d)\\b", "i").test(name);
        const title = alreadyNumbered ? name : number + ": " + name;
        const compactTitle = title.toLowerCase() === (number + ": Introduction to " + subject).toLowerCase()
            ? number + ": Introduction" : title;
        return { subject: subject.slice(0, 55), title: compactTitle.slice(0, 85) };
    });
    const named = chapters.slice(0, 3).map(({ subject, title }) => subject ? subject + " · " + title : title);
    const extra = unfinished.length > named.length ? " (and " + (unfinished.length - named.length) + " more)" : "";
    return {
        userId: plan.userId, type: "syllabus", eventKey: "syllabus:" + plan._id + ":" + target,
        syllabusSignature: createHash("sha256").update(JSON.stringify(
            unfinished.map(chapter => String(chapter._id)).sort()
        )).digest("hex"),
        title: "Syllabus milestone reminder",
        // The inbox has every chapter; the email/plain-text summary stays short.
        syllabusDetails: { examDate: target, chapters, more: 0 },
        message: "Exam on " + target + ". Still to review: " + named.join("; ") + extra + ".",
        dueAt: now
    };
}

// Reconcile only this student's syllabus cards. The remaining alert types are untouched.
async function syncSyllabusReminders(Notification, userId, reminders, now) {
    const active = await Notification.find({ userId, type: "syllabus", archivedAt: null })
        .select("eventKey syllabusSignature").sort({ dueAt: -1, _id: -1 }).lean();
    const keep = [];
    for (const event of reminders) {
        const sameDate = active.find(card => card.eventKey === event.eventKey ||
            card.eventKey.startsWith(event.eventKey + ":revision:"));
        if (sameDate && (!sameDate.syllabusSignature || sameDate.syllabusSignature === event.syllabusSignature)) {
            // Formatting fixes and routine scans do not reset the card or its read state.
            await Notification.updateOne({ userId, eventKey: sameDate.eventKey, archivedAt: null }, {
                $set: { message: event.message, syllabusDetails: event.syllabusDetails, syllabusSignature: event.syllabusSignature }
            }, { runValidators: true });
            keep.push(sameDate.eventKey);
            continue;
        }
        const eventKey = sameDate || await Notification.exists({ userId, eventKey: event.eventKey })
            ? event.eventKey + ":revision:" + randomUUID() : event.eventKey;
        await Notification.create({ ...event, eventKey });
        keep.push(eventKey);
    }
    // A changed or completed plan leaves an unchanged, read-only snapshot in history.
    await Notification.updateMany({
        userId, type: "syllabus", archivedAt: null, eventKey: { $nin: keep }
    }, { $set: { archivedAt: now } });
}

function previousWeek(now) {
    // Use Monday midnight in Dhaka as the boundary; the range excludes this week.
    const local = new Date(now.getTime() + DHAKA_OFFSET);
    local.setUTCHours(0, 0, 0, 0);
    const monday = local.getTime() - ((local.getUTCDay() + 6) % 7) * DAY;
    return {
        key: dateOnly(monday - 7 * DAY),
        start: new Date(monday - 7 * DAY - DHAKA_OFFSET),
        end: new Date(monday - DHAKA_OFFSET)
    };
}

function weeklyReport(userId, week, attempts, chapters, now) {
    if (!attempts.length && !chapters) return null;
    const correct = attempts.reduce((sum, a) => sum + (a.correctCount || 0), 0);
    const questions = attempts.reduce((sum, a) => sum + (a.questionSnapshots?.length || 0), 0);
    const accuracy = questions ? " Answer accuracy: " + Math.round(correct * 100 / questions) + "%." : "";
    return {
        userId, type: "weekly", eventKey: "weekly:" + week.key,
        title: "Weekly progress report",
        message: "Week of " + week.key + ": " + attempts.length + " finished mock test(s), " + chapters + " chapter(s) currently complete and last updated that week." + accuracy,
        dueAt: now
    };
}

module.exports = { syllabusReminder, syncSyllabusReminders, previousWeek, weeklyReport };
