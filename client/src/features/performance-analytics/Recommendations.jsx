// Revision advice for the subjects that need attention, most urgent first.
import { Link } from "react-router";

const PRIORITY_STYLE = {
    high: "bg-red-100 text-red-800",
    medium: "bg-amber-100 text-amber-800",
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
        <ul className="-mb-4 divide-y border-t">
            {items.map((item) => (
                <li key={item.subjectId} className="py-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{item.subjectName}</h3>
                        <span
                            className={
                                "inline-block rounded-full px-3 py-1 text-xs font-semibold first-letter:uppercase " +
                                PRIORITY_STYLE[item.priority]
                            }
                        >
                            {item.priority} priority
                        </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed">
                        {item.message}
                    </p>
                    {item.focusChapters.length > 0 && (
                        <p className="mt-2 text-sm text-slate-600">
                            Focus chapters:{" "}
                            {item.focusChapters
                                .map((c) => `${c.chapterName} (${c.accuracy}%)`)
                                .join(", ")}
                        </p>
                    )}
                    <Link
                        className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline"
                        to="/mock-exams"
                    >
                        Practice now →
                    </Link>
                </li>
            ))}
        </ul>
    );
}
