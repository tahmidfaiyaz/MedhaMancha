// One saved MedhaBot conversation of a student.

const mongoose = require("mongoose");

// One message inside a chat ("user" = student, "assistant" = MedhaBot)
const messageSchema = new mongoose.Schema(
    {
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
    },
    { _id: false },
);

const botChatSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },
        title: { type: String, required: true, maxlength: 60 },
        messages: [messageSchema],
    },
    { timestamps: true },
);

module.exports = mongoose.model("BotChat", botChatSchema);
