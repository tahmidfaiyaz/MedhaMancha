
import { useEffect } from "react";

import {
    Page,
    Panel,
    Feedback,
    useAction,
    useData,
    request
} from "../module1Shared";


const labels = {
    syllabus: "Syllabus",
    weekly: "Weekly progress",
    live_test: "Live test",
    renewal: "Subscription"
};


const formattedTime = new Intl.DateTimeFormat(
    "en-BD",
    {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Dhaka"
    }
);


const examDate = new Intl.DateTimeFormat(
    "en-GB",
    {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    }
);


// Reusable component for notification content.
function NotificationBody({ item }) {

    const details = item.syllabusDetails;


    // Ordinary notification message.
    if (!details?.chapters?.length) {

        return (
            <p className="text-sm text-slate-700">
                {item.message}
            </p>
        );
    }


    // Syllabus reminder with unfinished chapters or topics.
    return (

        <div className="mt-2">

            <p className="text-sm text-slate-700">

                Exam:{" "}

                <strong>

                    <time dateTime={details.examDate}>
                        {examDate.format(
                            new Date(details.examDate)
                        )}
                    </time>

                </strong>

            </p>


            <p className="mt-2 text-xs font-medium text-slate-600">

                {
                    details.chapters.length +
                    (details.more || 0)
                } unfinished chapters and topics

            </p>


            <ul

                aria-label="Unfinished chapters and topics"

                tabIndex={
                    details.chapters.length > 6
                        ? 0
                        : undefined
                }

                className="mt-1 max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200"

            >

                {details.chapters.map(
                    ({ subject, title }, index) => (

                        <li

                            key={subject + title + index}

                            className="flex flex-wrap items-baseline gap-x-3 px-3 py-2 text-sm"

                        >

                            {subject && (

                                <span className="font-medium text-slate-900">
                                    {subject}
                                </span>

                            )}

                            <span className="text-slate-600">
                                {title}
                            </span>

                        </li>
                    )
                )}


                {details.more > 0 && (

                    <li className="px-3 py-2 text-sm text-slate-600">

                        {details.more} more unfinished.
                        Their names were not saved in
                        this older reminder.

                    </li>
                )}

            </ul>

        </div>
    );
}


const actionClass =
    "shrink-0 rounded-md px-2.5 py-1.5 text-sm " +
    "font-medium text-brand-700 hover:bg-slate-100 " +
    "focus-visible:outline focus-visible:outline-2 " +
    "disabled:opacity-50";


// Main notification page.
export default function Notifications() {

    const {
        data,
        error,
        reload
    } = useData("/notifications");

    const action = useAction();


    // Automatically refresh every 30 seconds.
    useEffect(() => {

        const timer = setInterval(
            reload,
            30000
        );

        return () => clearInterval(timer);

    }, [reload]);


    // Update notification read status.
    function markRead(path) {

        action.run(async () => {

            await request(
                "patch",
                path,
                {}
            );

            reload();

        }, "");
    }


    return (

        <Page title="Notifications">

            <Feedback
                action={action}
                error={error}
            />


            <div className="flex flex-wrap items-center justify-between gap-2">

                <p
                    className="text-sm text-slate-600"
                    aria-live="polite"
                >

                    {data

                        ? data.unread + " unread"

                        : error

                            ? "Inbox unavailable"

                            : "Loading notifications…"
                    }

                </p>


                {data?.unread > 0 && (

                    <button

                        type="button"

                        className={actionClass}

                        disabled={action.busy}

                        onClick={() =>
                            markRead(
                                "/notifications/read-all"
                            )
                        }

                    >

                        Mark all current as read

                    </button>

                )}

            </div>


            {data && data.items.length === 0 && (

                <Panel>
                    <p>No current notifications.</p>
                </Panel>

            )}


            {data?.items.map(item => (

                <article

                    key={item._id}

                    className={
                        "rounded-xl border bg-white px-4 py-3 " +

                        (
                            item.readAt

                                ? "border-slate-200"

                                : "border-blue-200"
                        )
                    }

                >

                    <div className="flex flex-wrap items-start justify-between gap-2">

                        <div>

                            <p className="flex items-center gap-2 text-xs text-slate-600">

                                {labels[item.type]}

                                {!item.readAt && (

                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-800">

                                        Unread

                                    </span>

                                )}

                            </p>


                            <h2 className="mb-1 text-base font-semibold text-slate-900">

                                {item.title}

                            </h2>

                        </div>


                        {!item.readAt && (

                            <button

                                type="button"

                                disabled={action.busy}

                                className={actionClass}

                                aria-label={
                                    "Mark " +
                                    item.title +
                                    " as read"
                                }

                                onClick={() =>
                                    markRead(
                                        "/notifications/" +
                                        item._id +
                                        "/read"
                                    )
                                }

                            >

                                Mark as read

                            </button>

                        )}

                    </div>


                    <NotificationBody item={item} />


                    <time

                        className="mt-2 block text-xs text-slate-500"

                        dateTime={item.dueAt}

                    >

                        {formattedTime.format(
                            new Date(item.dueAt)
                        )}

                    </time>

                </article>

            ))}


            {data?.history?.length > 0 && (

                <Panel>

                    <details>

                        <summary className="cursor-pointer text-sm font-semibold">

                            Previous syllabus reminders
                            ({data.history.length})

                        </summary>


                        <ul className="mt-2 divide-y divide-slate-200">

                            {data.history.map(item => (

                                <li
                                    key={item._id}
                                    className="py-3 text-sm"
                                >

                                    <div className="flex flex-wrap items-center justify-between gap-2">

                                        <p className="text-xs text-slate-500">

                                            Archived{" "}

                                            <time dateTime={item.archivedAt}>

                                                {formattedTime.format(
                                                    new Date(
                                                        item.archivedAt
                                                    )
                                                )}

                                            </time>

                                        </p>


                                        {item.readAt

                                            ? (

                                                <span className="text-xs text-slate-500">
                                                    Read
                                                </span>

                                            )

                                            : (

                                                <button

                                                    type="button"

                                                    className={actionClass}

                                                    disabled={action.busy}

                                                    aria-label={
                                                        "Mark archived reminder from " +
                                                        formattedTime.format(
                                                            new Date(
                                                                item.archivedAt
                                                            )
                                                        ) +
                                                        " as read"
                                                    }

                                                    onClick={() =>
                                                        markRead(
                                                            "/notifications/" +
                                                            item._id +
                                                            "/read"
                                                        )
                                                    }

                                                >

                                                    Mark as read

                                                </button>

                                            )
                                        }

                                    </div>


                                    <NotificationBody
                                        item={item}
                                    />

                                </li>

                            ))}

                        </ul>

                    </details>

                </Panel>

            )}

        </Page>
    );
}
