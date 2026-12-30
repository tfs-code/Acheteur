import { createContext, useContext } from "react";

// Holds { user, checking, login, register, logout, setUser }.
export const AuthContext = createContext(null);

// A custom hook, so any component can write: const { user } = useAuth();
export function useAuth() {
    const value = useContext(AuthContext);
    if (!value) {
        throw new Error("useAuth must be used inside <AuthProvider>");
    }
    return value;
}
