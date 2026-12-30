import { Link } from "react-router";
import { formatPrice } from "../utils/format";

export default function ProductCard({ product }) {
    return (
        <Link to={`/products/${product.id}`} className="product-card">
            <div className="product-card-image">
                <img src={product.imageUrl} alt={product.name} loading="lazy" width="600" height="600" />
            </div>
            <div className="product-card-body">
                <span className="product-category">{product.category}</span>
                <h2 className="product-card-name">{product.name}</h2>
                <span className="product-price">{formatPrice(product.pricePence)}</span>
                {product.stock === 0 && <span className="badge badge-muted">Sold out</span>}
            </div>
        </Link>
    );
}
