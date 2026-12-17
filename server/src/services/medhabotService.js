// Prepare the instructions for the AI model and call the external AI API.

const { fail } = require("../utils/module1");

// Only the latest messages are sent again to save tokens
const HISTORY_MESSAGES = 4;
const HISTORY_CHARACTERS = 1200;

// What the AI should do for each answer type
const MODE_INSTRUCTIONS = {
    solution:
        "Solve the problem step by step. Number the steps and say why each step is done. " +
        "End with the final answer in bold.",
    summary:
        "Give a short concept summary: a simple definition, the key points, " +
        "important formulas or facts, and one everyday example.",
};

// Write the hidden instructions that turn a general AI model into an NCTB tutor
function buildSystemPrompt(student, subject, chapterNames, mode) {
    const { level, group } = student.academicProfile;

    return [
        "You are MedhaBot, a friendly tutor for school and college students in Bangladesh.",
        `The student is in ${level}, ${group} group, and is asking about ${subject.name}.`,
        `Chapters of this subject include: ${chapterNames.join(", ")}.`,
        `Follow the NCTB ${level} syllabus and do not use methods above this level.`,
        MODE_INSTRUCTIONS[mode],
        "Use plain, simple language. Reply in the language of the question (Bangla or English).",
        "Write all maths in LaTeX: \\( ... \\) inside a sentence, \\[ ... \\] on its own line. Never use tables.",
        "If the question is not academic, politely refuse and ask for a study question.",
        "If you are not sure about something, say so instead of guessing.",
    ].join("\n");
}

// Build the message list: instructions first, then recent history, then the new question
function buildMessages(systemPrompt, history, question) {
    const recent = history.slice(-HISTORY_MESSAGES).map((message) => ({
        role: message.role,
        content: message.content.slice(0, HISTORY_CHARACTERS),
    }));

    return [
        { role: "system", content: systemPrompt },
        ...recent,
        { role: "user", content: question },
    ];
}

// Send the messages to the AI API and return the text of its answer
async function askAI(messages) {
    const { AI_API_URL, AI_API_KEY, AI_MODEL } = process.env;

    if (!AI_API_URL || !AI_API_KEY || !AI_MODEL) {
        fail(
            503,
            "MedhaBot is not set up yet. Add the AI settings to the .env file.",
        );
    }

    let response;
    let result;

    try {
        response = await fetch(AI_API_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${AI_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: AI_MODEL,
                messages,
                reasoning_effort: "low", // medium for medium effort
                max_completion_tokens: 2500,
            }),
            signal: AbortSignal.timeout(45000), // Give up after 45 seconds
        });

        result = await response.json();
    } catch (error) {
        console.error("AI API request failed:", error.name);
        fail(503, "MedhaBot could not be reached. Please try again.");
    }

    if (response.status === 429) {
        fail(
            503,
            "MedhaBot is busy right now. Please wait a minute and try again.",
        );
    }

    if (!response.ok) {
        console.error("AI API error:", response.status, result.error?.message);
        fail(503, "MedhaBot is unavailable right now. Please try again later.");
    }

    const answer = result.choices?.[0]?.message?.content?.trim();

    if (!answer) fail(503, "MedhaBot could not answer that. Please try again.");

    return answer;
}

module.exports = { buildSystemPrompt, buildMessages, askAI };
