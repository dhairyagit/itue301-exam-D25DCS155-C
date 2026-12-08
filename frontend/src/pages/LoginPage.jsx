import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [registerMode, setRegisterMode] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (registerMode) await register(form);
      const session = await login({ email: form.email, password: form.password });
      const destination = location.state?.from?.pathname || (session.role === "doctor" ? "/doctor" : "/book");
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <p className="eyebrow eyebrow-light">CARE, ON YOUR TIME</p>
        <h1>Good care<br />starts with<br /><em>a simple visit.</em></h1>
        <p className="story-copy">Find the right doctor, choose a time that works, and keep every appointment in one calm, clear place.</p>
        <div className="story-note"><span className="note-line" /> A little more ease in your healthcare.</div>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-form-heading">
          <span className="form-kicker">WELCOME TO MEDISLOT</span>
          <h2>{registerMode ? "Create your account" : "Welcome back"}</h2>
          <p>{registerMode ? "Your next appointment is just a few steps away." : "Sign in to manage your care and appointments."}</p>
        </div>
        <form className="form-stack" onSubmit={submit}>
          {registerMode && (
            <>
              <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required /></label>
              <label>Phone number<input name="phone" value={form.phone} onChange={update} inputMode="numeric" pattern="[0-9]{10}" maxLength="10" required /></label>
            </>
          )}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={registerMode ? "new-password" : "current-password"} minLength="6" required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary button-wide" disabled={busy}>
            {busy ? "Please wait…" : registerMode ? "Create account" : "Sign in"} <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="auth-switch">
          {registerMode ? "Already have an account?" : "New to MediSlot?"}{" "}
          <button type="button" onClick={() => { setError(""); setRegisterMode(!registerMode); }}>
            {registerMode ? "Sign in" : "Create an account"}
          </button>
        </p>
        <Link className="quiet-link" to="/">Return to home</Link>
      </section>
    </main>
  );
}
