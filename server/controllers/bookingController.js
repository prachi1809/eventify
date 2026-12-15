import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { asyncHandler, httpError } from "../middleware/error.js";

// POST /api/bookings  { eventId, tickets }
export const createBooking = asyncHandler(async (req, res) => {
  const { eventId } = req.body;
  const tickets = Number(req.body.tickets);

  if (!mongoose.isValidObjectId(eventId)) throw httpError(404, "Event not found");
  if (!Number.isInteger(tickets) || tickets < 1 || tickets > 10) {
    throw httpError(400, "You can book between 1 and 10 tickets");
  }

  // Atomically reserve the seats so two people cannot book the last seat together.
  const event = await Event.findOneAndUpdate(
    { _id: eventId, date: { $gt: new Date() }, availableSeats: { $gte: tickets } },
    { $inc: { availableSeats: -tickets } },
    { new: true }
  );

  if (!event) {
    const existing = await Event.findById(eventId);
    if (!existing) throw httpError(404, "Event not found");
    if (existing.date <= new Date()) throw httpError(400, "This event has already taken place");
    throw httpError(400, `Only ${existing.availableSeats} seat(s) left for this event`);
  }

  try {
    const booking = await Booking.create({
      user: req.user._id,
      event: event._id,
      tickets,
      totalPrice: event.price * tickets,
    });
    const populated = await booking.populate("event");
    res.status(201).json(populated);
  } catch (err) {
    // Give the seats back if the booking could not be saved.
    await Event.findByIdAndUpdate(event._id, { $inc: { availableSeats: tickets } });
    throw err;
  }
});

// GET /api/bookings/mine
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("event")
    .sort({ createdAt: -1 });

  // Drop bookings whose event was removed.
  res.json(bookings.filter((b) => b.event));
});

// GET /api/bookings/:id  (owner or admin)
export const getBooking = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, "Booking not found");

  const booking = await Booking.findById(req.params.id)
    .populate("event")
    .populate("user", "name email");
  if (!booking || !booking.event) throw httpError(404, "Booking not found");

  const isOwner = booking.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw httpError(403, "You can only view your own bookings");
  }

  res.json(booking);
});

// PUT /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, "Booking not found");

  const booking = await Booking.findById(req.params.id);
  if (!booking) throw httpError(404, "Booking not found");

  const isOwner = booking.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw httpError(403, "You can only cancel your own bookings");
  }
  if (booking.status === "cancelled") throw httpError(400, "Booking is already cancelled");

  booking.status = "cancelled";
  await booking.save();
  await Event.findByIdAndUpdate(booking.event, { $inc: { availableSeats: booking.tickets } });

  const populated = await booking.populate("event");
  res.json(populated);
});

// GET /api/bookings  (admin)
export const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate("event", "title date")
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json(bookings.filter((b) => b.event && b.user));
});
