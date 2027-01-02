const express = require("express");
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");
const db = require("../db");
const httpError = require("../utils/httpError");
const { passport, googleEnabled } = require("../auth/passport");
const { createUserWithCart } = require("../auth/users");
const { cleanEmail, checkPassword, cleanName } = require("../utils/validate");

const router = express.Router();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// At most 20 login or register attempts per IP address every 15 minutes,
// which makes guessing passwords very slow.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again in 15 minutes." },
});

// req.login with a promise, so it can be awaited.
function logIn(req, user) {
    return new Promise((resolve, reject) => {
        req.login(user, (err) => (err ? reject(err) : resolve()));
    });
}

// POST /api/auth/register
router.post("/register", authLimiter, async (req, res) => {
    const body = req.body || {};
    const email = cleanEmail(body.email);
    const password = checkPassword(body.password);
    const firstName = cleanName(body.firstName, "First name");
    const lastName = cleanName(body.lastName, "Last name");

    const existing = await db.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
        throw httpError(409, "An account with this email already exists. Try logging in instead.");
    }

    // The hash includes a random salt, so two users with the same
    // password still get different hashes.
    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    try {
        user = await db.withTransaction((client) =>
            createUserWithCart(client, { email, passwordHash, firstName, lastName }),
        );
    } catch (err) {
        // 23505 is Postgres' "unique value already exists" error, which can
        // happen if two sign-ups with the same email arrive at the same moment.
        if (err.code === "23505") {
            throw httpError(409, "An account with this email already exists. Try logging in instead.");
        }
        throw err;
    }

    await logIn(req, user);
    res.status(201).json({ user });
});

// POST /api/auth/login
router.post("/login", authLimiter, (req, res, next) => {
    const body = req.body || {};
    if (typeof body.email !== "string" || typeof body.password !== "string") {
        return res.status(400).json({ error: "Email and password are required" });
    }

    passport.authenticate("local", (err, user, info) => {
        if (err) {
            return next(err);
        }
        if (!user) {
            return res.status(401).json({ error: (info && info.message) || "Incorrect email or password" });
        }
        req.login(user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }
            res.json({ user });
        });
    })(req, res, next);
});

// POST /api/auth/logout
router.post("/logout", (req, res, next) => {
    // In current Passport, req.logout needs a callback.
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        res.status(204).end();
    });
});

// GET /api/auth/me
router.get("/me", (req, res) => {
    if (!req.user) {
        return res.status(401).json({ error: "Not logged in" });
    }
    res.json({ user: req.user });
});

// GET /api/auth/google: a normal link (not fetch) sends the browser here,
// and Passport redirects it to Google's sign-in page.
router.get("/google", (req, res, next) => {
    if (!googleEnabled) {
        return res.redirect(`${CLIENT_URL}/login?error=google_unavailable`);
    }
    passport.authenticate("google", { scope: ["profile", "email"], prompt: "select_account" })(req, res, next);
});

// GET /api/auth/google/callback: Google sends the browser back here.
router.get(
    "/google/callback",
    (req, res, next) => {
        if (!googleEnabled) {
            return res.redirect(`${CLIENT_URL}/login?error=google_unavailable`);
        }
        passport.authenticate("google", { failureRedirect: `${CLIENT_URL}/login?error=google` })(req, res, next);
    },
    (req, res) => {
        res.redirect(CLIENT_URL);
    },
);

module.exports = router;
