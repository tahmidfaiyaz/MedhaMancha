// Revision advice for the subjects that need attention, most urgent first.
import { Link } from "react-router";

const PRIORITY_STYLE = {
    high: "border-red-300 bg-red-50",
    medium: "border-amber-300 bg-amber-50",
};

export default function Recommendation({ items }) {
    if (items.length === 0) {
        return (
            <p className="text-green-700">
                Great work! All your subjects are at a strong level. Keep taking
                mock tests to stay sharp.
            </p>
        );
    }

    return (
        <ul className="space-y-3">
            {items.map((item) => (
                <li
                    key={item.subjectId}
                    className={
                        "rounded-lg border p-4 " + PRIORITY_STYLE[item.priority]
                    }
                >
                    <p className="font-semibold">
                        {item.subjectName}
                        <span className="ml-2 text-xs uppercase text-slate-600">
                            {item.priority} priority
                        </span>
                    </p>
                    <p className="mt-1 text-sm">{item.message}</p>
                    {item.focusChapters.length > 0 && (
                        <p className="mt-2 text-sm text-slate-600">
                            Focus chapters:{" "}
                            {item.focusChapters
                                .map((c) => `${c.chapterName} (${c.accuracy}%)`)
                                .join(", ")}
                        </p>
                    )}
                    <Link
                        className="mt-2 inline-block text-sm font-semibold text-brand-700"
                        to="/mock-exams"
                    >
                        Practice now →
                    </Link>
                </li>
            ))}
        </ul>
    );
}
