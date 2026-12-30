import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/auth";
import Loading from "./Loading.jsx";

// Wraps pages that need a logged-in user. Logged-out visitors are sent to
// /login, which sends them back here afterwards.
// This only improves the experience: the server still checks every request.
export default function ProtectedRoute() {
    const { user, checking } = useAuth();
    const location = useLocation();

    if (checking) {
        return <Loading />;
    }
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }
    return <Outlet />;
}
