import API_BASE_URL from "../config/api.js";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import "./Dashboard.css";

const API_URL = API_BASE_URL;

function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ticketError, setTicketError] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const name = user?.name || "User";
  const email = user?.email || "Not available";

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // FETCH BOOKINGS
  const fetchBookings = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setBookingError("Please login again to view your bookings.");
      setBookings([]);
      return;
    }

    setLoadingBookings(true);
    setBookingError("");

    try {
      const response = await fetch(`${API_URL}/bookings/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings.");
      }

      setBookings(data.bookings || []);
    } catch (error) {
      console.error("Fetch Bookings Error:", error);
      setBookingError(error.message || "Something went wrong.");
    } finally {
      setLoadingBookings(false);
    }
  };

  // FETCH MY TICKETS AND GENERATE QR CODES
  const fetchTickets = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setTicketError("Please login again to view your tickets.");
      setTickets([]);
      return;
    }

    setLoadingTickets(true);
    setTicketError("");

    try {
      const response = await fetch(`${API_URL}/bookings/my-tickets`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your tickets.");
      }

      const ticketList = data.tickets || [];

      const ticketsWithQr = await Promise.all(
        ticketList.map(async (ticket) => {
          let qrDataUrl = "";

          if (ticket.ticketCode) {
            qrDataUrl = await QRCode.toDataURL(ticket.ticketCode, {
              width: 280,
              margin: 2,
              errorCorrectionLevel: "H",
              color: {
                dark: "#171622",
                light: "#FFFFFF"
              }
            });
          }

          return {
            ...ticket,
            qrDataUrl
          };
        })
      );

      setTickets(ticketsWithQr);
    } catch (error) {
      console.error("Fetch Tickets Error:", error);
      setTicketError(error.message || "Unable to load tickets.");
    } finally {
      setLoadingTickets(false);
    }
  };

  // LOAD BOOKINGS WHEN DASHBOARD OPENS
  useEffect(() => {
    fetchBookings();
  }, []);

  // CANCEL BOOKING
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login again.");
      navigate("/login");
      return;
    }

    setCancellingId(bookingId);
    setBookingError("");

    try {
      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking.");
      }

      alert("Booking cancelled successfully!");
      await fetchBookings();
    } catch (error) {
      console.error("Cancel Booking Error:", error);
      setBookingError(error.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  // DOWNLOAD QR CODE
  const handleDownloadQr = (ticket) => {
    if (!ticket.qrDataUrl) {
      alert("QR code is not available.");
      return;
    }

    const link = document.createElement("a");
    link.href = ticket.qrDataUrl;
    link.download = `EliteEvents-${ticket.bookingReference || "ticket"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PRINT TICKET
  const handlePrintTicket = (ticket) => {
    if (!ticket.qrDataUrl) {
      alert("QR code is not available.");
      return;
    }

    const eventName = ticket.event?.name || "EliteEvents";
    const eventDate = ticket.event?.date
      ? new Date(ticket.event.date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric"
        })
      : "Date unavailable";

    const eventLocation = ticket.event?.location || "Location unavailable";
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print your ticket.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>EliteEvents Ticket</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              background: #f4f1fb;
              padding: 30px;
              color: #171622;
            }
            .ticket {
              max-width: 650px;
              margin: auto;
              padding: 30px;
              background: white;
              border: 2px solid #8657FF;
              border-radius: 18px;
              text-align: center;
            }
            h1 { color: #6935E8; margin-bottom: 5px; }
            h2 { margin-top: 25px; }
            img { width: 220px; height: 220px; margin: 20px auto; }
            .details {
              text-align: left;
              border-top: 1px solid #ddd;
              padding-top: 18px;
              line-height: 1.9;
            }
            .reference { color: #6935E8; font-weight: bold; }
            .note { color: #666; font-size: 12px; margin-top: 20px; }
            @media print {
              body { background: white; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="ticket">
            <h1>EliteEvents.</h1>
            <p>Your event. Your experience.</p>
            <h2>${eventName}</h2>
            <img src="${ticket.qrDataUrl}" alt="Ticket QR Code" />
            <div class="details">
              <p><strong>Attendee:</strong> ${ticket.attendeeName || name}</p>
              <p><strong>Booking Reference:</strong>
                <span class="reference">${ticket.bookingReference || "N/A"}</span>
              </p>
              <p><strong>Event Date:</strong> ${eventDate}</p>
              <p><strong>Location:</strong> ${eventLocation}</p>
              <p><strong>Tickets:</strong> ${ticket.quantity || 1}</p>
              <p><strong>Payment:</strong> Paid</p>
            </div>
            <p class="note">Show this QR code at the event entrance.</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  // DATE FORMATTING
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // PRICE FORMATTING
  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // DASHBOARD STATISTICS
  const today = new Date();

  const totalBookings = bookings.length;

  const upcomingBookings = bookings.filter((booking) => {
    const eventDate = booking.event?.date
      ? new Date(booking.event.date)
      : null;

    return (
      ["confirmed", "pending"].includes(booking.bookingStatus) &&
      eventDate &&
      !Number.isNaN(eventDate.getTime()) &&
      eventDate >= today
    );
  }).length;

  const completedBookings = bookings.filter((booking) => {
    const eventDate = booking.event?.date
      ? new Date(booking.event.date)
      : null;

    return (
      booking.bookingStatus !== "cancelled" &&
      eventDate &&
      !Number.isNaN(eventDate.getTime()) &&
      eventDate < today
    );
  }).length;

  // FEATURED EVENTS
  const events = [
    {
      name: "Music Festival 2026",
      date: "December 15, 2026",
      location: "Hyderabad",
      category: "Entertainment",
      price: "₹499"
    },
    {
      name: "Tech Conference 2026",
      date: "December 20, 2026",
      location: "Bangalore",
      category: "Technology",
      price: "₹999"
    },
    {
      name: "Business Meetup",
      date: "December 25, 2026",
      location: "Mumbai",
      category: "Business",
      price: "₹299"
    }
  ];

  // CHANGE TAB
  const openTab = (tab) => {
    setActiveTab(tab);

    if (tab === "bookings") {
      fetchBookings();
    }

    if (tab === "tickets") {
      fetchTickets();
    }
  };

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2 className="sidebar-logo">
          Elite<span>Events.</span>
        </h2>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">

          <button
            className={activeTab === "dashboard" ? "active" : ""}
            onClick={() => openTab("dashboard")}
          >
            <span>⌂</span> Dashboard
          </button>

          <button
            className={activeTab === "bookings" ? "active" : ""}
            onClick={() => openTab("bookings")}
          >
            <span>▣</span> My Bookings
          </button>

          <button
            className={activeTab === "tickets" ? "active" : ""}
            onClick={() => openTab("tickets")}
          >
            <span>▤</span> My Tickets
          </button>

          <Link to="/events">
            <span>✦</span> Explore Events
          </Link>

          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => openTab("profile")}
          >
            <span>◉</span> My Profile
          </button>

          <Link to="/about">
            <span>ⓘ</span> About Us
          </Link>

        </nav>

        {/* USER DETAILS */}
        <div className="sidebar-bottom">

          <div className="sidebar-user">

            <div className="user-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div>
              <h4>{name}</h4>
              <p>Member Account</p>
            </div>

          </div>

          <button className="logout-btn" onClick={handleLogout}>
            ↪ Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-content">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <p className="header-small">ELITEEVENTS / ACCOUNT</p>

            <h1>
              {activeTab === "dashboard" && "Dashboard"}
              {activeTab === "bookings" && "My Bookings"}
              {activeTab === "tickets" && "My Tickets"}
              {activeTab === "profile" && "My Profile"}
            </h1>

            <p className="header-subtitle">
              Welcome back, {name}! Here's your event space.
            </p>
          </div>

          <Link to="/events" className="create-btn">
            + Explore Events
          </Link>

        </header>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <>

            <section className="welcome-banner">

              <div>
                <p>YOUR EVENT JOURNEY STARTS HERE</p>

                <h2>
                  Make every moment <br />
                  <span>unforgettable.</span>
                </h2>

                <Link to="/events" className="banner-btn">
                  Discover Events →
                </Link>
              </div>

              <div className="banner-decoration">
                ✦
              </div>

            </section>

            {/* LIVE STATISTICS */}
            <section className="stats">

              <div className="stat-card">
                <div className="stat-icon">▣</div>
                <h3>{totalBookings}</h3>
                <p>Total Bookings</p>
                <span>All your event reservations</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon">◷</div>
                <h3>{upcomingBookings}</h3>
                <p>Upcoming Bookings</p>
                <span>Pending and confirmed bookings</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon">✦</div>
                <h3>{completedBookings}</h3>
                <p>Completed Events</p>
                <span>Your past experiences</span>
              </div>

            </section>

            {/* FEATURED EVENTS */}
            <section className="events-section">

              <div className="section-heading">
                <div>
                  <p>FIND YOUR NEXT EXPERIENCE</p>
                  <h2>Featured Events</h2>
                </div>

                <Link to="/events">View All →</Link>
              </div>

              <div className="event-list">

                {events.map((event, index) => (
                  <div className="event-card" key={index}>

                    <div className="event-symbol">
                      {index === 0 ? "♫" : index === 1 ? "⌘" : "◈"}
                    </div>

                    <div className="event-info">

                      <span className="event-category">
                        {event.category}
                      </span>

                      <h3>{event.name}</h3>

                      <p>📅 {event.date}</p>
                      <p>📍 {event.location}</p>

                    </div>

                    <div className="event-details">
                      <h3>{event.price}</h3>

                      <Link to="/events">
                        Explore →
                      </Link>
                    </div>

                  </div>
                ))}

              </div>

            </section>

          </>
        )}

        {/* MY BOOKINGS TAB */}
        {activeTab === "bookings" && (

          <section className="bookings-section">

            <div className="bookings-heading">

              <div>
                <p>YOUR EVENT RESERVATIONS</p>
                <h2>All My Bookings</h2>
                <span>View and manage your event tickets.</span>
              </div>

              <button
                className="refresh-btn"
                onClick={fetchBookings}
                disabled={loadingBookings}
              >
                ↻ {loadingBookings ? "Loading..." : "Refresh"}
              </button>

            </div>

            {bookingError && (
              <div className="booking-error">
                {bookingError}
              </div>
            )}

            {loadingBookings && (
              <div className="booking-loading">
                <div className="loading-spinner"></div>
                <p>Loading your bookings...</p>
              </div>
            )}

            {!loadingBookings &&
              !bookingError &&
              bookings.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">▣</div>
                  <h2>No bookings yet</h2>
                  <p>
                    You haven't booked any events yet.
                    Discover exciting events and reserve your spot!
                  </p>
                  <Link to="/events" className="create-btn">
                    Explore Events →
                  </Link>
                </div>
              )}

            <div className="booking-list">

              {bookings.map((booking) => {
                const event = booking.event;

                const isCancelled =
                  booking.bookingStatus === "cancelled";

                const eventDate = event?.date
                  ? new Date(event.date)
                  : null;

                const isPastEvent =
                  eventDate &&
                  !Number.isNaN(eventDate.getTime()) &&
                  eventDate < today;

                const isPaid = booking.paymentStatus === "paid";

                return (
                  <article className="booking-card" key={booking._id}>

                    <div className="booking-card-top">

                      <div className="booking-event-icon">
                        ✦
                      </div>

                      <div className="booking-event-info">

                        <span className="booking-category">
                          {event?.category || "Event"}
                        </span>

                        <h3>
                          {event?.name || "Event no longer available"}
                        </h3>

                        <p>📅 {formatDate(event?.date)}</p>
                        <p>
                          📍 {event?.location || "Location unavailable"}
                        </p>

                      </div>

                      <span
                        className={`booking-status ${
                          booking.bookingStatus || "pending"
                        }`}
                      >
                        {booking.bookingStatus || "pending"}
                      </span>

                    </div>

                    <div className="booking-divider"></div>

                    <div className="booking-information">

                      <div>
                        <span>BOOKING REFERENCE</span>
                        <strong>
                          {booking.bookingReference || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>TICKETS</span>
                        <strong>{booking.quantity}</strong>
                      </div>

                      <div>
                        <span>BOOKED ON</span>
                        <strong>{formatDate(booking.createdAt)}</strong>
                      </div>

                      <div>
                        <span>TOTAL AMOUNT</span>
                        <strong className="booking-price">
                          {formatPrice(booking.totalAmount)}
                        </strong>
                      </div>

                    </div>

                    <div className="booking-footer">

                      <div>
                        <span>Payment status: </span>
                        <strong
                          className={`payment-status ${
                            booking.paymentStatus || "pending"
                          }`}
                        >
                          {booking.paymentStatus || "pending"}
                        </strong>
                      </div>

                      {!isCancelled && !isPastEvent && !isPaid && (
                        <button
                          className="cancel-booking-btn"
                          onClick={() =>
                            handleCancelBooking(booking._id)
                          }
                          disabled={cancellingId === booking._id}
                        >
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}

                      {isPaid && !isCancelled && (
                        <span className="completed-message">
                          Paid booking
                        </span>
                      )}

                      {isCancelled && (
                        <span className="cancelled-message">
                          Booking cancelled
                        </span>
                      )}

                      {!isCancelled && isPastEvent && (
                        <span className="completed-message">
                          Event completed
                        </span>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>

          </section>
        )}

        {/* MY TICKETS TAB */}
        {activeTab === "tickets" && (

          <section className="tickets-section">

            <div className="bookings-heading">

              <div>
                <p>YOUR EVENT ACCESS</p>
                <h2>My Digital Tickets</h2>
                <span>
                  Your paid event tickets and QR codes are available here.
                </span>
              </div>

              <button
                className="refresh-btn"
                onClick={fetchTickets}
                disabled={loadingTickets}
              >
                ↻ {loadingTickets ? "Loading..." : "Refresh"}
              </button>

            </div>

            {ticketError && (
              <div className="booking-error">
                {ticketError}
              </div>
            )}

            {loadingTickets && (
              <div className="booking-loading">
                <div className="loading-spinner"></div>
                <p>Preparing your digital tickets...</p>
              </div>
            )}

            {!loadingTickets &&
              !ticketError &&
              tickets.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">▤</div>
                  <h2>No digital tickets yet</h2>
                  <p>
                    Your QR tickets will appear here after successful
                    payment confirmation.
                  </p>
                  <Link to="/events" className="create-btn">
                    Explore Events →
                  </Link>
                </div>
              )}

            <div className="ticket-list">

              {tickets.map((ticket) => {
                const event = ticket.event || {};
                const isUsed = ticket.ticketStatus === "used";

                return (
                  <article className="ticket-card" key={ticket._id}>

                    <div className="ticket-card-main">

                      <div className="ticket-details">

                        <span className="ticket-category">
                          {event.category || "EVENT TICKET"}
                        </span>

                        <h3>{event.name || "EliteEvents Event"}</h3>

                        <p>📅 {formatDate(event.date)}</p>
                        <p>
                          📍 {event.location || "Location unavailable"}
                        </p>

                        <div className="ticket-meta">

                          <div>
                            <span>BOOKING REFERENCE</span>
                            <strong>
                              {ticket.bookingReference || "N/A"}
                            </strong>
                          </div>

                          <div>
                            <span>ATTENDEE</span>
                            <strong>
                              {ticket.attendeeName || name}
                            </strong>
                          </div>

                          <div>
                            <span>QUANTITY</span>
                            <strong>{ticket.quantity || 1}</strong>
                          </div>

                          <div>
                            <span>AMOUNT PAID</span>
                            <strong className="ticket-price">
                              {formatPrice(ticket.totalAmount)}
                            </strong>
                          </div>

                        </div>

                        <span
                          className={`ticket-state ${
                            isUsed ? "used" : "valid"
                          }`}
                        >
                          {isUsed ? "✓ Already Used" : "✓ Valid Ticket"}
                        </span>

                      </div>

                      <div className="ticket-qr-panel">

                        {ticket.qrDataUrl ? (
                          <img
                            src={ticket.qrDataUrl}
                            alt="Event ticket QR code"
                            className="ticket-qr-image"
                          />
                        ) : (
                          <div className="ticket-qr-placeholder">
                            QR unavailable
                          </div>
                        )}

                        <p>SCAN AT EVENT ENTRY</p>

                      </div>

                    </div>

                    <div className="ticket-actions">

                      <button
                        className="ticket-download-btn"
                        onClick={() => handleDownloadQr(ticket)}
                        disabled={!ticket.qrDataUrl}
                      >
                        ↓ Download QR
                      </button>

                      <button
                        className="ticket-print-btn"
                        onClick={() => handlePrintTicket(ticket)}
                        disabled={!ticket.qrDataUrl}
                      >
                        Print Ticket
                      </button>

                    </div>

                  </article>
                );
              })}

            </div>

          </section>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (

          <section className="profile-section">

            <div className="profile-card">

              <div className="profile-avatar">
                {name.charAt(0).toUpperCase()}
              </div>

              <h2>{name}</h2>

              <p className="profile-role">
                EliteEvents Member
              </p>

              <div className="profile-details">

                <div>
                  <span>Full Name</span>
                  <h4>{name}</h4>
                </div>

                <div>
                  <span>Email Address</span>
                  <h4>{email}</h4>
                </div>

                <div>
                  <span>Account Type</span>
                  <h4>Normal User</h4>
                </div>

              </div>

            </div>

          </section>
        )}

      </main>

    </div>
  );
}

export default Dashboard;