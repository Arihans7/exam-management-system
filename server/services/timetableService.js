const Exam = require("../models/Exam");
const SeatAssignment = require("../models/SeatAssignment");

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getStudentTimetable = async (student) => {
  const section = String(student.section || "").toUpperCase();

  const exams = await Exam.find({
    academicYear: new RegExp(`^${escapeRegex(student.academicYear)}$`, "i"),
    sections: section,
    status: "scheduled",
  }).sort({ examDate: 1, startTime: 1 });

  const seats = await SeatAssignment.find({
    student: student._id,
    exam: { $in: exams.map((exam) => exam._id) },
  }).populate("room", "roomNumber location");

  const seatByExam = new Map(seats.map((seat) => [String(seat.exam), seat]));

  // `section` is kept for older consumers; `sections` has the full list.
  return exams.map((exam) => {
    const item = exam.toObject();
    item.section = section;

    const seat = seatByExam.get(String(exam._id));
    item.seat = seat
      ? {
          seatNumber: seat.seatNumber,
          roomNumber: seat.room?.roomNumber,
          location: seat.room?.location,
        }
      : null;

    delete item.rooms;
    return item;
  });
};

module.exports = {
  getStudentTimetable,
};
