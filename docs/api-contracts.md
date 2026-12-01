# API contracts

Base path: /api/v1. Development frontend: http://localhost:5173 (Vite proxy). Direct backend: http://127.0.0.1:5000.

Success: { success: true, message, data } (data omitted when unnecessary). Failure: { success: false, message }. Use 200, 201, 400, 401, 403, 404, 409 and 500 appropriately; 429 for rate limits.

All state-changing requests require X-MedhaMancha-CSRF: 1. The shared Axios client adds it. Do not enable unrestricted CORS. Authentication is via an HttpOnly session cookie, not a JWT. Use req.user._id for ownership, never a client-supplied user ID.

## Implemented endpoints

| Method | Path | Access |
|---|---|---|
| GET | /health (outside base path) | Public |
| POST | /auth/register | Public student registration |
| POST | /auth/login | Public |
| POST | /auth/logout | Public, clears session |
| GET | /auth/me | Authenticated |
| PATCH | /users/me | Authenticated |
| GET | /auth/access/student | Student |
| GET | /auth/access/educator | Verified educator |
| GET | /auth/access/admin | Admin |
| GET | /subjects?level=HSC&group=science | Public |
| GET | /subjects/:id | Public |
| GET | /chapters?subjectId=ID | Public |
| GET | /chapters/:id | Public |

Registration body: name, email, password, confirmPassword, academicProfile: { boardCode, level, group }. No role field.
Login body: email, password.
Profile PATCH: name and/or academicProfile (complete academic object, students only).

## Planned Module 1 endpoints (not implemented)

- M1: GET/POST /study-materials, GET/PATCH /study-materials/:id; GET/POST /past-papers, GET/PATCH /past-papers/:id.
- M2: GET/POST /exams, POST /exams/:id/start; GET /exam-attempts, GET /exam-attempts/:id, PATCH /exam-attempts/:id/answers, POST /exam-attempts/:id/events, POST /exam-attempts/:id/submit, GET /exam-attempts/:id/result.
- M3: GET/POST /bookmarks, DELETE /bookmarks/:id; GET/PUT /study-plans/me; GET /chapter-progress, PATCH /chapter-progress/:chapterId; GET/POST /formulas, GET/PATCH /formulas/:id.
- M4: POST/GET /questions, GET/PATCH /questions/:id, POST /questions/:id/diagrams; POST/GET /error-reports, GET /error-reports/:id, PATCH /error-reports/:id/resolve and /dismiss; POST/GET /material-revisions, PATCH /material-revisions/:id/review, POST /material-revisions/:id/apply.

Each member validates references, ownership and roles server-side. Published MCQ answers and explanations must not be returned during an active exam. Approval endpoints are to be coordinated between the integrator and content owners.
