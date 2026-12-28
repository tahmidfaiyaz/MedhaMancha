
const Notification = require("../models/Notification");
const User = require("../models/User");
const StudyPlan = require("../models/StudyPlan");
const Chapter = require("../models/Chapter");
const Subject = require("../models/Subject");
const ChapterProgress = require("../models/ChapterProgress");
const Attempt = require("../models/ExamAttempt");
const JobLock = require("../models/JobLock");
const { waitUntil } = require("@vercel/functions");

const { sendMailtrapEmail } = require("./emailService");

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


// Synchronize one student's plans. Both the scheduler and plan writes use this
// path. The short database lease prevents concurrent scans from creating revisions
// for the same student at the same time.
async function syncStudentReminders(userId, { wait = false, now = new Date() } = {}) {
    const lockId = "syllabus:" + userId;
    const deadline = Date.now() + (wait ? 5000 : 0);
    let lease;
    while (true) {
        lease = new Date();
        try {
            await JobLock.updateOne(
                { _id: lockId, lastRunAt: { $lte: new Date(lease.getTime() - 120000) } },
                { $set: { lastRunAt: lease } },
                { upsert: true }
            );
            break;
        } catch (error) {
            if (error.code !== 11000) throw error;
            if (Date.now() >= deadline) return false;
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    try {
        // Retrieve original and personalized study plans.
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
                        // Custom tasks use their completed field.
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


                // Give every personalized plan its own identity.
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
        return true;
    } finally {
        await JobLock.deleteOne({ _id: lockId, lastRunAt: lease });
    }
}

// A successful user write reconciles only that student's syllabus cards. Email
// delivery keeps the existing reservation and retry rules, and runs in the
// background so the save does not depend on the mail provider.
async function onStudyPlanChanged(userId) {
    try {
        const synchronized = await syncStudentReminders(userId, { wait: true });
        if (!synchronized) {
            console.warn("Study plan reminder sync deferred: busy");
            return;
        }
        const delivery = sendDueEmail(new Date(), { userId, type: "syllabus" })
            .catch(error => console.warn("Study plan email deferred:", error.name));

        if (process.env.VERCEL) waitUntil(delivery);
        else void delivery;
    } catch (error) {
        // The student's plan was already saved; the regular worker can retry.
        console.warn("Study plan reminder sync deferred:", error.name);
    }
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


        await syncStudentReminders(userId, { now });

        // ------------------------------------
        // 3. Weekly progress report
        // ------------------------------------

        const eventKey = "weekly:" + week.key;


        // Avoid generating duplicate weekly reports.
        if (await Notification.exists({

            userId,

            eventKey

        })) {

            continue;
        }


        // Previous completed week's date range.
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


// ------------------------------------
// 4. Automatic email delivery
// ------------------------------------

async function sendDueEmail(now, scope = {}) {

    const provider = process.env.NOTIFICATION_EMAIL;


    // Email can be disabled from the .env file.
    if (!["smtp", "mailtrap"].includes(provider)) {

        return;
    }


    let mailer;


    // ------------------------------------
    // Original Nodemailer SMTP provider
    // ------------------------------------

    if (provider === "smtp") {

        const required = [

            "SMTP_HOST",

            "SMTP_USER",

            "SMTP_PASS",

            "SMTP_FROM"
        ];


        if (required.some(key => !process.env[key])) {

            console.warn("SMTP settings incomplete.");

            return;
        }


        const port = Number(
            process.env.SMTP_PORT || 587
        );


        mailer = require("nodemailer").createTransport({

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
    }


    // ------------------------------------
    // External Mailtrap REST API provider
    // ------------------------------------

    if (provider === "mailtrap") {

        if (!process.env.MAILTRAP_API_TOKEN ||
            !process.env.MAILTRAP_FROM) {

            console.warn("Mailtrap settings incomplete.");

            return;
        }
    }


    // Find eligible notifications that have not been emailed.
    const due = await Notification.find({
        ...scope,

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

        // Dynamically retrieve the notification owner's email.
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


        // Reserve this email first, so two running servers never send it twice.
        const reserved = await Notification.updateOne(
            {
                _id: alert._id,
                archivedAt: null,
                emailSentAt: null,
                emailRetryAt: alert.emailRetryAt
            },
            { $set: { emailRetryAt: new Date(now.getTime() + 60 * 60 * 1000) } }
        );

        if (!reserved.modifiedCount) continue;


        const subject = alert.title;


        const text =
            alert.message +
            "\n\nOpen MedhaMancha to view your notifications.";


        try {

            // Send through Mailtrap external REST API.
            if (provider === "mailtrap") {

                await sendMailtrapEmail({

                    to: user.email,

                    subject,

                    text
                });

            } else {

                // Send through original Nodemailer SMTP.
                const result = await mailer.sendMail({

                    from: process.env.SMTP_FROM,

                    to: user.email,

                    subject,

                    text
                });


                if (!result.accepted?.length) {

                    throw new Error(
                        "SMTP did not accept the message"
                    );
                }
            }


            // Record successful email acceptance.
            // Prevents the same notification being emailed again.
            await alert.updateOne({

                emailSentAt: new Date(),

                emailRetryAt: null
            });


            console.log(
                `Notification email accepted via ${provider}`
            );


        } catch (error) {

            // If email sending fails, retry after one hour.
            await alert.updateOne({

                emailRetryAt: new Date(
                    now.getTime() + 60 * 60 * 1000
                )
            });


            console.warn(

                `Notification email failed via ${provider}:`,

                error.name,

                "- retry scheduled."
            );
        }
    }
}


// ------------------------------------
// Start the automatic notification worker
// ------------------------------------

let busy = false;


async function runOnce() {

    // Prevent overlapping scheduler executions.
    if (busy) return;


    busy = true;


    try {

        const now = new Date();


        // Generate eligible notifications.
        await scan(now);


        // Deliver pending email notifications.
        await sendDueEmail(now);


    } catch (error) {

        console.warn(

            "Notification worker failed:",

            error.name
        );


    } finally {

        busy = false;
    }
}


// Local server: run now, then every 60 seconds.
function start() {

    void runOnce();

    setInterval(runOnce, 60000).unref();
}


// ------------------------------------
// Vercel: timers do not keep running, so visits start the worker instead
// ------------------------------------

let nextCheck = 0;


// Run the worker if no copy of the server has run it in the last minute.
async function runIfDue() {

    if (Date.now() < nextCheck) return;

    nextCheck = Date.now() + 60000;


    try {

        await JobLock.updateOne(
            { _id: "notifications", lastRunAt: { $lte: new Date(Date.now() - 60000) } },
            { $set: { lastRunAt: new Date() } },
            { upsert: true }
        );

    } catch (error) {

        // 11000 means another copy ran it less than a minute ago.
        if (error.code !== 11000) console.warn("Notification lock failed:", error.name);

        return;
    }


    await runOnce();
}


// Middleware: the visitor gets their page at once, and the worker continues in the background.
function runOnVercel(req, res, next) {

    waitUntil(runIfDue());

    next();
}


// Export functions for other modules.
module.exports = {

    start,

    runOnce,

    runOnVercel,

    enqueue,

    scheduleLiveTest,

    scheduleRenewal,

    onStudyPlanChanged
};
