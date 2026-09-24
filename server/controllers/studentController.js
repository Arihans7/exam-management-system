const Student = require("../models/Student");
const SeatAssignment = require("../models/SeatAssignment");
const { getStudentTimetable } = require("../services/timetableService");

// Logged-in student profile
const getMyProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user._id).select("-password");

    if (!student) {
      return res.status(404).json({ success: false, message: "Profile not found" });
    }

    res.json({ success: true, student });
  } catch (error) {
    next(error);
  }
};

// Logged-in student's timetable, including room and seat once allocated
const getMyTimetable = async (req, res, next) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students have a personal timetable",
      });
    }

    const exams = await getStudentTimetable(req.user);

    res.json({
      success: true,
      student: {
        name: req.user.name,
        email: req.user.email,
        academicYear: req.user.academicYear,
        section: req.user.section,
      },
      count: exams.length,
      exams,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: list students, optionally filtered by year, section or search text
const listStudents = async (req, res, next) => {
  try {
    const filter = { role: "student" };
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.section) filter.section = String(req.query.section).toUpperCase();

    const students = await Student.find(filter)
      .select("-password")
      .sort({ academicYear: 1, section: 1, name: 1 });

    res.json({ success: true, count: students.length, students });
  } catch (error) {
    next(error);
  }
};

// Admin: remove a student account and their seat assignments
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findOneAndDelete({ _id: req.params.id, role: "student" });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    await SeatAssignment.deleteMany({ student: student._id });

    res.json({ success: true, message: "Student removed" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  getMyTimetable,
  listStudents,
  deleteStudent,
};
