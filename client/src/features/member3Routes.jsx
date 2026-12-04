// Register this member’s feature routes with their required permissions.

import Bookmarks from "./study-planner/Bookmarks";
import StudyPlan from "./study-planner/StudyPlan";
import SyllabusChecklist from "./syllabus/SyllabusChecklist";
import FormulaVault from "./syllabus/FormulaVault";

export default [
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
