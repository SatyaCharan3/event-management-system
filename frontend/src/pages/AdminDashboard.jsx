import API_BASE_URL from "../config/api.js";

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminDashboard.css";

const API = `${API_BASE_URL}/events`;
const BOOKING_API = `${API_BASE_URL}/bookings`;

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(true);

  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");

  const [deleting, setDeleting] = useState(null);

  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const adminName = admin?.name || "Administrator";
  const adminEmail = admin?.email || "Admin Account";
  const token = localStorage.getItem("token");

  // LOAD EVENTS
  const loadEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load events.");
      }

      setEvents(
        Array.isArray(data)
          ? data
          : Array.isArray(data.events)
            ? data.events
            : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD BOOKINGS
  const loadBookings = async () => {
    try {
      setBookingLoading(true);
      setBookingError("");

      const response = await fetch(BOOKING_API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      setBookings(
        Array.isArray(data)
          ? data
          : Array.isArray(data.bookings)
            ? data.bookings
            : []
      );
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadEvents();
    loadBookings();
  }, []);

  // EVENT STATISTICS
  const now = new Date();

  const upcomingEvents = events.filter(
    event => event.date && new Date(event.date) >= now
  );

  const completedEvents = events.filter(
    event => event.date && new Date(event.date) < now
  );

  const totalValue = events.reduce(
    (sum, event) => sum + Number(event.price || 0),
    0
  );

  // BOOKING STATISTICS
  const totalTickets = bookings.reduce(
    (sum, booking) => sum + Number(booking.quantity || 0),
    0
  );

  const paidBookings = bookings.filter(
    booking => booking.paymentStatus === "paid"
  );

  const totalRevenue = paidBookings.reduce(
    (sum, booking) => sum + Number(booking.totalAmount || 0),
    0
  );

  // DELETE EVENT
  const deleteEvent = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeleting(id);

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not delete event.");
      }

      setEvents(previous =>
        previous.filter(event => event._id !== id)
      );

      alert("Event deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(null);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // FORMAT STATUS
  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="adash-page">

      <AdminSidebar />

      <main className="adash-main">

        {/* HEADER */}
        <header className="adash-header">

          <div>
            <div className="adash-breadcrumb">
              ELITEEVENTS <span>/</span> ADMIN PANEL
            </div>

            <h1>Dashboard Overview</h1>

            <p>
              Welcome back, {adminName}. Here's what's happening
              with your platform today.
            </p>
          </div>

          <Link to="/admin/add-event" className="adash-primary-btn">
            <span>＋</span> Add New Event
          </Link>

        </header>

        {/* WELCOME BANNER */}
        <section className="adash-welcome">

          <div className="adash-welcome-content">

            <span className="adash-welcome-tag">
              ADMIN CONTROL CENTER
            </span>

            <h2>
              Manage experiences.<br />
              Create unforgettable moments.
            </h2>

            <p>
              Your events, your platform, your control.
              Manage everything from one place.
            </p>

            <Link to="/admin/events" className="adash-banner-btn">
              Explore Events <span>→</span>
            </Link>

          </div>

          <div className="adash-decoration">
            <div className="adash-circle circle-one"></div>
            <div className="adash-circle circle-two"></div>
            <div className="adash-star">✦</div>
            <div className="adash-orbit">✧</div>
          </div>

        </section>

        {/* STATISTICS */}
        <section className="adash-stats">

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon violet">◈</div>
              <span className="adash-stat-label">ALL TIME</span>
            </div>

            <p>Total Events</p>
            <h2>{loading ? "..." : events.length}</h2>

            <span className="adash-stat-description">
              Total events listed
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon orange">◷</div>
              <span className="adash-stat-label">UPCOMING</span>
            </div>

            <p>Upcoming Events</p>
            <h2 className="orange-number">
              {loading ? "..." : upcomingEvents.length}
            </h2>

            <span className="adash-stat-description">
              Events yet to happen
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon green">✓</div>
              <span className="adash-stat-label">COMPLETED</span>
            </div>

            <p>Completed Events</p>
            <h2>{loading ? "..." : completedEvents.length}</h2>

            <span className="adash-stat-description">
              Past events
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon orange">₹</div>
              <span className="adash-stat-label">TICKET PRICES</span>
            </div>

            <p>Listed Ticket Value</p>
            <h2 className="orange-number">
              {loading
                ? "..."
                : `₹${totalValue.toLocaleString("en-IN")}`}
            </h2>

            <span className="adash-stat-description">
              Sum of listed ticket prices
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon violet">▤</div>
              <span className="adash-stat-label">CUSTOMERS</span>
            </div>

            <p>Total Bookings</p>
            <h2>
              {bookingLoading ? "..." : bookings.length}
            </h2>

            <span className="adash-stat-description">
              Customer reservations
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon green">♙</div>
              <span className="adash-stat-label">TICKETS SOLD</span>
            </div>

            <p>Total Tickets</p>
            <h2>
              {bookingLoading ? "..." : totalTickets}
            </h2>

            <span className="adash-stat-description">
              Tickets across all bookings
            </span>
          </div>

          <div className="adash-stat-card">
            <div className="adash-stat-top">
              <div className="adash-stat-icon orange">₹</div>
              <span className="adash-stat-label">PAID BOOKINGS</span>
            </div>

            <p>Total Revenue</p>
            <h2 className="orange-number">
              {bookingLoading
                ? "..."
                : `₹${totalRevenue.toLocaleString("en-IN")}`}
            </h2>

            <span className="adash-stat-description">
              Revenue from paid bookings
            </span>
          </div>

        </section>

        {/* QUICK ACTIONS */}
        <section className="adash-quick-section">

          <div className="adash-section-heading">
            <div>
              <span>QUICK ACCESS</span>
              <h2>Manage Your Platform</h2>
            </div>
          </div>

          <div className="adash-quick-grid">

            <Link to="/admin/add-event" className="adash-quick-card">
              <div className="adash-quick-icon violet">＋</div>
              <div>
                <h3>Create Event</h3>
                <p>Add a new event to your website</p>
              </div>
              <span className="adash-arrow">↗</span>
            </Link>

            <Link to="/admin/events" className="adash-quick-card">
              <div className="adash-quick-icon orange">◈</div>
              <div>
                <h3>Manage Events</h3>
                <p>View and manage all events</p>
              </div>
              <span className="adash-arrow">↗</span>
            </Link>

            <Link to="/admin/bookings" className="adash-quick-card">
              <div className="adash-quick-icon green">▤</div>
              <div>
                <h3>Bookings</h3>
                <p>Check customer bookings</p>
              </div>
              <span className="adash-arrow">↗</span>
            </Link>

            <Link to="/admin/users" className="adash-quick-card">
              <div className="adash-quick-icon orange">♙</div>
              <div>
                <h3>Manage Users</h3>
                <p>View registered users</p>
              </div>
              <span className="adash-arrow">↗</span>
            </Link>

          </div>

        </section>

        {/* RECENT BOOKINGS */}
        <section className="adash-events-section">

          <div className="adash-table-heading">

            <div>
              <span>CUSTOMER MANAGEMENT</span>
              <h2>Recent Customer Bookings</h2>
              <p>
                View customers who booked tickets for your events.
              </p>
            </div>

            <div className="adash-table-actions">

              <button
                onClick={loadBookings}
                disabled={bookingLoading}
                className="adash-refresh-btn"
              >
                ↻ {bookingLoading ? "Loading..." : "Refresh"}
              </button>

              <Link to="/admin/bookings" className="adash-view-btn">
                View All →
              </Link>

            </div>

          </div>

          {bookingError && (
            <div className="adash-error">
              {bookingError}
              <button onClick={loadBookings}>Try Again</button>
            </div>
          )}

          {bookingLoading ? (

            <div className="adash-empty">
              <div className="adash-loader"></div>
              <p>Loading customer bookings...</p>
            </div>

          ) : bookings.length === 0 ? (

            <div className="adash-empty">
              <div className="adash-empty-icon">▤</div>
              <h3>No Bookings Yet</h3>
              <p>
                Customer bookings will appear here when someone books an event.
              </p>
            </div>

          ) : (

            <div className="adash-table-wrapper">

              <table className="adash-table">

                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>CONTACT</th>
                    <th>EVENT</th>
                    <th>BOOKING ID</th>
                    <th>TICKETS</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>BOOKING STATUS</th>
                    <th>DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.slice(0, 10).map(booking => (

                    <tr key={booking._id}>

                      <td>
                        <div className="adash-event-name">
                          <div className="adash-event-symbol">
                            {(booking.attendeeName || booking.user?.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <strong>
                            {booking.attendeeName ||
                              booking.user?.name ||
                              "Unknown Customer"}
                          </strong>
                        </div>
                      </td>

                      <td>
                        <div>
                          <div>
                            {booking.attendeeEmail ||
                              booking.user?.email ||
                              "No email"}
                          </div>

                          <small>
                            {booking.phone || "No phone"}
                          </small>
                        </div>
                      </td>

                      <td>
                        {booking.event?.name || "Event unavailable"}
                      </td>

                      <td>
                        {booking.bookingReference || "N/A"}
                      </td>

                      <td>
                        {booking.quantity || 0}
                      </td>

                      <td className="adash-price">
                        ₹{Number(
                          booking.totalAmount || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          className={`adash-category ${
                            booking.paymentStatus === "paid"
                              ? "status-paid"
                              : booking.paymentStatus === "failed"
                                ? "status-failed"
                                : "status-pending"
                          }`}
                        >
                          {formatStatus(booking.paymentStatus)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`adash-category ${
                            booking.bookingStatus === "confirmed"
                              ? "status-paid"
                              : booking.bookingStatus === "cancelled"
                                ? "status-failed"
                                : "status-pending"
                          }`}
                        >
                          {formatStatus(booking.bookingStatus)}
                        </span>
                      </td>

                      <td>
                        {formatDate(booking.createdAt)}
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* RECENT EVENTS */}
        <section className="adash-events-section">

          <div className="adash-table-heading">

            <div>
              <span>PLATFORM MANAGEMENT</span>
              <h2>Recent Events</h2>
              <p>
                Manage the events available on your platform.
              </p>
            </div>

            <div className="adash-table-actions">

              <button
                onClick={loadEvents}
                disabled={loading}
                className="adash-refresh-btn"
              >
                ↻ {loading ? "Loading..." : "Refresh"}
              </button>

              <Link to="/admin/events" className="adash-view-btn">
                View All →
              </Link>

            </div>

          </div>

          {error && (
            <div className="adash-error">
              {error}
              <button onClick={loadEvents}>Try Again</button>
            </div>
          )}

          {loading ? (

            <div className="adash-empty">
              <div className="adash-loader"></div>
              <p>Loading your events...</p>
            </div>

          ) : events.length === 0 ? (

            <div className="adash-empty">
              <div className="adash-empty-icon">✦</div>
              <h3>No Events Yet</h3>
              <p>
                Create your first event and start building your platform.
              </p>

              <Link to="/admin/add-event" className="adash-primary-btn">
                ＋ Create First Event
              </Link>
            </div>

          ) : (

            <div className="adash-table-wrapper">

              <table className="adash-table">

                <thead>
                  <tr>
                    <th>EVENT DETAILS</th>
                    <th>CATEGORY</th>
                    <th>DATE</th>
                    <th>LOCATION</th>
                    <th>TICKET PRICE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {events.slice(0, 8).map(event => (

                    <tr key={event._id}>

                      <td>
                        <div className="adash-event-name">
                          <div className="adash-event-symbol">✦</div>
                          <strong>{event.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="adash-category">
                          {event.category || "General"}
                        </span>
                      </td>

                      <td>{formatDate(event.date)}</td>

                      <td>{event.location || "N/A"}</td>

                      <td className="adash-price">
                        ₹{Number(event.price || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <button
                          className="adash-delete-btn"
                          onClick={() => deleteEvent(event._id)}
                          disabled={deleting === event._id}
                        >
                          {deleting === event._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* ADMIN ACCOUNT */}
        <section className="adash-account">

          <div className="adash-account-avatar">
            {adminName.charAt(0).toUpperCase()}
          </div>

          <div className="adash-account-details">
            <span>LOGGED IN AS ADMINISTRATOR</span>
            <h3>{adminName}</h3>
            <p>{adminEmail}</p>
          </div>

          <div className="adash-role">
            <span></span> Administrator
          </div>

        </section>

        {/* FOOTER */}
        <footer className="adash-footer">
          <span>© 2026 EliteEvents</span>
          <span>Made for unforgettable experiences ✦</span>
        </footer>

      </main>
    </div>
  );
}
