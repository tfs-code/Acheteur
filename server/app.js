const path = require("path");
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const helmet = require("helmet");

const { pool } = require("./db");
const { passport } = require("./auth/passport");

const healthRouter = require("./routes/health");
const productsRouter = require("./routes/products");
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const cartRouter = require("./routes/cart");
const ordersRouter = require("./routes/orders");
const checkoutRouter = require("./routes/checkout");
const webhooksRouter = require("./routes/webhooks");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const isProduction = process.env.NODE_ENV === "production";

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing. Add it to server/.env (see .env.example).");
}

const app = express();

// On Render, requests reach Express through a proxy. This lets Express
// see that the original request was HTTPS, which secure cookies need.
if (isProduction) {
    app.set("trust proxy", 1);
}

// Security headers. Product images can come from any https:// address.
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                "img-src": ["'self'", "data:", "https:"],
                // Render already serves the site over HTTPS. Leaving this on
                // would break a local production test over plain http.
                "upgrade-insecure-requests": null,
            },
        },
    }),
);

// The Stripe webhook needs the raw request body to check its signature,
// so it is mounted before express.json() turns bodies into objects.
app.use("/api/webhooks", webhooksRouter);

app.use(express.json());

// Sessions are stored in Postgres (a "session" table it creates itself),
// so users stay logged in when the server restarts.
app.use(
    session({
        store: new PgSession({ pool, createTableIfMissing: true }),
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true, // JavaScript in the browser can't read the cookie
            sameSite: "lax", // other sites can't send it along with their requests
            // Once deployed, the cookie is only sent over HTTPS. "auto" uses the
            // request's protocol, so a local production test over http still works.
            secure: isProduction ? "auto" : false,
            maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        },
    }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/api/health", healthRouter);
app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/checkout", checkoutRouter);

// Unknown /api addresses get a JSON 404.
app.use("/api", notFound);

// Once deployed, Express also serves the built React app.
if (isProduction) {
    const clientDist = path.join(__dirname, "..", "client", "dist");
    app.use(express.static(clientDist));
    // Any other path is a React page (like /orders/3), so send index.html
    // and let React Router show the right page. Express 5 writes "*" as "/{*splat}".
    app.get("/{*splat}", (req, res) => {
        res.sendFile(path.join(clientDist, "index.html"));
    });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
