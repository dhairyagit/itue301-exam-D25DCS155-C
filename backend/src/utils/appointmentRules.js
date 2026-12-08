const statusProgression = ["booked", "checked-in", "in-consultation", "completed"];

function calculateFee(consultationFee, visitType) {
  return visitType === "video" ? Math.round(consultationFee * 0.8) : consultationFee;
}

function canAdvanceStatus(currentStatus, nextStatus) {
  const currentIndex = statusProgression.indexOf(currentStatus);
  return currentIndex !== -1 && statusProgression[currentIndex + 1] === nextStatus;
}

module.exports = { calculateFee, canAdvanceStatus };
