// Lightweight independent tests: no server or database required.
const test = require("node:test");
const assert = require("node:assert/strict");
const { normalize, programmes } = require("../src/utils/studyCatalog");
test("case and whitespace normalisation", () => {
    assert.equal(normalize("  Physics   1st PAPER "), "physics 1st paper");
    assert.equal(normalize("Vectors"), normalize(" vectors "));
});
test("curricula stay distinct", () => {
    assert.notEqual("HSC:" + normalize("Physics"), "IAL:" + normalize("Physics"));
    assert.notEqual("IELTS:" + normalize("Reading"), "TOEFL:" + normalize("Reading"));
});
test("private custom curricula are not shared programme keys", () => {
    assert.equal(programmes.includes("My private course"), false);
    assert.equal(new Set(programmes).size, programmes.length);
});
test("seed catalogue contains programme choices without duplicate normalised course names", () => {
    const data = require("../seed/member3.catalog.json");
    assert.deepEqual(Object.keys(data).sort(), [...programmes].sort());
    for (const subjects of Object.values(data)) {
        const names = Object.keys(subjects).map(normalize);
        assert.equal(new Set(names).size, names.length);
        for (const topics of Object.values(subjects)) assert.equal(new Set(topics.map(normalize)).size, topics.length);
    }
});
