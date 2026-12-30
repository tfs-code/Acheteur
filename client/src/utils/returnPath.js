// Where to go after logging in: the page the user was sent away from
// (ProtectedRoute and "Add to cart" put it in location.state), or the shop.
export function returnPath(location) {
    const from = location.state && location.state.from;
    if (!from || !from.pathname || from.pathname === "/login" || from.pathname === "/register") {
        return "/";
    }
    return `${from.pathname}${from.search || ""}`;
}
