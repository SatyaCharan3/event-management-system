
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenu();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="elite-nav">

      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-symbol">E.</span>
        <span>
          ELITE<span className="brand-light">EVENTS</span>
        </span>
      </Link>

      <button
        className={`mobile-menu-toggle ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="elite-navigation"
        type="button"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div
        id="elite-navigation"
        className={`nav-content ${menuOpen ? "menu-open" : ""}`}
      >
        <div className="nav-center">
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/events" onClick={closeMenu}>Discover</Link>
          <Link to="/about" onClick={closeMenu}>About</Link>
        </div>

        <div className="nav-actions">

          {!user ? (
            <>
              <Link
                to="/login"
                className="nav-login"
                onClick={closeMenu}
              >
                User Login
              </Link>

              <Link
                to="/admin-login"
                className="nav-login"
                onClick={closeMenu}
              >
                Admin Login
              </Link>

              <Link
                to="/signup"
                className="nav-join"
                onClick={closeMenu}
              >
                Get Started <span>↗</span>
              </Link>
            </>
          ) : (
            <>
              {user.role === "admin" ? (
                <Link
                  to="/admin"
                  className="nav-login"
                  onClick={closeMenu}
                >
                  Admin Dashboard
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="nav-login"
                  onClick={closeMenu}
                >
                  My Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="nav-join nav-logout"
                type="button"
              >
                Logout ↗
              </button>
            </>
          )}

        </div>
      </div>

    </nav>
  );
}

export default Navbar;
