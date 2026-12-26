// Run once with all old backend processes stopped. No accounts or content are deleted.
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const { migratePasswords } = require("../src/services/passwordMigration");

async function main() {
    await connectDB(); // Retains the existing development/demo-only database guard.
    const migrated = await migratePasswords(require("../src/models/User").collection);
    console.log(`Password migration complete: ${migrated} account(s) updated.`);
}
main().catch(() => {
    // Avoid leaking credentials or query contents in diagnostic output.
    console.error("Password migration failed. Check the demo database and ensure old servers are stopped; no accounts were deleted.");
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
