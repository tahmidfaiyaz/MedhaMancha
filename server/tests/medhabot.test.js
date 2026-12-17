// Offline tests for MedhaBot: premium check, prompt building and AI error handling

const test = require("node:test");
const assert = require("node:assert/strict");
const { hasPremiumAccess } = require("../src/middleware/medhabotMiddleware");
const {
    buildSystemPrompt,
    buildMessages,
    askAI,
} = require("../src/services/medhabotService");

const student = { academicProfile: { level: "HSC", group: "science" } };

// Replace the real fetch with a fake one, so no internet or API key is needed
function fakeAI(t, status, body) {
    Object.assign(process.env, {
        AI_API_URL: "http://ai.test",
        AI_API_KEY: "key",
        AI_MODEL: "model",
    });
    return t.mock.method(globalThis, "fetch", async () =>
        Response.json(body, { status }),
    );
}

test("only the emails listed in .env are premium", () => {
    process.env.MEDHABOT_PREMIUM_EMAILS =
        "premium@example.test, second@example.test";
    assert.equal(hasPremiumAccess({ email: "second@example.test" }), true);
    assert.equal(hasPremiumAccess({ email: "student@example.test" }), false);
});

test("the instructions contain the student's level, subject and chapters", () => {
    const prompt = buildSystemPrompt(
        student,
        { name: "Physics 1st Paper" },
        ["Vectors"],
        "solution",
    );
    assert.match(prompt, /HSC, science group/);
    assert.match(prompt, /Physics 1st Paper/);
    assert.match(prompt, /Vectors/);
    assert.match(prompt, /step by step/);
});

test("messages start with the instructions, keep recent history and end with the question", () => {
    const history = Array.from({ length: 10 }, (_, i) => ({
        role: "user",
        content: `old ${i}`,
    }));
    const messages = buildMessages("rules", history, "new question");
    assert.equal(messages.length, 6);
    assert.deepEqual(messages[0], { role: "system", content: "rules" });
    assert.equal(messages[1].content, "old 6");
    assert.deepEqual(messages[5], { role: "user", content: "new question" });
});

test("returns the answer text of the AI", async (t) => {
    fakeAI(t, 200, { choices: [{ message: { content: " Answer " } }] });
    assert.equal(await askAI([]), "Answer");
});

test("a used-up quota becomes a friendly error", async (t) => {
    fakeAI(t, 429, { error: { message: "Rate limit" } });
    await assert.rejects(askAI([]), { status: 503, message: /busy/ });
});
