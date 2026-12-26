const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const User = require("../src/models/User");
const Session = require("../src/models/Session");
const { register, login, logout } = require("../src/controllers/authController");
const { requireAuth, requireRoles } = require("../src/middleware/authMiddleware");
const { HASH_PATTERN, verifyPassword } = require("../src/utils/password");

function response() {
    return {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
        cookie(name, value, options) { this.session = {name, value, options}; },
        clearCookie(name) { this.cleared = name; }
    };
}

test("auth controller registers hashed credentials and honors persistent session authorization", async t => {
    const users = new Map(), sessions = new Map();
    t.mock.method(User, "exists", async filter => users.has(filter.email));
    t.mock.method(User, "create", async data => {
        const user = new User(data);
        await user.validate();
        users.set(user.email, user);
        return user;
    });
    t.mock.method(User, "findOne", filter => ({
        select: async () => users.get(filter.email)
    }));
    t.mock.method(User, "findById", async id => [...users.values()].find(u => String(u._id) === id));
    t.mock.method(Session, "create", async row => { sessions.set(row._id, row); });
    t.mock.method(Session, "deleteOne", async filter => { sessions.delete(filter._id); });
    t.mock.method(Session, "findOne", filter => ({
        select: () => ({lean: async () => {
            const row = sessions.get(filter._id);
            return row && row.expiresAt > filter.expiresAt.$gt ? row : null;
        }})
    }));

    const email = "new@example.test", password = "NewDemoPassword123";
    const fail = error => { throw error; };
    const registered = response();
    await register({body:{name:"Student",email,password,confirmPassword:password,
        academicProfile:{boardCode:"dhaka",level:"HSC",group:"science"}}},registered,fail);
    assert.equal(registered.statusCode,201);
    assert.equal(registered.body.data.passwordHash,undefined);
    const user = users.get(email);
    assert.equal(user.password,undefined);
    assert.ok(HASH_PATTERN.test(user.passwordHash));
    assert.equal(await verifyPassword(password,user.passwordHash),true);
    assert.equal(user.toJSON().passwordHash,undefined);

    const wrong = response();
    await login({body:{email,password:"WrongPassword123"}},wrong,fail);
    assert.equal(wrong.statusCode,401);
    assert.equal(sessions.size,0);

    const loggedIn = response();
    await login({body:{email,password}},loggedIn,fail);
    assert.equal(loggedIn.statusCode,200);
    assert.equal(loggedIn.session.options.httpOnly,true);
    const token = loggedIn.session.value;
    const cookie = { cookies:{[loggedIn.session.name]:token} };
    assert.ok(sessions.has(createHash("sha256").update(token).digest("hex")));
    assert.ok(!sessions.has(token));
    let authenticated = false;
    await requireAuth(cookie,response(),error => {
        if(error) fail(error);
        authenticated=true;
    });
    assert.equal(authenticated,true);
    assert.equal(String(cookie.user._id),String(user._id));
    const denied = response();
    requireRoles("admin")(cookie,denied,fail);
    assert.equal(denied.statusCode,403);
    const out = response();
    await logout(cookie,out,fail);
    assert.equal(out.cleared,loggedIn.session.name);
    const revoked = response();
    await requireAuth(cookie,revoked,() => { throw new Error("Revoked token was accepted"); });
    assert.equal(revoked.statusCode,401);
});
