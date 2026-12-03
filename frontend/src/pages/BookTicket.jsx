
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API_BASE_URL from "../config/api.js";
import "./BookTicket.css";

const API_URL = API_BASE_URL;

// Load Razorpay checkout script
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

// Validate attendee details
const validateForm = (formData) => {
  const errors = {};

  const name = formData.attendeeName.trim();
  const email = formData.attendeeEmail.trim();
  const phone = formData.phone.trim();

  // Name validation
  if (!name) {
    errors.attendeeName = "Full name is required.";
  } else if (!/^[\p{L}][\p{L}\s'.-]{1,79}$/u.test(name)) {
    errors.attendeeName =
      "Enter a valid name. Numbers and invalid symbols are not allowed.";
  }

  // Email validation
  if (!email) {
    errors.attendeeEmail = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.attendeeEmail = "Enter a valid email address.";
  }

  // Indian mobile number validation
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone =
      "Enter a valid 10-digit Indian mobile number.";
  }

  // Ticket quantity validation
  if (
    !Number.isInteger(formData.quantity) ||
    formData.quantity < 1 ||
    formData.quantity > 10
  ) {
    errors.quantity = "Select between 1 and 10 tickets.";
  }

  return errors;
};

function BookTicket() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const [formData, setFormData] = useState({
    attendeeName: "",
    attendeeEmail: "",
    phone: "",
    quantity: 1
  });

  // Check logged-in user
  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("user") || "null"
      );
      const token = localStorage.getItem("token");

      if (!user || !token || user.role !== "user") {
        navigate("/login", { replace: true });
      }
    } catch {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // Fetch event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/events/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load event.");
        }

        setEvent(data.event || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    } else {
      setError("Event ID is missing.");
      setLoading(false);
    }
  }, [id]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "quantity") {
      updatedValue = Number(value);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue
    }));

    // Clear the error for the field being edited
    setValidationErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  };

  // Calculate total amount
  const ticketPrice = Number(event?.price || 0);

  const totalAmount =
    ticketPrice * Number(formData.quantity || 1);

  // Handle booking and Razorpay payment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before booking.");
      navigate("/login");
      return;
    }

    // Validate all fields before opening payment
    const errors = validateForm(formData);

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice <= 0) {
      alert("Invalid ticket amount. Please contact the administrator.");
      return;
    }

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      alert("Invalid booking amount.");
      return;
    }

    try {
      setSubmitting(true);

      // STEP 1: Load Razorpay
      const razorpayLoaded = await loadRazorpay();

      if (!razorpayLoaded) {
        throw new Error(
          "Unable to load Razorpay. Please try again."
        );
      }

      // STEP 2: Create payment order on backend
      const orderResponse = await fetch(
        `${API_URL}/bookings/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            eventId: id,
            attendeeName: formData.attendeeName.trim(),
            attendeeEmail: formData.attendeeEmail.trim().toLowerCase(),
            phone: formData.phone,
            quantity: formData.quantity
          })
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.message ||
          "Unable to create payment order."
        );
      }

      const { keyId, order, booking } = orderData;

      if (!keyId || !order?.id || !booking?._id) {
        throw new Error(
          "Invalid payment order response from server."
        );
      }

      // STEP 3: Configure Razorpay
      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "EliteEvents",
        description: event.name || "Event Ticket Booking",
        order_id: order.id,

        prefill: {
          name: formData.attendeeName.trim(),
          email: formData.attendeeEmail.trim().toLowerCase(),
          contact: formData.phone
        },

        theme: {
          color: "#9B7BFF"
        },

        // STEP 4: Verify payment on backend
        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await fetch(
              `${API_URL}/bookings/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                  bookingId: booking._id,
                  razorpay_order_id:
                    paymentResponse.razorpay_order_id,
                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,
                  razorpay_signature:
                    paymentResponse.razorpay_signature
                })
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message ||
                "Payment verification failed."
              );
            }

            alert(
              `Payment successful!\n\nBooking Reference: ${
                verifyData.booking?.bookingReference ||
                booking.bookingReference ||
                "Confirmed"
              }`
            );

            setSubmitting(false);
            navigate("/dashboard");

          } catch (err) {
            alert(
              `Payment verification error: ${err.message}\n\nPlease contact support before attempting another payment.`
            );

            setSubmitting(false);
          }
        },

        // User closes payment window
        modal: {
          ondismiss: function () {
            setSubmitting(false);

            alert(
              "Payment window closed. Your booking is still pending."
            );
          }
        }
      };

      // STEP 5: Open Razorpay checkout
      const razorpay = new window.Razorpay(options);

      // Handle payment failure
      razorpay.on("payment.failed", function (response) {
        console.log("RAZORPAY PAYMENT FAILED:");
        console.log("Error Code:", response.error.code);
        console.log("Description:", response.error.description);
        console.log("Reason:", response.error.reason);
        console.log("Source:", response.error.source);
        console.log("Step:", response.error.step);
        console.log("Metadata:", response.error.metadata);

        alert(
          response.error.description ||
          "Payment failed. Please try again."
        );

        setSubmitting(false);
      });

      razorpay.open();

    } catch (err) {
      alert(err.message || "Something went wrong.");
      setSubmitting(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="booking-page">
        <div className="booking-container">
          <h2>Loading event details...</h2>
        </div>
      </div>
    );
  }

  // Error screen
  if (error || !event) {
    return (
      <div className="booking-page">
        <div className="booking-container">
          <h2>Unable to open booking page</h2>
          <p>{error || "Event not found."}</p>
          <Link to="/events">Back to Events</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">

      <nav className="booking-navbar">
        <Link to="/" className="booking-logo">
          Elite<span>Events</span>.
        </Link>

        <Link to="/events" className="booking-back">
          ← Back to Events
        </Link>
      </nav>

      <div className="booking-container">

        <div className="booking-heading">
          <span>RESERVE YOUR EXPERIENCE</span>

          <h1>
            Book Your <span>Tickets</span>
          </h1>

          <p>
            Complete your details and confirm your event booking.
          </p>
        </div>

        <div className="booking-content">

          {/* EVENT DETAILS */}
          <div className="booking-event-card">

            <div className="booking-event-image">
              <span>{event.category || "EVENT"}</span>
            </div>

            <div className="booking-event-details">
              <h2>{event.name}</h2>

              <p>
                {event.description ||
                  "Get ready for an unforgettable experience."}
              </p>

              <div className="booking-event-info">
                <p>
                  📅 {new Date(event.date).toLocaleDateString("en-IN")}
                </p>

                <p>
                  📍 {event.location || "Location TBA"}
                </p>

                <p>
                  🎟️ ₹{event.price} per ticket
                </p>
              </div>
            </div>
          </div>

          {/* BOOKING FORM */}
          <form
            className="booking-form"
            onSubmit={handleSubmit}
            noValidate
          >

            <h2>Attendee Details</h2>

            {/* FULL NAME */}
            <div className="booking-form-group">
              <label htmlFor="attendeeName">Full Name</label>

              <input
                id="attendeeName"
                type="text"
                name="attendeeName"
                placeholder="Enter your full name"
                value={formData.attendeeName}
                onChange={handleChange}
                maxLength={80}
                autoComplete="name"
                aria-invalid={!!validationErrors.attendeeName}
              />

              {validationErrors.attendeeName && (
                <p className="booking-error">
                  {validationErrors.attendeeName}
                </p>
              )}
            </div>

            {/* EMAIL */}
            <div className="booking-form-group">
              <label htmlFor="attendeeEmail">Email Address</label>

              <input
                id="attendeeEmail"
                type="email"
                name="attendeeEmail"
                placeholder="Enter your email"
                value={formData.attendeeEmail}
                onChange={handleChange}
                maxLength={254}
                autoComplete="email"
                aria-invalid={!!validationErrors.attendeeEmail}
              />

              {validationErrors.attendeeEmail && (
                <p className="booking-error">
                  {validationErrors.attendeeEmail}
                </p>
              )}
            </div>

            {/* PHONE */}
            <div className="booking-form-group">
              <label htmlFor="phone">Phone Number</label>

              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="10-digit Indian mobile number"
                value={formData.phone}
                onChange={handleChange}
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                aria-invalid={!!validationErrors.phone}
              />

              {validationErrors.phone && (
                <p className="booking-error">
                  {validationErrors.phone}
                </p>
              )}
            </div>

            {/* QUANTITY */}
            <div className="booking-form-group">
              <label htmlFor="quantity">Number of Tickets</label>

              <select
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                aria-invalid={!!validationErrors.quantity}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "Ticket" : "Tickets"}
                  </option>
                ))}
              </select>

              {validationErrors.quantity && (
                <p className="booking-error">
                  {validationErrors.quantity}
                </p>
              )}
            </div>

            {/* TOTAL */}
            <div className="booking-total">
              <span>Total Amount</span>

              <strong>
                ₹{totalAmount.toLocaleString("en-IN")}
              </strong>
            </div>

            {/* PAYMENT BUTTON */}
            <button
              type="submit"
              className="booking-submit-btn"
              disabled={submitting}
            >
              {submitting
                ? "Opening Payment..."
                : "Pay Now →"}
            </button>

            <p className="booking-note">
              Your booking will be confirmed only after successful
              payment verification.
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}

export default BookTicket;
