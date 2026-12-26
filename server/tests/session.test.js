const test = require("node:test");
const assert = require("node:assert/strict");
const { createSessionService } = require("../src/utils/session");

function response() {
    return {
        cookie(name, value, options) { this.name = name; this.value = value; this.options = options; },
        clearCookie(name, options) { this.cleared = name; this.clearOptions = options; }
    };
}
function store() {
    const rows = new Map();
    return {
        rows,
        async create(row) { rows.set(row._id, row); },
        async deleteOne(filter) { rows.delete(filter._id); },
        findOne(filter) {
            return { select: () => ({ lean: async () => {
                const row = rows.get(filter._id);
                return row && row.expiresAt > filter.expiresAt.$gt ? row : null;
            } }) };
        }
    };
}
const request = res => ({ cookies: { [res.name]: res.value } });

test("session persists across service instances; logout revokes it", async () => {
    const model = store();
    const res = response();
    await createSessionService(model).setSession({}, res, "student-id");
    assert.match(res.value, /^[a-f0-9]{64}$/);
    assert.equal(res.options.httpOnly, true);
    assert.equal(res.options.sameSite, "lax");
    const req = request(res);
    assert.equal(model.rows.size, 1);
    assert.equal(model.rows.has(res.value), false, "raw token must never be stored");
    const restarted = createSessionService(model);
    assert.equal(await restarted.getSessionUserId(req), "student-id");
    await restarted.clearSession(req, res);
    assert.equal(await restarted.getSessionUserId(req), null);
    assert.equal(res.cleared, res.name);
});

test("missing, forged and expired sessions are rejected before TTL cleanup", async () => {
    const model = store();
    let now = 10000;
    const service = createSessionService(model, () => now);
    assert.equal(await service.getSessionUserId({}), null);
    assert.equal(await service.getSessionUserId({ cookies: { medhamancha_session: "forged" } }), null);
    assert.equal(await service.getSessionUserId({ cookies: { medhamancha_session: "a".repeat(64) } }), null);
    const res = response();
    await service.setSession({}, res, "student");
    now += res.options.maxAge;
    assert.equal(await service.getSessionUserId(request(res)), null);
    assert.equal(model.rows.size, 1, "expiry check does not depend on TTL cleanup");
});

test("login replaces the previous session", async () => {
    const service = createSessionService(store());
    const first = response();
    await service.setSession({}, first, "student");
    const second = response();
    await service.setSession(request(first), second, "educator");
    assert.notEqual(first.value, second.value);
    assert.equal(await service.getSessionUserId(request(first)), null);
    assert.equal(await service.getSessionUserId(request(second)), "educator");
});

test("HTTPS deployments use secure cookies and local HTTP still works", async () => {
    const previous = { NODE_ENV: process.env.NODE_ENV, APP_ORIGIN: process.env.APP_ORIGIN };
    try {
        process.env.NODE_ENV = "development";
        process.env.APP_ORIGIN = "http://localhost:5173";
        const service = createSessionService(store());
        const local = response();
        await service.setSession({}, local, "student");
        assert.equal(local.options.secure, false);
        process.env.APP_ORIGIN = "https://example.test";
        const production = response();
        await service.setSession({}, production, "student");
        assert.equal(production.options.secure, true);
        await service.clearSession(request(production), production);
        assert.equal(production.clearOptions.secure, true);
        process.env.NODE_ENV = "production";
        delete process.env.APP_ORIGIN;
        const deployed = response();
        await service.setSession({}, deployed, "student");
        assert.equal(deployed.options.secure, true);
    } finally {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    }
});
