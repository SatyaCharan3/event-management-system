
import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";

import Booking from "../models/Booking.js";
import Event from "../models/events.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// VALIDATION HELPERS
// =====================================

const isValidName = (name) => {
  return (
    typeof name === "string" &&
    /^[\p{L}][\p{L}\s'.-]{1,79}$/u.test(name.trim())
  );
};

const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
  );
};

const isValidPhone = (phone) => {
  return (
    typeof phone === "string" &&
    /^[6-9]\d{9}$/.test(phone.trim())
  );
};

const isValidObjectId = (id) => {
  return (
    typeof id === "string" &&
    /^[a-fA-F0-9]{24}$/.test(id)
  );
};

// =====================================
// RAZORPAY INSTANCE
// =====================================

const getRazorpay = () => {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error("Razorpay API keys are missing from environment variables.");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

// =====================================
// CREATE RAZORPAY ORDER + BOOKING
// =====================================

router.post("/create-order", protect, async (req, res) => {
  try {
    const {
      eventId,
      quantity,
      attendeeName,
      attendeeEmail,
      phone
    } = req.body || {};

    // USER ROLE VALIDATION

    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only user accounts can book tickets."
      });
    }

    // REQUIRED FIELD VALIDATION

    if (
      !eventId ||
      !attendeeName ||
      !attendeeEmail ||
      !phone ||
      quantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all booking details."
      });
    }

    // EVENT ID VALIDATION

    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID."
      });
    }

    // NAME VALIDATION

    if (!isValidName(attendeeName)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid name containing 2 to 80 characters."
      });
    }

    // EMAIL VALIDATION

    if (!isValidEmail(attendeeEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    // PHONE VALIDATION

    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit Indian mobile number."
      });
    }

    // QUANTITY VALIDATION

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Ticket quantity must be between 1 and 10."
      });
    }

    // FIND EVENT

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    // EVENT DATE VALIDATION

    if (event.date) {
      const eventDate = new Date(event.date);

      if (
        !Number.isNaN(eventDate.getTime()) &&
        eventDate < new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "This event has already taken place."
        });
      }
    }

    // TICKET PRICE VALIDATION

    const ticketPrice = Number(event.price);

    if (
      !Number.isFinite(ticketPrice) ||
      ticketPrice <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket price."
      });
    }

    // CALCULATE AMOUNT ON SERVER
    // Never trust payment amounts from the frontend.

    const totalAmount = ticketPrice * quantity;
    const amountInPaise = Math.round(totalAmount * 100);

    if (
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise < 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount."
      });
    }

    const finalAmount = amountInPaise / 100;

    // GENERATE BOOKING REFERENCE

    const bookingReference =
      "EE" + crypto.randomBytes(5).toString("hex").toUpperCase();

    // CREATE RAZORPAY ORDER

    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: bookingReference,
      notes: {
        eventId: String(event._id),
        userId: String(req.user._id)
      }
    });

    // CREATE PENDING BOOKING

    const booking = await Booking.create({
      bookingReference,
      user: req.user._id,
      event: event._id,
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim().toLowerCase(),
      phone: phone.trim(),
      quantity,
      totalAmount: finalAmount,
      bookingStatus: "pending",
      paymentStatus: "pending",
      razorpayOrderId: order.id,
      ticketStatus: "not_issued"
    });

    const savedBooking = await Booking.findById(booking._id)
      .populate("event", "name category date location price");

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
      booking: savedBooking
    });

  } catch (error) {
    console.error("Create Razorpay Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order."
    });
  }
});

// =====================================
// VERIFY PAYMENT + ISSUE QR TICKET
// =====================================

router.post("/verify-payment", protect, async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body || {};

    // REQUIRED FIELD VALIDATION

    if (
      !bookingId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are missing."
      });
    }

    // BOOKING ID VALIDATION

    if (!isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    // RAZORPAY FIELD VALIDATION

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(razorpay_order_id) ||
      !/^pay_[A-Za-z0-9]+$/.test(razorpay_payment_id) ||
      !/^[a-fA-F0-9]{64}$/.test(razorpay_signature)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment verification details."
      });
    }

    // FIND USER'S OWN BOOKING

    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    // ORDER MATCH VALIDATION

    if (booking.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Payment order does not match this booking."
      });
    }

    // CANCELLED BOOKING VALIDATION

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "This booking has been cancelled."
      });
    }

    // IDEMPOTENT PAYMENT RETRY

    if (booking.paymentStatus === "paid") {
      if (
        booking.razorpayPaymentId === razorpay_payment_id &&
        booking.bookingStatus === "confirmed"
      ) {
        return res.json({
          success: true,
          message: "Payment was already verified.",
          booking
        });
      }

      return res.status(400).json({
        success: false,
        message: "This booking has already been paid."
      });
    }

    // RAZORPAY SECRET VALIDATION

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Payment configuration is missing."
      });
    }

    // VERIFY RAZORPAY SIGNATURE

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed."
      });
    }

    // FETCH PAYMENT FROM RAZORPAY

    const razorpay = getRazorpay();

    let payment = await razorpay.payments.fetch(razorpay_payment_id);

    const expectedAmount = Math.round(booking.totalAmount * 100);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match this booking."
      });
    }

    // CAPTURE AUTHORIZED PAYMENT

    if (payment.status === "authorized") {
      payment = await razorpay.payments.capture(
        razorpay_payment_id,
        payment.amount,
        payment.currency
      );
    }

    // CONFIRM PAYMENT CAPTURE

    if (
      payment.status !== "captured" ||
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment has not been successfully captured."
      });
    }

    // GENERATE UNIQUE TICKET TOKEN

    if (!booking.ticketCode) {
      booking.ticketCode = crypto.randomBytes(32).toString("hex");
    }

    // UPDATE BOOKING AFTER VERIFIED PAYMENT

    booking.razorpayPaymentId = razorpay_payment_id;
    booking.razorpaySignature = razorpay_signature;
    booking.paymentStatus = "paid";
    booking.bookingStatus = "confirmed";
    booking.ticketStatus = "issued";
    booking.ticketIssuedAt = new Date();

    await booking.save();

    const confirmedBooking = await Booking.findById(booking._id)
      .populate("event", "name category date location price");

    return res.json({
      success: true,
      message: "Payment captured and QR ticket issued successfully!",
      booking: confirmedBooking
    });

  } catch (error) {
    console.error("Verify Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify or capture payment."
    });
  }
});

// =====================================
// USER - GET OWN BOOKINGS
// =====================================

router.get("/my", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id
    })
      .populate("event", "name category date location price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    console.error("My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your bookings."
    });
  }
});

// =====================================
// USER - GET OWN ISSUED TICKETS
// =====================================

router.get("/my-tickets", protect, async (req, res) => {
  try {
    const tickets = await Booking.find({
      user: req.user._id,
      paymentStatus: "paid",
      bookingStatus: "confirmed",
      ticketStatus: { $in: ["issued", "used"] },
      ticketCode: { $exists: true, $ne: null }
    })
      .populate("event", "name category date location price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: tickets.length,
      tickets
    });

  } catch (error) {
    console.error("My Tickets Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your tickets."
    });
  }
});

// =====================================
// ADMIN - GET ALL BOOKINGS
// =====================================

router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("event", "name category date location price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    console.error("All Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings."
    });
  }
});

// =====================================
// ADMIN - VALIDATE AND CHECK IN QR TICKET
// =====================================

router.post("/validate-ticket", protect, adminOnly, async (req, res) => {
  try {
    const { ticketCode } = req.body || {};

    if (
      typeof ticketCode !== "string" ||
      !/^[a-fA-F0-9]{64}$/.test(ticketCode.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid ticket code is required."
      });
    }

    const booking = await Booking.findOne({
      ticketCode: ticketCode.trim(),
      paymentStatus: "paid",
      bookingStatus: "confirmed",
      ticketStatus: "issued"
    })
      .populate("user", "name email")
      .populate("event", "name category date location price");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Invalid, cancelled, unpaid or already used ticket."
      });
    }

    // ATOMIC CHECK-IN TO PREVENT DUPLICATE ENTRY

    const checkedInBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        ticketStatus: "issued",
        paymentStatus: "paid",
        bookingStatus: "confirmed"
      },
      {
        $set: {
          ticketStatus: "used",
          checkedInAt: new Date()
        }
      },
      { new: true }
    )
      .populate("user", "name email")
      .populate("event", "name category date location price");

    if (!checkedInBooking) {
      return res.status(409).json({
        success: false,
        message: "This ticket has already been used."
      });
    }

    return res.json({
      success: true,
      message: "Ticket verified. Entry allowed!",
      booking: checkedInBooking
    });

  } catch (error) {
    console.error("Ticket Validation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to validate ticket."
    });
  }
});

// =====================================
// USER - CANCEL OWN UNPAID BOOKING
// =====================================

router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled."
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Paid bookings require an admin refund process."
      });
    }

    booking.bookingStatus = "cancelled";
    booking.ticketStatus = "not_issued";

    await booking.save();

    return res.json({
      success: true,
      message: "Booking cancelled successfully.",
      booking
    });

  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel booking."
    });
  }
});

// =====================================
// ADMIN - UPDATE BOOKING STATUS
// =====================================

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    const { bookingStatus } = req.body || {};

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled"
    ];

    if (!allowedStatuses.includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status."
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (
      booking.bookingStatus === "cancelled" &&
      bookingStatus !== "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "Cancelled bookings cannot be reopened."
      });
    }

    if (
      bookingStatus === "confirmed" &&
      booking.paymentStatus !== "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot confirm a booking without successful payment."
      });
    }

    if (
      booking.paymentStatus === "paid" &&
      bookingStatus === "pending"
    ) {
      return res.status(400).json({
        success: false,
        message: "A paid booking cannot be changed to pending."
      });
    }

    if (
      bookingStatus === "cancelled" &&
      booking.paymentStatus === "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "Paid bookings require a refund before cancellation."
      });
    }

    booking.bookingStatus = bookingStatus;

    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate("user", "name email")
      .populate("event", "name category date location price");

    return res.json({
      success: true,
      message: "Booking updated successfully.",
      booking: updatedBooking
    });

  } catch (error) {
    console.error("Update Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update booking."
    });
  }
});

export default router;
