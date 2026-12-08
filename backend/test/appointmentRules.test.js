const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateFee, canAdvanceStatus } = require("../src/utils/appointmentRules");

test("video visits use 80 percent of consultation fee rounded to nearest rupee", () => {
  assert.equal(calculateFee(650, "in-person"), 650);
  assert.equal(calculateFee(601, "video"), 481);
});

test("appointment status advances only one step in the required direction", () => {
  assert.equal(canAdvanceStatus("booked", "checked-in"), true);
  assert.equal(canAdvanceStatus("checked-in", "in-consultation"), true);
  assert.equal(canAdvanceStatus("in-consultation", "completed"), true);
  assert.equal(canAdvanceStatus("booked", "in-consultation"), false);
  assert.equal(canAdvanceStatus("completed", "checked-in"), false);
  assert.equal(canAdvanceStatus("cancelled", "completed"), false);
});
