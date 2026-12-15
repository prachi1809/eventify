import mongoose from "mongoose";

export const CATEGORIES = [
  "Music",
  "Tech",
  "Sports",
  "Art",
  "Food",
  "Business",
  "Other",
];

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    date: { type: Date, required: [true, "Date is required"] },
    price: { type: Number, required: true, min: [0, "Price cannot be negative"], default: 0 },
    totalSeats: {
      type: Number,
      required: [true, "Total seats is required"],
      min: [1, "There must be at least 1 seat"],
    },
    availableSeats: { type: Number, required: true, min: 0 },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    imageUrl: { type: String, default: "", trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
