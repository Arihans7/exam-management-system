const Exam = require("../models/Exam");
const SeatAssignment = require("../models/SeatAssignment");
const RoomAllocation = require("../models/RoomAllocation");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// Accepts `sections` as an array or "A, B" string, and the legacy single `section`.
const parseSections = (body) => {
  const raw = body.sections ?? body.section ?? [];
  const list = Array.isArray(raw) ? raw : String(raw).split(",");
  return [...new Set(list.map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
};

const readExamInput = (body) => ({
  subject: typeof body.subject === "string" ? body.subject.trim() : "",
  academicYear: typeof body.academicYear === "string" ? body.academicYear.trim() : "",
  sections: parseSections(body),
  examDate: body.examDate,
  startTime: body.startTime,
  endTime: body.endTime,
});

const validateExamInput = (input) => {
  const { subject, academicYear, sections, examDate, startTime, endTime } = input;

  if (!subject || !academicYear || !sections.length || !examDate || !startTime || !endTime) {
    return "Subject, academic year, at least one section, date, start and end time are required";
  }
  if (Number.isNaN(new Date(examDate).getTime())) {
    return "Exam date is not a valid date";
  }
  if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    return "Times must use the 24-hour HH:MM format";
  }
  if (endTime <= startTime) {
    return "End time must be after start time";
  }
  return null;
};

const clearAllocations = (examId) =>
  Promise.all([
    SeatAssignment.deleteMany({ exam: examId }),
    RoomAllocation.deleteMany({ exam: examId }),
  ]);

const createExam = async (req, res, next) => {
  try {
    const input = readExamInput(req.body);
    const problem = validateExamInput(input);
    if (problem) return res.status(400).json({ success: false, message: problem });

    const exam = await Exam.create(input);

    res.status(201).json({
      success: true,
      message: "Exam scheduled",
      exam,
    });
  } catch (error) {
    next(error);
  }
};

const getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find()
      .populate("rooms.roomId", "roomNumber location capacity")
      .sort({ examDate: 1, startTime: 1 });

    res.json({ success: true, count: exams.length, exams });
  } catch (error) {
    next(error);
  }
};

const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id).populate(
      "rooms.roomId",
      "roomNumber location capacity"
    );

    if (!exam) {
      return res.status(404).json({ success: false, message: "Exam not found" });
    }

    res.json({ success: true, exam });
  } catch (error) {
    next(error);
  }
};

const updateExam = async (req, res, next) => {
  try {
    const input = readExamInput(req.body);
    const problem = validateExamInput(input);
    if (problem) return res.status(400).json({ success: false, message: problem });

    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ success: false, message: "Exam not found" });
    }

    // If who sits the exam or when it happens changes, the seating plan is stale.
    const scheduleChanged =
      exam.academicYear !== input.academicYear ||
      exam.sections.join(",") !== input.sections.join(",") ||
      exam.examDate.toISOString().slice(0, 10) !== new Date(input.examDate).toISOString().slice(0, 10) ||
      exam.startTime !== input.startTime ||
      exam.endTime !== input.endTime;

    const resetSeating = scheduleChanged && exam.rooms.length > 0;

    Object.assign(exam, input);

    if (resetSeating) {
      await clearAllocations(exam._id);
      exam.rooms = [];
    }

    await exam.save();

    res.json({
      success: true,
      message:
        resetSeating
          ? "Exam updated. Allocate rooms again to rebuild the seating plan."
          : "Exam updated",
      exam,
    });
  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);

    if (!exam) {
      return res.status(404).json({ success: false, message: "Exam not found" });
    }

    await clearAllocations(exam._id);

    res.json({ success: true, message: "Exam deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
};
