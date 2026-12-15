import { Router } from "express";
import {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
} from "../controllers/bookingController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, createBooking);
router.get("/mine", protect, getMyBookings);
router.get("/", protect, adminOnly, getAllBookings);
router.get("/:id", protect, getBooking);
router.put("/:id/cancel", protect, cancelBooking);

export default router;
