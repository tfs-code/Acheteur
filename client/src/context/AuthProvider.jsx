import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { AuthContext } from "./auth";

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // True until we know whether the session cookie belongs to a user.
    const [checking, setChecking] = useState(true);

    // When the app first loads (including after a refresh, or coming back
    // from Google), ask the server who is logged in.
    useEffect(() => {
        let ignore = false;
        api("/auth/me")
            .then((data) => {
                if (!ignore) setUser(data.user);
            })
            .catch(() => {
                // 401 just means nobody is logged in.
            })
            .finally(() => {
                if (!ignore) setChecking(false);
            });
        return () => {
            ignore = true;
        };
    }, []);

    const login = useCallback(async (email, password) => {
        const data = await api("/auth/login", { method: "POST", body: { email, password } });
        setUser(data.user);
        return data.user;
    }, []);

    const register = useCallback(async (details) => {
        const data = await api("/auth/register", { method: "POST", body: details });
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        await api("/auth/logout", { method: "POST" });
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, checking, login, register, logout, setUser }),
        [user, checking, login, register, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
