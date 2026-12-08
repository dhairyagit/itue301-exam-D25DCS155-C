const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");
const { bookAppointment, myAppointments, cancelAppointment, updateStatus } = require("../controllers/appointmentController");

const router = express.Router();
router.post("/", authGuard, authorize("patient"), validateAppointment, asyncHandler(bookAppointment));
router.get("/my", authGuard, authorize("patient"), asyncHandler(myAppointments));
router.patch("/:id/cancel", authGuard, authorize("patient"), asyncHandler(cancelAppointment));
router.patch("/:id/status", authGuard, authorize("doctor"), asyncHandler(updateStatus));

module.exports = router;
