import API_BASE_URL from "../config/api.js";

import React, { useEffect, useMemo, useState } from "react";
import "./ManageBookings.css";

const API_URL = API_BASE_URL;

function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchBookings = async () => {
    if (!token) {
      setError("Admin login required. Please login again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      console.error("Bookings Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateBookingStatus = async (bookingId, newStatus) => {
    setUpdatingId(bookingId);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            bookingStatus: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking.");
      }

      setBookings((previous) =>
        previous.map((booking) =>
          booking._id === bookingId
            ? { ...booking, ...data.booking }
            : booking
        )
      );
    } catch (err) {
      console.error("Update Booking Error:", err);
      setError(err.message || "Unable to update booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const customer = booking.user?.name || booking.attendeeName || "";
      const email = booking.user?.email || booking.attendeeEmail || "";
      const eventName = booking.event?.name || "";
      const reference = booking.bookingReference || "";

      const searchText =
        `${customer} ${email} ${eventName} ${reference}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || booking.bookingStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [bookings, search, filter]);

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "confirmed"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "pending"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.bookingStatus === "cancelled"
  ).length;

  // Count only bookings whose payment has actually been marked as paid.
  const paidRevenue = bookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((total, booking) => total + Number(booking.totalAmount || 0), 0);

  return (
    <div className="manage-bookings-page">

      <div className="manage-bookings-header">
        <div>
          <p className="manage-eyebrow">ELITEEVENTS / ADMIN</p>
          <h1>Manage Bookings</h1>
          <p>View and manage customer event reservations.</p>
        </div>

        <button
          className="manage-refresh-btn"
          onClick={fetchBookings}
          disabled={loading}
        >
          ↻ {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <section className="booking-stats-grid">

        <div className="booking-stat-card">
          <span className="booking-stat-icon">▣</span>
          <h2>{totalBookings}</h2>
          <p>Total Bookings</p>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon confirmed-icon">✓</span>
          <h2>{confirmedBookings}</h2>
          <p>Confirmed</p>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon pending-icon">◷</span>
          <h2>{pendingBookings}</h2>
          <p>Pending</p>
        </div>

        <div className="booking-stat-card">
          <span className="booking-stat-icon cancelled-icon">×</span>
          <h2>{cancelledBookings}</h2>
          <p>Cancelled</p>
        </div>

        <div className="booking-stat-card revenue-card">
          <span className="booking-stat-icon">₹</span>
          <h2>{formatPrice(paidRevenue)}</h2>
          <p>Paid Revenue</p>
        </div>

      </section>

      <section className="manage-bookings-table-section">

        <div className="manage-table-heading">
          <div>
            <h2>All Customer Bookings</h2>
            <p>Review reservations and update their status.</p>
          </div>

          <span className="booking-count">
            {filteredBookings.length} bookings
          </span>
        </div>

        <div className="booking-toolbar">
          <input
            type="text"
            placeholder="Search name, email, event or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="manage-booking-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="manage-booking-message">
            <div className="manage-spinner"></div>
            <p>Loading customer bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="manage-booking-message">
            <div className="manage-empty-icon">▣</div>
            <h3>No bookings found</h3>
            <p>
              {bookings.length === 0
                ? "Customer bookings will appear here when users book events."
                : "Try changing your search or filter."}
            </p>
          </div>
        ) : (
          <div className="manage-booking-table-wrap">
            <table className="manage-booking-table">
              <thead>
                <tr>
                  <th>BOOKING</th>
                  <th>CUSTOMER</th>
                  <th>EVENT</th>
                  <th>TICKETS</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>UPDATE</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <strong className="booking-reference">
                        {booking.bookingReference || "N/A"}
                      </strong>
                      <small>{formatDate(booking.createdAt)}</small>
                    </td>

                    <td>
                      <strong>
                        {booking.user?.name ||
                          booking.attendeeName ||
                          "Customer"}
                      </strong>
                      <small>
                        {booking.user?.email ||
                          booking.attendeeEmail ||
                          "No email"}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {booking.event?.name || "Event unavailable"}
                      </strong>
                      <small>
                        {booking.event?.location || "Location unavailable"}
                      </small>
                    </td>

                    <td>{booking.quantity}</td>

                    <td className="manage-amount">
                      {formatPrice(booking.totalAmount)}
                    </td>

                    <td>
                      <span
                        className={`manage-payment-status ${
                          booking.paymentStatus || "pending"
                        }`}
                      >
                        {booking.paymentStatus || "pending"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`manage-status ${
                          booking.bookingStatus || "pending"
                        }`}
                      >
                        {booking.bookingStatus || "pending"}
                      </span>
                    </td>

                    <td>
                      <select
                        className="manage-status-select"
                        value={booking.bookingStatus || "pending"}
                        disabled={
                          updatingId === booking._id ||
                          booking.bookingStatus === "cancelled"
                        }
                        onChange={(e) =>
                          updateBookingStatus(
                            booking._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      {updatingId === booking._id && (
                        <small className="updating-label">Updating...</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

    </div>
  );
}

export default ManageBookings;
