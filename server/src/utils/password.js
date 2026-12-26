const { argon2, randomBytes, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

// OWASP Argon2id baseline: 19 MiB, 2 passes, one lane.
// Node's native asynchronous implementation needs Node >= 24.7.
const PARAMS = { memory: 19456, passes: 2, parallelism: 1, tagLength: 32 };
const PREFIX = "$argon2id$v=19$m=19456,t=2,p=1$";
const HASH_PATTERN = /^\$argon2id\$v=19\$m=19456,t=2,p=1\$[A-Za-z0-9+/]{22}\$[A-Za-z0-9+/]{43}$/;
const base64 = buffer => buffer.toString("base64").replace(/=+$/, "");
const dummyHash = PREFIX + base64(Buffer.alloc(16)) + "$" + base64(Buffer.alloc(32));

function derive(password, salt) {
    if (typeof argon2 !== "function")
        throw new Error("Password hashing requires Node.js 24.7 or newer");
    return promisify(argon2)("argon2id", {
        ...PARAMS,
        message: Buffer.from(password, "utf8"),
        nonce: salt
    });
}

async function hashPassword(password) {
    if (typeof password !== "string" || !password.length)
        throw new Error("A nonempty password is required");
    const salt = randomBytes(16);
    return PREFIX + base64(salt) + "$" + base64(await derive(password, salt));
}

async function verifyPassword(password, storedHash) {
    if (typeof password !== "string") return false;
    const valid = typeof storedHash === "string" && HASH_PATTERN.test(storedHash);
    // Do equivalent work for missing users and malformed hashes.
    const [, , , , encodedSalt, encodedTag] = (valid ? storedHash : dummyHash).split("$");
    const salt = Buffer.from(encodedSalt, "base64");
    const tag = Buffer.from(encodedTag, "base64");
    const derived = await derive(password, salt);
    const matches = timingSafeEqual(derived, tag);
    return valid && matches;
}

module.exports = { hashPassword, verifyPassword, HASH_PATTERN };
