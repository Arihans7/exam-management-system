import { useEffect, useMemo, useState } from "react";
import { AlertCircle, LayoutGrid, List, Printer } from "lucide-react";
import { Modal, Spinner } from "../../components/ui";
import api, { getErrorMessage } from "../../services/api";
import { formatDate, formatTimeRange, sectionsOf } from "../../lib/format";

function SeatingModal({ exam, onClose }) {
  const [state, setState] = useState({ loading: true, error: "", assignments: [] });
  const [view, setView] = useState("map");
  const [highlight, setHighlight] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(`/allocations/exams/${exam._id}`)
      .then(({ data }) => active && setState({ loading: false, error: "", assignments: data.assignments }))
      .catch((err) => active && setState({ loading: false, error: getErrorMessage(err), assignments: [] }));
    return () => {
      active = false;
    };
  }, [exam._id]);

  const sections = sectionsOf(exam);

  const rooms = useMemo(() => {
    const byRoom = new Map();
    for (const seat of state.assignments) {
      const key = seat.room?._id || "unknown";
      if (!byRoom.has(key)) byRoom.set(key, { room: seat.room, seats: [] });
      byRoom.get(key).seats.push(seat);
    }
    return [...byRoom.values()];
  }, [state.assignments]);

  const needle = highlight.trim().toLowerCase();
  const matches = (seat) =>
    needle &&
    [seat.student?.name, seat.student?.email].join(" ").toLowerCase().includes(needle);

  return (
    <Modal
      open
      size="xl"
      title={`Seating plan: ${exam.subject}`}
      description={`${formatDate(exam.examDate)}, ${formatTimeRange(exam.startTime, exam.endTime)}`}
      onClose={onClose}
    >
      <div className="seating-tools no-print">
        <div className="tabs">
          <button className={view === "map" ? "active" : ""} onClick={() => setView("map")}>
            <LayoutGrid size={15} /> Room map
          </button>
          <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>
            <List size={15} /> List
          </button>
        </div>
        <input
          type="search"
          className="input-sm"
          placeholder="Find a student"
          value={highlight}
          onChange={(e) => setHighlight(e.target.value)}
          aria-label="Find a student"
        />
        <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>
          <Printer size={16} /> Print
        </button>
      </div>

      <div className="legend">
        {sections.map((section, index) => (
          <span key={section}>
            <i className={`seat-swatch tone-${index % 4}`} /> Section {section}
          </span>
        ))}
      </div>

      {state.loading ? (
        <div className="page-loader">
          <Spinner size="lg" />
        </div>
      ) : state.error ? (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{state.error}</span>
        </div>
      ) : view === "map" ? (
        <div className="seating-rooms printable">
          {rooms.map(({ room, seats }) => (
            <section key={room?._id} className="seat-room">
              <header>
                <strong>{room?.roomNumber}</strong>
                <span className="muted">
                  {room?.location}, {seats.length} of {room?.capacity} seats used
                </span>
              </header>
              <div className="seat-front">Front of room</div>
              <div className="seat-map">
                {Array.from({ length: room?.capacity || seats.length }, (_, i) => {
                  const seat = seats.find((s) => s.seatNumber === i + 1);
                  if (!seat) {
                    return (
                      <span key={i} className="seat seat-empty">
                        {i + 1}
                      </span>
                    );
                  }
                  const tone = Math.max(0, sections.indexOf(String(seat.section).toUpperCase())) % 4;
                  return (
                    <span
                      key={i}
                      className={`seat tone-${tone} ${matches(seat) ? "is-found" : ""}`}
                      title={`Seat ${seat.seatNumber}: ${seat.student?.name} (${seat.section})`}
                    >
                      <b>{seat.seatNumber}</b>
                      <small>{seat.student?.name?.split(" ")[0]}</small>
                    </span>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="table-wrap printable">
          <table className="table table-compact">
            <thead>
              <tr>
                <th>Room</th>
                <th>Seat</th>
                <th>Student</th>
                <th>Section</th>
              </tr>
            </thead>
            <tbody>
              {state.assignments.map((seat) => (
                <tr key={seat._id} className={matches(seat) ? "is-found" : ""}>
                  <td>{seat.room?.roomNumber}</td>
                  <td className="tabular">{seat.seatNumber}</td>
                  <td>
                    <span className="cell-stack">
                      <span>{seat.student?.name}</span>
                      <small className="muted">{seat.student?.email}</small>
                    </span>
                  </td>
                  <td>{seat.section}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

export default SeatingModal;
