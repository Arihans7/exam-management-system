import { useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { Field, Modal, Spinner } from "../../components/ui";
import api, { getErrorMessage } from "../../services/api";
import { durationLabel, sectionsOf, toInputDate } from "../../lib/format";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const fromExam = (exam) =>
  exam
    ? {
        subject: exam.subject,
        academicYear: exam.academicYear,
        sections: sectionsOf(exam),
        examDate: toInputDate(exam.examDate),
        startTime: exam.startTime,
        endTime: exam.endTime,
      }
    : { subject: "", academicYear: "", sections: [], examDate: "", startTime: "10:00", endTime: "13:00" };

function ExamFormModal({ exam, onClose, onSaved }) {
  const [form, setForm] = useState(() => fromExam(exam));
  const [sectionDraft, setSectionDraft] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const addSections = (text) => {
    const next = text
      .split(/[,\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (!next.length) return;
    set("sections", [...new Set([...form.sections, ...next])]);
    setSectionDraft("");
  };

  const validate = () => {
    const found = {};
    if (!form.subject.trim()) found.subject = "Enter the subject";
    if (!form.academicYear.trim()) found.academicYear = "Choose a year";
    if (!form.sections.length && !sectionDraft.trim()) found.sections = "Add at least one section";
    if (!form.examDate) found.examDate = "Pick a date";
    if (!form.startTime) found.startTime = "Required";
    if (!form.endTime) found.endTime = "Required";
    else if (form.startTime && form.endTime <= form.startTime) found.endTime = "Must be after the start";
    return found;
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const pending = sectionDraft
      .split(/[,\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const payload = {
      ...form,
      subject: form.subject.trim(),
      sections: [...new Set([...form.sections, ...pending])],
    };

    setSaving(true);
    setError("");
    try {
      const { data } = exam
        ? await api.put(`/exams/${exam._id}`, payload)
        : await api.post("/exams", payload);
      onSaved(exam ? data.message : `${payload.subject} scheduled`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const duration = form.endTime > form.startTime ? durationLabel(form.startTime, form.endTime) : "";

  return (
    <Modal
      open
      title={exam ? "Edit exam" : "Schedule an exam"}
      description={
        exam?.rooms?.length
          ? "Changing the year, sections, date or time clears the current seating plan."
          : "Students in the chosen year and sections will see it in their timetable."
      }
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="exam-form" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size="sm" label="Saving" />}
            {exam ? "Save changes" : "Schedule exam"}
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

      <form id="exam-form" className="form-grid" onSubmit={submit} noValidate>
        <Field label="Subject" error={errors.subject} wide>
          <input
            value={form.subject}
            onChange={(e) => set("subject", e.target.value)}
            placeholder="Database Management Systems"
          />
        </Field>

        <Field label="Academic year" error={errors.academicYear}>
          <input
            list="year-options"
            value={form.academicYear}
            onChange={(e) => set("academicYear", e.target.value)}
            placeholder="2nd Year"
          />
          <datalist id="year-options">
            {YEARS.map((year) => (
              <option key={year} value={year} />
            ))}
          </datalist>
        </Field>

        <Field label="Sections" error={errors.sections} hint="Type a section and press Enter. Add several for a combined paper.">
          <span className="tag-input">
            {form.sections.map((section) => (
              <span key={section} className="chip chip-removable">
                {section}
                <button
                  type="button"
                  onClick={() => set("sections", form.sections.filter((s) => s !== section))}
                  aria-label={`Remove section ${section}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <input
              value={sectionDraft}
              onChange={(e) => setSectionDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addSections(sectionDraft);
                } else if (e.key === "Backspace" && !sectionDraft && form.sections.length) {
                  set("sections", form.sections.slice(0, -1));
                }
              }}
              onBlur={() => addSections(sectionDraft)}
              placeholder={form.sections.length ? "" : "A, B"}
              className="uppercase"
              aria-label="Add section"
            />
          </span>
        </Field>

        <Field label="Date" error={errors.examDate}>
          <input type="date" value={form.examDate} onChange={(e) => set("examDate", e.target.value)} />
        </Field>

        <div className="field-row">
          <Field label="Starts" error={errors.startTime}>
            <input type="time" value={form.startTime} onChange={(e) => set("startTime", e.target.value)} />
          </Field>
          <Field label="Ends" error={errors.endTime} hint={duration || undefined}>
            <input type="time" value={form.endTime} onChange={(e) => set("endTime", e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export default ExamFormModal;
