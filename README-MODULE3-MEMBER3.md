# MedhaMancha | Module 3 | Member 3
## Subscription & Payment System (Stripe test mode)

### Installation (Windows / PowerShell)
1. Stop the frontend and backend. From the MedhaMancha root, run `git status`.
   Save any existing local changes; use a new branch from the intended dev base.
   `git switch -c feature/member3-subscriptions` (choose a different name if it exists).
2. Extract this ZIP into the repository root so `server` and `client` merge into
   their existing folders. All feature files are new. The registration script makes
   small, idempotent changes to existing manifests and app.js, not wholesale replacements.
3. From the repository root: `node install-module3-member3.cjs`.
4. From the same root: `cd server; npm install stripe; npm test`.
5. Copy the settings in `server/module3-stripe.env.example` into your existing
   `server/.env`. Set actual Stripe test secret and webhook secret locally only.
   Do not commit `.env` or paste secrets into screenshots. Keep `APP_ORIGIN=http://localhost:5173`,
   `NODE_ENV=development`, and your existing database configuration. For initial testing use local MongoDB.
6. Install Stripe CLI from https://docs.stripe.com/stripe-cli and authenticate with
   `stripe login` using an authorized test/sandbox account. In a separate terminal:
   ```powershell
   stripe listen --events checkout.session.completed,checkout.session.expired,checkout.session.async_payment_succeeded,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,invoice.paid,invoice.payment_failed --forward-to http://127.0.0.1:5000/webhooks/stripe
   ```
   Copy the webhook signing secret printed by this CLI session to `STRIPE_WEBHOOK_SECRET`.
   Use the secret from the active listener, not a different Dashboard endpoint.
7. Start the backend (`cd server; npm run dev`) and frontend (`cd client; npm run dev`)
   in separate terminals. Keep the listener running. Log in again after a backend restart.
8. Open `/student/subscription` from the student dashboard. Subscribe using Stripe's
   test card `4242 4242 4242 4242`, any future expiration, any three-digit CVC and a
   test postal code if asked. **Never enter a real card for this demo.**
   A valid sandbox account and Stripe connectivity are required. Do not misrepresent
   country or business details to create an account. BDT presentment and minimum
   payments depend on the Stripe account; Bangladesh business onboarding is a separate issue.

### Behavior
- Free access, BDT 250/month Premium, real hosted Stripe Checkout subscription.
  Stripe amounts are integer poisha (25000 = BDT 250). Checkout uses cards only.
  No raw card data enters MongoDB or React. Rejects live secret keys.
- Promo codes are optional. Install Member 4 to validate a code and count redemptions.
  First-month discount only; subsequent renewals are full price. At least BDT 100
  remains payable; the Stripe account's own minimum still applies. A quote is not a
  reservation. Validity is checked again before a new Checkout Session is created;
  discounts already reserved in an open session are honored until it closes.
- One open purchase/subscription per student (unique partial MongoDB index); retry
  an open checkout rather than create a second. Stripe idempotency keys are based on
  the purchase ID. If a network failure leaves no session ID, Resume checkout retries.
  If a purchase stays unresolved for 23 hours, verify it in the Stripe sandbox before
  any manual cleanup. Never delete paid Stripe records to "reset" a demo.
- Premium requires an active Stripe subscription and an unexpired paid period.
  Signed webhook events and the authenticated return/refresh endpoints retrieve
  Stripe objects. Refresh works if a webhook is delayed. The browser cannot set premium.
- Cancel renewal keeps paid access until the current billing period ends; resume is allowed
  before cancellation becomes final. Expiring a pending checkout is not a refund.
- Paid invoices are saved once per Stripe invoice ID; the student can open Stripe's
  hosted invoice or PDF from the receipt list. Optional `STRIPE_RECEIPT_EMAIL=mailtrap`
  uses the existing Mailtrap service and the current student's permitted email.
  Test-mode Stripe receipts are not guaranteed to email automatically; this optional
  email attempts delivery once per invoice and records failure. No retry worker is included.
- Uses Module 2's `scheduleRenewal` to schedule three-day reminders and archive
  superseded renewal reminders. Website notification/email still depends on the existing scheduler.
- Premium downloadable answer keys are text files for the student's own completed mock attempts.
  Existing explanation review remains intact. `MODULE3_ENFORCE_PREMIUM=true` enables
  a soft three-new-mock-exams-per-day Free quota (Dhaka calendar). Set `false` for
  independent regression testing of Module 1. This is a demo policy, not an atomic production quota.
- Member 1 live model tests and Member 2 MedhaBot are not part of this package.
  Their owners can use `requirePremium` after `requireAuth` and `requireRoles("student")`
  on their premium-only endpoints. No fake AI/live-test endpoints are included.
  Example: `router.post("/medhabot", requireAuth, requireRoles("student"), require("../middleware/premiumAccess").requirePremium, controller.ask);`

### Backend routes
All except the signed webhook are under `/api/v1`, student authentication required.
`GET /billing/me`, `POST /billing/preview`, `POST /billing/checkout`,
`POST /billing/confirm`, `POST /billing/refresh`, `POST /billing/cancel-checkout`,
`PATCH /billing/renewal`, `GET /billing/answer-keys`, `GET /billing/answer-keys/:id`.
Stripe: `POST /webhooks/stripe` (outside CSRF; verified signature and raw body required).

### Manual registration (only if script cannot match your changed files)
In `server/src/routes/member3Routes.js` before `module.exports = router;` add:
`router.use(require("./subscriptionRoutes"));`
In `client/src/features/member3Routes.jsx`, import `Subscription` from
`./subscriptions/Subscription` and add `{ path: "/student/subscription", title: "Subscription & payments", roles: ["student"], Component: Subscription },` to the array.
In `server/src/app.js` immediately before the existing `express.json` middleware:
```js
app.post("/webhooks/stripe", express.raw({ type: "application/json" }), require("./services/stripeService").webhook);
```
Before the existing member router loop (after CSRF registration):
```js
const billingAuth = require("./middleware/authMiddleware");
app.post("/api/v1/exams", billingAuth.requireAuth, billingAuth.requireRoles("student"), require("./middleware/premiumAccess").mockLimit);
```

### Demo test checklist
- [ ] Free student sees plan and no answer-key access; admin/educator cannot call student billing routes.
- [ ] Invalid/no promo, valid percentage and flat promo (with Member 4 installed).
- [ ] Verify final Stripe Checkout total and recurring BDT 250 amount; pay with a test card.
- [ ] Return to page and see Premium, one paid invoice, invoice link. Refresh does not duplicate invoice.
- [ ] Invalid signature webhook returns 400; other student's Checkout Session confirmation returns 403.
- [ ] Cancel renewal; confirm date and continued access; resume renewal.
- [ ] Close a pending checkout; try new checkout. Expired/declined/cancelled payments do not activate access.
- [ ] View/download own answer key; another student's attempt is denied.
- [ ] With quota enabled, fourth new mock configuration in same day blocked for Free; Premium not limited.
- [ ] Confirm renewal reminder in MongoDB; it becomes visible three days before renewal.
- [ ] With Member 4, paid initial invoice adds one redemption; refresh/webhook replay does not increase it.
- [ ] `npm test` and `npm run build` in respective folders; inspect `git diff` before committing.

### Testing status and limitations
Static code is matched to the existing dev structure. Pure helper tests are included.
The full app, MongoDB indexes and live sandbox checkout must be tested by the team;
no Stripe credentials or local DB were available when packaging. The existing classroom
session/auth setup is not production-ready. This package deliberately refuses live payments.
Stripe account setup, card/MFS eligibility, external service availability, retry/reconciliation,
webhook concurrency, production quotas and production security need further validation.
No native bKash/Nagad/MFS checkout, refunds, tax setup or commercial deployment is included.

### Git
Review `git status` and `git diff`. Add new feature files and registration edits, plus
`server/package.json` and `server/package-lock.json` after installing Stripe.
Never stage `server/.env`. Commit `Implement Module 3 Stripe subscriptions` and push
on your feature branch; merge to dev through PR after testing. No change to main.
