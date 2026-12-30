// Express knows this is the error handler because it takes four arguments.
// In Express 5, errors thrown in async routes arrive here automatically.
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // A request body that isn't valid JSON.
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Request body must be valid JSON" });
    }

    const status = err.status || 500;

    // Errors made with httpError() are safe to show. Any other server error
    // (a database problem, a bug) could reveal details about the code.
    if (status >= 500 && !err.expose) {
        // Full details go to the terminal only, never to the user.
        console.error(err);
        return res.status(500).json({ error: "Something went wrong" });
    }

    res.status(status).json({ error: err.message });
}

module.exports = errorHandler;
