import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { apiRequest } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [visitFilter, setVisitFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/appointments/my", { token });
      setAppointments(result.appointments);
    } catch (requestError) {
      if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  async function cancelAppointment(id) {
    setNotice("");
    setError("");
    try {
      await apiRequest(`/appointments/${id}/cancel`, { method: "PATCH", token });
      setAppointments((items) => items.map((item) => item._id === id ? { ...item, status: "cancelled" } : item));
      setNotice("Appointment cancelled. Its time slot is available again.");
    } catch (requestError) {
      if (requestError.status === 401) { logout(); navigate("/login", { replace: true }); return; }
      setError(requestError.message);
    }
  }

  const visible = appointments.filter((appointment) =>
    (statusFilter === "all" || appointment.status === statusFilter) &&
    (visitFilter === "all" || appointment.visitType === visitFilter)
  );

  return (
    <main className="page-shell">
      <div className="page-intro intro-row">
        <div><p className="eyebrow">YOUR VISIT HISTORY</p><h1>My appointments</h1><p>Everything you’ve booked, all in one place.</p></div>
        <button type="button" className="button button-outline" onClick={() => navigate("/book")}>Book a visit <span aria-hidden="true">→</span></button>
      </div>
      {notice && <p className="notice-banner" role="status">{notice}</p>}
      {error && <p className="form-error inline-error" role="alert">{error}</p>}
      <div className="filter-row">
        <label>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option><option value="booked">Booked</option><option value="checked-in">Checked in</option><option value="in-consultation">In consultation</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>Visit type
          <select value={visitFilter} onChange={(event) => setVisitFilter(event.target.value)}>
            <option value="all">All visit types</option><option value="in-person">In person</option><option value="video">Video</option>
          </select>
        </label>
        <span className="appointment-count">{visible.length} {visible.length === 1 ? "appointment" : "appointments"}</span>
      </div>
      {loading ? <div className="empty-state"><span className="loading-mark" />Loading your appointments…</div>
        : error && !appointments.length ? null
          : !appointments.length ? <div className="empty-state"><span className="empty-icon">+</span><h2>No visits booked yet</h2><p>When you book a visit, you’ll find it here.</p><button className="button button-primary" onClick={() => navigate("/book")}>Find a time</button></div>
            : !visible.length ? <div className="empty-state compact-empty">No appointments match these filters.</div>
              : <div className="appointment-list">{visible.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointmentNo={appointment.appointmentNo}
                  doctorName={appointment.doctorId?.name}
                  date={appointment.date}
                  timeSlot={appointment.timeSlot}
                  visitType={appointment.visitType}
                  status={appointment.status}
                  fee={appointment.fee}
                  onCancel={() => cancelAppointment(appointment._id)}
                />
              ))}</div>}
    </main>
  );
}
