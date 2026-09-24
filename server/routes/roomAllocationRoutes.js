const express = require("express");

const {
  allocateRooms,
  getRoomAllocations,
  deleteRoomAllocations,
} = require("../controllers/roomAllocationController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Generate room allocation
router.post(
  "/",
  protect,
  adminOnly,
  allocateRooms
);

// Get allocation for an exam
router.get(
  "/:examId",
  protect,
  adminOnly,
  getRoomAllocations
);

// Delete allocation for an exam
router.delete(
  "/:examId",
  protect,
  adminOnly,
  deleteRoomAllocations
);

module.exports = router;