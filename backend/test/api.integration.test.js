const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { performance } = require("node:perf_hooks");
const app = require("../src/app");
const User = require("../src/models/User");
const Doctor = require("../src/models/Doctor");
const Appointment = require("../src/models/Appointment");
const doctorCache = require("../src/services/doctorCache");
require("../src/listeners/reminderListener");

const mongoUri = process.env.MONGO_URI;

async function request(baseUrl, path, { token, ...options } = {}) {
  const response = await fetch(`${baseUrl}/api/v1${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

function nextDay() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

test("MediSlot API workflows", { skip: !mongoUri && "Set MONGO_URI to run MongoDB integration tests." }, async (t) => {
  const dbName = `medislot_test_${process.pid}_${Date.now()}`;
  const originalLog = console.log;
  const logs = [];
  let server;
  let baseUrl;
  process.env.JWT_SECRET = `integration-only-${Date.now()}`;
  console.log = (...parts) => { logs.push(parts.join(" ")); };

  try {
    await mongoose.connect(mongoUri, { dbName, serverSelectionTimeoutMS: 5000 });
    await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
    const [doctor] = await Doctor.create([{
      name: "Dr. Test Specialist",
      specialization: "General Medicine",
      consultationFee: 601,
      isAvailable: true
    }]);
    const doctorUser = await User.create({
      name: "Doctor Test",
      email: "doctor-test@medislot.invalid",
      password: await bcrypt.hash("test-password", 4),
      phone: "9876543210",
      role: "doctor"
    });
    const doctorToken = jwt.sign({ id: doctorUser.id, role: "doctor", name: doctorUser.name }, process.env.JWT_SECRET, { expiresIn: "1h" });

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    const registration = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: "Patient Test", email: "PATIENT@MEDISLOT.INVALID", password: "test-password", phone: "1234567890" })
    });
    assert.equal(registration.status, 201);
    assert.equal(registration.body.user.password, undefined);
    const login = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "patient@medislot.invalid", password: "test-password" })
    });
    assert.equal(login.status, 200);
    const patientToken = login.body.token;
    const tokenPayload = jwt.decode(patientToken);
    assert.equal(tokenPayload.exp - tokenPayload.iat, 3600);

    assert.equal((await request(baseUrl, "/appointments/my")).status, 401);
    assert.equal((await request(baseUrl, `/doctors/${doctor.id}`, {
      method: "PATCH", token: patientToken, body: JSON.stringify({ isAvailable: false })
    })).status, 403);

    const cacheTimings = [];
    for (let sample = 0; sample < 3; sample += 1) {
      doctorCache.del("doctors");
      let startedAt = performance.now();
      const miss = await request(baseUrl, "/doctors");
      const missMs = performance.now() - startedAt;
      assert.equal(miss.headers.get("x-cache"), "MISS");
      startedAt = performance.now();
      const hit = await request(baseUrl, "/doctors");
      const hitMs = performance.now() - startedAt;
      assert.equal(hit.headers.get("x-cache"), "HIT");
      cacheTimings.push({ missMs, hitMs });
    }
    const average = (key) => cacheTimings.reduce((sum, item) => sum + item[key], 0) / cacheTimings.length;
    t.diagnostic(`Cache timings (ms; MISS/HIT): ${cacheTimings.map(({ missMs, hitMs }) => `${missMs.toFixed(2)}/${hitMs.toFixed(2)}`).join(", ")}; averages ${average("missMs").toFixed(2)}/${average("hitMs").toFixed(2)}`);
    const unavailable = await request(baseUrl, `/doctors/${doctor.id}`, {
      method: "PATCH", token: doctorToken, body: JSON.stringify({ isAvailable: false })
    });
    assert.equal(unavailable.status, 200);
    const invalidated = await request(baseUrl, "/doctors");
    assert.equal(invalidated.headers.get("x-cache"), "MISS");
    assert.equal(invalidated.body.doctors.find((item) => item._id === doctor.id).isAvailable, false);

    const booking = { doctorId: doctor.id, date: nextDay(), timeSlot: "09:00", visitType: "video", fee: 1 };
    const unavailableBooking = await request(baseUrl, "/appointments", {
      method: "POST", token: patientToken, body: JSON.stringify(booking)
    });
    assert.equal(unavailableBooking.status, 400);
    await request(baseUrl, `/doctors/${doctor.id}`, {
      method: "PATCH", token: doctorToken, body: JSON.stringify({ isAvailable: true })
    });

    const bookingStarted = Date.now();
    const booked = await request(baseUrl, "/appointments", {
      method: "POST", token: patientToken, body: JSON.stringify(booking)
    });
    assert.equal(booked.status, 201);
    assert.equal(booked.body.appointment.fee, 481);
    assert.ok(Date.now() - bookingStarted < 1500, "booking response should not wait for the reminder delay");
    assert.equal(logs.some((line) => line.includes("[REMINDER] start")), true);

    const ownAppointments = await request(baseUrl, "/appointments/my", { token: patientToken });
    assert.equal(ownAppointments.status, 200);
    assert.equal(ownAppointments.body.appointments[0].doctorId.name, doctor.name);
    assert.equal(ownAppointments.body.appointments[0].doctorId.specialization, doctor.specialization);

    const duplicateAttempts = await Promise.all([1, 2].map(() => request(baseUrl, "/appointments", {
      method: "POST", token: patientToken,
      body: JSON.stringify({ ...booking, timeSlot: "10:00", visitType: "in-person" })
    })));
    assert.deepEqual(duplicateAttempts.map((result) => result.status).sort(), [201, 409]);

    assert.equal((await request(baseUrl, `/appointments/${booked.body.appointment._id}/cancel`, {
      method: "PATCH", token: patientToken
    })).status, 200);
    const rebooked = await request(baseUrl, "/appointments", {
      method: "POST", token: patientToken, body: JSON.stringify(booking)
    });
    assert.equal(rebooked.status, 201);

    const appointmentId = rebooked.body.appointment._id;
    assert.equal((await request(baseUrl, `/appointments/${appointmentId}/status`, {
      method: "PATCH", token: doctorToken, body: JSON.stringify({ status: "completed" })
    })).status, 400);
    for (const status of ["checked-in", "in-consultation", "completed"]) {
      assert.equal((await request(baseUrl, `/appointments/${appointmentId}/status`, {
        method: "PATCH", token: doctorToken, body: JSON.stringify({ status })
      })).status, 200);
    }
    assert.equal((await request(baseUrl, `/appointments/${appointmentId}/cancel`, {
      method: "PATCH", token: patientToken
    })).status, 400);

    await new Promise((resolve) => setTimeout(resolve, 2100));
    assert.equal(logs.some((line) => line.includes("[REMINDER] done")), true);
  } finally {
    console.log = originalLog;
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (mongoose.connection.readyState) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    doctorCache.flushAll();
  }
});
