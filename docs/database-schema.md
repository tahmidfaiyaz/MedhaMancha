# Database schema

MongoDB collections use camelCase, model names use PascalCase, references use ObjectIds and documents use timestamps. Subject and Chapter are shared across boards; board-specific resources store board codes.

## Implemented models

- User (users): name, unique email, password (local demo only, excluded from normal queries and JSON), role (student/educator/admin), academicProfile (boardCode, level, group), educatorProfile (institution, subjectIds, verificationStatus, verifiedBy, verifiedAt), emailVerified, accountStatus.
- Subject (subjects): name, code, level, groups, paperNumber, description, isActive. Unique level + code.
- Chapter (chapters): subjectId, name, chapterNumber, description, subtopics [{ _id, name }], isActive. Unique subjectId + chapterNumber.
- Question (questions): chapterId, optional subtopicId, type (mcq/cq), stem, options [{ key, text }], correctOptionKey, explanation, cqParts [{ key, prompt, marks, modelAnswer }], diagrams [{ url, caption }], difficulty, createdBy, status, version, approvedBy, approvedAt. Published MCQs require a correct option and approval metadata. Four distinct A–D options are required for MCQs. Query index: chapterId + status + type.

References must be validated by the controllers; Mongoose ref alone does not enforce foreign-key integrity. Use document validation for question updates and never send active-exam answer keys to students.

## Planned models — assigned member files are currently empty

| Owner | Model | Planned fields |
|---|---|---|
| M1 | StudyMaterial | chapterId, title, description, materialType, boardCodes, fileUrl, uploadedBy, status, version, approvedBy, approvedAt |
| M1 | PastPaper | subjectId, boardCode, year, paperVariant, questions [{questionId, number}], fileUrl, uploadedBy, status, approval metadata |
| M2 | Exam | subjectId, chapterIds, selectionMode, questionIds, questionCount, durationSeconds, marksPerCorrect, negativeMark, shuffleQuestions, antiCheatEnabled, createdBy, status |
| M2 | ExamAttempt | examId, userId, subjectId, questionSnapshots, answers, markingRules, startedAt, deadlineAt, submittedAt, status, counts, score, maxScore, blurCount |
| M3 | Bookmark | userId, targetType, targetId, personalNote; unique userId + targetType + targetId |
| M3 | StudyPlan | unique userId, title, examTargetDate, dailyStudyMinutes, targetChapterIds |
| M3 | ChapterProgress | userId, chapterId, completionStatus, subtopicProgress [{subtopicId, masteryStatus}]; unique userId + chapterId |
| M3 | Formula | chapterId, subtopicId, title, expression, format, category, description, createdBy, status |
| M4 | ErrorReport | reportedBy, targetType, targetId, targetVersion, reason, description, status, resolvedBy, resolutionNote, resolvedVersion, resolvedAt |
| M4 | MaterialRevision | materialId, errorReportId, baseVersion, proposedChanges, revisionNote, proposedBy, reviewedBy, status, appliedAt |

Content status values: draft, pending, published, rejected, archived. Error report status values: pending, under_review, resolved, dismissed.

Seed data is illustrative, not a complete official syllabus. Seeding preserves existing records and IDs. Do not seed a production or existing JWT database with demo credentials.
