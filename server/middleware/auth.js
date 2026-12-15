import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, httpError } from "./error.js";

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    throw httpError(401, "Please log in to continue");
  }

  const token = header.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) throw httpError(401, "User no longer exists");

  req.user = user;
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  next(httpError(403, "Admin access required"));
};
