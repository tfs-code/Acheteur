const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const bcrypt = require("bcryptjs");
const db = require("../db");
const { PUBLIC_USER_COLUMNS, findPublicUserById, createUserWithCart } = require("./users");

// Google sign-in only switches on once its keys are in .env.
const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL,
);

// Only the user's id is stored in the session...
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// ...and on every request the id is turned back into the user (req.user).
passport.deserializeUser(async (id, done) => {
    try {
        const user = await findPublicUserById(db, id);
        // false means "no such user any more": the session is treated as logged out.
        done(null, user || false);
    } catch (err) {
        done(err);
    }
});

// Email and password login.
passport.use(
    new LocalStrategy({ usernameField: "email" }, async (email, password, done) => {
        try {
            const result = await db.query(
                `SELECT ${PUBLIC_USER_COLUMNS}, password_hash FROM users WHERE email = $1`,
                [String(email).trim().toLowerCase()],
            );
            const row = result.rows[0];

            // Same message whether the email or the password is wrong,
            // so nobody can use the login form to find out who has an account.
            // Google-only users have no password_hash, so they can't log in here.
            if (!row || !row.password_hash) {
                return done(null, false, { message: "Incorrect email or password" });
            }

            const matches = await bcrypt.compare(String(password), row.password_hash);
            if (!matches) {
                return done(null, false, { message: "Incorrect email or password" });
            }

            const { password_hash: _hash, ...user } = row;
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }),
);

// "Continue with Google" login.
if (googleEnabled) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: process.env.GOOGLE_CALLBACK_URL,
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    const user = await db.withTransaction(async (client) => {
                        // 1. Someone who has used Google sign-in before.
                        const byGoogle = await client.query(
                            `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE google_id = $1`,
                            [profile.id],
                        );
                        if (byGoogle.rows[0]) {
                            return byGoogle.rows[0];
                        }

                        const emailEntry = profile.emails && profile.emails[0];
                        if (!emailEntry || !emailEntry.value) {
                            return null;
                        }
                        const email = emailEntry.value.trim().toLowerCase();

                        // 2. Someone who registered with a password using the same email:
                        // link Google to that account so they don't end up with two.
                        // Only done when Google has verified the email belongs to them.
                        const byEmail = await client.query(
                            `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE email = $1`,
                            [email],
                        );
                        if (byEmail.rows[0]) {
                            if (emailEntry.verified !== true) {
                                return null;
                            }
                            await client.query("UPDATE users SET google_id = $1 WHERE id = $2", [
                                profile.id,
                                byEmail.rows[0].id,
                            ]);
                            return byEmail.rows[0];
                        }

                        // 3. A brand new customer.
                        return createUserWithCart(client, {
                            email,
                            googleId: profile.id,
                            firstName: profile.name && profile.name.givenName,
                            lastName: profile.name && profile.name.familyName,
                        });
                    });

                    return done(null, user || false);
                } catch (err) {
                    return done(err);
                }
            },
        ),
    );
}

module.exports = { passport, googleEnabled };
