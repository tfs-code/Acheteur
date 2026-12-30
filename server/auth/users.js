// Database helpers for users, shared by the auth routes and Passport strategies.

// The only user fields the API ever sends out. password_hash is never included.
const PUBLIC_USER_COLUMNS = `
    id, email,
    first_name AS "firstName",
    last_name AS "lastName"`;

async function findPublicUserById(client, id) {
    const result = await client.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1`, [id]);
    return result.rows[0] || null;
}

// Creates a user and their empty cart together. Pass a client that is
// inside a transaction, so both rows are saved or neither is.
async function createUserWithCart(client, { email, passwordHash, googleId, firstName, lastName }) {
    const result = await client.query(
        `INSERT INTO users (email, password_hash, google_id, first_name, last_name)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING ${PUBLIC_USER_COLUMNS}`,
        [email, passwordHash || null, googleId || null, firstName || null, lastName || null],
    );
    const user = result.rows[0];
    await client.query("INSERT INTO carts (user_id) VALUES ($1)", [user.id]);
    return user;
}

module.exports = { PUBLIC_USER_COLUMNS, findPublicUserById, createUserWithCart };
