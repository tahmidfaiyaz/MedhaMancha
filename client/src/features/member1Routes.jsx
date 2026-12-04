// Register this member’s feature routes with their required permissions.

import StudyMaterials from "./study-materials/StudyMaterials";
import PastPapers from "./past-papers/PastPapers";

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
    }
];
