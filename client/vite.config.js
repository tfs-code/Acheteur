import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        // While developing, React runs on port 5173 and the API on 3000.
        // The proxy forwards every /api request to the API, so the browser
        // only ever talks to one origin: no CORS problems, and the session
        // cookie just works.
        proxy: {
            "/api": "http://localhost:3000",
        },
    },
});
