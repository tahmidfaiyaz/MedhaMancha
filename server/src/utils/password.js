// Hash and check passwords with Argon2id, which is built into Node.js 24.7 and newer.

const { argon2, randomBytes, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

if (!argon2) console.warn("Login needs Node.js 24.7 or newer. Please update Node.js.");

// Cost settings recommended by OWASP: 19 MB of memory, 2 passes
const MEMORY = 19456;
const PASSES = 2;
const PREFIX = `$argon2id$v=19$m=${MEMORY},t=${PASSES},p=1$`;

// The saved text is PREFIX + salt + "$" + hash, in base64 without "="
const encode = (bytes) => bytes.toString("base64").replace(/=+$/, "");

const derive = (password, salt) =>
    promisify(argon2)("argon2id", {
        message: password,
        nonce: salt,
        memory: MEMORY,
        passes: PASSES,
        parallelism: 1,
        tagLength: 32,
    });

// Turn a password into the text that is saved in the database
async function hashPassword(password) {
    const salt = randomBytes(16); // random, so equal passwords get different hashes
    return PREFIX + encode(salt) + "$" + encode(await derive(password, salt));
}

// Check a password against the saved text
async function verifyPassword(password, saved) {
    const known = typeof saved === "string" && saved.startsWith(PREFIX);
    const [salt, hash] = known ? saved.slice(PREFIX.length).split("$") : ["", ""];
    const expected = Buffer.from(hash || "", "base64");

    // Always do the slow work, so the response time does not reveal which emails exist
    const actual = await derive(password, known ? Buffer.from(salt, "base64") : randomBytes(16));
    return expected.length === actual.length && timingSafeEqual(actual, expected);
}

module.exports = { hashPassword, verifyPassword };
