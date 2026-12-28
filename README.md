# MedhaMancha

SSC and HSC exam preparation platform — CSE471 Group 02.

## Local setup

Requirements: Node.js 24.7 or newer, npm, MongoDB Community Server running on 127.0.0.1:27017.

From the repository root in PowerShell:

```powershell
cd server
npm ci
Copy-Item .env.example .env
npm run seed
npm run dev
```

In a second terminal at the repository root:

```powershell
cd client
npm ci
npm run dev
```

Open http://localhost:5173. The backend listens on 127.0.0.1:5000.

If you already have a server/.env, back it up before replacing it. Use a fresh database named medhamancha_demo_dev (or medhamancha_m1_demo_dev through medhamancha_m4_demo_dev). Do not drop the old one.

## Accounts

- student@example.test
- educator@example.test
- admin@example.test

All use SEED_PASSWORD from your .env when first seeded (example: DemoPassword123). Re-seeding does not reset existing passwords.

## Passwords and sessions

Passwords are stored as Argon2id hashes, never as plain text. An account made before hashing still works, and its password is hashed at its next login. The demo passwords are public, so change them before sharing a live site.

Authentication uses random opaque session IDs in HttpOnly cookies; no JWT or secret configuration is needed. Sessions are saved in MongoDB, expire after 24 hours and survive a backend restart. The existing custom request header and origin check are retained automatically by the shared Axios instance.

## Vercel

One Vercel project runs both parts. vercel.json builds client/ as the website and sends /api, /webhooks and /health to the Express app through api/index.js. Vercel has no always-running timer, so visits run the notification worker (at most once a minute), and a daily job runs it when nobody visits.

Add these in the Vercel project settings: NODE_ENV=production, MONGO_URI (Atlas), APP_ORIGIN (the site's https address), CRON_SECRET, and the Cloudinary, AI, Stripe (test mode) and email settings listed in server/.env.example. Never commit their values.

## Checks

```powershell
cd server
npm test
```

In the client directory run npm run lint and npm run build. Then check login, refresh, logout, incorrect passwords, registration, profile updates, and access to each role dashboard in the browser.

## Team development

See docs/feature-ownership.md, docs/database-schema.md, docs/api-contracts.md and docs/module1-roadmap.md. The dashboard cards identify planned features, not completed member implementations.
