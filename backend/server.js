require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");
const Doctor = require("./src/models/Doctor");
require("./src/listeners/reminderListener");

const seedDoctors = [
  { name: "Dr. Ananya Shah", specialization: "General Medicine", consultationFee: 500, isAvailable: true },
  { name: "Dr. Rohan Mehta", specialization: "Dermatology", consultationFee: 800, isAvailable: true },
  { name: "Dr. Mira Desai", specialization: "Pediatrics", consultationFee: 650, isAvailable: false }
];

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error("MONGO_URI and JWT_SECRET must be set in backend/.env.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor of seedDoctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true });
  }
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`MediSlot API listening on port ${port}`));
}

start().catch((error) => {
  console.error(`MediSlot startup failed: ${error.message}`);
  process.exitCode = 1;
});
