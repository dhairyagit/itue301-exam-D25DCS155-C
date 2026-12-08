import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadDoctors() {
    setLoading(true);
    try {
      const result = await apiRequest("/doctors");
      setDoctors(result.doctors);
    } catch (requestError) {
      if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDoctors(); }, []);

  async function toggleAvailability(doctor) {
    setError("");
    setMessage("");
    setBusyId(doctor._id);
    try {
      await apiRequest(`/doctors/${doctor._id}`, {
        method: "PATCH", token, body: JSON.stringify({ isAvailable: !doctor.isAvailable })
      });
      setDoctors((items) => items.map((item) => item._id === doctor._id ? { ...item, isAvailable: !item.isAvailable } : item));
      setMessage("Doctor availability updated.");
    } catch (requestError) {
      if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="page-shell">
      <div className="page-intro"><p className="eyebrow">CLINIC WORKSPACE</p><h1>Doctor panel</h1><p>Manage which doctors are currently accepting appointments.</p></div>
      {message && <p className="notice-banner" role="status">{message}</p>}
      {error && <p className="form-error inline-error" role="alert">{error}</p>}
      {loading ? <div className="empty-state">Loading clinic availability…</div> : (
        <section className="doctor-list" aria-label="Doctor availability">
          {doctors.map((doctor) => (
            <article className="doctor-row panel" key={doctor._id}>
              <div className="doctor-initials">{doctor.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
              <div className="doctor-row-info"><h2>{doctor.name}</h2><p>{doctor.specialization} <span>·</span> ₹{doctor.consultationFee}</p></div>
              <span className={`availability ${doctor.isAvailable ? "available" : "unavailable"}`}>{doctor.isAvailable ? "Available" : "Unavailable"}</span>
              <button type="button" className="button button-outline" disabled={busyId === doctor._id} onClick={() => toggleAvailability(doctor)}>
                {busyId === doctor._id ? "Saving…" : doctor.isAvailable ? "Mark unavailable" : "Mark available"}
              </button>
            </article>
          ))}
          {!doctors.length && <p className="empty-state">No doctors found.</p>}
        </section>
      )}
    </main>
  );
}
