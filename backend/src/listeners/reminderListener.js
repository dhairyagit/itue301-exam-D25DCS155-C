const appointmentEvents = require("../events/AppointmentEvents");

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

appointmentEvents.on("appointment-booked", async (details) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${details.appointmentNo}`);
    await wait(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()} ${details.appointmentNo} ${details.doctorName} ${details.date} ${details.timeSlot}`);
  } catch (error) {
    console.error(`[REMINDER] failed ${new Date().toISOString()} ${details.appointmentNo}: ${error.message}`);
  }
});
