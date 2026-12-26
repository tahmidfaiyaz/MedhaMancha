const { hashPassword, HASH_PATTERN } = require("../utils/password");

// Migration is deliberately an explicit opt-in command, not a login fallback.
async function assertPasswordsMigrated(collection) {
    const invalid = await collection.findOne({
        $or: [{ password: { $exists: true } }, { passwordHash: { $not: HASH_PATTERN } }]
    }, { projection: { _id: 1 } });
    if (invalid) throw new Error("Legacy or invalid password records exist. Run npm run migrate:passwords on your demo database before starting.");
}

async function migratePasswords(collection) {
    const rows = collection.find({ password: { $exists: true } }, {
        projection: { _id: 1, password: 1, passwordHash: 1 }
    });
    let migrated = 0;
    for await (const user of rows) {
        // Do not silently overwrite a pre-existing hash or transform invalid data.
        if (user.passwordHash != null || typeof user.password !== "string" || !user.password.length)
            throw new Error("Unexpected legacy password record. Review the demo database before continuing.");
        const passwordHash = await hashPassword(user.password);
        const result = await collection.updateOne(
            { _id: user._id, password: user.password, passwordHash: { $exists: false } },
            { $set: { passwordHash }, $unset: { password: "" } }
        );
        if (result.modifiedCount !== 1)
            throw new Error("A password record changed during migration. Stop old servers and rerun.");
        migrated++;
    }
    await assertPasswordsMigrated(collection);
    return migrated;
}

module.exports = { assertPasswordsMigrated, migratePasswords };
