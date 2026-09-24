import { Link } from "react-router-dom";
import { AlertCircle, ArrowUpRight, CalendarPlus, DoorOpen, Sparkles } from "lucide-react";
import { EmptyState, PageHeader, PageLoader, SectionChips } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../lib/useApi";
import {
  examStatus,
  formatDate,
  formatTimeRange,
  relativeDay,
  sectionsOf,
  toDate,
} from "../../lib/format";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

function Overview() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(["/exams", "/rooms", "/students"]);

  if (loading) return <PageLoader label="Loading overview" />;

  if (error) {
    return (
      <div className="page">
        <PageHeader title="Overview" />
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button className="btn btn-ghost btn-sm" onClick={reload}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const [{ exams }, { rooms }, { students }] = data;

  const upcoming = exams
    .filter((exam) => examStatus(exam) !== "done")
    .sort((a, b) => toDate(a.examDate) - toDate(b.examDate) || a.startTime.localeCompare(b.startTime));
  const needsRooms = upcoming.filter((exam) => !exam.rooms?.length);
  const activeRooms = rooms.filter((room) => room.active);
  const seats = activeRooms.reduce((sum, room) => sum + room.capacity, 0);
  const thisWeek = upcoming.filter((exam) => toDate(exam.examDate) - new Date() < 7 * 86400000);

  const figures = [
    { label: "Exams ahead", value: upcoming.length, note: `${thisWeek.length} in the next 7 days` },
    { label: "Waiting for rooms", value: needsRooms.length, note: needsRooms.length ? "Allocate before exam day" : "All allocated", warn: needsRooms.length > 0 },
    { label: "Students", value: students.length, note: `${new Set(students.map((s) => `${s.academicYear}-${s.section}`)).size} year–section groups` },
    { label: "Seats available", value: seats, note: `${activeRooms.length} active rooms` },
  ];

  return (
    <div className="page">
      <PageHeader
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={formatDate(new Date().toISOString(), { weekday: "long", year: undefined })}
        actions={
          <Link to="/admin/exams?new=1" className="btn btn-primary">
            <CalendarPlus size={18} /> Schedule exam
          </Link>
        }
      />

      <section className="figures" aria-label="Summary">
        {figures.map((figure) => (
          <div key={figure.label} className={`figure ${figure.warn ? "figure-warn" : ""}`}>
            <span className="figure-label">{figure.label}</span>
            <strong className="figure-value">{figure.value}</strong>
            <span className="figure-note">{figure.note}</span>
          </div>
        ))}
      </section>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Coming up</h2>
            <Link to="/admin/exams" className="link-quiet">
              All exams <ArrowUpRight size={16} />
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title="Nothing scheduled yet"
              action={
                <Link to="/admin/exams?new=1" className="btn btn-primary btn-sm">
                  Schedule the first exam
                </Link>
              }
            >
              Exams you schedule appear here in date order.
            </EmptyState>
          ) : (
            <ol className="agenda">
              {upcoming.slice(0, 6).map((exam) => {
                const date = toDate(exam.examDate);
                const allocated = exam.rooms?.length > 0;
                return (
                  <li key={exam._id} className="agenda-item">
                    <span className="agenda-date">
                      <strong>{date.getDate()}</strong>
                      <small>{date.toLocaleDateString("en-IN", { month: "short" })}</small>
                    </span>
                    <span className="agenda-main">
                      <strong>{exam.subject}</strong>
                      <span className="muted">
                        {exam.academicYear} <SectionChips sections={sectionsOf(exam)} />
                      </span>
                    </span>
                    <span className="agenda-meta">
                      <span className="tabular">{formatTimeRange(exam.startTime, exam.endTime)}</span>
                      <small className="muted">{relativeDay(exam.examDate)}</small>
                    </span>
                    <span className={`status ${allocated ? "status-ok" : "status-warn"}`}>
                      {allocated ? "Seated" : "Needs rooms"}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <aside className="panel panel-tint">
          <div className="panel-head">
            <h2>To do</h2>
          </div>
          <ul className="todo">
            {needsRooms.slice(0, 4).map((exam) => (
              <li key={exam._id}>
                <DoorOpen size={18} />
                <span>
                  Allocate rooms for <strong>{exam.subject}</strong>
                  <small>{relativeDay(exam.examDate)}</small>
                </span>
                <Link to={`/admin/exams?allocate=${exam._id}`} className="btn btn-sm btn-ghost">
                  Allocate
                </Link>
              </li>
            ))}
            {activeRooms.length === 0 && (
              <li>
                <DoorOpen size={18} />
                <span>
                  Add exam rooms
                  <small>Seating plans need at least one active room</small>
                </span>
                <Link to="/admin/rooms?new=1" className="btn btn-sm btn-ghost">
                  Add room
                </Link>
              </li>
            )}
            {needsRooms.length === 0 && activeRooms.length > 0 && (
              <li className="todo-done">
                <Sparkles size={18} />
                <span>
                  You're all caught up
                  <small>Every upcoming exam has a seating plan</small>
                </span>
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default Overview;
