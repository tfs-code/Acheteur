import { useState } from "react";
import { Link } from "react-router";
import { api } from "../api";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import { useCart } from "../context/cart";
import { formatPrice } from "../utils/format";

export default function Cart() {
    const { cart, loading, error, busy, updateItem, removeItem, refreshCart } = useCart();
    const [actionError, setActionError] = useState(null);
    const [checkingOut, setCheckingOut] = useState(false);

    async function run(action) {
        setActionError(null);
        try {
            await action();
        } catch (err) {
            setActionError(err);
        }
    }

    async function handleCheckout() {
        setActionError(null);
        setCheckingOut(true);
        try {
            const { url } = await api("/checkout", { method: "POST" });
            // Leave Acheteur for Stripe's payment page. Stripe sends the
            // browser back to /checkout/success or /checkout/cancel.
            window.location.href = url;
        } catch (err) {
            setActionError(err);
            setCheckingOut(false);
        }
    }

    if (loading) {
        return <Loading label="Loading your cart..." />;
    }
    if (error) {
        return <ErrorMessage error={error} onRetry={refreshCart} />;
    }

    if (cart.items.length === 0) {
        return (
            <section className="narrow empty-state">
                <h1>Your cart is empty</h1>
                <p>Items you add will appear here.</p>
                <Link to="/" className="button button-primary">
                    Browse products
                </Link>
            </section>
        );
    }

    const disabled = busy || checkingOut;

    return (
        <section>
            <h1>Your cart</h1>
            <ErrorMessage error={actionError} />

            <ul className="line-items">
                {cart.items.map((item) => (
                    <li key={item.productId} className="line-item">
                        <img src={item.imageUrl} alt="" width="80" height="80" />
                        <div className="line-item-info">
                            <Link to={`/products/${item.productId}`} className="line-item-name">
                                {item.name}
                            </Link>
                            <span className="muted">{formatPrice(item.pricePence)} each</span>
                        </div>

                        <div className="quantity-control" aria-label={`Quantity of ${item.name}`}>
                            <button
                                type="button"
                                onClick={() => run(() => updateItem(item.productId, item.quantity - 1))}
                                disabled={disabled || item.quantity <= 1}
                                aria-label={`One fewer ${item.name}`}
                            >
                                &minus;
                            </button>
                            <span aria-live="polite">{item.quantity}</span>
                            <button
                                type="button"
                                onClick={() => run(() => updateItem(item.productId, item.quantity + 1))}
                                disabled={disabled || item.quantity >= Math.min(item.stock, 99)}
                                aria-label={`One more ${item.name}`}
                            >
                                +
                            </button>
                        </div>

                        <span className="line-item-total">{formatPrice(item.lineTotalPence)}</span>

                        <button
                            type="button"
                            className="link-button remove-button"
                            onClick={() => run(() => removeItem(item.productId))}
                            disabled={disabled}
                        >
                            Remove
                        </button>
                    </li>
                ))}
            </ul>

            <div className="cart-summary">
                <div className="cart-total">
                    <span>Total</span>
                    <strong>{formatPrice(cart.totalPence)}</strong>
                </div>
                <button type="button" className="button button-primary" onClick={handleCheckout} disabled={disabled}>
                    {checkingOut ? "Opening Stripe..." : "Checkout"}
                </button>
                <p className="hint">
                    Payment is handled by Stripe in test mode. Use the card 4242 4242 4242 4242 with any future expiry
                    date and any CVC.
                </p>
            </div>
        </section>
    );
}
