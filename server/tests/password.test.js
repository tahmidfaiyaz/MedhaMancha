const test = require("node:test");
const assert = require("node:assert/strict");
const { hashPassword, verifyPassword, HASH_PATTERN } = require("../src/utils/password");
const { assertPasswordsMigrated, migratePasswords } = require("../src/services/passwordMigration");

test("Argon2id stores unique salted hashes and verifies only the correct password", async () => {
    const password = "TestPassword123";
    const first = await hashPassword(password);
    const second = await hashPassword(password);
    assert.ok(HASH_PATTERN.test(first));
    assert.notEqual(first, second);
    assert.ok(!first.includes(password));
    assert.equal(await verifyPassword(password, first), true);
    assert.equal(await verifyPassword(password, second), true);
    assert.equal(await verifyPassword("WrongPassword123", first), false);
    assert.equal(await verifyPassword(password, password), false);
    assert.equal(await verifyPassword(password, null), false);
});

test("migration preserves account IDs, hashes existing credentials and is idempotent", async () => {
    const rows = [
        { _id: 1, password: "DemoPassword123", role: "student" },
        { _id: 2, password: "DemoPassword123", role: "admin" }
    ];
    const collection = {
        async findOne() {
            return rows.find(row => Object.hasOwn(row, "password") || !HASH_PATTERN.test(row.passwordHash || ""));
        },
        async *find() {
            for (const row of rows) if (Object.hasOwn(row, "password")) yield { ...row };
        },
        async updateOne(filter, update) {
            const row = rows.find(row => row._id === filter._id && row.password === filter.password && !Object.hasOwn(row, "passwordHash"));
            if (!row) return { modifiedCount: 0 };
            row.passwordHash = update.$set.passwordHash;
            delete row.password;
            return { modifiedCount: 1 };
        }
    };
    await assert.rejects(assertPasswordsMigrated(collection), /migrate:passwords/);
    assert.equal(await migratePasswords(collection), 2);
    assert.deepEqual(rows.map(({ _id, role }) => [_id, role]), [[1, "student"], [2, "admin"]]);
    assert.ok(rows.every(row => !Object.hasOwn(row, "password")));
    assert.notEqual(rows[0].passwordHash, rows[1].passwordHash);
    assert.equal(await verifyPassword("DemoPassword123", rows[0].passwordHash), true);
    assert.equal(await migratePasswords(collection), 0);
});
