const mongoose = require("mongoose");

const roomAllocationSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },

    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },

    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
    ],

    allocatedCount: {
      type: Number,
      required: true,
      min: 0,
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

roomAllocationSchema.index(
  { exam: 1, room: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "RoomAllocation",
  roomAllocationSchema
);