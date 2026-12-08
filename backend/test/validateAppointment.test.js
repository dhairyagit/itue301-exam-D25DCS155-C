const test = require("node:test");
const assert = require("node:assert/strict");
const validateAppointment = require("../src/middleware/validateAppointment");

const doctorId = "507f1f77bcf86cd799439011";

function validate(body) {
  const req = { body };
  let error;
  validateAppointment(req, {}, (nextError) => { error = nextError; });
  return { req, error };
}

function futureDate() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

test("accepts a valid booking date and normalizes it to UTC midnight", () => {
  const { req, error } = validate({ doctorId, date: futureDate(), timeSlot: "09:30" });
  assert.equal(error, undefined);
  assert.equal(req.appointmentInput.date.toISOString().slice(11), "00:00:00.000Z");
  assert.equal(req.appointmentInput.visitType, "in-person");
});

test("rejects malformed, past and impossible dates and unsupported slots", () => {
  const valid = { doctorId, date: futureDate(), timeSlot: "09:00" };
  assert.ok(validate({ ...valid, date: "2026-02-31" }).error);
  assert.ok(validate({ ...valid, date: "2000-01-01" }).error);
  assert.ok(validate({ ...valid, timeSlot: "13:00" }).error);
  assert.ok(validate({ ...valid, visitType: "telephone" }).error);
});
