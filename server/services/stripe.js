const Stripe = require("stripe");

// The secret key stays on the server. It must never be sent to the React app.
// Until STRIPE_SECRET_KEY is in .env, stripe is null and checkout says
// payments aren't set up yet, so the rest of the shop still works.
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

module.exports = stripe;
