const express = require("express");
const db = require("../db");
const stripe = require("../services/stripe");
const httpError = require("../utils/httpError");
const requireAuth = require("../middleware/requireAuth");
const { getCart } = require("../services/cart");

const router = express.Router();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// POST /api/checkout: creates a pending order and a Stripe Checkout Session,
// then sends back the URL of Stripe's payment page.
router.post("/", requireAuth, async (req, res) => {
    if (!stripe) {
        throw httpError(503, "Payments are not available right now");
    }

    // The cart is read from the database, never from the request body,
    // because anything the browser sends could have been edited.
    const cart = await getCart(db, req.user.id);
    if (cart.items.length === 0) {
        throw httpError(400, "Your cart is empty");
    }
    for (const item of cart.items) {
        if (item.quantity > item.stock) {
            throw httpError(
                400,
                item.stock === 0 ? `${item.name} is out of stock` : `${item.name}: only ${item.stock} left in stock`,
            );
        }
    }

    // Save the order and its items together. Prices are copied from products
    // now, so the order keeps today's prices even if they change later.
    const orderId = await db.withTransaction(async (client) => {
        const order = await client.query(
            "INSERT INTO orders (user_id, status, total_pence) VALUES ($1, 'pending', $2) RETURNING id",
            [req.user.id, cart.totalPence],
        );
        const id = order.rows[0].id;
        for (const item of cart.items) {
            await client.query(
                "INSERT INTO order_items (order_id, product_id, quantity, price_pence) VALUES ($1, $2, $3, $4)",
                [id, item.productId, item.quantity, item.pricePence],
            );
        }
        return id;
    });

    let session;
    try {
        session = await stripe.checkout.sessions.create({
            mode: "payment",
            customer_email: req.user.email,
            client_reference_id: String(req.user.id),
            line_items: cart.items.map((item) => ({
                quantity: item.quantity,
                price_data: {
                    currency: "gbp",
                    unit_amount: item.pricePence,
                    product_data: {
                        name: item.name,
                        images: item.imageUrl && item.imageUrl.startsWith("https://") ? [item.imageUrl] : [],
                    },
                },
            })),
            // Stripe swaps {CHECKOUT_SESSION_ID} for the real id.
            success_url: `${CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${CLIENT_URL}/checkout/cancel?order_id=${orderId}`,
            metadata: { orderId: String(orderId) },
        });
    } catch (err) {
        // Stripe refused, so this order can never be paid.
        await db.query("UPDATE orders SET status = 'cancelled' WHERE id = $1", [orderId]);
        throw err;
    }

    await db.query("UPDATE orders SET stripe_session_id = $1 WHERE id = $2", [session.id, orderId]);
    res.status(201).json({ url: session.url, orderId });
});

module.exports = router;
