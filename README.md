# MedhaMancha

SSC and HSC exam preparation platform — CSE471 Group 02.

## Local setup

Requirements: Node.js 24.7 or newer (24 LTS recommended), npm, MongoDB Community Server running on 127.0.0.1:27017.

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

If you already have a server/.env, back it up before replacing it. Use a fresh database named medhamancha_demo_dev (or medhamancha_m1_demo_dev through medhamancha_m4_demo_dev). The previous JWT database is not compatible with the demo authentication schema. Do not drop it.

## Accounts

- student@example.test
- educator@example.test
- admin@example.test

All use SEED_PASSWORD from your .env when first seeded (example: DemoPassword123). Re-seeding does not reset existing passwords.

## Upgrade an existing demo database

Stop old backend processes, check that `server/.env` points to the intended demo database, and back up that database securely. From `server`, run:

```powershell
npm run migrate:passwords
npm run dev
```

Migration replaces legacy plaintext passwords with individually salted Argon2id hashes and removes the plaintext field. It preserves user IDs, passwords, roles, and all linked study/subscription data. It is safe to rerun after success. Old plaintext-based builds cannot authenticate migrated accounts; use the updated branch and do not point an old build at this database. Existing browser sessions from the old in-memory store require one fresh login. New databases can be seeded normally.

## Authentication and deployment status

Passwords use Node's native asynchronous Argon2id (19 MiB, two passes, one lane, unique random salts). Authentication uses random opaque session IDs in HttpOnly, SameSite=Lax cookies, with only token digests stored in MongoDB's `sessions` collection. Sessions persist across server restarts, expire after 24 hours, and are revoked on logout; expired rows are cleaned by a TTL index. Cookies use Secure for HTTPS deployments (set APP_ORIGIN to the HTTPS frontend URL) or production. Local HTTP development remains supported. The existing custom request header, origin check and role authorization are retained.

The project is still a classroom prototype: the database connection and listening address remain development-only. Do not deploy it publicly until hosting configuration, new secrets, HTTPS, email verification and integration/security checks are complete. Do not use real or reused passwords in demo accounts.

## Checks

```powershell
cd server
npm test
```

In the client directory run npm run lint and npm run build. Then check login, refresh, logout, incorrect passwords, registration, profile updates, and access to each role dashboard in the browser.

## Team development

See docs/feature-ownership.md, docs/database-schema.md, docs/api-contracts.md and docs/module1-roadmap.md. The dashboard cards identify planned features, not completed member implementations.
