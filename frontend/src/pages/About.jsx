import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./about.css";

const features = [
  {
    icon: "✦",
    title: "Discover Experiences",
    description:
      "Explore concerts, festivals, technology summits and exciting experiences happening around you.",
  },
  {
    icon: "◈",
    title: "Simple Booking",
    description:
      "Find your favourite events and enjoy a simple, convenient event discovery and booking experience.",
  },
  {
    icon: "♧",
    title: "Connect With People",
    description:
      "Meet people who share your interests and create unforgettable memories together.",
  },
  {
    icon: "⚡",
    title: "Every Moment Matters",
    description:
      "From music and art to business and technology, discover something worth experiencing.",
  },
];

function About() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="about-page">
      <nav className="about-nav">
        <Link to="/" className="about-brand">
          <span className="about-brand-symbol">E.</span>
          <span>
            ELITE<span>EVENTS</span>
          </span>
        </Link>

        <div className="about-nav-links">
          <Link to="/">Home</Link>
          <Link to="/events">Discover</Link>
          <Link to="/about" className="about-active">
            About
          </Link>
        </div>

        <div className="about-nav-actions">
          {user ? (
            <>
              <Link
                to={user.role === "admin" ? "/admin" : "/dashboard"}
                className="about-login"
              >
                {user.role === "admin" ? "Admin Dashboard" : "My Dashboard"}
              </Link>
              <button onClick={handleLogout} className="about-start">
                Logout ↗
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="about-login">
                User Login
              </Link>
              <Link to="/admin-login" className="about-login">
                Admin Login
              </Link>
              <Link to="/signup" className="about-start">
                Get Started ↗
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="about-hero">
        <h1>Creating Memorable Event Experiences</h1>
        <p>
          EliteEvents connects organizers and attendees through seamless
          discovery, instant booking, and vibrant campus &amp; city experiences.
        </p>
      </header>

      {/* FEATURES SECTION USING YOUR ARRAY */}
      <section className="about-features">
        <div className="about-features-header">
          <h2>Why Choose EliteEvents</h2>
          <p>Everything you need to discover, book, and enjoy live events.</p>
        </div>

        <div className="about-features-grid">
          {features.map((feature, index) => (
            <div className="about-feature-card" key={index}>
              <div className="about-feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="about-cta">
        <h2>Ready to explore what’s happening next?</h2>
        <Link to="/events" className="about-start">
          Explore Events ↗
        </Link>
      </section>
    </div>
  );
}

export default About;