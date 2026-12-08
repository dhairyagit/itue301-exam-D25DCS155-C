const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/AppointmentEvents");
const HttpError = require("../utils/HttpError");
const { calculateFee, canAdvanceStatus } = require("../utils/appointmentRules");

async function bookAppointment(req, res) {
  const input = req.appointmentInput;
  const doctor = await Doctor.findById(input.doctorId);
  if (!doctor) throw new HttpError(400, "The selected doctor does not exist.");
  if (!doctor.isAvailable) throw new HttpError(400, "The selected doctor is not currently available.");

  const appointment = await Appointment.create({
    appointmentNo: `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
    patientId: req.user.id,
    doctorId: doctor._id,
    date: input.date,
    timeSlot: input.timeSlot,
    visitType: input.visitType,
    fee: calculateFee(doctor.consultationFee, input.visitType)
  });

  appointmentEvents.emit("appointment-booked", {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date.toISOString().slice(0, 10),
    timeSlot: appointment.timeSlot
  });
  res.status(201).json({ appointment });
}

async function myAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate("doctorId", "name specialization")
    .sort({ date: -1, timeSlot: 1 });
  res.json({ appointments });
}

async function cancelAppointment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Appointment id is invalid.");
  const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });
  if (!appointment) throw new HttpError(404, "Appointment not found.");
  if (appointment.status !== "booked") throw new HttpError(400, "Only booked appointments can be cancelled.");
  appointment.status = "cancelled";
  await appointment.save();
  res.json({ message: "Appointment cancelled.", appointment });
}

async function updateStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Appointment id is invalid.");
  const { status } = req.body;
  if (!["booked", "checked-in", "in-consultation", "completed"].includes(status)) {
    throw new HttpError(400, "Appointment status is invalid.");
  }
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new HttpError(404, "Appointment not found.");
  if (!canAdvanceStatus(appointment.status, status)) {
    throw new HttpError(400, "Appointment status must move forward one step at a time.");
  }
  appointment.status = status;
  await appointment.save();
  res.json({ appointment });
}

module.exports = { bookAppointment, myAppointments, cancelAppointment, updateStatus };
