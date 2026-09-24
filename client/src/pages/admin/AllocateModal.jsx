import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, DoorOpen } from "lucide-react";
import { EmptyState, Modal, Spinner } from "../../components/ui";
import api, { getErrorMessage } from "../../services/api";
import { formatDate, formatTimeRange, sectionsOf } from "../../lib/format";

function AllocateModal({ exam, rooms, students, onClose, onDone }) {
  const activeRooms = rooms.filter((room) => room.active);
  const sections = sectionsOf(exam).map((s) => s.toUpperCase());
  const expected = students.filter(
    (s) =>
      String(s.academicYear).toLowerCase() === exam.academicYear.toLowerCase() &&
      sections.includes(String(s.section).toUpperCase())
  ).length;

  const [selected, setSelected] = useState(() =>
    exam.rooms?.length
      ? exam.rooms.map((r) => r.roomId?._id || r.roomId).filter((id) => activeRooms.some((room) => room._id === id))
      : []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggle = (id) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const capacity = activeRooms
    .filter((room) => selected.includes(room._id))
    .reduce((sum, room) => sum + room.capacity, 0);
  const enough = capacity >= expected;
  const fill = expected ? Math.min(100, (capacity / expected) * 100) : 0;

  const suggest = () => {
    // Fewest rooms first: take the largest rooms until everyone fits.
    const sorted = [...activeRooms].sort((a, b) => b.capacity - a.capacity);
    const picked = [];
    let total = 0;
    for (const room of sorted) {
      if (total >= expected) break;
      picked.push(room._id);
      total += room.capacity;
    }
    setSelected(picked);
  };

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post(`/allocations/exams/${exam._id}/allocate`, { roomIds: selected });
      onDone(`${data.totalStudents} students seated for ${exam.subject}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      size="lg"
      title={`Allocate rooms for ${exam.subject}`}
      description={`${formatDate(exam.examDate)}, ${formatTimeRange(exam.startTime, exam.endTime)}. Seats alternate between sections, so neighbours come from different sections.`}
      onClose={onClose}
      footer={
        activeRooms.length ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={submit}
              disabled={saving || !selected.length || !enough || !expected}
            >
              {saving && <Spinner size="sm" label="Allocating" />}
              Generate seating plan
            </button>
          </>
        ) : null
      }
    >
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {activeRooms.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No active rooms"
          action={
            <Link to="/admin/rooms?new=1" className="btn btn-primary btn-sm">
              Add a room
            </Link>
          }
        >
          Add at least one exam room before generating a seating plan.
        </EmptyState>
      ) : (
        <>
          <div className="capacity">
            <div className="capacity-text">
              <span>
                <strong className="tabular">{capacity}</strong> seats selected for{" "}
                <strong className="tabular">{expected}</strong> students in {exam.academicYear}, sections{" "}
                {sections.join(", ")}
              </span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={suggest} disabled={!expected}>
                Pick rooms for me
              </button>
            </div>
            <div className="meter" aria-hidden="true">
              <span className={enough ? "meter-ok" : ""} style={{ width: `${fill}%` }} />
            </div>
            {!expected && (
              <p className="field-error">
                No students are registered in {exam.academicYear}, sections {sections.join(", ")} yet.
              </p>
            )}
            {expected > 0 && selected.length > 0 && !enough && (
              <p className="field-error">Select {expected - capacity} more seats so everyone fits.</p>
            )}
          </div>

          <ul className="room-picker">
            {activeRooms.map((room) => {
              const on = selected.includes(room._id);
              const order = selected.indexOf(room._id) + 1;
              return (
                <li key={room._id}>
                  <button
                    type="button"
                    className={`room-option ${on ? "is-on" : ""}`}
                    onClick={() => toggle(room._id)}
                    aria-pressed={on}
                  >
                    <span className="room-check">{on ? order || <Check size={14} /> : null}</span>
                    <span className="room-option-text">
                      <strong>{room.roomNumber}</strong>
                      <small>{room.location}</small>
                    </span>
                    <span className="room-option-cap tabular">{room.capacity} seats</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="field-hint">Rooms fill in the order you pick them.</p>
        </>
      )}
    </Modal>
  );
}

export default AllocateModal;
