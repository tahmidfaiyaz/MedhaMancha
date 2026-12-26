# MedhaMancha

SSC and HSC exam preparation platform — CSE471 Group 02.

## Local setup

Requirements: Node.js 24, npm, MongoDB Community Server running on 127.0.0.1:27017.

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

If you already have a server/.env, back it up before replacing it. Use a fresh database named medhamancha_demo_dev (or medhamancha_m1_demo_dev through medhamancha_m4_demo_dev). The previous JWT database is not compatible with the demo password field. Do not drop it.

## Accounts

- student@example.test
- educator@example.test
- admin@example.test

All use SEED_PASSWORD from your .env when first seeded (example: DemoPassword123). Re-seeding does not reset existing passwords.

## Local classroom prototype only

The requested simplified authentication stores disposable passwords as plain text in the isolated local database. Never enter real or reused passwords. Do not expose this server or database to a network or deploy it. For real deployment restore password hashing, HTTPS and a persistent session store.

Authentication uses random opaque session IDs in HttpOnly cookies; no JWT or secret configuration is needed. Sessions expire after 24 hours and are lost on backend restart. The existing custom request header and origin check are retained automatically by the shared Axios instance.

## Checks

```powershell
cd server
npm test
```

In the client directory run npm run lint and npm run build. Then check login, refresh, logout, incorrect passwords, registration, profile updates, and access to each role dashboard in the browser.

## Team development

See docs/feature-ownership.md, docs/database-schema.md, docs/api-contracts.md and docs/module1-roadmap.md. The dashboard cards identify planned features, not completed member implementations.
