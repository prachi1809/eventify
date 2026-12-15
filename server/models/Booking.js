import crypto from "crypto";
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      unique: true,
      default: () => `GTH-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    tickets: { type: Number, required: true, min: 1, max: 10 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
