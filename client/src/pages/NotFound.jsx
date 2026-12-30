import { Link } from "react-router";

export default function NotFound() {
    return (
        <section className="narrow empty-state">
            <h1>Page not found</h1>
            <p>The page you're looking for doesn't exist.</p>
            <Link to="/" className="button button-primary">
                Back to the shop
            </Link>
        </section>
    );
}
