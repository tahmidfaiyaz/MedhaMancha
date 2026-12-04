// Set study goals and display the remaining pace and progress.

const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
const schema = new mongoose.Schema({
    // Owner of this private student record.
    userId: {
        type: O,
        ref: "User",
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true,
        maxlength: 150
    },
    examTargetDate: {
        type: Date,
        required: true
    },
    // Daily study-time target.
    dailyStudyMinutes: {
        type: Number,
        required: true,
        min: 5,
        max: 1440
    },
    // Chapters the student intends to finish.
    targetChapterIds: [{
        type: O,
        ref: "Chapter"
    }]
}, {
    timestamps: true,
    collection: "studyPlans"
});

module.exports = mongoose.model("StudyPlan", schema);
