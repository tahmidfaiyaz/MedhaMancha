// Offline tests for password hashing and login

const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../src/models/User");
const Session = require("../src/models/Session");
const { login } = require("../src/controllers/authController");
const { hashPassword, verifyPassword } = require("../src/utils/password");

const PASSWORD = "DemoPassword123";

test("equal passwords get different hashes, and only the right password matches", async () => {
    const first = await hashPassword(PASSWORD);
    const second = await hashPassword(PASSWORD);
    assert.notEqual(first, second);
    assert.equal(first.includes(PASSWORD), false);
    assert.equal(await verifyPassword(PASSWORD, first), true);
    assert.equal(await verifyPassword(PASSWORD, second), true);
    assert.equal(await verifyPassword("WrongPassword123", first), false);
    assert.equal(await verifyPassword(first, first), false); // a stolen hash is not a password
    assert.equal(await verifyPassword(PASSWORD, undefined), false);
});

// Log in to a fake account and return the status code and the saved changes
async function tryLogin(t, account, password) {
    const user = account && { _id: "a".repeat(24), accountStatus: "active", ...account };
    const updates = [];
    t.mock.method(User, "findOne", () => ({ select: async () => user }));
    t.mock.method(User, "updateOne", async (filter, update) => updates.push(update));
    t.mock.method(Session, "create", async () => {});
    let status = 200;
    const res = { cookie() {}, json() {}, status(code) { status = code; return this; } };
    await login({ body: { email: "a@example.test", password } }, res, error => { throw error; });
    return { status, updates };
}

test("an account with a hash can log in only with the right password", async t => {
    const passwordHash = await hashPassword(PASSWORD);
    assert.equal((await tryLogin(t, { passwordHash }, PASSWORD)).status, 200);
    assert.equal((await tryLogin(t, { passwordHash }, "WrongPassword123")).status, 401);
    assert.equal((await tryLogin(t, null, PASSWORD)).status, 401);
});

test("an old plain password still works and is replaced by a hash", async t => {
    const wrong = await tryLogin(t, { password: PASSWORD }, "WrongPassword123");
    assert.deepEqual(wrong, { status: 401, updates: [] });

    const right = await tryLogin(t, { password: PASSWORD }, PASSWORD);
    assert.equal(right.status, 200);
    assert.deepEqual(right.updates[0].$unset, { password: "" });
    assert.equal(await verifyPassword(PASSWORD, right.updates[0].$set.passwordHash), true);
});
