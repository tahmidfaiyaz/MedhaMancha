const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../src/config/db.js"), "utf8");
function fixture() {
    const connection = { readyState: 0, name: "medhamancha_demo_dev" };
    let attempts = 0;
    let settle;
    const mongoose = {
        connection,
        connect() {
            attempts++;
            connection.readyState = 2;
            return new Promise((resolve, reject) => {
                settle = error => {
                    connection.readyState = error ? 0 : 1;
                    error ? reject(error) : resolve({ connection });
                };
            });
        }
    };
    const module = { exports: {} };
    vm.runInNewContext(source, {
        module, require: name => { assert.equal(name, "mongoose"); return mongoose; },
        process: { env: { NODE_ENV: "production", MONGO_URI: "mongodb+srv://fake@example.test/medhamancha_demo_dev" } },
        console: { log() {} }
    });
    return { connectDB: module.exports, connection, attempts: () => attempts, settle: e => settle(e) };
}

test("concurrent requests share the in-flight connection and reuse a healthy connection", async () => {
    const f = fixture();
    const first = f.connectDB();
    const second = f.connectDB();
    assert.equal(first, second);
    assert.equal(f.attempts(), 1);
    f.settle();
    await Promise.all([first, second, f.connectDB()]);
    await f.connectDB();
    assert.equal(f.attempts(), 1);
});

test("a disconnected serverless instance reconnects after a previous success", async () => {
    const f = fixture();
    const first = f.connectDB();
    f.settle();
    await first;
    f.connection.readyState = 0;
    const retry = f.connectDB();
    const concurrent = f.connectDB();
    assert.equal(retry, concurrent);
    assert.equal(f.attempts(), 2);
    f.settle();
    await retry;
    assert.equal(f.connection.readyState, 1);
});

test("a failed connection can be retried by the next request", async () => {
    const f = fixture();
    const first = f.connectDB();
    f.settle(new Error("temporary network failure"));
    await assert.rejects(first, /temporary network failure/);
    const retry = f.connectDB();
    assert.equal(f.attempts(), 2);
    f.settle();
    await retry;
    assert.equal(f.connection.readyState, 1);
});

test("a stale heartbeat with a responsive database reuses its pool", async () => {
    const f = fixture();
    let pings = 0;
    f.connection.db = { admin: () => ({ ping: async () => { pings++; } }) };
    await f.connectDB();
    assert.equal(pings, 1);
    assert.equal(f.attempts(), 0);
});

test("a stale database that fails ping closes its old pool before reconnecting", async () => {
    const f = fixture();
    let closed = false;
    f.connection.db = { admin: () => ({ ping: async () => { throw new Error("unreachable"); } }) };
    f.connection.close = async () => { closed = true; f.connection.db = undefined; };
    const attempt = f.connectDB();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(closed, true);
    assert.equal(f.attempts(), 1);
    f.settle();
    await attempt;
});

test("health uses a real ping even if the connection has a stale heartbeat", async () => {
    const module = { exports: {} };
    const mongoose = { connection: { readyState: 0, db: { admin: () => ({ ping: async () => {} }) } } };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/controllers/healthController.js"), "utf8"),
        { module, require: () => mongoose });
    const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
    await module.exports.getHealth({}, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.database, "connected");
    mongoose.connection.db.admin = () => ({ ping: async () => { throw new Error("offline"); } });
    await module.exports.getHealth({}, res);
    assert.equal(res.code, 503);
});
