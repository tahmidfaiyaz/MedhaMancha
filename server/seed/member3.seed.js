// Run after the normal seed. Idempotent, local development only.
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const Catalog = require("../src/models/StudyCatalog");
const Subject = require("../src/models/Subject");
const Chapter = require("../src/models/Chapter");
const Formula = require("../src/models/Formula");
const User = require("../src/models/User");
const { normalize } = require("../src/utils/studyCatalog");
const starter = require("./member3.catalog.json");
async function course(curriculum, name, topics, subjectId) {
    const key = normalize(name);
    const row = await Catalog.findOneAndUpdate({ curriculum, key }, {
        $set: { suggested: false, ...(subjectId ? { subjectId } : {}) },
        $setOnInsert: { name }
    }, { upsert: true, new: true, runValidators: true });
    for (const t of topics) {
        const title = typeof t === "string" ? t : t.name;
        const existing = row.topics.find(x => x.key === normalize(title));
        if (existing) { existing.suggested = false; if (t._id) existing.chapterId = t._id; }
        else row.topics.push({ name: title, key: normalize(title), chapterId: t._id, suggested: false });
    }
    await row.save();
}
async function main() {
    if (process.env.NODE_ENV !== "development") throw new Error("Development only");
    await connectDB();
    if (!/^medhamancha(?:_m[1-4])?_demo_dev$/.test(mongoose.connection.name)) throw new Error("Use an isolated demo database");
    await Catalog.init();
    for (const [curriculum, subjects] of Object.entries(starter)) for (const [name, topics] of Object.entries(subjects)) await course(curriculum, name, topics);
    for (const subject of await Subject.find({ isActive: true })) {
        const chapters = await Chapter.find({ subjectId: subject._id, isActive: true });
        await course(subject.level, subject.name, chapters, subject._id);
    }
    // Optional demonstration content, linked to existing chapters, never hardcoded IDs.
    const admin = await User.findOne({ email: "admin@example.test" });
    const educator = await User.findOne({ email: "educator@example.test" });
    const samples = {
        "Vectors": [["Vector magnitude", "|A| = √(Ax² + Ay²)", "Magnitude of a two-dimensional vector."], ["Dot product", "A · B = |A||B| cos θ", "Scalar product of two vectors."], ["Cross product magnitude", "|A × B| = |A||B| sin θ", "Magnitude of the vector product."]],
        "Newtonian Mechanics": [["Newton's Second Law", "F = ma", "Net force equals mass times acceleration.\n\nExample: a 2 kg object experiences a net force of 8 N. Divide force by mass to get 4 m/s².\n\nRemember: use the net force, not an individual force. Acceleration points in the direction of the net force. Mass is measured in kilograms and acceleration in metres per second squared.\n\nIf the net force is zero, acceleration is zero; the object may still be moving at constant velocity. Newton’s second law connects the first law with situations where forces are unbalanced."], ["Momentum", "p = mv", "Mass multiplied by velocity."], ["Impulse", "J = Δp", "Impulse equals change in momentum."]]
    };
    if (admin && educator) for (const [name, rows] of Object.entries(samples)) {
        const chapter = await Chapter.findOne({ name, subjectId: { $in: educator.educatorProfile.subjectIds }, isActive: true });
        if (!chapter) continue;
        for (const [title, expression, description] of rows) await Formula.updateOne({ chapterId: chapter._id, title }, { $setOnInsert: { expression, description, category: "formula", format: "plain_text", createdBy: educator._id, status: "published", approvedBy: admin._id, approvedAt: new Date() } }, { upsert: true, runValidators: true });
    }
    console.log("Member 3 catalogue and available sample formulas seeded.");
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
