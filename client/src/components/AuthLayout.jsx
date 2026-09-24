import HallMotif from "./HallMotif";
import { Logo } from "./AppLayout";

function AuthLayout({ children }) {
  return (
    <div className="auth">
      <aside className="auth-art">
        <Logo />
        <div className="auth-art-body">
          <HallMotif />
          <h2 className="auth-tagline">Every exam, every room, every seat in one place.</h2>
          <p className="auth-sub">
            Teachers schedule papers and build seating plans. Students see their
            timetable, room and seat number the moment they're allocated.
          </p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-mobile-logo">
          <Logo />
        </div>
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}

export default AuthLayout;
