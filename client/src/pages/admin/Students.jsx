import { useMemo, useState } from "react";
import { AlertCircle, Search, Trash2, Users } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeader, PageLoader } from "../../components/ui";
import { useToast } from "../../context/ToastContext";
import { useApi } from "../../lib/useApi";
import api, { getErrorMessage } from "../../services/api";
import { initials } from "../../lib/format";

function Students() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(["/students"]);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [section, setSection] = useState("");
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const students = useMemo(() => data?.[0].students || [], [data]);
  const years = [...new Set(students.map((s) => s.academicYear))].sort();
  const sections = [...new Set(students.map((s) => s.section))].sort();

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return students.filter(
      (s) =>
        (!year || s.academicYear === year) &&
        (!section || s.section === section) &&
        (!text || `${s.name} ${s.email}`.toLowerCase().includes(text))
    );
  }, [students, query, year, section]);

  const confirmRemove = async () => {
    setBusy(true);
    try {
      await api.delete(`/students/${removing._id}`);
      toast.success(`${removing.name} removed`);
      setRemoving(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader label="Loading students" />;

  return (
    <div className="page">
      <PageHeader
        title="Students"
        description="Students create their own accounts. Their year and section decide which exams they see."
      />

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="panel">
        <div className="toolbar">
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search by name or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search students"
            />
          </label>
          <div className="filters">
            <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year">
              <option value="">All years</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
            <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Filter by section">
              <option value="">All sections</option>
              {sections.map((s) => (
                <option key={s} value={s}>
                  Section {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={Users} title={students.length ? "No students match" : "No students yet"}>
            {students.length
              ? "Clear the filters or try another name."
              : "Share the sign-up page with students so they can register."}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Year</th>
                  <th>Section</th>
                  <th>Joined</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <span className="person">
                        <span className="avatar avatar-sm">{initials(student.name)}</span>
                        <span className="cell-stack">
                          <strong className="cell-title">{student.name}</strong>
                          <small className="muted">{student.email}</small>
                        </span>
                      </span>
                    </td>
                    <td>{student.academicYear}</td>
                    <td>
                      <span className="chip">{student.section}</span>
                    </td>
                    <td className="muted">
                      {new Date(student.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button icon-danger"
                          onClick={() => setRemoving(student)}
                          aria-label={`Remove ${student.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="table-foot muted">
              Showing {visible.length} of {students.length} students
            </p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(removing)}
        title={`Remove ${removing?.name}?`}
        confirmLabel="Remove student"
        busy={busy}
        onConfirm={confirmRemove}
        onClose={() => setRemoving(null)}
      >
        Their account and any assigned seats will be deleted. They can register again later.
      </ConfirmDialog>
    </div>
  );
}

export default Students;
