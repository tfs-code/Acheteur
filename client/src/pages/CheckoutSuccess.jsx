import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { api } from "../api";
import Loading from "../components/Loading.jsx";
import { useCart } from "../context/cart";
import { formatOrderNumber, formatPrice } from "../utils/format";

const MAX_CHECKS = 10;

// Reaching this page doesn't prove the payment worked: anyone can type
// the address. The order only counts as paid once Stripe's webhook has
// told the server, so this page checks the order's status a few times.
export default function CheckoutSuccess() {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const { refreshCart } = useCart();
    const [state, setState] = useState({ order: null, checks: 0, error: null });

    useEffect(() => {
        if (!sessionId) {
            return undefined;
        }
        let cancelled = false;
        let timer;

        async function check(attempt) {
            try {
                const order = await api(`/orders/by-session/${encodeURIComponent(sessionId)}`);
                if (cancelled) return;
                setState({ order, checks: attempt, error: null });
                if (order.status === "paid") {
                    refreshCart(); // the paid items have left the cart
                    return;
                }
            } catch (err) {
                if (cancelled) return;
                setState({ order: null, checks: attempt, error: err });
                if (err.status === 404) return;
            }
            if (attempt < MAX_CHECKS) {
                timer = setTimeout(() => check(attempt + 1), 2000);
            }
        }

        check(1);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [sessionId, refreshCart]);

    if (!sessionId || (state.error && state.error.status === 404)) {
        return (
            <section className="narrow empty-state">
                <h1>Order not found</h1>
                <p>We couldn't find an order for this payment.</p>
                <Link to="/orders" className="button">
                    See your orders
                </Link>
            </section>
        );
    }

    const { order } = state;

    if (order && order.status === "paid") {
        return (
            <section className="narrow empty-state">
                <h1>Payment received</h1>
                <p>
                    Thank you. Your payment of {formatPrice(order.totalPence)} for order{" "}
                    <strong>{formatOrderNumber(order.id)}</strong> has gone through.
                </p>
                <div className="button-row">
                    <Link to={`/orders/${order.id}`} className="button button-primary">
                        View your order
                    </Link>
                    <Link to="/" className="button">
                        Continue shopping
                    </Link>
                </div>
            </section>
        );
    }

    const gaveUp = state.checks >= MAX_CHECKS;

    return (
        <section className="narrow empty-state">
            <h1>Confirming your payment</h1>
            {!gaveUp && <Loading label="Waiting for confirmation from Stripe..." />}
            {gaveUp && (
                <p>
                    This is taking longer than usual. Your order will update once Stripe confirms the payment.
                </p>
            )}
            {order && (
                <Link to={`/orders/${order.id}`} className="button">
                    View order {formatOrderNumber(order.id)}
                </Link>
            )}
        </section>
    );
}
