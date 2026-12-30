// Put this in front of any route that needs a logged-in user.
// Passport sets req.user when the session cookie belongs to a user.
function requireAuth(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: "Please log in first" });
    }
    next();
}

module.exports = requireAuth;
