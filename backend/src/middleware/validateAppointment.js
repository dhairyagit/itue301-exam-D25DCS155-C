const mongoose = require("mongoose");
const HttpError = require("../utils/HttpError");

const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) return next(new HttpError(400, "A valid doctorId is required."));
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return next(new HttpError(400, "Date must use YYYY-MM-DD format."));
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) return next(new HttpError(400, "Appointment date is invalid."));
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (parsedDate < today) return next(new HttpError(400, "Appointments cannot be booked in the past."));
  if (!timeSlots.includes(timeSlot)) return next(new HttpError(400, "Choose a valid appointment time slot."));
  if (visitType !== undefined && !["in-person", "video"].includes(visitType)) return next(new HttpError(400, "Visit type must be in-person or video."));
  req.appointmentInput = { doctorId, date: parsedDate, timeSlot, visitType: visitType || "in-person" };
  next();
};
