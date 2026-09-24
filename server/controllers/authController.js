const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  academicYear: user.academicYear,
  section: user.section,
  role: user.role,
});

const clean = (value) => (typeof value === "string" ? value.trim() : "");

// Register a student or a teacher (teachers use the "admin" role).
const register = async (req, res, next) => {
  try {
    const name = clean(req.body.name);
    const email = clean(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const academicYear = clean(req.body.academicYear);
    const section = clean(req.body.section).toUpperCase();
    const role = req.body.role === "admin" ? "admin" : "student";

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      });
    }

    if (role === "student" && (!academicYear || !section)) {
      return res.status(400).json({
        success: false,
        message: "Academic year and section are required for students",
      });
    }

    const existingUser = await Student.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Sign in instead.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await Student.create({
      name,
      email,
      password: hashedPassword,
      academicYear: role === "student" ? academicYear : undefined,
      section: role === "student" ? section : undefined,
      role,
    });

    res.status(201).json({
      success: true,
      message: "Account created",
      token: generateToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const email = clean(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await Student.findOne({ email });
    const passwordMatch = user ? await bcrypt.compare(password, user.password) : false;

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect",
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      token: generateToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const me = (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
};

module.exports = {
  register,
  login,
  me,
};
