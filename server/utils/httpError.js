// Creates an Error that the error handler turns into a JSON response
// with the given status code, e.g. throw httpError(404, "Product not found").
function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    err.expose = true; // the message is meant for the user
    return err;
}

module.exports = httpError;
