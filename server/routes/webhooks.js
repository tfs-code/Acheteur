const express = require("express");
const db = require("../db");
const stripe = require("../services/stripe");

const router = express.Router();

// Marks an order paid, takes the items out of the customer's cart and
// reduces stock. "AND status = 'pending'" means a repeated webhook for
// the same order does nothing the second time.
async function markOrderPaid(orderId) {
    await db.withTransaction(async (client) => {
        const updated = await client.query(
            "UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'pending' RETURNING user_id",
            [orderId],
        );
        if (updated.rows.length === 0) {
            return;
        }
        const userId = updated.rows[0].user_id;

        await client.query(
            `UPDATE products p
             SET stock = GREATEST(p.stock - oi.quantity, 0)
             FROM order_items oi
             WHERE oi.order_id = $1 AND p.id = oi.product_id`,
            [orderId],
        );

        // Only removes the products that were in this order, so anything
        // added to the cart after checkout started stays there.
        await client.query(
            `DELETE FROM cart_items ci
             USING carts c, order_items oi
             WHERE ci.cart_id = c.id AND c.user_id = $1
               AND oi.order_id = $2 AND ci.product_id = oi.product_id`,
            [userId, orderId],
        );
    });
}

// POST /api/webhooks/stripe: Stripe calls this when a payment completes.
// express.raw keeps the body as the exact bytes Stripe sent, which the
// signature check needs. This router is mounted before express.json().
router.post("/stripe", express.raw({ type: "application/json" }), async (req, res) => {
    if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
        return res.status(503).json({ error: "Payments are not available right now" });
    }

    let event;
    try {
        // Proves the request really came from Stripe. Without this, anyone
        // could send a fake "paid" message.
        event = stripe.webhooks.constructEvent(
            req.body,
            req.headers["stripe-signature"],
            process.env.STRIPE_WEBHOOK_SECRET,
        );
    } catch (err) {
        return res.status(400).json({ error: `Webhook signature check failed: ${err.message}` });
    }

    const session = event.data.object;
    const orderId = Number(session.metadata && session.metadata.orderId);

    if (Number.isSafeInteger(orderId) && orderId > 0) {
        if (event.type === "checkout.session.completed" && session.payment_status === "paid") {
            await markOrderPaid(orderId);
        } else if (event.type === "checkout.session.expired") {
            await db.query("UPDATE orders SET status = 'cancelled' WHERE id = $1 AND status = 'pending'", [orderId]);
        }
    }

    // Any 2xx reply tells Stripe the event arrived, so it stops retrying.
    res.json({ received: true });
});

module.exports = router;
