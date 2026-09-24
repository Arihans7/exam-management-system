const Room = require("../models/Room");
const Student = require("../models/Student");
const Exam = require("../models/Exam");
const RoomAllocation = require("../models/RoomAllocation");

// Allocate students to rooms for an exam
const allocateRooms = async (req, res, next) => {
  try {
    const { examId } = req.body;

    if (!examId) {
      return res.status(400).json({
        success: false,
        message: "Exam ID is required",
      });
    }

    // Check exam
    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    // Get active rooms
    const rooms = await Room.find({
      active: true,
    }).sort({
      capacity: -1,
    });

    if (!rooms.length) {
      return res.status(400).json({
        success: false,
        message: "No active rooms available",
      });
    }

    /*
     * Get students.
     *
     * For now we use all students.
     * This keeps the allocation independent
     * of the exact Exam schema.
     */
    const students = await Student.find({
      role: "student",
    }).sort({
      name: 1,
    });

    if (!students.length) {
      return res.status(400).json({
        success: false,
        message: "No students available for allocation",
      });
    }

    const totalCapacity = rooms.reduce(
      (total, room) => total + room.capacity,
      0
    );

    if (totalCapacity < students.length) {
      return res.status(400).json({
        success: false,
        message: "Insufficient room capacity",
        required: students.length,
        available: totalCapacity,
      });
    }

    // Remove previous allocation for this exam
    await RoomAllocation.deleteMany({
      exam: examId,
    });

    const allocations = [];

    let studentIndex = 0;

    for (const room of rooms) {
      if (studentIndex >= students.length) {
        break;
      }

      const roomStudents = students.slice(
        studentIndex,
        studentIndex + room.capacity
      );

      if (!roomStudents.length) {
        break;
      }

      const allocation = await RoomAllocation.create({
        exam: examId,
        room: room._id,
        students: roomStudents.map(
          (student) => student._id
        ),
        allocatedCount: roomStudents.length,
        capacity: room.capacity,
      });

      allocations.push(allocation);

      studentIndex += roomStudents.length;
    }

    const populatedAllocations =
      await RoomAllocation.find({
        exam: examId,
      })
        .populate("room")
        .populate(
          "students",
          "name email academicYear section"
        );

    res.status(201).json({
      success: true,
      message: "Students allocated to rooms successfully",
      exam: examId,
      totalStudents: students.length,
      totalRooms: populatedAllocations.length,
      allocations: populatedAllocations,
    });
  } catch (error) {
    next(error);
  }
};

// Get allocation for an exam
const getRoomAllocations = async (
  req,
  res,
  next
) => {
  try {
    const { examId } = req.params;

    const allocations = await RoomAllocation.find({
      exam: examId,
    })
      .populate("room")
      .populate(
        "students",
        "name email academicYear section"
      );

    res.json({
      success: true,
      count: allocations.length,
      allocations,
    });
  } catch (error) {
    next(error);
  }
};

// Delete allocation for an exam
const deleteRoomAllocations = async (
  req,
  res,
  next
) => {
  try {
    const { examId } = req.params;

    const result = await RoomAllocation.deleteMany({
      exam: examId,
    });

    res.json({
      success: true,
      message: "Room allocation deleted successfully",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  allocateRooms,
  getRoomAllocations,
  deleteRoomAllocations,
};