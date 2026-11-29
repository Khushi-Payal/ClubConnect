import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, Sparkles, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { isValidEmail, validatePassword } from "../services/helpers.js";
import { Field, inputCls } from "../components/ui.jsx";

const DEPARTMENTS = ["Computer Science", "Information Technology", "Electronics & Communication", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Business Administration", "Design", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export default function Signup() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", studentId: "", department: "", year: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 3) e.name = "Enter your full name (min 3 characters).";
    if (!form.email) e.email = "Email is required.";
    else if (!isValidEmail(form.email)) e.email = "Enter a valid email address.";
    if (!form.studentId.trim()) e.studentId = "Student ID is required.";
    if (!form.department) e.department = "Select your department.";
    if (!form.year) e.year = "Select your year of study.";
    const pwErr = validatePassword(form.password);
    if (pwErr) e.password = pwErr;
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const res = signup(form);
      setLoading(false);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Account created! Welcome to Club Connect.");
      navigate("/dashboard");
    }, 800);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center">
      <div className="relative hidden flex-1 overflow-hidden rounded-[2rem] lg:block">
        <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80" alt="Students on campus" className="h-[620px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-blue-900/30 to-transparent" />
        <div className="absolute bottom-0 p-8">
          <Sparkles className="h-8 w-8 text-white/90" />
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white">Your campus journey starts here.</h2>
          <ul className="mt-4 space-y-2 text-sm text-white/85">
            {["Join 10+ clubs with one account", "Register for events in two clicks", "Never miss an announcement again"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-300" /> {t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="animate-fade-up w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-9">
        <h1 className="font-display text-2xl font-extrabold">Create Your Account</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Join Club Connect and discover your community.</p>

        <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Full Name" error={errors.name}>
              <input value={form.name} onChange={set("name")} placeholder="e.g. Aarav Kapoor" className={inputCls} />
            </Field>
          </div>
          <Field label="Email Address" error={errors.email}>
            <input type="email" value={form.email} onChange={set("email")} placeholder="you@university.edu" className={inputCls} />
          </Field>
          <Field label="Student ID" error={errors.studentId}>
            <input value={form.studentId} onChange={set("studentId")} placeholder="CS-2023-042" className={inputCls} />
          </Field>
          <Field label="Department" error={errors.department}>
            <select value={form.department} onChange={set("department")} className={inputCls}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Year of Study" error={errors.year}>
            <select value={form.year} onChange={set("year")} className={inputCls}>
              <option value="">Select year</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
          <Field label="Password" error={errors.password}>
            <div className="relative">
              <input type={show ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="Min 6 characters" className={`${inputCls} pr-11`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label="Show/hide password" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm Password" error={errors.confirm}>
            <input type={show ? "text" : "password"} value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" className={inputCls} />
          </Field>
          <div className="sm:col-span-2">
            <button disabled={loading} className="grad-bg flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:opacity-90 disabled:opacity-60">
              {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <UserPlus className="h-4 w-4" />}
              {loading ? "Creating account..." : "Sign Up"}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">By signing up you agree to our Terms of Service and Privacy Policy.</p>
          </div>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account? <Link to="/login" className="font-bold text-violet-700 hover:underline dark:text-violet-300">Login</Link>
        </p>
      </div>
    </div>
  );
}
