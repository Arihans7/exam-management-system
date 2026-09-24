import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, GraduationCap, ShieldCheck } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { Field, Spinner } from "../components/ui";
import { homeFor, useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  academicYear: "",
  section: "",
};

const validate = (form, role) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your full name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email address";
  if (form.password.length < 6) errors.password = "Use at least 6 characters";
  if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords don't match";
  if (role === "student") {
    if (!form.academicYear) errors.academicYear = "Choose your year";
    if (!form.section.trim()) errors.section = "Enter your section";
  }
  return errors;
};

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form, role);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        ...(role === "student"
          ? { academicYear: form.academicYear, section: form.section.trim().toUpperCase() }
          : {}),
      };
      const user = await register(payload);
      navigate(homeFor(user), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't create your account. Try again."));
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h1>Create your account</h1>
        <p>Teachers schedule exams and seating. Students see their timetable and seat.</p>
      </div>

      <div className="segmented" role="tablist" aria-label="Account type">
        <button
          type="button"
          role="tab"
          aria-selected={role === "student"}
          className={role === "student" ? "active" : ""}
          onClick={() => setRole("student")}
        >
          <GraduationCap size={16} /> Student
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === "admin"}
          className={role === "admin" ? "active" : ""}
          onClick={() => setRole("admin")}
        >
          <ShieldCheck size={16} /> Teacher
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <Field label="Full name" error={errors.name}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Priya Nair" autoComplete="name" />
        </Field>

        <Field label="Email" error={errors.email}>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@college.edu"
            autoComplete="email"
          />
        </Field>

        {role === "student" ? (
          <div className="field-row">
            <Field label="Year" error={errors.academicYear}>
              <select name="academicYear" value={form.academicYear} onChange={handleChange}>
                <option value="">Choose</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Section" error={errors.section}>
              <input
                name="section"
                value={form.section}
                onChange={handleChange}
                placeholder="A"
                maxLength={4}
                className="uppercase"
              />
            </Field>
          </div>
        ) : null}

        <Field label="Password" error={errors.password} hint="At least 6 characters.">
          <span className="input-with-action">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </Field>

        <Field label="Confirm password" error={errors.confirmPassword}>
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
          />
        </Field>

        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading}>
          {loading && <Spinner size="sm" label="Creating account" />}
          {loading ? "Creating account" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
