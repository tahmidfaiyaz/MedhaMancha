// Remembers when a background job last ran, so several copies of the server do not run it together.

const mongoose = require("mongoose");

const jobLockSchema = new mongoose.Schema(
    { _id: String, lastRunAt: Date },
    { collection: "jobLocks" },
);

module.exports = mongoose.model("JobLock", jobLockSchema);
