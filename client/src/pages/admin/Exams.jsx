import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CalendarPlus,
  DoorOpen,
  LayoutGrid,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  PageLoader,
  SectionChips,
} from "../../components/ui";
import ExamFormModal from "./ExamFormModal";
import AllocateModal from "./AllocateModal";
import SeatingModal from "./SeatingModal";
import { useToast } from "../../context/ToastContext";
import { useApi } from "../../lib/useApi";
import api, { getErrorMessage } from "../../services/api";
import {
  examStatus,
  formatDate,
  formatTimeRange,
  durationLabel,
  relativeDay,
  sectionsOf,
  toDate,
} from "../../lib/format";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "done", label: "Past" },
  { id: "all", label: "All" },
];

function Exams() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const { data, loading, error, reload } = useApi(["/exams", "/rooms", "/students"]);

  const [tab, setTab] = useState("upcoming");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(() => (params.get("new") ? {} : null));
  const [allocatingId, setAllocatingId] = useState(() => params.get("allocate"));
  const [seatingFor, setSeatingFor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const clearParams = () => params.size && setParams({}, { replace: true });

  const exams = useMemo(() => data?.[0].exams || [], [data]);
  const rooms = data?.[1].rooms || [];
  const students = data?.[2].students || [];

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return exams
      .filter((exam) => {
        const status = examStatus(exam);
        if (tab === "upcoming" && status === "done") return false;
        if (tab === "done" && status !== "done") return false;
        if (!text) return true;
        return [exam.subject, exam.academicYear, ...sectionsOf(exam)].join(" ").toLowerCase().includes(text);
      })
      .sort((a, b) => {
        const diff = toDate(a.examDate) - toDate(b.examDate) || a.startTime.localeCompare(b.startTime);
        return tab === "done" ? -diff : diff;
      });
  }, [exams, tab, query]);

  const allocatingExam = exams.find((exam) => exam._id === allocatingId);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/exams/${deleting._id}`);
      toast.success(`${deleting.subject} deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader label="Loading exams" />;

  return (
    <div className="page">
      <PageHeader
        title="Exams"
        description="Schedule papers, then allocate rooms to generate the seating plan."
        actions={
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            <CalendarPlus size={18} /> Schedule exam
          </button>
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

      <section className="panel">
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {TABS.map((item) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={tab === item.id}
                className={tab === item.id ? "active" : ""}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search subject, year or section"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search exams"
            />
          </label>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={CalendarPlus}
            title={query ? "No exams match your search" : tab === "done" ? "No past exams" : "No upcoming exams"}
            action={
              !query && tab !== "done" ? (
                <button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>
                  Schedule exam
                </button>
              ) : null
            }
          >
            {query ? "Try a different subject, year or section." : "Scheduled exams will be listed here."}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Who sits it</th>
                  <th>Seating</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((exam) => {
                  const status = examStatus(exam);
                  const seated = exam.rooms?.reduce((sum, room) => sum + (room.studentsAssigned || 0), 0) || 0;
                  return (
                    <tr key={exam._id} className={status === "done" ? "is-past" : ""}>
                      <td>
                        <strong className="cell-title">{exam.subject}</strong>
                      </td>
                      <td>
                        <span className="cell-stack">
                          <span>{formatDate(exam.examDate)}</span>
                          <small className={status === "today" ? "text-accent" : "muted"}>
                            {relativeDay(exam.examDate)}
                          </small>
                        </span>
                      </td>
                      <td>
                        <span className="cell-stack">
                          <span className="tabular">{formatTimeRange(exam.startTime, exam.endTime)}</span>
                          <small className="muted">{durationLabel(exam.startTime, exam.endTime)}</small>
                        </span>
                      </td>
                      <td>
                        <span className="cell-stack">
                          <span>{exam.academicYear}</span>
                          <SectionChips sections={sectionsOf(exam)} />
                        </span>
                      </td>
                      <td>
                        {exam.rooms?.length ? (
                          <button className="seat-link" onClick={() => setSeatingFor(exam)}>
                            <LayoutGrid size={16} />
                            {seated} seated in {exam.rooms.length} {exam.rooms.length === 1 ? "room" : "rooms"}
                          </button>
                        ) : (
                          <span className="status status-warn">Needs rooms</span>
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          {status !== "done" && (
                            <button
                              className="btn btn-sm btn-ghost"
                              onClick={() => setAllocatingId(exam._id)}
                              title="Allocate rooms and seats"
                            >
                              <DoorOpen size={16} />
                              {exam.rooms?.length ? "Re-allocate" : "Allocate"}
                            </button>
                          )}
                          <button className="icon-button" onClick={() => setEditing(exam)} aria-label={`Edit ${exam.subject}`}>
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-button icon-danger"
                            onClick={() => setDeleting(exam)}
                            aria-label={`Delete ${exam.subject}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <ExamFormModal
          exam={editing._id ? editing : null}
          onClose={() => {
            setEditing(null);
            clearParams();
          }}
          onSaved={(message) => {
            toast.success(message);
            setEditing(null);
            clearParams();
            reload();
          }}
        />
      )}

      {allocatingExam && (
        <AllocateModal
          exam={allocatingExam}
          rooms={rooms}
          students={students}
          onClose={() => {
            setAllocatingId(null);
            clearParams();
          }}
          onDone={(message) => {
            toast.success(message);
            setAllocatingId(null);
            clearParams();
            reload();
          }}
        />
      )}

      {seatingFor && <SeatingModal exam={seatingFor} onClose={() => setSeatingFor(null)} />}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this exam?"
        confirmLabel="Delete exam"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        <strong>{deleting?.subject}</strong> and its seating plan will be removed. Students will no
        longer see it in their timetable.
      </ConfirmDialog>
    </div>
  );
}

export default Exams;
