import { Link, useParams } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useApi } from "../hooks/useApi";
import { formatDate, formatOrderNumber, formatPrice } from "../utils/format";

export default function OrderDetail() {
    const { id } = useParams();
    const { data: order, error, loading, reload } = useApi(`/orders/${encodeURIComponent(id)}`);

    if (loading) {
        return <Loading label="Loading order..." />;
    }
    if (error && (error.status === 404 || error.status === 400)) {
        return (
            <section className="narrow empty-state">
                <h1>Order not found</h1>
                <p>We couldn't find that order on your account.</p>
                <Link to="/orders" className="button">
                    Back to your orders
                </Link>
            </section>
        );
    }
    if (error) {
        return <ErrorMessage error={error} onRetry={reload} />;
    }
    if (!order) {
        return null;
    }

    return (
        <section>
            <Link to="/orders" className="back-link">
                &larr; All orders
            </Link>
            <div className="order-heading">
                <h1>Order {formatOrderNumber(order.id)}</h1>
                <StatusBadge status={order.status} />
            </div>
            <p className="muted">Placed {formatDate(order.createdAt)}</p>
            {order.status === "pending" && (
                <p className="hint">This order hasn't been paid yet, so nothing has been charged.</p>
            )}

            {/* Prices are the ones paid at checkout (copied into order_items),
                so they stay the same even if the shop's prices change. */}
            <table className="order-table">
                <thead>
                    <tr>
                        <th scope="col">Item</th>
                        <th scope="col">Qty</th>
                        <th scope="col">Price</th>
                        <th scope="col">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((item) => (
                        <tr key={item.productId}>
                            <td>
                                <Link to={`/products/${item.productId}`}>{item.name}</Link>
                            </td>
                            <td>{item.quantity}</td>
                            <td>{formatPrice(item.pricePence)}</td>
                            <td>{formatPrice(item.lineTotalPence)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <th scope="row" colSpan={3}>
                            Order total
                        </th>
                        <td>
                            <strong>{formatPrice(order.totalPence)}</strong>
                        </td>
                    </tr>
                </tfoot>
            </table>
        </section>
    );
}
