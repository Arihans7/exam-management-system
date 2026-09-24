import { AlertCircle, CalendarX2, Clock, MapPin, Printer } from "lucide-react";
import { EmptyState, PageHeader, PageLoader, SectionChips } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../lib/useApi";
import {
  durationLabel,
  examStatus,
  formatDate,
  formatTimeRange,
  relativeDay,
  toDate,
} from "../lib/format";

function SeatTicket({ exam, student }) {
  const date = toDate(exam.examDate);
  const seat = exam.seat;

  return (
    <article className="ticket printable" aria-label="Your next exam">
      <div className="ticket-main">
        <span className="ticket-when">{relativeDay(exam.examDate)}</span>
        <h2>{exam.subject}</h2>
        <dl className="ticket-facts">
          <div>
            <dt>Date</dt>
            <dd>{date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd className="tabular">
              {formatTimeRange(exam.startTime, exam.endTime)}
              <small>{durationLabel(exam.startTime, exam.endTime)}</small>
            </dd>
          </div>
          <div>
            <dt>Candidate</dt>
            <dd>
              {student.name}
              <small>
                {student.academicYear}, section {student.section}
              </small>
            </dd>
          </div>
        </dl>
      </div>

      <div className="ticket-stub">
        {seat ? (
          <>
            <span className="stub-label">Seat</span>
            <strong className="stub-seat tabular">{seat.seatNumber}</strong>
            <span className="stub-room">
              Room {seat.roomNumber}
              {seat.location && <small>{seat.location}</small>}
            </span>
          </>
        ) : (
          <>
            <span className="stub-label">Seat</span>
            <strong className="stub-seat stub-pending">TBA</strong>
            <span className="stub-room">
              Not allocated yet
              <small>Check back before the exam</small>
            </span>
          </>
        )}
      </div>
    </article>
  );
}

function StudentDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(["/students/me/timetable"]);

  if (loading) return <PageLoader label="Loading your timetable" />;

  const exams = data?.[0].exams || [];
  const student = data?.[0].student || user;

  const sorted = [...exams].sort(
    (a, b) => toDate(a.examDate) - toDate(b.examDate) || a.startTime.localeCompare(b.startTime)
  );
  const upcoming = sorted.filter((exam) => examStatus(exam) !== "done");
  const past = sorted.filter((exam) => examStatus(exam) === "done").reverse();
  const next = upcoming[0];

  return (
    <div className="page">
      <PageHeader
        title={`Hi, ${student.name?.split(" ")[0] || "there"}`}
        description={
          upcoming.length
            ? `You have ${upcoming.length} ${upcoming.length === 1 ? "exam" : "exams"} coming up.`
            : "No exams coming up right now."
        }
        actions={
          next ? (
            <button className="btn btn-ghost" onClick={() => window.print()}>
              <Printer size={18} /> Print admit card
            </button>
          ) : null
        }
      />

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button className="btn btn-ghost btn-sm" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {next && <SeatTicket exam={next} student={student} />}

      <section className="panel no-print">
        <div className="panel-head">
          <h2>Timetable</h2>
          <span className="muted">
            {student.academicYear}, section {student.section}
          </span>
        </div>

        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarX2} title="No upcoming exams">
            When a teacher schedules a paper for your year and section, it appears here with
            your room and seat.
          </EmptyState>
        ) : (
          <ol className="timeline">
            {upcoming.map((exam) => {
              const date = toDate(exam.examDate);
              const today = examStatus(exam) === "today";
              return (
                <li key={exam._id} className={`timeline-item ${today ? "is-today" : ""}`}>
                  <span className="timeline-date">
                    <strong>{date.getDate()}</strong>
                    <small>{date.toLocaleDateString("en-IN", { month: "short" })}</small>
                  </span>
                  <span className="timeline-body">
                    <strong>{exam.subject}</strong>
                    <span className="timeline-meta">
                      <span>
                        <Clock size={14} /> <span className="tabular">{formatTimeRange(exam.startTime, exam.endTime)}</span>
                      </span>
                      <span>
                        <MapPin size={14} />
                        {exam.seat ? `Room ${exam.seat.roomNumber}, seat ${exam.seat.seatNumber}` : "Room not allocated yet"}
                      </span>
                    </span>
                  </span>
                  <span className="timeline-side">
                    {exam.sections?.length > 1 && <SectionChips sections={exam.sections} />}
                    <small className={today ? "text-accent" : "muted"}>{relativeDay(exam.examDate)}</small>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {past.length > 0 && (
        <details className="panel past-exams no-print">
          <summary>
            <h2>Completed</h2>
            <span className="muted">{past.length}</span>
          </summary>
          <ul className="past-list">
            {past.map((exam) => (
              <li key={exam._id}>
                <span>{exam.subject}</span>
                <span className="muted">{formatDate(exam.examDate)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default StudentDashboard;
