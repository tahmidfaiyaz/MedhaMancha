// Register this member’s feature routes with their required permissions.

import QuestionEditor from "./educator/QuestionEditor";
import ErrorReports from "./educator/ErrorReports";
import ReportContent from "./educator/ReportContent";
import MaterialRevisions from "./educator/MaterialRevisions";

import Notifications from "./notifications/Notifications";

import PromoCodes from "./promos/PromoCodes";
export default [
    { path: "/admin/promo-codes", title: "Promo codes & vouchers", roles: ["admin"], Component: PromoCodes },
    { path: "/student/notifications", title: "Notifications", roles: ["student"], Component: Notifications },
    {
        path: "/educator/questions",
        title: "Question editor",
        roles: ["educator"],
        verified: true,
        Component: QuestionEditor
    },
    {
        path: "/educator/error-reports",
        title: "Error reports",
        roles: ["educator"],
        verified: true,
        Component: ErrorReports
    },
    {
        path: "/educator/material-revisions",
        title: "Material revisions",
        roles: ["educator"],
        verified: true,
        Component: MaterialRevisions
    },
    {
        path: "/admin/questions",
        title: "Question approvals",
        roles: ["admin"],
        Component: QuestionEditor
    },
    {
        path: "/admin/error-reports",
        title: "Content audit",
        roles: ["admin"],
        Component: ErrorReports
    },
    {
        path: "/admin/material-revisions",
        title: "Material revision approvals",
        roles: ["admin"],
        Component: MaterialRevisions
    },
    {
        path: "/report-content",
        title: "Report content error",
        roles: ["student"],
        Component: ReportContent
    }
];
