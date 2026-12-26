// One exam attempt in a list: title, status, optional score and a link.

import { Link } from "react-router";

const STATUS_STYLE = {
    in_progress: "bg-amber-100 text-amber-800",
    submitted: "bg-green-100 text-green-800",
    expired: "bg-slate-100 text-slate-700",
};

export default function AttemptRow({ attempt, showScore = false }) {
    const inProgress = attempt.status === "in_progress";

    return (
        <li className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
                <p className="font-semibold">{attempt.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                    <span
                        className={
                            "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold first-letter:uppercase " +
                            STATUS_STYLE[attempt.status]
                        }
                    >
                        {attempt.status.replaceAll("_", " ")}
                    </span>
                    {showScore &&
                        (attempt.score == null
                            ? "Not submitted"
                            : `Score: ${attempt.score} / ${attempt.maxScore}`)}
                </p>
            </div>
            <Link
                className={
                    "shrink-0 " +
                    (inProgress ? "primary-link" : "secondary-link")
                }
                to={
                    inProgress
                        ? `/mock-exams/${attempt._id}`
                        : `/exam-results/${attempt._id}`
                }
            >
                {inProgress ? "Resume" : "Review"}
            </Link>
        </li>
    );
}
