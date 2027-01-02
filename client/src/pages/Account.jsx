import { useState } from "react";
import { api } from "../api";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import { useAuth } from "../context/auth";
import { useApi } from "../hooks/useApi";
import { formatDate } from "../utils/format";

export default function Account() {
    const { data, error, loading, reload } = useApi("/users/me");

    if (loading) {
        return <Loading label="Loading your account..." />;
    }
    if (error) {
        return <ErrorMessage error={error} onRetry={reload} />;
    }
    if (!data) {
        return null;
    }

    // The key resets the form if the profile is reloaded.
    return <AccountForm key={data.user.id} profile={data.user} />;
}

function AccountForm({ profile }) {
    const { setUser } = useAuth();
    const [firstName, setFirstName] = useState(profile.firstName || "");
    const [lastName, setLastName] = useState(profile.lastName || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [saved, setSaved] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError(null);
        setSaved(false);
        setSaving(true);
        try {
            const result = await api("/users/me", { method: "PUT", body: { firstName, lastName } });
            setUser(result.user); // updates the name in the header too
            setSaved(true);
        } catch (err) {
            setError(err);
        } finally {
            setSaving(false);
        }
    }

    const signInMethods = [profile.hasPassword && "Email and password", profile.hasGoogle && "Google"].filter(Boolean);

    return (
        <section className="narrow">
            <h1>Your account</h1>

            <dl className="details">
                <dt>Email</dt>
                <dd>{profile.email}</dd>
                <dt>Log in with</dt>
                <dd>{signInMethods.join(", or ")}</dd>
                <dt>Member since</dt>
                <dd>{formatDate(profile.createdAt)}</dd>
            </dl>

            <h2>Your name</h2>
            <ErrorMessage error={error} />
            {saved && (
                <div className="alert alert-success" role="status">
                    Your name has been updated.
                </div>
            )}
            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <div>
                        <label htmlFor="firstName">First name</label>
                        <input
                            id="firstName"
                            autoComplete="given-name"
                            maxLength={100}
                            value={firstName}
                            onChange={(event) => setFirstName(event.target.value)}
                        />
                    </div>
                    <div>
                        <label htmlFor="lastName">Last name</label>
                        <input
                            id="lastName"
                            autoComplete="family-name"
                            maxLength={100}
                            value={lastName}
                            onChange={(event) => setLastName(event.target.value)}
                        />
                    </div>
                </div>
                <button type="submit" className="button button-primary" disabled={saving}>
                    {saving ? "Saving..." : "Save changes"}
                </button>
            </form>
        </section>
    );
}
