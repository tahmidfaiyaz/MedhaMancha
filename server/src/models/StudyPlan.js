// Set study goals and display the remaining pace and progress.

const mongoose = require("mongoose");

const O = mongoose.Schema.Types.ObjectId;

// Define the fields, types, validation rules and timestamps for this collection.
// Nested private tracks let one student prepare for several examinations.
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 200 },
    completed: { type: Boolean, default: false },
    rating: { type: String, enum: ["", "weak", "reviewed", "mastered"], default: "" },
    chapterId: { type: O, ref: "Chapter" }
});
const courseSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 150 },
    catalogId: { type: O, ref: "StudyCatalog" },
    tasks: [taskSchema]
});
const trackSchema = new mongoose.Schema({
    curriculum: { type: String, required: true, maxlength: 100 },
    privateCurriculum: { type: Boolean, default: false },
    examDate: Date,
    dailyMinutes: { type: Number, min: 5, max: 1440, default: 60 },
    courses: [courseSchema]
});
const schema = new mongoose.Schema({
    tracks: [trackSchema],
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
        type: Date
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
