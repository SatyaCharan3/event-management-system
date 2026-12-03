import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API_BASE_URL from "../config/api.js";
import "./EventDetails.css";

const categoryImages = {
  music: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200",
  technology: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
  sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200",
  business: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200",
  art: "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1200",
  education: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200",
  default: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200"
};

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/events/${id}`);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "This event could not be found."
              : "Unable to load event details."
          );
        }

        const data = await response.json();
        const eventData = data.event || data;

        if (!eventData?._id) {
          throw new Error("Invalid event details received.");
        }

        setEvent(eventData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Update page metadata for this event
  useEffect(() => {
    if (!event) return;

    const pageTitle = `${event.name} | EliteEvents`;
    const pageDescription = (
      event.description ||
      `Discover ${event.name} on EliteEvents. View event details and book your tickets.`
    ).replace(/\s+/g, " ").slice(0, 155);

    const pageUrl = `${window.location.origin}/events/${event._id}`;

    document.title = pageTitle;

    const setMeta = (attribute, key, content) => {
      let element = document.head.querySelector(
        `meta[${attribute}="${key}"]`
      );

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      element.setAttribute("content", content);
    };

    setMeta("name", "description", pageDescription);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", pageDescription);
    setMeta("property", "og:url", pageUrl);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", pageDescription);

    let canonical = document.head.querySelector('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }

    canonical.setAttribute("href", pageUrl);
  }, [event]);

  const getLoggedInUser = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const token = localStorage.getItem("token");

      return user && token ? user : null;
    } catch {
      return null;
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date to be announced";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date to be announced";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };

  const getImage = (category) => {
    return (
      categoryImages[category?.toLowerCase()] ||
      categoryImages.default
    );
  };

  const handleBookTicket = () => {
    const user = getLoggedInUser();

    if (!user) {
      navigate("/login", {
        state: {
          from: `/book-ticket/${event._id}`
        }
      });
      return;
    }

    if (user.role !== "user") {
      alert("Admin accounts cannot book event tickets.");
      navigate("/admin");
      return;
    }

    navigate(`/book-ticket/${event._id}`);
  };

  if (loading) {
    return (
      <main className="event-details-page">
        <nav className="details-navbar">
          <Link to="/" className="details-logo">
            Elite<span>Events</span><i>.</i>
          </Link>
        </nav>

        <div className="details-message">
          <div className="details-loader"></div>
          <p>Loading event details...</p>
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="event-details-page">
        <nav className="details-navbar">
          <Link to="/" className="details-logo">
            Elite<span>Events</span><i>.</i>
          </Link>
        </nav>

        <div className="details-message">
          <span className="details-error-icon">!</span>
          <h2>Event not available</h2>
          <p>{error || "We couldn't find this event."}</p>
          <Link to="/events" className="details-back-btn">
            Explore Other Events
          </Link>
        </div>
      </main>
    );
  }

  const image = getImage(event.category);

  return (
    <main className="event-details-page">
      <nav className="details-navbar">
        <Link to="/" className="details-logo">
          Elite<span>Events</span><i>.</i>
        </Link>

        <div className="details-nav-links">
          <Link to="/">Home</Link>
          <Link to="/events" className="active">Events</Link>
          <Link to="/about">About</Link>
          {getLoggedInUser() ? (
            <Link to="/dashboard">My Account</Link>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>

        <Link to="/events" className="details-nav-btn">
          Explore Events <span>↗</span>
        </Link>
      </nav>

      <section className="details-hero">
        <div
          className="details-hero-image"
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="details-hero-overlay" />

        <div className="details-hero-content">
          <Link to="/events" className="details-breadcrumb">
            ← Back to Events
          </Link>

          <span className="details-category">
            {event.category || "SPECIAL EVENT"}
          </span>

          <h1>{event.name}</h1>

          <div className="details-hero-info">
            <span>◷ {formatDate(event.date)}</span>
            <span>⌖ {event.location || "Location to be announced"}</span>
          </div>
        </div>
      </section>

      <section className="details-main">
        <div className="details-description">
          <span className="details-kicker">ABOUT THIS EXPERIENCE</span>
          <h2>Make this moment <span>memorable.</span></h2>

          <p>
            {event.description ||
              "More information about this event will be available soon. Stay tuned for updates."}
          </p>

          <div className="details-highlights">
            <div className="details-highlight">
              <span className="highlight-icon">◷</span>
              <div>
                <small>EVENT DATE</small>
                <strong>{formatDate(event.date)}</strong>
              </div>
            </div>

            <div className="details-highlight">
              <span className="highlight-icon">⌖</span>
              <div>
                <small>EVENT LOCATION</small>
                <strong>{event.location || "To be announced"}</strong>
              </div>
            </div>

            <div className="details-highlight">
              <span className="highlight-icon">◈</span>
              <div>
                <small>CATEGORY</small>
                <strong>{event.category || "General"}</strong>
              </div>
            </div>
          </div>
        </div>

        <aside className="details-booking-card">
          <span className="details-kicker">YOUR NEXT EXPERIENCE</span>
          <h2>Be part of it.</h2>
          <p>Secure your place and get ready for an unforgettable experience.</p>

          <div className="details-price">
            <small>Ticket price</small>
            <strong>₹{event.price ?? "0"}</strong>
          </div>

          <button
            type="button"
            className="details-book-btn"
            onClick={handleBookTicket}
          >
            Book Your Ticket <span>↗</span>
          </button>

          <small className="details-book-note">
            {getLoggedInUser()
              ? "Continue to secure your booking."
              : "Sign in to continue with your booking."}
          </small>
        </aside>
      </section>

      <footer className="details-footer">
        <Link to="/" className="details-logo">
          Elite<span>Events</span><i>.</i>
        </Link>
        <p>Making every moment an experience worth remembering.</p>
        <span>© 2026 EliteEvents. All rights reserved.</span>
      </footer>
    </main>
  );
}

export default EventDetails;