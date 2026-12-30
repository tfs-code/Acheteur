// Cart helpers shared by the cart routes and the checkout route.

// Every user gets a cart when they sign up, but this also creates one
// if it is somehow missing, so the cart routes never break.
async function getCartId(client, userId) {
    const existing = await client.query("SELECT id FROM carts WHERE user_id = $1", [userId]);
    if (existing.rows[0]) {
        return existing.rows[0].id;
    }
    const created = await client.query(
        `INSERT INTO carts (user_id) VALUES ($1)
         ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
         RETURNING id`,
        [userId],
    );
    return created.rows[0].id;
}

// Returns the user's cart with product details for each item. The JOIN
// pulls each product's name, price and image in with its cart row.
// Totals are always worked out here on the server, never trusted from the browser.
async function getCart(client, userId) {
    const cartId = await getCartId(client, userId);
    const result = await client.query(
        `SELECT p.id AS "productId",
                p.name,
                p.image_url AS "imageUrl",
                p.price_pence AS "pricePence",
                p.stock,
                ci.quantity,
                (p.price_pence * ci.quantity) AS "lineTotalPence"
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.cart_id = $1
         ORDER BY p.name`,
        [cartId],
    );

    const items = result.rows;
    return {
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        totalPence: items.reduce((sum, item) => sum + item.lineTotalPence, 0),
    };
}

module.exports = { getCartId, getCart };
