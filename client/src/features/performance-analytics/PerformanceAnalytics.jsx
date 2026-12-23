// Subject performance analytics dashboard for students

import { useState } from "react";
import { Link } from "react-router";
import { Page, Panel, useData, Feedback } from "../module1Shared";
import TrendChart from "./TrendChart";
import SubjectTable from "./SubjectTable";
import Recommendation from "./Recommendations";

// One fixed colour per subject, used by both the chart and the table.

const COLORS = [
    "#257de0",
    "#f47230",
    "#00b894",
    "#f2a600",
    "#ee7fac",
    "#008a17",
    "#6a4ce2",
    "#ec4647",
];

export default function PerformanceAnalytics() {
    // Fetch the analytics once when the page opens
    const analytics = useData("/analytics/me");
    // Subject chosen in the chart filter ("" means all subjects)
    const [subjectId, setSubjectId] = useState("");

    const data = analytics.data;

    if (!data) {
        return (
            <Page title="Subject performance analytics">
                <Feedback error={analytics.error} />
                {!analytics.error && <p>Loading analytics...</p>}
            </Page>
        );
    }

    if (data.overview.totalTests === 0) {
        return (
            <Page title="Subject performance analytics">
                <Panel>
                    <p>
                        You have not finished any mock exams yet. Your analytics
                        will appear here after your first test.
                    </p>
                    <Link className="primary-link" to="/mock-exams">
                        Take a mock exam
                    </Link>
                </Panel>
            </Page>
        );
    }

    // Give every subject its colour (subjects arrive weakest first)
    const subjects = data.subjects.map((subject, index) => ({
        ...subject,
        color: COLORS[index] || "#64748b",
    }));

    // Apply the chart filter
    const shownSubjects = subjectId
        ? subjects.filter((s) => s.subjectId === subjectId)
        : subjects;

    const shownPoints = subjectId
        ? data.trend.filter((p) => p.subjectId === subjectId)
        : data.trend;

    const { overview } = data;

    return (
        <Page title="Subject performance analytics">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <StatCard
                    label="Mock tests taken"
                    value={overview.totalTests}
                />
                <StatCard
                    label="Average accuracy"
                    value={`${overview.averageAccuracy}%`}
                />
                <StatCard
                    label="Strongest subject"
                    value={overview.strongestSubject || "—"}
                />
                <StatCard
                    label="Weakest subject"
                    value={overview.weakestSubject || "—"}
                />
            </div>

            <Panel>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold">
                        Accuracy per mock test over time
                    </h2>
                    <select
                        aria-label="Subject shown in the chart"
                        className="form-input sm:w-auto"
                        value={subjectId}
                        onChange={(e) => setSubjectId(e.target.value)}
                    >
                        <option value="">All subjects</option>
                        {subjects.map((s) => (
                            <option key={s.subjectId} value={s.subjectId}>
                                {s.subjectName}
                            </option>
                        ))}
                    </select>
                </div>
                <TrendChart
                    points={shownPoints}
                    subjects={shownSubjects}
                    thresholds={data.thresholds}
                />
                <p className="text-sm text-slate-600">
                    Each dot is one finished mock test. Dashed lines mark the
                    weak ({data.thresholds.weak}%) and strong (
                    {data.thresholds.strong}%) levels.
                </p>
            </Panel>

            <Panel>
                <h2 className="text-xl font-semibold">Subject breakdown</h2>
                <SubjectTable subjects={subjects} />
            </Panel>

            <Panel>
                <h2 className="text-xl font-semibold">
                    Revision recommendations
                </h2>
                <Recommendation items={data.recommendations} />
            </Panel>
        </Page>
    );
}

// Small summary card with a label and a large value
function StatCard({ label, value }) {
    return (
        <div className="rounded-2xl border bg-white p-4 shadow-xs sm:p-5">
            <p className="text-sm text-slate-600">{label}</p>
            <p className="mt-1 text-lg leading-snug font-bold text-brand-700 sm:text-xl">
                {value}
            </p>
        </div>
    );
}
