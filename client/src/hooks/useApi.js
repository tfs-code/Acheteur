import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

// Fetches `path` when a component appears (and again whenever path changes).
// Returns { data, error, loading, reload }.
// Pass null as the path to skip fetching.
export function useApi(path) {
    const [reloadCount, setReloadCount] = useState(0);
    const requestKey = path === null ? null : `${path}#${reloadCount}`;
    const [result, setResult] = useState({ key: null, data: null, error: null });

    useEffect(() => {
        if (requestKey === null) {
            return undefined;
        }
        // If the component disappears or the path changes before the
        // response arrives, `ignore` stops the old response being used.
        let ignore = false;
        api(path).then(
            (data) => {
                if (!ignore) setResult({ key: requestKey, data, error: null });
            },
            (error) => {
                if (!ignore) setResult({ key: requestKey, data: null, error });
            },
        );
        return () => {
            ignore = true;
        };
    }, [path, requestKey]);

    const current = result.key === requestKey;
    const reload = useCallback(() => setReloadCount((count) => count + 1), []);

    return {
        data: current ? result.data : null,
        error: current ? result.error : null,
        loading: requestKey !== null && !current,
        reload,
    };
}
