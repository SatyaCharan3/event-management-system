
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Home.css";

const events = [
  {
    title: "Neon Nights Festival",
    category: "MUSIC",
    date: "DEC 15, 2026",
    location: "Hyderabad",
    price: "₹499",
    image: "photo-1459749411175-04bf5292ceea",
    tag: "TRENDING"
  },
  {
    title: "Future Tech Summit",
    category: "TECHNOLOGY",
    date: "DEC 20, 2026",
    location: "Bangalore",
    price: "₹999",
    image: "photo-1540575467063-178a50c2df87",
    tag: "POPULAR"
  },
  {
    title: "The Art Experience",
    category: "ART & CULTURE",
    date: "DEC 25, 2026",
    location: "Mumbai",
    price: "₹299",
    image: "photo-1531058020387-3be344556be6",
    tag: "NEW"
  }
];

const categories = [
  ["♫", "Music", "Live concerts & festivals"],
  ["⌘", "Technology", "Tech talks & conferences"],
  ["✦", "Business", "Networking & meetups"],
  ["◈", "Arts", "Art, culture & creativity"]
];

function Home() {
  const navigate = useNavigate();

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  return (
    <div className="elite-home">

      {/* NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <section className="elite-hero">

        <div className="hero-image"></div>
        <div className="hero-overlay"></div>

        <div className="hero-inner">

          <div className="hero-label">
            <span className="live-dot"></span>
            YOUR CITY. YOUR SCENE. YOUR MOMENT.
          </div>

          <h1>
            Life happens
            <br />
            <span>out there.</span>
          </h1>

          <p className="hero-description">
            Find the experiences worth leaving home for.
            Discover unforgettable events, meet your people
            and make every moment count.
          </p>

          <div className="hero-actions">

            <Link to="/events" className="hero-primary">
              Explore experiences <span>↗</span>
            </Link>

            <Link to="/about" className="hero-secondary">
              Discover our story
            </Link>

          </div>

          <div className="hero-bottom">

            <div>
              <strong>01</strong>
              <span>DISCOVER</span>
            </div>

            <div>
              <strong>02</strong>
              <span>CONNECT</span>
            </div>

            <div>
              <strong>03</strong>
              <span>EXPERIENCE</span>
            </div>

          </div>

        </div>

        <div className="hero-side-note">
          MAKE MEMORIES, NOT PLANS.
        </div>

      </section>

      {/* SEARCH SECTION */}
      <section className="search-section">

        <div>
          <span className="eyebrow">
            FIND YOUR NEXT EXPERIENCE
          </span>

          <h2>What's happening?</h2>
        </div>

        <Link to="/events" className="search-link">
          Explore all events <span>→</span>
        </Link>

      </section>

      {/* CATEGORIES */}
      <section className="category-section">

        <div className="category-grid">

          {categories.map((category, index) => (
            <Link
              to="/events"
              className="category-item"
              key={index}
            >

              <span className="category-symbol">
                {category[0]}
              </span>

              <div>
                <h3>{category[1]}</h3>
                <p>{category[2]}</p>
              </div>

              <span className="category-arrow">↗</span>

            </Link>
          ))}

        </div>

      </section>

      {/* FEATURED EVENTS */}
      <section className="featured-section">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              CURATED FOR YOU
            </span>

            <h2>
              Worth your <span>time.</span>
            </h2>

            <p>
              Handpicked experiences you don't want to miss.
            </p>
          </div>

          <Link to="/events" className="view-all">
            View all events ↗
          </Link>

        </div>

        <div className="event-grid">

          {events.map((event, index) => (
            <article
              className="elite-event-card"
              key={index}
            >

              <div
                className="event-photo"
                style={{
                  backgroundImage: `url(https://images.unsplash.com/${event.image}?auto=format&fit=crop&w=900&q=85)`
                }}
              >

                <span className="event-tag">
                  {event.tag}
                </span>

                <span className="event-price">
                  {event.price}
                </span>

              </div>

              <div className="event-info">

                <span className="event-category">
                  {event.category}
                </span>

                <h3>{event.title}</h3>

                <div className="event-meta">
                  <span>◷ {event.date}</span>
                  <span>⌖ {event.location}</span>
                </div>

                <Link to="/events" className="event-explore">
                  Discover event <span>↗</span>
                </Link>

              </div>

            </article>
          ))}

        </div>

      </section>

      {/* ORGANIZER SECTION */}
      <section className="organizer-section">

        <div className="organizer-content">

          <span className="eyebrow">
            HAVE SOMETHING TO SHARE?
          </span>

          <h2>
            Your event.
            <br />
            <span>Our platform.</span>
          </h2>

          <p>
            Bring your ideas to life. Reach your audience,
            build your community and create experiences
            people will remember.
          </p>

          <Link
            to={
              user
                ? (user.role === "admin" ? "/admin" : "/dashboard")
                : "/signup"
            }
            className="organizer-btn"
          >
            {user
              ? (user.role === "admin"
                  ? "Admin Dashboard ↗"
                  : "My Dashboard ↗")
              : "Become an organizer ↗"}
          </Link>

        </div>

        <div className="organizer-decoration">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <span>EE.</span>
        </div>

      </section>

      {/* FOOTER */}
      <footer className="elite-footer">

        <div className="footer-main">

          <div>

            <Link to="/" className="brand footer-brand">
              <span className="brand-symbol">E.</span>

              <span>
                ELITE<span className="brand-light">EVENTS</span>
              </span>
            </Link>

            <p>Making ordinary days extraordinary.</p>

          </div>

          <div className="footer-links">

            <div>
              <h4>EXPLORE</h4>
              <Link to="/events">All Events</Link>
              <Link to="/events">Categories</Link>
            </div>

            <div>
              <h4>COMPANY</h4>
              <Link to="/about">About Us</Link>
              <Link to="/events">Discover</Link>
            </div>

            <div>
              <h4>ACCOUNT</h4>

              {user ? (
                <>
                  <Link
                    to={user.role === "admin" ? "/admin" : "/dashboard"}
                  >
                    {user.role === "admin"
                      ? "Admin Dashboard"
                      : "My Dashboard"}
                  </Link>

                  <button
                    onClick={() => {
                      localStorage.removeItem("token");
                      localStorage.removeItem("user");
                      navigate("/login", { replace: true });
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#AAA5BC",
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">User Login</Link>
                  <Link to="/admin-login">Admin Login</Link>
                  <Link to="/signup">Register</Link>
                </>
              )}

            </div>

          </div>

        </div>

        <div className="footer-bottom">
          <span>© 2026 ELITEEVENTS. ALL RIGHTS RESERVED.</span>
          <span>MADE FOR THE MOMENTS THAT MATTER.</span>
        </div>

      </footer>

    </div>
  );
}

export default Home;
