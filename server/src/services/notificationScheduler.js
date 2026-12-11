
const Notification = require("../models/Notification");
const User = require("../models/User");
const StudyPlan = require("../models/StudyPlan");
const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");
const ChapterProgress = require("../models/ChapterProgress");
const Attempt = require("../models/ExamAttempt");

const {
    syllabusReminder,
    syncSyllabusReminders,
    previousWeek,
    weeklyReport
} = require("./notificationRules");


// Save a notification without creating duplicate events.
async function enqueue(event) {
    if (!event) return;

    try {
        await Notification.updateOne(
            {
                userId: event.userId,
                eventKey: event.eventKey
            },
            {
                $setOnInsert: event
            },
            {
                upsert: true,
                runValidators: true
            }
        );
    } catch (error) {
        if (error.code !== 11000) throw error;
    }
}


// Schedule a live test reminder.
function scheduleLiveTest(
    userId,
    testId,
    title,
    startsAt,
    { demo = false } = {}
) {
    const time = new Date(startsAt);

    return enqueue({
        userId,
        type: "live_test",

        eventKey:
            "live:" + testId + ":" + time.toISOString(),

        emailEnabled: !demo,

        title: demo
            ? "[Demo] Upcoming live model test"
            : "Upcoming live model test",

        message:
            String(title).slice(0, 260) +
            " starts at " +
            time.toISOString() +
            " (UTC).",

        dueAt: new Date(
            time.getTime() - 60 * 60 * 1000
        )
    });
}


// Schedule a subscription renewal reminder.
function scheduleRenewal(
    userId,
    subscriptionId,
    renewsAt,
    { demo = false } = {}
) {
    const time = new Date(renewsAt);

    return enqueue({
        userId,
        type: "renewal",

        eventKey:
            "renewal:" +
            subscriptionId +
            ":" +
            time.toISOString(),

        emailEnabled: !demo,

        title: demo
            ? "[Demo] Subscription renewal reminder"
            : "Subscription renewal reminder",

        message:
            "Your subscription is due to renew on " +
            time.toISOString().slice(0, 10) +
            ".",

        dueAt: new Date(
            time.getTime() - 3 * 24 * 60 * 60 * 1000
        )
    });
}


// Check all active students for notifications.
async function scan(now = new Date()) {

    const week = previousWeek(now);

    const students = User.find({
        role: "student",
        accountStatus: "active"
    })
        .select("_id")
        .lean()
        .cursor();

    for await (const student of students) {

        const userId = student._id;

        // Retrieve both original and personalized plans.
        const plans = await StudyPlan.find({ userId })
            .select(
                "userId examTargetDate targetChapterIds tracks"
            )
            .lean();

        const reminders = [];

        // Retrieve completed official chapters.
        const completed = await ChapterProgress.find({
            userId,
            completionStatus: "completed"
        }).distinct("chapterId");

        const done = new Set(completed.map(String));


        for (const plan of plans) {

            // ------------------------------------
            // 1. Original curriculum study plan
            // ------------------------------------

            if (plan.examTargetDate) {

                const ids = (plan.targetChapterIds || [])
                    .filter(
                        chapterId =>
                            !done.has(String(chapterId))
                    );

                const chapters = ids.length

                    ? await Chapter.find({
                        _id: { $in: ids }
                    })
                        .select(
                            "subjectId chapterNumber name"
                        )
                        .populate({
                            path: "subjectId",
                            select: "name",
                            model: Subject
                        })
                        .sort({
                            subjectId: 1,
                            chapterNumber: 1
                        })
                        .lean()

                    : [];

                const reminder = syllabusReminder(
                    plan,
                    chapters,
                    now
                );

                if (reminder) {
                    reminders.push(reminder);
                }
            }


            // ------------------------------------
            // 2. Member 3's personalized plans
            // ------------------------------------

            for (const track of plan.tracks || []) {

                // Skip plans without an exam date.
                if (!track.examDate) continue;

                const unfinished = [];

                for (const course of track.courses || []) {

                    for (const task of course.tasks || []) {

                        // Official chapters use ChapterProgress.
                        // Custom tasks use their own completed field.
                        const isCompleted = task.chapterId

                            ? done.has(String(task.chapterId))

                            : task.completed === true;

                        if (!isCompleted) {

                            unfinished.push({
                                _id: task._id,

                                name: task.title,

                                subjectId: {
                                    name:
                                        track.curriculum +
                                        " · " +
                                        course.name
                                }
                            });
                        }
                    }
                }

                // Give each personal plan its own identity.
                const reminder = syllabusReminder(
                    {
                        _id: `track:${track._id}`,
                        userId,
                        examTargetDate: track.examDate
                    },
                    unfinished,
                    now
                );

                if (reminder) {
                    reminders.push(reminder);
                }
            }
        }


        // Update current reminders and archive outdated ones.
        await syncSyllabusReminders(
            Notification,
            userId,
            reminders,
            now
        );


        // ------------------------------------
        // 3. Weekly progress report
        // ------------------------------------

        const eventKey = "weekly:" + week.key;

        if (await Notification.exists({
            userId,
            eventKey
        })) {
            continue;
        }

        const range = {
            $gte: week.start,
            $lt: week.end
        };

        const [attempts, chapters] = await Promise.all([

            Attempt.find({
                userId,
                submittedAt: range,
                status: {
                    $in: ["submitted", "expired"]
                }
            })
                .select(
                    "correctCount questionSnapshots.questionId"
                )
                .lean(),

            ChapterProgress.countDocuments({
                userId,
                completionStatus: "completed",
                updatedAt: range
            })
        ]);

        await enqueue(
            weeklyReport(
                userId,
                week,
                attempts,
                chapters,
                now
            )
        );
    }
}


// Send eligible email notifications.
async function sendDueEmail(now) {

    if (process.env.NOTIFICATION_EMAIL !== "smtp") {
        return;
    }

    if (
        ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"]
            .some(key => !process.env[key])
    ) {
        console.warn(
            "Notification SMTP settings incomplete; email disabled."
        );

        return;
    }

    const port = Number(
        process.env.SMTP_PORT || 587
    );

    const mailer = require("nodemailer").createTransport({

        host: process.env.SMTP_HOST,

        port,

        secure: port === 465,

        requireTLS: port !== 465,

        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },

        connectionTimeout: 10000,

        socketTimeout: 15000
    });


    const due = await Notification.find({

        dueAt: { $lte: now },

        archivedAt: null,

        emailEnabled: { $ne: false },

        emailSentAt: null,

        $or: [
            { emailRetryAt: null },
            { emailRetryAt: { $lte: now } }
        ]

    })
        .sort({ dueAt: 1 })
        .limit(25);


    for (const alert of due) {

        const user = await User.findOne({

            _id: alert.userId,

            role: "student",

            accountStatus: "active"

        })
            .select("email")
            .lean();


        if (!user) {

            await alert.updateOne({

                emailRetryAt: new Date(
                    now.getTime() + 24 * 60 * 60 * 1000
                )

            });

            continue;
        }


        try {

            const result = await mailer.sendMail({

                from: process.env.SMTP_FROM,

                to: user.email,

                subject: alert.title,

                text:
                    alert.message +
                    "\n\nOpen MedhaMancha to view your notifications."
            });

            if (!result.accepted?.length) {
                throw new Error(
                    "SMTP did not accept the message"
                );
            }

            await alert.updateOne({
                emailSentAt: new Date()
            });

        } catch {

            await alert.updateOne({

                emailRetryAt: new Date(
                    now.getTime() + 60 * 60 * 1000
                )

            });

            console.warn(
                "MedhaMancha notification email not delivered; retry scheduled."
            );
        }
    }
}


// Automatically run notification checks every minute.
function start() {

    let busy = false;

    const tick = async () => {

        if (busy) return;

        busy = true;

        try {

            const now = new Date();

            await scan(now);

            await sendDueEmail(now);

        } catch (error) {

            console.warn(
                "Notification worker failed:",
                error.name
            );

        } finally {

            busy = false;
        }
    };

    // Run immediately when the backend starts.
    void tick();

    // Repeat every 60 seconds.
    setInterval(tick, 60000).unref();
}


module.exports = {
    start,
    enqueue,
    scheduleLiveTest,
    scheduleRenewal
};
