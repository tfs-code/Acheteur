import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import GoogleButton from "../components/GoogleButton.jsx";
import { useAuth } from "../context/auth";
import { returnPath } from "../utils/returnPath";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Checking in the browser gives instant feedback.
// The server checks everything again, because the browser can be bypassed.
function validate({ email, password, confirmPassword }) {
    if (!EMAIL_PATTERN.test(email.trim())) {
        return "Please enter a valid email address.";
    }
    if (password.length < 8) {
        return "Password must be at least 8 characters.";
    }
    if (password !== confirmPassword) {
        return "The two passwords don't match.";
    }
    return null;
}

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "" });
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const destination = returnPath(location);

    if (user && !submitting) {
        return <Navigate to={destination} replace />;
    }

    // One change handler for every box: the input's name says which field to update.
    function handleChange(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const problem = validate(form);
        if (problem) {
            setError(problem);
            return;
        }
        setError(null);
        setSubmitting(true);
        try {
            await register({
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email.trim(),
                password: form.password,
            });
            navigate(destination, { replace: true });
        } catch (err) {
            // e.g. "Email already registered" from the server
            setError(err);
            setSubmitting(false);
        }
    }

    return (
        <section className="auth-card">
            <h1>Create an account</h1>
            <ErrorMessage error={error} />

            <form onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                    <div>
                        <label htmlFor="firstName">First name</label>
                        <input
                            id="firstName"
                            name="firstName"
                            autoComplete="given-name"
                            maxLength={100}
                            value={form.firstName}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="lastName">Last name</label>
                        <input
                            id="lastName"
                            name="lastName"
                            autoComplete="family-name"
                            maxLength={100}
                            value={form.lastName}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={255}
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={form.password}
                    onChange={handleChange}
                    required
                />
                <p className="hint">At least 8 characters.</p>

                <label htmlFor="confirmPassword">Confirm password</label>
                <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                />

                <button type="submit" className="button button-primary button-full" disabled={submitting}>
                    {submitting ? "Creating account..." : "Create account"}
                </button>
            </form>

            <div className="divider">or</div>
            <GoogleButton />

            <p className="auth-switch">
                Already have an account?{" "}
                <Link to="/login" state={location.state}>
                    Log in
                </Link>
            </p>
        </section>
    );
}
