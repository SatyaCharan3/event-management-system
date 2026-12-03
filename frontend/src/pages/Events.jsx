
import API_BASE_URL from "../config/api.js";

import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Events.css";

const categories = [
  "All Events",
  "Music",
  "Technology",
  "Sports",
  "Business",
  "Art",
  "Education"
];

const categoryImages = {
  music: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1000",
  technology: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000",
  sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000",
  business: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000",
  art: "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1000",
  education: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1000",
  default: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000"
};

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Events");

  // Check logged-in user
  const getLoggedInUser = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const token = localStorage.getItem("token");

      if (!user || !token) return null;

      return user;
    } catch {
      return null;
    }
  };

  // Fetch events from backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/events`);

        if (!response.ok) {
          throw new Error("Unable to load events");
        }

        const data = await response.json();

        setEvents(
          Array.isArray(data) ? data : data.events || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Search and category filter
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory =
        activeCategory === "All Events" ||
        event.category?.toLowerCase() === activeCategory.toLowerCase();

      const searchText = search.toLowerCase();

      const matchesSearch =
        event.name?.toLowerCase().includes(searchText) ||
        event.category?.toLowerCase().includes(searchText) ||
        event.location?.toLowerCase().includes(searchText) ||
        event.description?.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [events, search, activeCategory]);

  // Get event image
  const getImage = (category) => {
    return categoryImages[category?.toLowerCase()] || categoryImages.default;
  };

  // Format event date
  const formatDate = (date) => {
    if (!date) return "Date to be announced";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date to be announced";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Open individual event details page
  const handleViewEvent = (event) => {
    if (!event?._id) {
      alert("Event details not found. Please try again.");
      return;
    }

    navigate(`/events/${event._id}`);
  };

  const featuredEvent = events[0];

  return (
    <div className="events-page">

      {/* NAVBAR */}
      <nav className="events-navbar">
        <Link to="/" className="events-logo">
          Elite<span>Events</span><i>.</i>
        </Link>

        <div className="events-nav-links">
          <Link to="/">Home</Link>
          <Link to="/events" className="active">Events</Link>
          <Link to="/about">About</Link>

          {getLoggedInUser() ? (
            <Link to="/dashboard">My Account</Link>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>

        <Link
          to={getLoggedInUser() ? "/dashboard" : "/login"}
          className="nav-ticket-btn"
        >
          {getLoggedInUser() ? "My Dashboard" : "Get Started"} <span>↗</span>
        </Link>
      </nav>

      {/* HERO SECTION */}
      <section className="events-hero">
        <div className="hero-glow"></div>

        <div className="hero-content">
          <div className="eyebrow">
            <span></span> YOUR NEXT EXPERIENCE STARTS HERE
          </div>

          <h1>
            Discover Events.
            <br />
            <span>Experience More.</span>
          </h1>

          <p>
            From unforgettable concerts to inspiring conferences,
            find the experiences that bring people together.
          </p>

          <div className="event-search">
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search events, categories or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              onClick={() =>
                document.getElementById("event-list")?.scrollIntoView({
                  behavior: "smooth"
                })
              }
            >
              Explore Events <span>→</span>
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{events.length}+</strong>
              <span>Events listed</span>
            </div>

            <div>
              <strong>6+</strong>
              <span>Categories</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Memories to make</span>
            </div>
          </div>
        </div>

        <div className="hero-decoration">
          <div className="decoration-circle circle-one"></div>
          <div className="decoration-circle circle-two"></div>

          <div className="floating-card">
            <span className="floating-icon">✦</span>
            <div>
              <strong>Make it memorable.</strong>
              <small>Your experience awaits.</small>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED EVENT */}
      {featuredEvent && !loading && (
        <section className="featured-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">DON'T MISS OUT</span>
              <h2>Featured <span>Experience</span></h2>
            </div>

            <span className="featured-label">✦ FEATURED</span>
          </div>

          <div className="featured-card">
            <div
              className="featured-image"
              style={{
                backgroundImage: `url(${getImage(featuredEvent.category)})`
              }}
            >
              <div className="featured-image-overlay"></div>
            </div>

            <div className="featured-content">
              <span className="event-category">
                {featuredEvent.category || "SPECIAL EVENT"}
              </span>

              <h3>{featuredEvent.name}</h3>

              <p>
                {featuredEvent.description ||
                  "An unforgettable experience awaits you."}
              </p>

              <div className="featured-info">
                <span>◷ {formatDate(featuredEvent.date)}</span>
                <span>⌖ {featuredEvent.location || "Location TBA"}</span>
              </div>

              <div className="featured-bottom">
                <div>
                  <small>Starting from</small>
                  <strong>₹{featuredEvent.price ?? "0"}</strong>
                </div>

                <button onClick={() => handleViewEvent(featuredEvent)}>
                  Discover Event <span>↗</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ALL EVENTS */}
      <section className="event-list-section" id="event-list">
        <div className="section-heading">
          <div>
            <span className="section-kicker">FIND YOUR NEXT EXPERIENCE</span>
            <h2>Explore All <span>Events</span></h2>
            <p>Something exciting is waiting around the corner.</p>
          </div>

          <span className="event-count">
            {filteredEvents.length} EVENTS FOUND
          </span>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category
                  ? "category-btn selected"
                  : "category-btn"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category === "All Events" ? "✦" : "◈"} {category}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="events-message">
            <div className="loader"></div>
            <p>Discovering amazing events...</p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="events-message error-message">
            <span>!</span>
            <h3>Something went wrong</h3>
            <p>
              {error}. Please check whether your backend server is running.
            </p>
          </div>
        )}

        {/* NO EVENTS */}
        {!loading && !error && filteredEvents.length === 0 && (
          <div className="events-message">
            <span>⌕</span>
            <h3>No events found</h3>
            <p>Try another search or choose a different category.</p>

            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("All Events");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* EVENT CARDS */}
        {!loading && !error && (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <article className="event-card" key={event._id}>
                <div
                  className="event-card-image"
                  style={{
                    backgroundImage: `url(${getImage(event.category)})`
                  }}
                >
                  <span className="image-category">
                    {event.category || "EVENT"}
                  </span>

                  <span className="image-date">
                    {formatDate(event.date)}
                  </span>
                </div>

                <div className="event-card-content">
                  <h3>{event.name}</h3>

                  <p className="event-description">
                    {event.description ||
                      "Join us for an unforgettable experience."}
                  </p>

                  <div className="event-location">
                    <span>⌖</span> {event.location || "Location TBA"}
                  </div>

                  <div className="event-card-footer">
                    <div className="event-price">
                      <small>Ticket price</small>
                      <strong>₹{event.price ?? "0"}</strong>
                    </div>

                    <button onClick={() => handleViewEvent(event)}>
                      View Details <span>↗</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CALL TO ACTION */}
      <section className="events-cta">
        <div>
          <span className="section-kicker">YOUR MOMENT IS WAITING</span>

          <h2>
            Great experiences.
            <br />
            <span>Unforgettable memories.</span>
          </h2>

          <p>
            Find your people. Discover your passion. Make every moment count.
          </p>
        </div>

        <Link to={getLoggedInUser() ? "/dashboard" : "/signup"}>
          Join EliteEvents <span>↗</span>
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="events-footer">
        <Link to="/" className="events-logo">
          Elite<span>Events</span><i>.</i>
        </Link>

        <p>Making every moment an experience worth remembering.</p>

        <span>© 2026 EliteEvents. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default Events;
