
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },

    attendeeName: {
      type: String,
      required: true,
      trim: true
    },

    attendeeEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 10
    },

    totalAmount: {
      type: Number,
      required: true
    },

    bookingStatus: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending"
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    // RAZORPAY DETAILS
    razorpayOrderId: {
      type: String,
      default: null
    },

    razorpayPaymentId: {
      type: String,
      default: null
    },

    razorpaySignature: {
      type: String,
      default: null
    },

    // QR TICKET DETAILS
    ticketCode: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined
    },

    ticketStatus: {
      type: String,
      enum: ["not_issued", "issued", "used"],
      default: "not_issued"
    },

    ticketIssuedAt: {
      type: Date,
      default: null
    },

    checkedInAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
