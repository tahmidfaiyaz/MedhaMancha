// Register this member’s feature routes with their required permissions.

import StudyMaterials from "./study-materials/StudyMaterials";
import PastPapers from "./past-papers/PastPapers";
import CQPractice from "./cq-practice/CQPractice";
import CQSession from "./cq-practice/CQSession";
import CQEditor from "./cq-practice/CQEditor";

export default [
    {
        path: "/study-materials",
        title: "Study materials",
        roles: ["student"],
        Component: StudyMaterials
    },
    {
        path: "/past-papers",
        title: "Past papers",
        roles: ["student"],
        Component: PastPapers
    },
    {
        path: "/educator/study-materials",
        title: "Manage study materials",
        roles: ["educator"],
        verified: true,
        Component: StudyMaterials
    },
    {
        path: "/educator/past-papers",
        title: "Manage past papers",
        roles: ["educator"],
        verified: true,
        Component: PastPapers
    },
    {
        path: "/admin/study-materials",
        title: "Study material approvals",
        roles: ["admin"],
        Component: StudyMaterials
    },
    {
        path: "/admin/past-papers",
        title: "Past paper approvals",
        roles: ["admin"],
        Component: PastPapers
    },
    // Module 2: Board-standard CQ self-evaluation guide
    {
        path: "/cq-practice",
        title: "CQ self-evaluation",
        roles: ["student"],
        Component: CQPractice
    },
    {
        path: "/cq-practice/attempts/:id",
        title: "CQ attempt",
        roles: ["student"],
        hidden: true,
        Component: CQSession
    },
    {
        path: "/educator/cq-questions",
        title: "CQ question bank",
        roles: ["educator"],
        verified: true,
        Component: CQEditor
    },
    {
        path: "/admin/cq-questions",
        title: "CQ approvals",
        roles: ["admin"],
        Component: CQEditor
    }
];
