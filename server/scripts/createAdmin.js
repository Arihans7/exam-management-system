/*
 * Create (or reset the password of) an admin account.
 *
 *   npm run create-admin -- "Admin Name" admin@college.edu StrongPass123
 */
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const Student = require("../models/Student");

const [name, rawEmail, password] = process.argv.slice(2);

const main = async () => {
  if (!name || !rawEmail || !password) {
    console.log('Usage: npm run create-admin -- "Admin Name" admin@college.edu password');
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("Password must be at least 6 characters");
    process.exit(1);
  }

  const email = rawEmail.trim().toLowerCase();

  await mongoose.connect(process.env.MONGO_URI);

  const hashed = await bcrypt.hash(password, 10);
  const existing = await Student.findOne({ email });

  if (existing) {
    existing.name = name;
    existing.password = hashed;
    existing.role = "admin";
    existing.academicYear = undefined;
    existing.section = undefined;
    await existing.save();
    console.log(`Updated ${email}: now an admin with the new password.`);
  } else {
    await Student.create({ name, email, password: hashed, role: "admin" });
    console.log(`Created admin ${email}.`);
  }

  await mongoose.disconnect();
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
