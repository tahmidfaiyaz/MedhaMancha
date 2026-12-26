const test = require("node:test");
const assert = require("node:assert/strict");
const { setSession, getSessionUserId, clearSession } = require("../src/utils/session");

function response() {
    return {
        cookie(name, value, options) { this.name = name; this.value = value; this.options = options; },
        clearCookie(name) { this.cleared = name; }
    };
}

test("session identifies user and logout revokes the session", () => {
    const res = response();
    setSession({}, res, "student-id");
    assert.match(res.value, /^[a-f0-9]{64}$/);
    assert.equal(res.options.httpOnly, true);
    assert.equal(res.options.sameSite, "lax");
    const req = { cookies: { [res.name]: res.value } };
    assert.equal(getSessionUserId(req), "student-id");
    clearSession(req, res);
    assert.equal(getSessionUserId(req), null);
    assert.equal(res.cleared, res.name);
});

test("missing and forged sessions are rejected", () => {
    assert.equal(getSessionUserId({}), null);
    assert.equal(getSessionUserId({ cookies: { medhamancha_session: "forged" } }), null);
});

test("login replaces the previous session", () => {
    const first = response();
    setSession({}, first, "student");
    const req = { cookies: { [first.name]: first.value } };
    const second = response();
    setSession(req, second, "educator");
    assert.notEqual(first.value, second.value);
    assert.equal(getSessionUserId(req), null);
    assert.equal(getSessionUserId({ cookies: { [second.name]: second.value } }), "educator");
});
