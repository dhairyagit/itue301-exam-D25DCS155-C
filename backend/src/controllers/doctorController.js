const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const doctorCache = require("../services/doctorCache");
const HttpError = require("../utils/HttpError");

async function listDoctors(req, res) {
  const cached = doctorCache.get("doctors");
  if (cached) {
    res.set("X-Cache", "HIT");
    return res.json({ doctors: cached });
  }
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  doctorCache.set("doctors", doctors);
  res.set("X-Cache", "MISS");
  res.json({ doctors });
}

async function updateAvailability(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, "Doctor id is invalid.");
  if (Object.keys(req.body).length !== 1 || typeof req.body.isAvailable !== "boolean") {
    throw new HttpError(400, "Only the isAvailable boolean field can be updated.");
  }
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id,
    { $set: { isAvailable: req.body.isAvailable } },
    { new: true, runValidators: true }
  );
  if (!doctor) throw new HttpError(404, "Doctor not found.");
  doctorCache.del("doctors");
  res.json({ doctor });
}

module.exports = { listDoctors, updateAvailability };
