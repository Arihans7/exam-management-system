const mongoose = require("mongoose");

const isStudent = function () {
  return this.role === "student";
};

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Only students belong to a year/section; admins don't.
    academicYear: {
      type: String,
      required: [isStudent, "Academic year is required"],
      trim: true,
    },

    section: {
      type: String,
      required: [isStudent, "Section is required"],
      trim: true,
      uppercase: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Student", studentSchema);
