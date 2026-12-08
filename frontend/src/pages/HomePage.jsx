import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function HomePage() {
  const { user, role } = useAuth();
  const destination = !user ? "/login" : role === "doctor" ? "/doctor" : "/book";
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">A BETTER WAY TO SEE YOUR DOCTOR</p>
          <h1>Your health deserves<br />a little <em>less hassle.</em></h1>
          <p className="hero-description">Book a clinic or video visit in minutes. Choose your doctor, find a time, and stay on top of your care—all in one place.</p>
          <Link className="button button-primary" to={destination}>Book an appointment <span aria-hidden="true">→</span></Link>
          <p className="hero-footnote">Thoughtful care, made easier.</p>
        </div>
        <div className="hero-art" aria-label="Illustration of a patient booking a clinic appointment" role="img">
          <div className="art-sun" />
          <div className="art-card">
            <div className="art-card-top"><span className="art-dot" /> MADE FOR YOUR ROUTINE</div>
            <div className="art-doctor"><span className="doctor-avatar">Dr</span><div><strong>Care that fits</strong><small>Clinic or video visit</small></div></div>
            <div className="art-rule" />
            <div className="art-calendar"><span>YOUR CARE</span><strong>On your time</strong><span>YOUR WAY</span></div>
            <div className="art-confirmed"><span>✓</span> Compare times. Choose yours.</div>
          </div>
          <div className="art-plant"><i /><i /><i /><b /></div>
        </div>
      </section>
      <section className="home-values">
        <div><span className="value-number">01</span><h2>Choose your doctor</h2><p>Browse available clinic specialists and pick the right fit.</p></div>
        <div><span className="value-number">02</span><h2>Pick a time</h2><p>See clear appointment slots and book at your convenience.</p></div>
        <div><span className="value-number">03</span><h2>Stay in control</h2><p>Keep visit details close and manage your bookings with ease.</p></div>
      </section>
    </main>
  );
}
