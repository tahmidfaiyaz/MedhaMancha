const test = require("node:test");
const assert = require("node:assert/strict");
const Session = require("../src/models/Session");
const { setSession, getSessionUserId, clearSession } = require("../src/utils/session");

const USER = "a".repeat(24);
const OTHER_USER = "b".repeat(24);

// Keep the session records in a Map instead of MongoDB
function fakeDatabase(t) {
    const rows = new Map();
    t.mock.method(Session, "create", async row => rows.set(row._id, row));
    t.mock.method(Session, "deleteOne", async ({ _id }) => rows.delete(_id));
    t.mock.method(Session, "findOne", async ({ _id, expiresAt }) => {
        const row = rows.get(_id);
        return row && row.expiresAt > expiresAt.$gt ? row : null;
    });
    return rows;
}

function response() {
    return {
        cookie(name, value, options) { this.name = name; this.value = value; this.options = options; },
        clearCookie(name) { this.cleared = name; }
    };
}

const requestWith = res => ({ cookies: { [res.name]: res.value } });

test("session identifies user and logout revokes the session", async t => {
    const rows = fakeDatabase(t);
    const res = response();
    await setSession({}, res, USER);
    assert.match(res.value, /^[a-f0-9]{64}$/);
    assert.equal(res.options.httpOnly, true);
    assert.equal(res.options.sameSite, "lax");
    assert.equal(rows.has(res.value), false); // the real ID is never stored
    assert.equal(await getSessionUserId(requestWith(res)), USER);
    await clearSession(requestWith(res), res);
    assert.equal(await getSessionUserId(requestWith(res)), null);
    assert.equal(res.cleared, res.name);
});

test("missing, forged and expired sessions are rejected", async t => {
    const rows = fakeDatabase(t);
    assert.equal(await getSessionUserId({}), null);
    assert.equal(await getSessionUserId({ cookies: { medhamancha_session: "forged" } }), null);
    const res = response();
    await setSession({}, res, USER);
    for (const row of rows.values()) row.expiresAt = new Date(Date.now() - 1);
    assert.equal(await getSessionUserId(requestWith(res)), null);
});

test("login replaces the previous session", async t => {
    fakeDatabase(t);
    const first = response();
    await setSession({}, first, USER);
    const second = response();
    await setSession(requestWith(first), second, OTHER_USER);
    assert.notEqual(first.value, second.value);
    assert.equal(await getSessionUserId(requestWith(first)), null);
    assert.equal(await getSessionUserId(requestWith(second)), OTHER_USER);
});
