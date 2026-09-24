// Exam dates are stored as UTC midnight; read them back as calendar dates.
export const toDate = (value) => {
  const iso = String(value || "").slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return y ? new Date(y, m - 1, d) : new Date(value);
};

export const toInputDate = (value) => String(value || "").slice(0, 10);

export const formatDate = (value, options) =>
  toDate(value).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });

export const formatTime = (time) => {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
};

export const formatTimeRange = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

export const durationLabel = (start, end) => {
  if (!start || !end) return "";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const minutes = eh * 60 + em - (sh * 60 + sm);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
};

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const examStatus = (exam) => {
  const day = toDate(exam.examDate).getTime();
  const today = startOfToday().getTime();
  if (day < today) return "done";
  if (day === today) return "today";
  return "upcoming";
};

export const daysUntil = (value) =>
  Math.round((toDate(value).getTime() - startOfToday().getTime()) / 86400000);

export const relativeDay = (value) => {
  const days = daysUntil(value);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
};

export const sectionsOf = (exam) =>
  exam.sections?.length ? exam.sections : exam.section ? [exam.section] : [];

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
