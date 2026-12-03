import API_BASE_URL from "../config/api.js";

import React, { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminBookings.css";

const API = `${API_BASE_URL}/bookings`;

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const token = localStorage.getItem("token");

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings");
      }

      // Supports different backend response formats
      const bookingList = Array.isArray(data)
        ? data
        : Array.isArray(data.bookings)
        ? data.bookings
        : Array.isArray(data.data)
        ? data.data
        : [];

      setBookings(bookingList);
    } catch (err) {
      console.error("Booking loading error:", err);
      setError(err.message || "Something went wrong");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const getPaymentStatus = (booking) =>
    String(booking.paymentStatus || "pending").toLowerCase();

  const getBookingStatus = (booking) =>
    String(booking.bookingStatus || "pending").toLowerCase();

  const getCustomerName = (booking) =>
    booking.attendeeName ||
    booking.user?.name ||
    booking.user?.username ||
    "Customer";

  const getCustomerEmail = (booking) =>
    booking.attendeeEmail ||
    booking.user?.email ||
    "No email";

  const getEventName = (booking) =>
    booking.event?.name ||
    booking.event?.title ||
    booking.eventName ||
    "Event details unavailable";

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (b) => getBookingStatus(b) === "confirmed"
  ).length;

  const pendingBookings = bookings.filter(
    (b) => getBookingStatus(b) === "pending"
  ).length;

  const paidBookings = bookings.filter(
    (b) => getPaymentStatus(b) === "paid"
  );

  const totalRevenue = paidBookings.reduce(
    (sum, booking) => sum + Number(booking.totalAmount || 0),
    0
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        getCustomerName(booking),
        getCustomerEmail(booking),
        getEventName(booking),
        booking.bookingReference || "",
        booking.phone || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesPayment =
        paymentFilter === "all" ||
        getPaymentStatus(booking) === paymentFilter;

      const matchesBooking =
        bookingFilter === "all" ||
        getBookingStatus(booking) === bookingFilter;

      return matchesSearch && matchesPayment && matchesBooking;
    });
  }, [bookings, search, paymentFilter, bookingFilter]);

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusClass = (status) =>
    String(status || "pending").toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="abook-page">
      <AdminSidebar />

      <main className="abook-main">
        <div className="abook-header">
          <div>
            <p className="abook-label">ELITEEVENTS ADMIN</p>
            <h1>Manage Bookings</h1>
            <p className="abook-subtitle">
              View and manage all customer event bookings.
            </p>
          </div>

          <button
            className="abook-refresh"
            onClick={loadBookings}
            disabled={loading}
          >
            ↻ {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="abook-error">
            <span>{error}</span>
            <button onClick={loadBookings}>Try Again</button>
          </div>
        )}

        <section className="abook-stats">
          <div className="abook-stat">
            <div className="abook-stat-top">
              <span>Total Bookings</span>
              <span className="abook-stat-icon purple">▤</span>
            </div>
            <h2>{totalBookings}</h2>
            <p>All customer bookings</p>
          </div>

          <div className="abook-stat">
            <div className="abook-stat-top">
              <span>Confirmed</span>
              <span className="abook-stat-icon green">✓</span>
            </div>
            <h2>{confirmedBookings}</h2>
            <p>Confirmed bookings</p>
          </div>

          <div className="abook-stat">
            <div className="abook-stat-top">
              <span>Pending</span>
              <span className="abook-stat-icon orange">◷</span>
            </div>
            <h2>{pendingBookings}</h2>
            <p>Awaiting confirmation</p>
          </div>

          <div className="abook-stat">
            <div className="abook-stat-top">
              <span>Paid Revenue</span>
              <span className="abook-stat-icon violet">₹</span>
            </div>
            <h2>{formatAmount(totalRevenue)}</h2>
            <p>{paidBookings.length} paid bookings</p>
          </div>
        </section>

        <section className="abook-table-section">
          <div className="abook-table-heading">
            <div>
              <h2>All Bookings</h2>
              <p>Customer booking information and payment status</p>
            </div>

            <span className="abook-count">
              {filteredBookings.length} Records
            </span>
          </div>

          <div className="abook-toolbar">
            <div className="abook-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search customer, email, event..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="abook-filter"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              className="abook-filter"
              value={bookingFilter}
              onChange={(e) => setBookingFilter(e.target.value)}
            >
              <option value="all">All Booking Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="abook-table-wrapper">
            {loading ? (
              <div className="abook-message">
                <div className="abook-loader"></div>
                Loading bookings...
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="abook-message">
                <div className="abook-empty-icon">▤</div>
                <h3>No bookings found</h3>
                <p>
                  {bookings.length === 0
                    ? "No bookings were returned by the server. Check your backend API."
                    : "Try changing your search or filters."}
                </p>
              </div>
            ) : (
              <table className="abook-table">
                <thead>
                  <tr>
                    <th>BOOKING</th>
                    <th>CUSTOMER</th>
                    <th>EVENT</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking._id || booking.bookingReference}>
                      <td>
                        <span className="abook-reference">
                          {booking.bookingReference ||
                            booking._id?.slice(-8) ||
                            "N/A"}
                        </span>
                      </td>

                      <td>
                        <div className="abook-customer">
                          <div className="abook-avatar">
                            {getCustomerName(booking).charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{getCustomerName(booking)}</strong>
                            <small>{getCustomerEmail(booking)}</small>
                          </div>
                        </div>
                      </td>

                      <td>{getEventName(booking)}</td>

                      <td>{formatDate(booking.createdAt)}</td>

                      <td className="abook-amount">
                        {formatAmount(booking.totalAmount)}
                      </td>

                      <td>
                        <span
                          className={`abook-status ${statusClass(
                            getPaymentStatus(booking)
                          )}`}
                        >
                          {getPaymentStatus(booking)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`abook-status ${statusClass(
                            getBookingStatus(booking)
                          )}`}
                        >
                          {getBookingStatus(booking)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="abook-view"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {selectedBooking && (
          <div
            className="abook-modal-overlay"
            onClick={() => setSelectedBooking(null)}
          >
            <div
              className="abook-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="abook-modal-header">
                <div>
                  <p className="abook-label">BOOKING INFORMATION</p>
                  <h2>Booking Details</h2>
                </div>

                <button
                  className="abook-modal-close"
                  onClick={() => setSelectedBooking(null)}
                >
                  ×
                </button>
              </div>

              <div className="abook-modal-content">
                <div className="abook-detail">
                  <span>Booking Reference</span>
                  <strong>
                    {selectedBooking.bookingReference ||
                      selectedBooking._id ||
                      "N/A"}
                  </strong>
                </div>

                <div className="abook-detail">
                  <span>Customer Name</span>
                  <strong>{getCustomerName(selectedBooking)}</strong>
                </div>

                <div className="abook-detail">
                  <span>Email</span>
                  <strong>{getCustomerEmail(selectedBooking)}</strong>
                </div>

                <div className="abook-detail">
                  <span>Phone</span>
                  <strong>{selectedBooking.phone || "N/A"}</strong>
                </div>

                <div className="abook-detail">
                  <span>Event</span>
                  <strong>{getEventName(selectedBooking)}</strong>
                </div>

                <div className="abook-detail">
                  <span>Quantity</span>
                  <strong>{selectedBooking.quantity || 0}</strong>
                </div>

                <div className="abook-detail">
                  <span>Total Amount</span>
                  <strong>
                    {formatAmount(selectedBooking.totalAmount)}
                  </strong>
                </div>

                <div className="abook-detail">
                  <span>Booking Date</span>
                  <strong>{formatDate(selectedBooking.createdAt)}</strong>
                </div>

                <div className="abook-detail">
                  <span>Payment Status</span>
                  <strong>{getPaymentStatus(selectedBooking)}</strong>
                </div>

                <div className="abook-detail">
                  <span>Booking Status</span>
                  <strong>{getBookingStatus(selectedBooking)}</strong>
                </div>
              </div>

              <button
                className="abook-modal-done"
                onClick={() => setSelectedBooking(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
