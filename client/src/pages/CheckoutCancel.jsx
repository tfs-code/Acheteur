import { Link } from "react-router";

export default function CheckoutCancel() {
    return (
        <section className="narrow empty-state">
            <h1>Payment cancelled</h1>
            <p>No payment was taken and your items are still in your cart.</p>
            <div className="button-row">
                <Link to="/cart" className="button button-primary">
                    Back to cart
                </Link>
                <Link to="/" className="button">
                    Continue shopping
                </Link>
            </div>
        </section>
    );
}
