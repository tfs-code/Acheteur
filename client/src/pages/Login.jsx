import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import GoogleButton from "../components/GoogleButton.jsx";
import { useAuth } from "../context/auth";
import { returnPath } from "../utils/returnPath";

const GOOGLE_ERRORS = {
    google: "Signing in with Google didn't work. Please try again or log in with your email.",
    google_unavailable: "Signing in with Google isn't available right now. Please log in with your email.",
};

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    // Controlled inputs: React state holds what's typed in each box.
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(GOOGLE_ERRORS[searchParams.get("error")] || null);
    const [submitting, setSubmitting] = useState(false);

    const destination = returnPath(location);

    // Already logged in (for example after pressing back): go on.
    if (user && !submitting) {
        return <Navigate to={destination} replace />;
    }

    async function handleSubmit(event) {
        event.preventDefault(); // stop the browser reloading the page
        setError(null);
        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }
        setSubmitting(true);
        try {
            await login(email.trim(), password);
            navigate(destination, { replace: true });
        } catch (err) {
            setError(err);
            setSubmitting(false);
        }
    }

    return (
        <section className="auth-card">
            <h1>Log in</h1>
            <ErrorMessage error={error} />

            <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                <button type="submit" className="button button-primary button-full" disabled={submitting}>
                    {submitting ? "Logging in..." : "Log in"}
                </button>
            </form>

            <div className="divider">or</div>
            <GoogleButton />

            <p className="auth-switch">
                New to Acheteur?{" "}
                <Link to="/register" state={location.state}>
                    Create an account
                </Link>
            </p>
        </section>
    );
}
