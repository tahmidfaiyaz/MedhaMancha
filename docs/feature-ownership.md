# Module 1 feature ownership

| Member | Responsibility | Models |
|---|---|---|
| 1 | Curated notes and syllabus resources; past board papers and filters | StudyMaterial, PastPaper |
| 2 | Timed mock exams; scoring and review | Exam, ExamAttempt |
| 3 | Bookmarks and personalized study plan; syllabus checklist and formula quick-vault | Bookmark, StudyPlan, ChapterProgress, Formula |
| 4 | Educator question editor; error reports and content revision | Question, ErrorReport, MaterialRevision |

Shared: User, Subject, Chapter, authentication, academic APIs, UI components and Question seed fixtures. Coordinate Question schema changes with M2 and M4. The integrator coordinates content approval workflows with M1 and M4.

Create feature branches from the reviewed shared foundation. Each member may use their own local database named medhamancha_m1_demo_dev through medhamancha_m4_demo_dev. Keep .env ignored. Use IDs from API responses rather than hardcoding seed IDs.

Keep feature components under client/src/features/<feature>, and use the existing server models/controllers/routes pattern. Coordinate edits to app.js and AppRoutes.jsx. Use pull requests and review integration before merging to main.
