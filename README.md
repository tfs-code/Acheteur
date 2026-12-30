# Acheteur

Acheteur (French for "buyer") is a full-stack e-commerce shop for homeware and everyday accessories. Customers can browse products, create an account with email or Google, fill a cart, pay with Stripe Checkout and see their order history.

**Live demo:** _coming soon (Render)_

> Payments run in Stripe **test mode**, so no real money ever moves. Use the test card `4242 4242 4242 4242` with any future expiry date and any 3-digit CVC.

## Features

- Product catalogue with category filters and product pages
- Register and log in with email and password, or continue with Google
- Sessions stored in PostgreSQL, so you stay logged in across refreshes and server restarts
- Cart saved on the server: add, change quantities, remove, with stock checks
- Checkout on Stripe's hosted payment page; orders are only marked paid when Stripe's signed webhook confirms it
- Order history and order details, showing the prices paid at the time of purchase
- Account page to update your name
- Responsive design that works down to 375px wide

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React 19, Vite, React Router |
| Server | Node.js, Express 5 |
| Database | PostgreSQL with `pg` |
| Accounts | Passport (local and Google OAuth 2.0), bcryptjs, express-session, connect-pg-simple |
| Payments | Stripe Checkout and webhooks |
| Security | Helmet, express-rate-limit, parameterised SQL, httpOnly SameSite cookies |
| Hosting | Render (web service and PostgreSQL) |

## Project structure

```
acheteur/
  package.json        root scripts used by Render (build, start)
  server/             Express API
    index.js          starts the server
    app.js            middleware, sessions and routes
    db/               schema.sql, seed.sql and the connection pool
    auth/             Passport strategies and user helpers
    routes/           health, products, auth, users, cart, orders, checkout, webhooks
    middleware/       requireAuth, notFound, errorHandler
    services/         cart and Stripe helpers
    requests.http     example requests for the VS Code REST Client extension
  client/             React app
    src/pages/        one component per page
    src/components/   layout, cards, badges and messages
    src/context/      AuthProvider and CartProvider
    src/api.js        one fetch helper for every API call
```

## Running it locally

You need Node.js 24 and PostgreSQL.

1. **Clone and install**

   ```
   git clone https://github.com/tfs-code/Acheteur.git
   cd Acheteur
   npm install --prefix server
   npm install --prefix client
   ```

2. **Create the database and load the tables and sample products**

   ```
   psql -U postgres -c "CREATE DATABASE acheteur;"
   psql -U postgres -d acheteur -f server/db/schema.sql
   psql -U postgres -d acheteur -f server/db/seed.sql
   ```

3. **Add your environment variables.** Copy `server/.env.example` to `server/.env` and fill it in (see below).

4. **Start both halves**, each in its own terminal:

   ```
   cd server
   npm run dev
   ```

   ```
   cd client
   npm run dev
   ```

   Open http://localhost:5173. The React dev server forwards every `/api` request to the API on port 3000.

5. **Optional: test payments locally.** Install the [Stripe CLI](https://docs.stripe.com/stripe-cli), run `stripe login`, then:

   ```
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Put the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET` and restart the API.

## Environment variables

All of these go in `server/.env`, which is never committed.

| Name | What it is |
| --- | --- |
| `PORT` | Port for the API (3000 locally) |
| `DATABASE_URL` | Postgres connection string |
| `SESSION_SECRET` | Long random string used to sign session cookies |
| `CLIENT_URL` | Address of the React app, used for redirects (`http://localhost:5173` locally) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From your Google Cloud OAuth client (optional) |
| `GOOGLE_CALLBACK_URL` | `http://localhost:3000/api/auth/google/callback` locally |
| `STRIPE_SECRET_KEY` | Stripe test secret key, starting `sk_test_` (optional) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret, starting `whsec_` (optional) |
| `NODE_ENV` | Set to `production` on Render |

Google sign-in and checkout switch on automatically once their keys are set. Without them, the rest of the shop still works.

## Production build

From the project root:

```
npm run build
npm start
```

With `NODE_ENV=production`, Express serves the built React app from `client/dist` alongside the API, so the whole shop lives at one address.

## Notes

- Prices are stored as whole numbers of pence (`2499` is £24.99) to avoid rounding errors.
- Render's free PostgreSQL database expires 30 days after it is created, so the live demo's data may be reset.
