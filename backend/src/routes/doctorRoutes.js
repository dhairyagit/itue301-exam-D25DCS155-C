const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const { listDoctors, updateAvailability } = require("../controllers/doctorController");

const router = express.Router();
router.get("/", asyncHandler(listDoctors));
router.patch("/:id", authGuard, authorize("doctor"), asyncHandler(updateAvailability));

module.exports = router;
