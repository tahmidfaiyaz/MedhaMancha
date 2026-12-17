// Register this member’s feature routes with their required permissions.

import Bookmarks from "./study-planner/Bookmarks";
import StudyPlan from "./study-planner/StudyPlan";
import SyllabusChecklist from "./syllabus/SyllabusChecklist";
import FormulaVault from "./syllabus/FormulaVault";

import DiscussionForum from "./forum/DiscussionForum";
import DiscussionDetails from "./forum/DiscussionDetails";
import ForumModeration from "./forum/ForumModeration";

import Subscription from "./subscriptions/Subscription";
export default [
    { path: "/student/subscription", title: "Subscription & payments", roles: ["student"], Component: Subscription },
    { path: "/discussion-forum", title: "Discussion forum", roles: ["student", "educator", "admin"], Component: DiscussionForum },
    { path: "/discussion-forum/:id", title: "Discussion details", roles: ["student", "educator", "admin"], Component: DiscussionDetails, hidden: true },
    { path: "/forum-moderation", title: "Forum moderation", roles: ["educator", "admin"], Component: ForumModeration, hidden: true },
    {
        path: "/bookmarks",
        title: "Bookmarks",
        roles: ["student"],
        Component: Bookmarks
    },
    {
        path: "/study-plan",
        title: "Study plan",
        roles: ["student"],
        Component: StudyPlan
    },
    {
        path: "/syllabus-checklist",
        title: "Syllabus checklist",
        roles: ["student"],
        Component: SyllabusChecklist
    },
    {
        path: "/formula-vault",
        title: "Formula vault",
        roles: ["student"],
        Component: FormulaVault
    },
    {
        path: "/educator/formula-vault",
        title: "Manage formulas",
        roles: ["educator"],
        verified: true,
        Component: FormulaVault
    },
    {
        path: "/admin/formula-vault",
        title: "Formula approvals",
        roles: ["admin"],
        Component: FormulaVault
    }
];
