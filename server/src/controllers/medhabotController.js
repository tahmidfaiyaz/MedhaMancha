// Handle the MedhaBot requests: ask a question and list, open or delete saved chats.

const BotChat = require("../models/BotChat");
const Chapter = require("../models/Chapter");
const {
    check,
    choice,
    id,
    ok,
    route,
    subject,
    text,
} = require("../utils/module1");
const {
    buildSystemPrompt,
    buildMessages,
    askAI,
} = require("../services/medhabotService");

// Find a chat only if it belongs to the logged-in student
async function findOwnChat(req, chatId) {
    const chat = await BotChat.findOne({
        _id: id(chatId),
        userId: req.user._id,
    });
    check(chat, 404, "Chat not found");
    return chat;
}

// List the student's chats, newest first, without their messages
const list = route(async (req, res) => {
    const chats = (
        await BotChat.find({ userId: req.user._id })
            .select("title subjectId updatedAt")
            .populate("subjectId", "name")
    )
        .sort({ updatedAt: -1 })
        .lean();
    ok(res, chats);
});

// Open one chat with all of its messages
const detail = route(async (req, res) => {
    const chat = await findOwnChat(req, req.params.id);
    ok(res, await chat.populate("subjectId", "name"));
});

// Ask a question in a new chat or in an existing chat when chatId is sent
const ask = route(async (req, res) => {
    // 1. Check the input
    const question = text(req.body.question, 2000);
    const mode = choice(req.body.mode, ["solution", "summary"]);

    // 2. Open the existing chat or prepare a new one
    const chat = req.body.chatId
        ? await findOwnChat(req, req.body.chatId)
        : new BotChat({
              userId: req.user._id,
              subjectId: id(req.body.subjectId),
              title: question.slice(0, 60),
          });

    // 3. Load the syllabus details of the subject
    const chatSubject = await subject(String(chat.subjectId));
    const { level, group } = req.user.academicProfile;
    check(
        chatSubject.level === level && chatSubject.groups.includes(group),
        403,
        "This subject is not in your syllabus",
    );
    const chapterNames = await Chapter.distinct("name", {
        subjectId: chatSubject._id,
        isActive: true,
    });

    // 4. Ask the AI
    const systemPrompt = buildSystemPrompt(
        req.user,
        chatSubject,
        chapterNames,
        mode,
    );
    const answer = await askAI(
        buildMessages(systemPrompt, chat.messages, question),
    );

    // 5. Save the question and the answer together, then return the whole chat
    chat.messages.push(
        { role: "user", content: question },
        { role: "assistant", content: answer },
    );
    await chat.save();
    ok(res, await chat.populate("subjectId", "name"));
});

// Delete one chat
const remove = route(async (req, res) => {
    const chat = await findOwnChat(req, req.params.id);
    await chat.deleteOne();
    ok(res, null, "Chat deleted");
});

module.exports = { list, detail, ask, remove };
