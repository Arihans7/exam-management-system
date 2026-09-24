import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  DoorOpen,
  LayoutGrid,
  LogOut,
  Menu,
  Ticket,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { initials } from "../lib/format";

const NAV = {
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutGrid, end: true },
    { to: "/admin/exams", label: "Exams", icon: CalendarDays },
    { to: "/admin/rooms", label: "Rooms", icon: DoorOpen },
    { to: "/admin/students", label: "Students", icon: Users },
  ],
  student: [{ to: "/student", label: "My exams", icon: Ticket, end: true }],
};

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} className={i === 4 ? "on" : ""} />
        ))}
      </span>
      <span className="logo-word">ExamFlow</span>
    </span>
  );
}

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const items = NAV[user.role] || [];
  const subtitle =
    user.role === "admin" ? "Teacher" : `${user.academicYear}, section ${user.section}`;

  return (
    <div className={`shell ${menuOpen ? "menu-open" : ""}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="mobile-bar">
        <Logo />
        <button
          type="button"
          className="icon-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <aside className="sidebar">
        <div className="sidebar-top">
          <Logo />
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link" onClick={() => setMenuOpen(false)}>
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <span className="avatar">{initials(user.name)}</span>
          <span className="sidebar-user-text">
            <strong>{user.name}</strong>
            <small>{subtitle}</small>
          </span>
          <button type="button" className="icon-button signout" onClick={signOut} aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />

      <main id="main" className="main">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
