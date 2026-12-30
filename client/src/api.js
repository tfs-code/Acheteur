// One helper for every request to the API. It sends and reads JSON,
// and turns error responses into Errors with a readable message.

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

export async function api(path, { method = "GET", body } = {}) {
    const options = { method, headers: {} };
    if (body !== undefined) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(`/api${path}`, options);
    } catch {
        // fetch only throws when the server can't be reached at all.
        throw new ApiError("Can't reach the shop right now. Please try again in a moment.", 0);
    }

    // 204 No Content has no body to read.
    if (response.status === 204) {
        return null;
    }

    let data = null;
    const type = response.headers.get("content-type") || "";
    if (type.includes("application/json")) {
        data = await response.json();
    }

    if (!response.ok) {
        const message =
            (data && data.error) ||
            (response.status >= 500
                ? "Something went wrong on our side. Please try again."
                : `Request failed (${response.status})`);
        throw new ApiError(message, response.status);
    }

    return data;
}
