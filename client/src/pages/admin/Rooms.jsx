import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, DoorOpen, Pencil, Plus, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  PageLoader,
  Spinner,
} from "../../components/ui";
import { useToast } from "../../context/ToastContext";
import { useApi } from "../../lib/useApi";
import api, { getErrorMessage } from "../../services/api";

function RoomForm({ room, onClose, onSaved }) {
  const [form, setForm] = useState({
    roomNumber: room?.roomNumber || "",
    location: room?.location || "",
    capacity: room?.capacity || 30,
    active: room ? room.active : true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!form.roomNumber.trim() || !form.location.trim() || Number(form.capacity) < 1) {
      setError("Enter a room number, location and a capacity of at least 1.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = { ...form, roomNumber: form.roomNumber.trim(), location: form.location.trim(), capacity: Number(form.capacity) };
    try {
      if (room) await api.put(`/rooms/${room._id}`, payload);
      else await api.post("/rooms", payload);
      onSaved(room ? `Room ${payload.roomNumber} updated` : `Room ${payload.roomNumber} added`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      size="sm"
      title={room ? `Edit room ${room.roomNumber}` : "Add a room"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="room-form" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size="sm" label="Saving" />}
            {room ? "Save changes" : "Add room"}
          </button>
        </>
      }
    >
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      <form id="room-form" className="form-stack" onSubmit={submit} noValidate>
        <div className="field-row">
          <Field label="Room number">
            <input value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} placeholder="B-204" />
          </Field>
          <Field label="Seats">
            <input
              type="number"
              min="1"
              max="1000"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Building or location">
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Main block, 2nd floor" />
        </Field>
        <label className="switch">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          <span className="switch-track" aria-hidden="true" />
          <span>
            Available for exams
            <small>Inactive rooms are skipped when allocating seats.</small>
          </span>
        </label>
      </form>
    </Modal>
  );
}

function Rooms() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const { data, loading, error, reload } = useApi(["/rooms"]);
  const [editing, setEditing] = useState(() => (params.get("new") ? {} : null));
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const rooms = data?.[0].rooms || [];
  const active = rooms.filter((room) => room.active);
  const totalSeats = active.reduce((sum, room) => sum + room.capacity, 0);

  const closeForm = () => {
    setEditing(null);
    if (params.size) setParams({}, { replace: true });
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/rooms/${deleting._id}`);
      toast.success(`Room ${deleting.roomNumber} deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader label="Loading rooms" />;

  return (
    <div className="page">
      <PageHeader
        title="Rooms"
        description={
          rooms.length
            ? `${active.length} of ${rooms.length} rooms available, ${totalSeats} seats in total.`
            : "Exam halls and classrooms used for seating plans."
        }
        actions={
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            <Plus size={18} /> Add room
          </button>
        }
      />

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {rooms.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={DoorOpen}
            title="No rooms yet"
            action={
              <button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>
                Add your first room
              </button>
            }
          >
            Add each hall with its seat count. Allocation fills them seat by seat.
          </EmptyState>
        </section>
      ) : (
        <div className="room-grid">
          {rooms.map((room) => (
            <article key={room._id} className={`room-card ${room.active ? "" : "is-inactive"}`}>
              <div className="room-card-top">
                <div>
                  <h3>{room.roomNumber}</h3>
                  <p className="muted">{room.location}</p>
                </div>
                <span className={`status ${room.active ? "status-ok" : "status-off"}`}>
                  {room.active ? "Available" : "Inactive"}
                </span>
              </div>
              <div className="room-dots" aria-hidden="true">
                {Array.from({ length: Math.min(room.capacity, 60) }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
              <div className="room-card-foot">
                <span>
                  <strong className="tabular">{room.capacity}</strong> seats
                </span>
                <span className="row-actions">
                  <button className="icon-button" onClick={() => setEditing(room)} aria-label={`Edit room ${room.roomNumber}`}>
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button icon-danger"
                    onClick={() => setDeleting(room)}
                    aria-label={`Delete room ${room.roomNumber}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <RoomForm
          room={editing._id ? editing : null}
          onClose={closeForm}
          onSaved={(message) => {
            toast.success(message);
            closeForm();
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete room ${deleting?.roomNumber}?`}
        confirmLabel="Delete room"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        The room will be removed permanently. If it's only closed for a while, edit it and turn off
        "Available for exams" instead.
      </ConfirmDialog>
    </div>
  );
}

export default Rooms;
