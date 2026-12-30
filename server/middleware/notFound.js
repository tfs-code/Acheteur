// Runs only when no route matched the request.
function notFound(req, res) {
    res.status(404).json({ error: `Not found: ${req.method} ${req.originalUrl}` });
}

module.exports = notFound;
