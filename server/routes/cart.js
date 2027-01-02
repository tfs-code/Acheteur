const express = require("express");
const db = require("../db");
const httpError = require("../utils/httpError");
const requireAuth = require("../middleware/requireAuth");
const { getCartId, getCart } = require("../services/cart");
const { parseId, parseQuantity } = require("../utils/validate");

const router = express.Router();

router.use(requireAuth);

async function findProduct(productId) {
    const result = await db.query("SELECT id, name, stock FROM products WHERE id = $1", [productId]);
    if (!result.rows[0]) {
        throw httpError(404, "Product not found");
    }
    return result.rows[0];
}

function checkStock(product, quantity) {
    if (quantity > product.stock) {
        throw httpError(
            400,
            product.stock === 0 ? `${product.name} is out of stock` : `${product.name}: only ${product.stock} left in stock`,
        );
    }
}

// GET /api/cart
router.get("/", async (req, res) => {
    res.json(await getCart(db, req.user.id));
});

// POST /api/cart/items  { productId, quantity }
// Adding a product that is already in the cart increases its quantity.
router.post("/items", async (req, res) => {
    const body = req.body || {};
    const productId = parseId(body.productId, "productId");
    const quantity = parseQuantity(body.quantity === undefined ? 1 : body.quantity);

    const product = await findProduct(productId);
    const cartId = await getCartId(db, req.user.id);

    const current = await db.query("SELECT quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2", [
        cartId,
        productId,
    ]);
    const newQuantity = (current.rows[0] ? current.rows[0].quantity : 0) + quantity;
    if (newQuantity > 99) {
        throw httpError(400, "You can have at most 99 of one product in your cart");
    }
    checkStock(product, newQuantity);

    // An "upsert": insert the row, or if this product is already in the
    // cart (the primary key pair clashes), add to the existing quantity.
    await db.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (cart_id, product_id)
         DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
        [cartId, productId, quantity],
    );

    res.status(201).json(await getCart(db, req.user.id));
});

// PATCH /api/cart/items/3  { quantity }
router.patch("/items/:productId", async (req, res) => {
    const productId = parseId(req.params.productId, "productId");
    const quantity = parseQuantity((req.body || {}).quantity);

    const product = await findProduct(productId);
    checkStock(product, quantity);

    const cartId = await getCartId(db, req.user.id);
    const result = await db.query("UPDATE cart_items SET quantity = $1 WHERE cart_id = $2 AND product_id = $3", [
        quantity,
        cartId,
        productId,
    ]);
    if (result.rowCount === 0) {
        throw httpError(404, "That product is not in your cart");
    }

    res.json(await getCart(db, req.user.id));
});

// DELETE /api/cart/items/3
router.delete("/items/:productId", async (req, res) => {
    const productId = parseId(req.params.productId, "productId");
    const cartId = await getCartId(db, req.user.id);

    const result = await db.query("DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2", [
        cartId,
        productId,
    ]);
    if (result.rowCount === 0) {
        throw httpError(404, "That product is not in your cart");
    }

    res.json(await getCart(db, req.user.id));
});

module.exports = router;
