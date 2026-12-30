import { useSearchParams } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loading from "../components/Loading.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { useApi } from "../hooks/useApi";

export default function Home() {
    // The chosen category lives in the URL (/?category=kitchen), so filtered
    // pages can be bookmarked and the back button works.
    const [searchParams, setSearchParams] = useSearchParams();
    const category = searchParams.get("category") || "";

    const products = useApi(category ? `/products?category=${encodeURIComponent(category)}` : "/products");
    const categories = useApi("/products/categories");

    function chooseCategory(value) {
        setSearchParams(value ? { category: value } : {});
    }

    return (
        <section>
            <div className="hero">
                <h1>Considered things for everyday living</h1>
                <p>Homeware, kitchen pieces and accessories, made to be used and kept.</p>
            </div>

            {categories.data && categories.data.length > 0 && (
                <div className="filters" role="group" aria-label="Filter by category">
                    <button
                        type="button"
                        className={`chip ${category === "" ? "chip-active" : ""}`}
                        onClick={() => chooseCategory("")}
                        aria-pressed={category === ""}
                    >
                        All
                    </button>
                    {categories.data.map((name) => (
                        <button
                            key={name}
                            type="button"
                            className={`chip ${category === name ? "chip-active" : ""}`}
                            onClick={() => chooseCategory(name)}
                            aria-pressed={category === name}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            )}

            {products.loading && <Loading label="Loading products..." />}
            <ErrorMessage error={products.error} onRetry={products.reload} />

            {products.data && products.data.length === 0 && (
                <p className="status-message">No products in this category yet.</p>
            )}

            {products.data && products.data.length > 0 && (
                <div className="product-grid">
                    {/* key tells React which card is which when the list changes. */}
                    {products.data.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
}
