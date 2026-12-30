const express = require("express");
const db = require("../db");
const httpError = require("../utils/httpError");
const requireAuth = require("../middleware/requireAuth");
const { parseId } = require("../utils/validate");

const router = express.Router();

router.use(requireAuth);

const ORDER_COLUMNS = `
    o.id, o.status,
    o.total_pence AS "totalPence",
    o.created_at AS "createdAt"`;

// Loads one order's items. The price shown is the one copied into
// order_items at checkout, not the product's current price.
async function getOrderItems(orderId) {
    const result = await db.query(
        `SELECT oi.product_id AS "productId",
                p.name,
                p.image_url AS "imageUrl",
                oi.quantity,
                oi.price_pence AS "pricePence",
                (oi.price_pence * oi.quantity) AS "lineTotalPence"
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1
         ORDER BY p.name`,
        [orderId],
    );
    return result.rows;
}

// GET /api/orders: the logged-in user's own orders, newest first.
// Filtering by user_id is what stops one user seeing another's orders.
router.get("/", async (req, res) => {
    const result = await db.query(
        `SELECT ${ORDER_COLUMNS},
                COALESCE(SUM(oi.quantity), 0)::int AS "itemCount"
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.id
         WHERE o.user_id = $1
         GROUP BY o.id
         ORDER BY o.created_at DESC, o.id DESC`,
        [req.user.id],
    );
    res.json(result.rows);
});

// GET /api/orders/by-session/cs_test_123: used by the checkout success page.
router.get("/by-session/:sessionId", async (req, res) => {
    const { sessionId } = req.params;
    if (sessionId.length > 255) {
        throw httpError(400, "Invalid session id");
    }

    const result = await db.query(
        `SELECT ${ORDER_COLUMNS} FROM orders o WHERE o.stripe_session_id = $1 AND o.user_id = $2`,
        [sessionId, req.user.id],
    );
    const order = result.rows[0];
    if (!order) {
        throw httpError(404, "Order not found");
    }
    res.json({ ...order, items: await getOrderItems(order.id) });
});

// GET /api/orders/7: only if order 7 belongs to the logged-in user.
// Someone else's order gets the same 404 as one that doesn't exist,
// so nobody can tell which order numbers are real.
router.get("/:id", async (req, res) => {
    const id = parseId(req.params.id, "Order id");
    const result = await db.query(`SELECT ${ORDER_COLUMNS} FROM orders o WHERE o.id = $1 AND o.user_id = $2`, [
        id,
        req.user.id,
    ]);
    const order = result.rows[0];
    if (!order) {
        throw httpError(404, "Order not found");
    }
    res.json({ ...order, items: await getOrderItems(order.id) });
});

module.exports = router;
