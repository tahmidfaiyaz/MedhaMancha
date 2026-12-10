// Line chart of acccuracy (%) per mock test over time, one line per subject.

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
} from "recharts";

// "2026-12-10T08:30:00:000Z" -> "10 Dec 2026"
const longDate = (value) =>
    new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

export default function TrendChart({ points, subjects, thresholds }) {
    // One row per test, e.g.  { test: "Test 3", date: "10 Dec 2026", <physicsId>: 70, <chemistryId>: null }
    const rows = points.map((point, index) => {
        const row = { test: `Test ${index + 1}`, date: longDate(point.date) };

        for (const subject of subjects) {
            row[subject.subjectId] =
                subject.subjectId === point.subjectId ? point.accuracy : null;
        }
        return row;
    });

    return (
        <ResponsiveContainer width="100%" height={320}>
            <LineChart data={rows} margin={{ top: 10, right: 20, left: 0 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="test" tick={{ fontSize: 2 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                <Tooltip
                    formatter={(value) => `${value}%`}
                    labelFormatter={(label, payload) =>
                        `${label} · ${payload[0]?.payload.date ?? ""}`
                    }
                />
                <Legend
                    formatter={(name) => (
                        <span className="text-slate-700">{name}</span>
                    )}
                />
                <ReferenceLine
                    y={thresholds.weak}
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                />
                {subjects.map((subject) => (
                    <Line
                        key={subject.subjectId}
                        dataKey={subject.subjectId}
                        name={subject.subjectName}
                        stroke={subject.color}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        connectNulls
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
}
