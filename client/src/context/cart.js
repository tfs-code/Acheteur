import { createContext, useContext } from "react";

// Holds { cart, loading, error, busy, addItem, updateItem, removeItem, refreshCart }.
export const CartContext = createContext(null);

export function useCart() {
    const value = useContext(CartContext);
    if (!value) {
        throw new Error("useCart must be used inside <CartProvider>");
    }
    return value;
}
