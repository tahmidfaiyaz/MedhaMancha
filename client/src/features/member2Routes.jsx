import { MockExam, ExamSession } from "./exams/MockExam";
import { ExamHistory, ExamReview } from "./exams/ExamReview";
import { lazy } from "react";

// Load charting and math rendering only when a student opens the tool.

export default [
    {
        path: "/mock-exams",
        title: "Mock exams",
        roles: ["student"],
        Component: MockExam,
    },
    {
        path: "/mock-exams/:id",
        title: "Exam session",
        roles: ["student"],
        Component: ExamSession,
        hidden: true,
    },
    {
        path: "/exam-results",
        title: "Exam results",
        roles: ["student"],
        Component: ExamHistory,
    },
    {
        path: "/exam-results/:id",
        title: "Exam review",
        roles: ["student"],
        Component: ExamReview,
        hidden: true,
    },
    {
        path: "/performance-analytics",
        title: "Performance analytics",
        roles: ["student"],
        Component: lazy(() => import("./performance-analytics/PerformanceAnalytics")),
    },
    {
        path: "/medhabot",
        title: "MedhaBot",
        roles: ["student"],
        Component: lazy(() => import("./medhabot/MedhaBot")),
    },
];
