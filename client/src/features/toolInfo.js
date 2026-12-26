import {
    Bell, Bookmark, BookOpen, Bot, CalendarCheck, ChartNoAxesCombined, CircleHelp,
    ClipboardCheck, CreditCard, FileCheck, FilePen, Files, Flag, History, LayoutGrid,
    ListChecks, MessagesSquare, SearchCheck, Sigma, TicketPercent, Timer, Trophy
} from "lucide-react";

// A route's final segment identifies the same tool across role-specific pages.
const tools = {
    "study-materials": [BookOpen, "Study", "Chapter notes and summaries"],
    "past-papers": [Files, "Practice", "Papers from past board exams"],
    "cq-practice": [ClipboardCheck, "Practice", "Check creative answers against a rubric"],
    "mock-exams": [Timer, "Practice", "Timed tests with instant scoring"],
    "live-tests": [Trophy, "Practice", "Scheduled exams and nationwide rankings"],
    "exam-results": [FileCheck, "Practice", "Scores and answer explanations"],
    "performance-analytics": [ChartNoAxesCombined, "Progress", "Accuracy trends by subject"],
    medhabot: [Bot, "Study", "AI study assistant · Premium"],
    bookmarks: [Bookmark, "Study", "Saved resources for revision"],
    "study-plan": [CalendarCheck, "Progress", "Daily goals and study sessions"],
    "syllabus-checklist": [ListChecks, "Progress", "Chapter progress and topic mastery"],
    "formula-vault": [Sigma, "Study", "Key formulas by chapter"],
    "discussion-forum": [MessagesSquare, "Community", "Student questions and answers"],
    "report-content": [Flag, "Community", "Flag an issue for educators"],
    subscription: [CreditCard, "Account", "Plans, vouchers and receipts"],
    notifications: [Bell, "Account", "Updates and reminders"],
    "cq-questions": [FilePen, "Content", "Creative questions and marking rubrics"],
    questions: [CircleHelp, "Content", "Questions for mock exams"],
    "error-reports": [SearchCheck, "Review", "Issues reported by students"],
    "material-revisions": [History, "Review", "Changes to learning materials"],
    "promo-codes": [TicketPercent, "Account", "Subscription discounts"]
};

export default function toolInfo(path) {
    const segments = path.split("/");
    const key = tools[segments[1]] ? segments[1] : segments.at(-1);
    const [Icon, group, description] = tools[key] || [LayoutGrid, "Other", ""];
    const staff = path.startsWith("/admin/") || path.startsWith("/educator/");
    return { Icon, group: staff && ["Study", "Practice"].includes(group) ? "Content" : group, description };
}
