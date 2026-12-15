// Wraps async route handlers so thrown errors reach the error handler.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Creates an error that carries an HTTP status code.
export const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

export const notFound = (req, res, next) => {
  next(httpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (err.code === 11000) {
    status = 400;
    message = "That email is already registered";
  } else if (err.name === "CastError") {
    status = 404;
    message = "Resource not found";
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Session expired. Please log in again";
  }

  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
