import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { useCart } from "../context/cart";

export default function Layout() {
    const { user, checking, logout } = useAuth();
    const { cart } = useCart();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);

    const itemCount = cart ? cart.itemCount : 0;

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await logout();
            navigate("/");
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <div className="page">
            <header className="site-header">
                <div className="container header-inner">
                    {/* <Link> changes the page without reloading it, unlike <a>. */}
                    <Link to="/" className="logo">
                        Acheteur
                    </Link>

                    <nav className="site-nav" aria-label="Main">
                        <NavLink to="/" end>
                            Shop
                        </NavLink>
                        {user && <NavLink to="/orders">Orders</NavLink>}
                        {user && <NavLink to="/account">Account</NavLink>}
                        {!user && !checking && <NavLink to="/login">Log in</NavLink>}
                        {!user && !checking && <NavLink to="/register">Register</NavLink>}
                        {user && (
                            <button type="button" className="link-button" onClick={handleLogout} disabled={loggingOut}>
                                Log out
                            </button>
                        )}
                        <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${itemCount} items`}>
                            Cart <span className="cart-count">{itemCount}</span>
                        </NavLink>
                    </nav>
                </div>
                {user && (
                    <div className="container greeting">Hello, {user.firstName || user.email}</div>
                )}
            </header>

            <main className="container main">
                <Outlet />
            </main>

            <footer className="site-footer">
                <div className="container footer-inner">
                    <span>&copy; {new Date().getFullYear()} Acheteur</span>
                    <span>A portfolio project. Payments use Stripe test mode, so no real money is taken.</span>
                </div>
            </footer>
        </div>
    );
}
