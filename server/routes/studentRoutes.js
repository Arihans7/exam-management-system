const express = require("express");

const {
  getMyProfile,
  getMyTimetable,
  listStudents,
  deleteStudent,
} = require("../controllers/studentController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.get("/me/timetable", protect, getMyTimetable);

router.get("/", protect, adminOnly, listStudents);
router.delete("/:id", protect, adminOnly, deleteStudent);

module.exports = router;
