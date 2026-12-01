const test = require("node:test");
const assert = require("node:assert/strict");
const { validateRegistration, validateLogin } = require("../src/validators/authValidators");
const csrf = require("../src/middleware/csrfMiddleware");

const valid = {
    name: "Student", email: "student@example.test", password: "TestPassword123",
    confirmPassword: "TestPassword123",
    academicProfile: { boardCode: "dhaka", level: "HSC", group: "science" }
};

test("valid registration and login are accepted", () => {
    assert.equal(validateRegistration(valid), null);
    assert.equal(validateLogin({ email: valid.email, password: valid.password }), null);
});

test("registration rejects privilege escalation and password mismatch", () => {
    assert.ok(validateRegistration({ ...valid, role: "admin" }));
    assert.ok(validateRegistration({ ...valid, confirmPassword: "wrong" }));
    assert.ok(validateRegistration({ ...valid, academicProfile: { ...valid.academicProfile, level: "University" } }));
});

function checkRequest(method, headers) {
    let status;
    csrf({ method, get: name => headers[name] },
        { status(value) { status = value; return this; }, json() {} },
        () => { status = 200; });
    return status;
}

test("request protection rejects missing header and untrusted origin", () => {
    assert.equal(checkRequest("GET", {}), 200);
    assert.equal(checkRequest("POST", {}), 403);
    assert.equal(checkRequest("POST", { "X-MedhaMancha-CSRF": "1" }), 200);
    assert.equal(checkRequest("POST", { "X-MedhaMancha-CSRF": "1", Origin: "https://untrusted.example" }), 403);
});
