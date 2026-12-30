import { Link } from "react-router";

export default function CheckoutCancel() {
    return (
        <section className="narrow empty-state">
            <h1>Payment cancelled</h1>
            <p>No payment was taken. Everything is still in your cart whenever you're ready.</p>
            <div className="button-row">
                <Link to="/cart" className="button button-primary">
                    Back to cart
                </Link>
                <Link to="/" className="button">
                    Keep shopping
                </Link>
            </div>
        </section>
    );
}
