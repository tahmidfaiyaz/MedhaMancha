// Table of all practised subjects, weakest first, with accuracy bars and labels.

const STATUS = {
    weak: { label: "Weak", style: "bg-red-100 text-red-800" },
    average: { label: "Needs practice", style: "bg-amber-100 text-amber-800" },
    strong: { label: "Strong", style: "bg-green-100 text-green-800" },
};

const TREND = {
    improving: "↑ Improving",
    declining: "↓ Declining",
    stable: "→ Stable",
    new: "Only 1 test",
};

export default function SubjectTable({ subjects }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="text-slate-600">
                    <tr>
                        <th className="px-3 py-2">Subject</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Average accuracy</th>
                        <th className="px-3 py-2">Latest test</th>
                        <th className="px-3 py-2">Trend</th>
                        <th className="px-3 py-2">Tests</th>
                    </tr>
                </thead>
                <tbody>
                    {subjects.map((subject, index) => (
                        <tr
                            key={subject.subjectId}
                            className={
                                "border-t border-slate-200 " +
                                (index === 0 && subject.status !== "strong"
                                    ? "bg-red-50"
                                    : "")
                            }
                        >
                            <td className="px-3 py-3 font-semibold">
                                <span
                                    className="mr-2 inline-block h-3 w-3 rounded-full"
                                    style={{ backgroundColor: subject.color }}
                                />
                                {subject.subjectName}
                            </td>
                            <td className="px-3 py-3">
                                <span
                                    className={
                                        "rounded-full px-3 py-1 text-xs font-semibold " +
                                        STATUS[subject.status].style
                                    }
                                >
                                    {STATUS[subject.status].label}
                                </span>
                            </td>
                            <td className="px-3 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-28 rounded-full bg-slate-200">
                                        <div
                                            className="h-2 rounded-full"
                                            style={{
                                                width: `${subject.averageAccuracy}%`,
                                                backgroundColor: subject.color,
                                            }}
                                        />
                                    </div>
                                    {subject.averageAccuracy}%
                                </div>
                            </td>
                            <td className="px-3 py-3">
                                {subject.latestAccuracy}%
                            </td>
                            <td className="px-3 py-3">
                                {TREND[subject.trend]}
                                {subject.trend !== "new" &&
                                    ` (${subject.change > 0 ? "+" : ""}${subject.change}%)`}
                            </td>
                            <td className="px-3 py-3">{subject.testsTaken}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
