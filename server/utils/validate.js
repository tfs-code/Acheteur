const httpError = require("./httpError");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Turns a route parameter like "12" into the number 12.
// Anything that is not a whole number from 1 upwards is a 400 error.
function parseId(value, label = "id") {
    const id = Number(value);
    if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
        throw httpError(400, `${label} must be a positive whole number`);
    }
    return id;
}

// Quantities must be whole numbers from 1 to 99.
function parseQuantity(value) {
    if (!Number.isInteger(value) || value < 1 || value > 99) {
        throw httpError(400, "Quantity must be a whole number from 1 to 99");
    }
    return value;
}

function cleanEmail(value) {
    if (typeof value !== "string") {
        throw httpError(400, "Email is required");
    }
    const email = value.trim().toLowerCase();
    if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
        throw httpError(400, "Please enter a valid email address");
    }
    return email;
}

function checkPassword(value) {
    if (typeof value !== "string" || value.length < 8) {
        throw httpError(400, "Password must be at least 8 characters");
    }
    // bcrypt only uses the first 72 bytes of a password.
    if (Buffer.byteLength(value, "utf8") > 72) {
        throw httpError(400, "Password must be 72 characters or fewer");
    }
    return value;
}

// Names are optional. Empty strings are stored as NULL.
function cleanName(value, label) {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== "string") {
        throw httpError(400, `${label} must be text`);
    }
    const name = value.trim();
    if (name.length > 100) {
        throw httpError(400, `${label} must be 100 characters or fewer`);
    }
    return name === "" ? null : name;
}

module.exports = { parseId, parseQuantity, cleanEmail, checkPassword, cleanName };
