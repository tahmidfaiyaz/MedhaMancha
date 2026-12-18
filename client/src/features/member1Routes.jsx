// Register this member’s feature routes with their required permissions.

import StudyMaterials from "./study-materials/StudyMaterials";
import PastPapers from "./past-papers/PastPapers";
import CQPractice from "./cq-practice/CQPractice";
import CQSession from "./cq-practice/CQSession";
import CQEditor from "./cq-practice/CQEditor";
import LiveTests from "./live-tests/LiveTests";
import LiveTestSession from "./live-tests/LiveTestSession";
import LiveTestRanking from "./live-tests/LiveTestRanking";
import LiveTestManager from "./live-tests/LiveTestManager";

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
    },
    // Module 3: Live model test & nationwide peer ranking
    {
        path: "/live-tests",
        title: "Live model tests",
        roles: ["student"],
        Component: LiveTests
    },
    {
        path: "/live-tests/attempts/:id",
        title: "Live test",
        roles: ["student"],
        hidden: true,
        Component: LiveTestSession
    },
    {
        // Students and staff; the server checks verification for educators.
        path: "/live-tests/:id/ranking",
        title: "Live test ranking",
        roles: ["student", "educator", "admin"],
        hidden: true,
        Component: LiveTestRanking
    },
    {
        path: "/educator/live-tests",
        title: "Live model tests",
        roles: ["educator"],
        verified: true,
        Component: LiveTestManager
    },
    {
        path: "/admin/live-tests",
        title: "Live model tests",
        roles: ["admin"],
        Component: LiveTestManager
    }
];
