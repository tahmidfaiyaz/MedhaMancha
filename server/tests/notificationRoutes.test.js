const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function testRoutes(rows) {
    const routes = new Map();
    const router = { get() {}, patch: (path, handler) => routes.set(path, handler) };
    function matches(row, filter) {
        return Object.entries(filter).every(([key, value]) => {
            if (value && "$lte" in Object(value)) return row[key] <= value.$lte;
            return row[key] === value;
        });
    }
    const model = {
        findOne: filter => ({ select: () => ({ lean: async () => rows.find(row => matches(row, filter)) }) }),
        updateOne: async (filter, update) => Object.assign(rows.find(row => matches(row, filter)), update.$set),
        updateMany: async (filter, update) => rows.filter(row => matches(row, filter))
            .forEach(row => Object.assign(row, update.$set))
    };
    const dependencies = {
        express: { Router: () => router },
        "../models/Notification": model,
        "../utils/module1": {
            check: (condition, status) => { if (!condition) throw Object.assign(new Error("Not found"), { status }); },
            id: value => value,
            route: handler => handler,
            ok: () => {}
        }
    };
    vm.runInNewContext(readFileSync(path.join(__dirname, "../src/routes/notificationRoutes.js"), "utf-8"), {
        Date, module: {}, require: name => dependencies[name]
    });
    return routes;
}

const card = (id, userId, archivedAt = null) => ({
    _id: id, userId, readAt: null, archivedAt, dueAt: new Date("2026-01-01")
});

test("an archived card can be marked read; another student's card cannot", async () => {
    const own = card("id-1", "student", new Date());
    const other = card("id-2", "someone-else", new Date());
    const markRead = testRoutes([own, other]).get("/:id/read");
    await markRead({ params: { id: own._id }, user: { _id: "student" } }, {});
    assert.ok(own.readAt instanceof Date);
    await assert.rejects(markRead({ params: { id: other._id }, user: { _id: "student" } }, {}), { status: 404 });
    assert.equal(other.readAt, null);
});

test("mark all current leaves archived cards alone", async () => {
    const current = card("now", "student");
    const archived = card("old", "student", new Date());
    await testRoutes([current, archived]).get("/read-all")({ user: { _id: "student" } }, {});
    assert.ok(current.readAt instanceof Date);
    assert.equal(archived.readAt, null);
});
