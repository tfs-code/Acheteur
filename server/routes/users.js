const express = require("express");
const db = require("../db");
const requireAuth = require("../middleware/requireAuth");
const { PUBLIC_USER_COLUMNS } = require("../auth/users");
const { cleanName } = require("../utils/validate");

const router = express.Router();

// Every route in this file needs a logged-in user.
router.use(requireAuth);

// GET /api/users/me
router.get("/me", async (req, res) => {
    const result = await db.query(
        `SELECT ${PUBLIC_USER_COLUMNS},
                created_at AS "createdAt",
                (password_hash IS NOT NULL) AS "hasPassword",
                (google_id IS NOT NULL) AS "hasGoogle"
         FROM users WHERE id = $1`,
        [req.user.id],
    );
    res.json({ user: result.rows[0] });
});

// PUT /api/users/me  { firstName, lastName }
router.put("/me", async (req, res) => {
    const body = req.body || {};
    const firstName = cleanName(body.firstName, "First name");
    const lastName = cleanName(body.lastName, "Last name");

    // req.user.id comes from the session, never from the request body,
    // so users can only ever change their own profile.
    const result = await db.query(
        `UPDATE users SET first_name = $1, last_name = $2
         WHERE id = $3
         RETURNING ${PUBLIC_USER_COLUMNS}`,
        [firstName, lastName, req.user.id],
    );
    res.json({ user: result.rows[0] });
});

module.exports = router;
