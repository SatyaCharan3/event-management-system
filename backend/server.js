
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "node:dns";

import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/BookingRoutes.js";

import connectDB from "./config/db.js";

dotenv.config();

// OPTIONAL DNS CONFIGURATION
// Used locally only when MONGODB_DNS_SERVERS is configured.
// Render will use its default DNS unless this variable is added there.

const dnsServers = process.env.MONGODB_DNS_SERVERS;

if (dnsServers) {
  const servers = dnsServers
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (servers.length > 0) {
    dns.setServers(servers);
    console.log("Custom DNS servers configured:", servers);
  }
}

const app = express();

// ALLOWED FRONTEND URLS

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

// CORS CONFIGURATION

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// API ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

// HOME ROUTE

app.get("/", (req, res) => {
  res.send("Welcome to EliteEvents API!");
});

// HEALTH CHECK

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EliteEvents backend is running!",
  });
});

// SERVER CONFIGURATION

const PORT = process.env.PORT || 5001;

// START SERVER

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("EliteEvents Backend Started!");
      console.log(`Server running on port: ${PORT}`);
      console.log("API: /api");
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

export default app;
