# Acheteur

Acheteur is an online shop for homeware, kitchen items and accessories, made as a portfolio project. The name is French for "buyer".

Live site: https://acheteur.onrender.com

The site is hosted on Render's free plan. The server goes to sleep when nobody has visited for a while, so the first page can take up to a minute to load.

Payments use Stripe in test mode, so no real money is taken. To try a purchase, use the card number 4242 4242 4242 4242 with any future expiry date and any CVC.

## What it does

- Lists products, with a page for each one and a filter by category
- Lets you create an account with an email and password, or sign in with Google
- Keeps you logged in for up to a week, with sessions stored in PostgreSQL
- Saves your cart on the server and checks stock when you add or change items
- Takes payment through Stripe Checkout. An order is only marked as paid once Stripe confirms it through a signed webhook
- Shows your past orders with the prices you paid at the time
- Lets you change your name on the account page
- Works on phones as well as on desktop

## Built with

- React 19, Vite and React Router for the front end
- Node.js and Express 5 for the API
- PostgreSQL, using the pg library
- Passport for logging in with an email and password or with Google (OAuth 2.0)
- bcryptjs for hashing passwords, and express-session with connect-pg-simple for sessions
- Stripe Checkout and Stripe webhooks for payments
- Helmet for security headers and express-rate-limit to slow down repeated login attempts
- Render for hosting the site and the database

## Folder layout

```
package.json      build and start scripts used by Render
server/           Express API
  index.js        starts the server
  app.js          middleware, sessions and routes
  db/             schema.sql, seed.sql and the database connection
  auth/           Passport setup and user queries
  routes/         one file per group of endpoints
  middleware/     login check, 404 and error handling
  services/       cart and Stripe helpers
  requests.http   example requests for the REST Client extension in VS Code
client/           React app
  src/pages/      one file per page
  src/components/ shared parts such as the header and product cards
  src/context/    the logged in user and the cart
  src/api.js      the helper used for every call to the API
```

## Running it locally

You will need Node.js 24 and PostgreSQL.

Clone the repo and install the packages for the server and the client:

```
git clone https://github.com/tfs-code/Acheteur.git
cd Acheteur
npm install --prefix server
npm install --prefix client
```

Create the database, then load the tables and the sample products:

```
psql -U postgres -c "CREATE DATABASE acheteur;"
psql -U postgres -d acheteur -f server/db/schema.sql
psql -U postgres -d acheteur -f server/db/seed.sql
```

Copy `server/.env.example` to `server/.env` and fill in the values. Each one is explained in the table further down.

Start the API and the React app in two separate terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Then open http://localhost:5173. Any request to `/api` is passed on to the API on port 3000.

To test payments on your own machine, install the [Stripe CLI](https://docs.stripe.com/stripe-cli), run `stripe login`, and then run:

```
stripe listen --events checkout.session.completed,checkout.session.expired --forward-to localhost:3000/api/webhooks/stripe
```

It prints a signing secret that starts with `whsec_`. Put that in `STRIPE_WEBHOOK_SECRET` and restart the API.

## Environment variables

These go in `server/.env`, which Git ignores.

| Name | Used for |
| --- | --- |
| `PORT` | The port the API listens on (3000 locally) |
| `DATABASE_URL` | The PostgreSQL connection string |
| `SESSION_SECRET` | A long random string used to sign the session cookie |
| `CLIENT_URL` | The address of the React app, used for redirects (`http://localhost:5173` locally) |
| `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | From a Google Cloud OAuth client |
| `GOOGLE_CALLBACK_URL` | `http://localhost:3000/api/auth/google/callback` locally |
| `STRIPE_SECRET_KEY` | Your Stripe test secret key, which starts with `sk_test_` |
| `STRIPE_WEBHOOK_SECRET` | The webhook signing secret, which starts with `whsec_` |
| `NODE_ENV` | Set to `production` on Render |

The Google and Stripe values are optional. Without them, Google sign in and checkout are turned off and the rest of the shop still works.

## Production build

From the project root:

```
npm run build
npm start
```

When `NODE_ENV` is `production`, Express serves the built React app from `client/dist` as well as the API, so the whole site runs from one server.

## Notes

- Prices are stored in pence as whole numbers (2499 means £24.99), which avoids rounding errors.
- The live database is on Render's free plan, which expires after 30 days, so accounts and orders on the live site may be reset from time to time.
