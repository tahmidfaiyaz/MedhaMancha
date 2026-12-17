import { MockExam, ExamSession } from "./exams/MockExam";
import { ExamHistory, ExamReview } from "./exams/ExamReview";
import PerformanceAnalytics from "./performance-analytics/PerformanceAnalytics";
import MedhaBot from "./medhabot/MedhaBot";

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
        Component: PerformanceAnalytics,
    },
    {
        path: "/medhabot",
        title: "MedhaBot",
        roles: ["student"],
        Component: MedhaBot,
    },
];
