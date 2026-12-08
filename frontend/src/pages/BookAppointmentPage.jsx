import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

function localDateString(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: "", date: "", timeSlot: "", visitType: "in-person" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const fee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return form.visitType === "video" ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee;
  }, [selectedDoctor, form.visitType]);

  useEffect(() => {
    let active = true;
    apiRequest("/doctors")
      .then((result) => { if (active) setDoctors(result.doctors.filter((doctor) => doctor.isAvailable)); })
      .catch((requestError) => {
        if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
        if (active) setError(requestError.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [logout, navigate]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiRequest("/appointments", { method: "POST", token, body: JSON.stringify(form) });
      navigate("/my-appointments", { state: { notice: "Your appointment is booked." } });
    } catch (requestError) {
      if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-intro">
        <p className="eyebrow">YOUR CARE, YOUR CHOICE</p>
        <h1>Book an appointment</h1>
        <p>A few details, and you’re all set.</p>
      </div>
      <div className="booking-layout">
        <form className="booking-form panel" onSubmit={submit}>
          {loading ? <p className="loading-state">Finding available doctors…</p> : error && doctors.length === 0 ? <p className="form-error" role="alert">{error}</p> : (
            <>
              <label>Choose a doctor
                <select name="doctorId" value={form.doctorId} onChange={update} required>
                  <option value="">Select a specialist</option>
                  {doctors.map((doctor) => <option value={doctor._id} key={doctor._id}>{doctor.name} · {doctor.specialization}</option>)}
                </select>
                {!doctors.length && <small className="field-note">No doctors are available right now.</small>}
              </label>
              <label>Appointment date<input type="date" name="date" min={localDateString(new Date())} value={form.date} onChange={update} required /></label>
              <label>Time slot
                <select name="timeSlot" value={form.timeSlot} onChange={update} required>
                  <option value="">Choose a time</option>
                  {timeSlots.map((slot) => <option value={slot} key={slot}>{slot}</option>)}
                </select>
              </label>
              <fieldset className="visit-options">
                <legend>How would you like to visit?</legend>
                <label className={`visit-option ${form.visitType === "in-person" ? "selected" : ""}`}>
                  <input type="radio" name="visitType" value="in-person" checked={form.visitType === "in-person"} onChange={update} />
                  <span><strong>In person</strong><small>At the clinic</small></span><b>100%</b>
                </label>
                <label className={`visit-option ${form.visitType === "video" ? "selected" : ""}`}>
                  <input type="radio" name="visitType" value="video" checked={form.visitType === "video"} onChange={update} />
                  <span><strong>Video visit</strong><small>From wherever you are</small></span><b>20% less</b>
                </label>
              </fieldset>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="button button-primary button-wide" disabled={busy || !doctors.length}>
                {busy ? "Booking…" : "Confirm appointment"} <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </form>
        <aside className="booking-summary">
          <div className="summary-top"><span className="summary-icon">+</span><span>YOUR VISIT SUMMARY</span></div>
          {selectedDoctor ? (
            <>
              <h2>{selectedDoctor.name}</h2><p className="summary-specialty">{selectedDoctor.specialization}</p>
              <div className="summary-line"><span>Date</span><strong>{form.date || "Choose a date"}</strong></div>
              <div className="summary-line"><span>Time</span><strong>{form.timeSlot || "Choose a time"}</strong></div>
              <div className="summary-line"><span>Visit type</span><strong>{form.visitType === "video" ? "Video visit" : "In person"}</strong></div>
              <div className="summary-total"><span>Payable fee</span><strong>₹{fee}</strong></div>
              {form.visitType === "video" && <p className="savings-note">Video visit fee includes a 20% saving.</p>}
            </>
          ) : <p className="summary-empty">Select an available doctor to see your visit details and fee.</p>}
          <p className="summary-help">Need a different time? You can change or cancel a booked visit from My appointments.</p>
        </aside>
      </div>
    </main>
  );
}
