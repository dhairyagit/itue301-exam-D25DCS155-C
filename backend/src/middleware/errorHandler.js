module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = error.status || 500;
  let message = status >= 500 ? "An unexpected server error occurred." : error.message;
  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(" ");
  } else if (error.name === "CastError") {
    status = 400;
    message = "A supplied identifier or value is invalid.";
  } else if (error.code === 11000) {
    status = 409;
    message = error.keyPattern && error.keyPattern.doctorId
      ? "This doctor and time slot is already booked."
      : "A record with that value already exists.";
  }

  if (status >= 500) console.error(`[ERROR] ${error.message}`);
  res.status(status).json({ message });
};
