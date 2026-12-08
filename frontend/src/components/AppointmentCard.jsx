const statusLabels = {
  booked: "Booked",
  "checked-in": "Checked in",
  "in-consultation": "In consultation",
  completed: "Completed",
  cancelled: "Cancelled"
};

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  const dateOnly = typeof date === "string" ? date.slice(0, 10) : "";
  const parsedDate = new Date(`${dateOnly}T00:00:00`);
  const readableDate = Number.isNaN(parsedDate.getTime())
    ? "Date unavailable"
    : parsedDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  return (
    <article className="appointment-card">
      <div className="appointment-main">
        <div className="appointment-heading">
          <div>
            <p className="eyebrow">{appointmentNo}</p>
            <h3>{doctorName || "Clinic doctor"}</h3>
          </div>
          <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
        </div>
        <div className="appointment-details">
          <span><span className="detail-label">Date</span>{readableDate}</span>
          <span><span className="detail-label">Time</span>{timeSlot}</span>
          <span><span className="detail-label">Visit</span>{visitType === "video" ? <span className="video-tag">VIDEO</span> : "In person"}</span>
          <span><span className="detail-label">Fee</span>₹{fee}</span>
        </div>
      </div>
      {status === "booked" && (
        <button type="button" className="button button-outline cancel-button" onClick={onCancel}>Cancel visit</button>
      )}
    </article>
  );
}
