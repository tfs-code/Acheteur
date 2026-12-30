import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import { useAuth } from "../context/auth";
import { useCart } from "../context/cart";
import { useApi } from "../hooks/useApi";
import { formatPrice } from "../utils/format";

// The key makes React start fresh (quantity, messages) when the id changes.
export default function ProductDetailPage() {
    // The :id part of /products/:id
    const { id } = useParams();
    return <ProductDetail key={id} id={id} />;
}

function ProductDetail({ id }) {
    const { data: product, error, loading, reload } = useApi(`/products/${encodeURIComponent(id)}`);
    const { user } = useAuth();
    const { addItem, busy } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState(null);
    const [addError, setAddError] = useState(null);

    if (loading) {
        return <Loading />;
    }

    // A missing or invalid id ("abc") both mean there is nothing to show.
    if (error && (error.status === 404 || error.status === 400)) {
        return (
            <section className="narrow">
                <h1>Product not found</h1>
                <p>We couldn't find that product. It may have been removed.</p>
                <Link to="/" className="button">
                    Back to the shop
                </Link>
            </section>
        );
    }

    if (error) {
        return <ErrorMessage error={error} onRetry={reload} />;
    }

    if (!product) {
        return null;
    }

    const soldOut = product.stock === 0;
    const maxQuantity = Math.min(product.stock, 10);

    async function handleAdd(event) {
        event.preventDefault();
        if (!user) {
            navigate("/login", { state: { from: location } });
            return;
        }
        setMessage(null);
        setAddError(null);
        try {
            await addItem(product.id, quantity);
            setMessage(`${quantity} x ${product.name} added to your cart.`);
        } catch (err) {
            setAddError(err);
        }
    }

    return (
        <section className="product-detail">
            <div className="product-detail-image">
                <img src={product.imageUrl} alt={product.name} width="600" height="600" />
            </div>

            <div className="product-detail-info">
                <Link to="/" className="back-link">
                    &larr; All products
                </Link>
                <span className="product-category">{product.category}</span>
                <h1>{product.name}</h1>
                <p className="product-detail-price">{formatPrice(product.pricePence)}</p>
                <p>{product.description}</p>

                {soldOut ? (
                    <p className="badge badge-muted">Sold out</p>
                ) : (
                    <form className="add-to-cart" onSubmit={handleAdd}>
                        <label htmlFor="quantity">Quantity</label>
                        <select
                            id="quantity"
                            value={quantity}
                            onChange={(event) => setQuantity(Number(event.target.value))}
                        >
                            {Array.from({ length: maxQuantity }, (_, index) => index + 1).map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <button type="submit" className="button button-primary" disabled={busy}>
                            {busy ? "Adding..." : "Add to cart"}
                        </button>
                    </form>
                )}

                {product.stock > 0 && product.stock <= 5 && (
                    <p className="hint">Only {product.stock} left in stock.</p>
                )}

                {message && (
                    <div className="alert alert-success" role="status">
                        <span>{message}</span>
                        <Link to="/cart">View cart</Link>
                    </div>
                )}
                <ErrorMessage error={addError} />
            </div>
        </section>
    );
}
