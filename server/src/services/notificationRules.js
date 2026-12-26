
const {
    createHash,
    randomUUID
} = require("node:crypto");

const DAY = 24 * 60 * 60 * 1000;

const DHAKA_OFFSET = 6 * 60 * 60 * 1000;

const dateOnly = date =>
    new Date(date).toISOString().slice(0, 10);


// Generate a syllabus reminder.
function syllabusReminder(plan, unfinished, now) {

    if (!plan.examTargetDate) return null;

    const target = dateOnly(plan.examTargetDate);

    const today = dateOnly(
        now.getTime() + DHAKA_OFFSET
    );

    const days =
        (Date.parse(target) - Date.parse(today)) / DAY;


    // Only notify within seven days of an exam.
    if (
        !unfinished.length ||
        days < 0 ||
        days > 7
    ) {
        return null;
    }


    const chapters = unfinished.map(chapter => {

        const subject =
            chapter.subjectId?.name || "";

        const name = chapter.name.trim();


        // Member 3's personal topics may not have
        // official chapter numbers.
        if (chapter.chapterNumber == null) {

            return {
                subject: subject.slice(0, 55),
                title: name.slice(0, 85)
            };
        }


        // Format original curriculum chapters.
        const number =
            "Chapter " + chapter.chapterNumber;

        const alreadyNumbered = new RegExp(
            "^Chapter\\s+" +
            chapter.chapterNumber +
            "(?!\\d)\\b",
            "i"
        ).test(name);


        const title = alreadyNumbered

            ? name

            : number + ": " + name;


        const compactTitle =
            title.toLowerCase() ===
            (
                number +
                ": Introduction to " +
                subject
            ).toLowerCase()

                ? number + ": Introduction"

                : title;


        return {
            subject: subject.slice(0, 55),
            title: compactTitle.slice(0, 85)
        };
    });


    // Keep email and plain-text messages short.
    const named = chapters
        .slice(0, 3)
        .map(({ subject, title }) =>

            subject
                ? subject + " · " + title
                : title
        );


    const extra = unfinished.length > named.length

        ? " (and " +
            (unfinished.length - named.length) +
            " more)"

        : "";


    return {

        userId: plan.userId,

        type: "syllabus",

        eventKey:
            "syllabus:" +
            plan._id +
            ":" +
            target,


        // Detect changes to the unfinished tasks.
        syllabusSignature: createHash("sha256")
            .update(
                JSON.stringify(
                    unfinished
                        .map(chapter =>
                            String(chapter._id)
                        )
                        .sort()
                )
            )
            .digest("hex"),


        title: "Syllabus milestone reminder",


        // Store all unfinished chapters and topics.
        syllabusDetails: {
            examDate: target,
            chapters,
            more: 0
        },


        message:
            "Exam on " +
            target +
            ". Still to review: " +
            named.join("; ") +
            extra +
            ".",


        dueAt: now
    };
}


// Synchronize current syllabus reminders.
async function syncSyllabusReminders(
    Notification,
    userId,
    reminders,
    now
) {

    const active = await Notification.find({

        userId,

        type: "syllabus",

        archivedAt: null

    })
        .select("eventKey syllabusSignature")
        .sort({
            dueAt: -1,
            _id: -1
        })
        .lean();


    const keep = [];


    for (const event of reminders) {

        const sameDate = active.find(card =>

            card.eventKey === event.eventKey ||

            card.eventKey.startsWith(
                event.eventKey + ":revision:"
            )
        );


        // Preserve an unchanged reminder and its read status.
        if (
            sameDate &&
            (
                !sameDate.syllabusSignature ||

                sameDate.syllabusSignature ===
                    event.syllabusSignature
            )
        ) {

            await Notification.updateOne(

                {
                    userId,
                    eventKey: sameDate.eventKey,
                    archivedAt: null
                },

                {
                    $set: {

                        message: event.message,

                        syllabusDetails:
                            event.syllabusDetails,

                        syllabusSignature:
                            event.syllabusSignature
                    }
                },

                {
                    runValidators: true
                }
            );

            keep.push(sameDate.eventKey);

            continue;
        }


        // Create a new revision if the plan has changed.
        const eventKey =

            sameDate ||

            await Notification.exists({
                userId,
                eventKey: event.eventKey
            })

                ? event.eventKey +
                    ":revision:" +
                    randomUUID()

                : event.eventKey;


        await Notification.create({

            ...event,

            eventKey
        });

        keep.push(eventKey);
    }


    // Archive outdated or completed reminders.
    await Notification.updateMany(

        {
            userId,

            type: "syllabus",

            archivedAt: null,

            eventKey: {
                $nin: keep
            }
        },

        {
            $set: {
                archivedAt: now
            }
        }
    );
}


// Calculate the previous completed week in Dhaka.
function previousWeek(now) {

    const local = new Date(
        now.getTime() + DHAKA_OFFSET
    );

    local.setUTCHours(0, 0, 0, 0);

    const monday =

        local.getTime() -

        ((local.getUTCDay() + 6) % 7) * DAY;


    return {

        key: dateOnly(monday - 7 * DAY),

        start: new Date(
            monday - 7 * DAY - DHAKA_OFFSET
        ),

        end: new Date(
            monday - DHAKA_OFFSET
        )
    };
}


// Generate a weekly progress notification.
function weeklyReport(
    userId,
    week,
    attempts,
    chapters,
    now
) {

    if (!attempts.length && !chapters) {
        return null;
    }


    const correct = attempts.reduce(

        (sum, attempt) =>
            sum + (attempt.correctCount || 0),

        0
    );


    const questions = attempts.reduce(

        (sum, attempt) =>
            sum + (attempt.questionSnapshots?.length || 0),

        0
    );


    const accuracy = questions

        ? " Answer accuracy: " +

            Math.round(correct * 100 / questions) +

            "%."

        : "";


    return {

        userId,

        type: "weekly",

        eventKey: "weekly:" + week.key,

        title: "Weekly progress report",

        message:
            "Week of " +
            week.key +
            ": " +
            attempts.length +
            " finished mock test(s), " +
            chapters +
            " chapter(s) currently complete and last updated that week." +
            accuracy,

        dueAt: now
    };
}


module.exports = {
    syllabusReminder,
    syncSyllabusReminders,
    previousWeek,
    weeklyReport
};
