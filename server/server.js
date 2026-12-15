import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error("Missing JWT_SECRET or MONGO_URI. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();

app.use(helmet());
app.use(cors({ origin: ["https://eventify-pink-xi.vercel.app", "http://localhost:5173"] }));
app.use(express.json({ limit: "100kb" }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

// Slows down brute-force login attempts.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes" },
});

app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  const server = app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}  (health: /api/health)`)
  );

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Change PORT in server/.env and the proxy in client/vite.config.js.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });
});
