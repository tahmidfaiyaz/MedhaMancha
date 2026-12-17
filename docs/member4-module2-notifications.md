# Member 4, Module 2: automated notifications

The student Dashboard has a Notifications inbox. The web inbox uses real study-plan and mock-exam data for syllabus milestones and weekly progress. Previous syllabus reminders are retained in a separate section and do not count toward current unread alerts.

The Module 3 live-test and subscription workflows are not connected yet. In a local development database, run `node seed/demoNotifications.js student@example.test` from the server folder to preview both alerts. Run it again on the same day to check for duplicate cards. The demo alerts do not send email.

Email is optional and off by default. To test it in a sandbox, add Nodemailer locally and configure NOTIFICATION_EMAIL=smtp and SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM in server/.env. Never commit credentials. Only active demo students with a verified email flag are eligible. Verify receipt in a sandbox before declaring email complete. This feature does not send browser push when the tab is closed.

Run the Member 4 tests from server:
```sh
node --test tests/notificationRules.test.js tests/notificationRoutes.test.js
```
