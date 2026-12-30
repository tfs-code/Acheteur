import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "./auth";
import { CartContext } from "./cart";

const EMPTY_CART = { items: [], itemCount: 0, totalPence: 0 };

export default function CartProvider({ children }) {
    const { user } = useAuth();
    const userId = user ? user.id : null;

    // The cart always comes from the server. `forUser` records whose cart
    // it is, so a different user never sees the previous user's cart.
    const [state, setState] = useState({ forUser: null, cart: null, error: null });
    const [reloadCount, setReloadCount] = useState(0);
    // True while a change is being sent, so buttons can be disabled.
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (userId === null) {
            return undefined;
        }
        let ignore = false;
        api("/cart").then(
            (cart) => {
                if (!ignore) setState({ forUser: userId, cart, error: null });
            },
            (error) => {
                if (!ignore) setState({ forUser: userId, cart: null, error });
            },
        );
        return () => {
            ignore = true;
        };
    }, [userId, reloadCount]);

    const isCurrent = userId !== null && state.forUser === userId;
    const cart = userId === null ? EMPTY_CART : isCurrent ? state.cart : null;
    const loading = userId !== null && !isCurrent;
    const error = isCurrent ? state.error : null;

    // Sends one change and shows the cart the server sends back,
    // so the screen always matches the database.
    const change = useCallback(
        async (path, options) => {
            setBusy(true);
            try {
                const updated = await api(path, options);
                setState({ forUser: userId, cart: updated, error: null });
                return updated;
            } finally {
                setBusy(false);
            }
        },
        [userId],
    );

    const addItem = useCallback(
        (productId, quantity = 1) => change("/cart/items", { method: "POST", body: { productId, quantity } }),
        [change],
    );
    const updateItem = useCallback(
        (productId, quantity) => change(`/cart/items/${productId}`, { method: "PATCH", body: { quantity } }),
        [change],
    );
    const removeItem = useCallback(
        (productId) => change(`/cart/items/${productId}`, { method: "DELETE" }),
        [change],
    );
    const refreshCart = useCallback(() => setReloadCount((count) => count + 1), []);

    const value = useMemo(
        () => ({ cart, loading, error, busy, addItem, updateItem, removeItem, refreshCart }),
        [cart, loading, error, busy, addItem, updateItem, removeItem, refreshCart],
    );

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
