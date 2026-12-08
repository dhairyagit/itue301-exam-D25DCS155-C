import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="MediSlot home">
        <span className="brand-mark">+</span>
        <span>Medi<span className="brand-light">Slot</span></span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        {user ? (
          <>
            {role === "patient" && <NavLink to="/book">Book a visit</NavLink>}
            {role === "patient" && <NavLink to="/my-appointments">My appointments</NavLink>}
            {role === "doctor" && <NavLink to="/doctor">Doctor panel</NavLink>}
            <span className="nav-greeting">Hello, {user.name?.split(" ")[0]}</span>
            <button type="button" className="nav-logout" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <NavLink to="/login" className="nav-login">Patient sign in <span aria-hidden="true">→</span></NavLink>
        )}
      </nav>
    </header>
  );
}
