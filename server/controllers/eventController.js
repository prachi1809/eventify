import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { asyncHandler, httpError } from "../middleware/error.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, "Event not found");
};

// GET /api/events?search=&category=
export const getEvents = asyncHandler(async (req, res) => {
  const { search, category, upcoming } = req.query;
  const filter = {};

  if (upcoming === "true") filter.date = { $gt: new Date() };

  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: pattern }, { location: pattern }];
  }
  if (category && category !== "All") filter.category = category;

  const events = await Event.find(filter).sort({ date: 1 });
  res.json(events);
});

// GET /api/events/:id
export const getEvent = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const event = await Event.findById(req.params.id);
  if (!event) throw httpError(404, "Event not found");
  res.json(event);
});

// POST /api/events  (admin)
export const createEvent = asyncHandler(async (req, res) => {
  const { title, description, location, date, price, totalSeats, category, imageUrl } = req.body;

  if (new Date(date) <= new Date()) {
    throw httpError(400, "Event date must be in the future");
  }
  if (!Number.isInteger(Number(totalSeats)) || Number(totalSeats) < 1) {
    throw httpError(400, "Total seats must be a whole number of at least 1");
  }

  const event = await Event.create({
    title,
    description,
    location,
    date,
    price,
    totalSeats,
    availableSeats: totalSeats,
    category,
    imageUrl,
    createdBy: req.user._id,
  });

  res.status(201).json(event);
});

// PUT /api/events/:id  (admin)
export const updateEvent = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const event = await Event.findById(req.params.id);
  if (!event) throw httpError(404, "Event not found");

  const { title, description, location, date, price, totalSeats, category, imageUrl } = req.body;

  // Keep the number of already-booked seats when total capacity changes.
  if (totalSeats !== undefined) {
    const booked = event.totalSeats - event.availableSeats;
    if (Number(totalSeats) < booked) {
      throw httpError(400, `${booked} seats are already booked. Total seats cannot be lower than that`);
    }
    event.totalSeats = Number(totalSeats);
    event.availableSeats = Number(totalSeats) - booked;
  }

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (location !== undefined) event.location = location;
  if (date !== undefined) event.date = date;
  if (price !== undefined) event.price = price;
  if (category !== undefined) event.category = category;
  if (imageUrl !== undefined) event.imageUrl = imageUrl;

  const saved = await event.save();
  res.json(saved);
});

// DELETE /api/events/:id  (admin)
export const deleteEvent = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const event = await Event.findById(req.params.id);
  if (!event) throw httpError(404, "Event not found");

  await Booking.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ message: "Event deleted" });
});
