import { Link } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useApi } from "../hooks/useApi";
import { formatDate, formatOrderNumber, formatPrice } from "../utils/format";

export default function Orders() {
    const { data: orders, error, loading, reload } = useApi("/orders");

    if (loading) {
        return <Loading label="Loading your orders..." />;
    }
    if (error) {
        return <ErrorMessage error={error} onRetry={reload} />;
    }
    if (!orders) {
        return null;
    }

    if (orders.length === 0) {
        return (
            <section className="narrow empty-state">
                <h1>No orders yet</h1>
                <p>When you buy something, it will show up here.</p>
                <Link to="/" className="button button-primary">
                    Start shopping
                </Link>
            </section>
        );
    }

    return (
        <section>
            <h1>Your orders</h1>
            <ul className="order-list">
                {orders.map((order) => (
                    <li key={order.id}>
                        <Link to={`/orders/${order.id}`} className="order-row">
                            <span className="order-number">{formatOrderNumber(order.id)}</span>
                            <span className="muted">{formatDate(order.createdAt)}</span>
                            <span className="muted">
                                {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                            </span>
                            <StatusBadge status={order.status} />
                            <strong className="order-total">{formatPrice(order.totalPence)}</strong>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
