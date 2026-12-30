const express = require("express");
const db = require("../db");
const httpError = require("../utils/httpError");
const { parseId } = require("../utils/validate");

const router = express.Router();

// Column list shared by both routes. "AS" renames snake_case columns
// to the camelCase names the React app uses.
const PRODUCT_COLUMNS = `
    id, name, description,
    price_pence AS "pricePence",
    image_url AS "imageUrl",
    stock, category`;

// GET /api/products and GET /api/products?category=kitchen
router.get("/", async (req, res) => {
    const { category } = req.query;

    if (category !== undefined) {
        if (typeof category !== "string" || category.length > 50) {
            throw httpError(400, "Invalid category");
        }
        // $1 is a placeholder: pg sends the value separately from the SQL,
        // so it can never be run as SQL (this is what stops SQL injection).
        const result = await db.query(
            `SELECT ${PRODUCT_COLUMNS} FROM products WHERE category = $1 ORDER BY id`,
            [category],
        );
        return res.json(result.rows);
    }

    const result = await db.query(`SELECT ${PRODUCT_COLUMNS} FROM products ORDER BY id`);
    res.json(result.rows);
});

// GET /api/products/categories (the list used by the filter buttons)
router.get("/categories", async (req, res) => {
    const result = await db.query(
        "SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category",
    );
    res.json(result.rows.map((row) => row.category));
});

// GET /api/products/3
router.get("/:id", async (req, res) => {
    const id = parseId(req.params.id, "Product id");
    const result = await db.query(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`, [id]);

    if (result.rows.length === 0) {
        throw httpError(404, "Product not found");
    }
    res.json(result.rows[0]);
});

module.exports = router;
