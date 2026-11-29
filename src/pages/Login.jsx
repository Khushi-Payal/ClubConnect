import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, LogIn, Sparkles, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { isValidEmail } from "../services/helpers.js";
import { Field, inputCls } from "../components/ui.jsx";

const DEMO_ACCOUNTS = [
  { label: "Student", email: "student@clubconnect.edu", password: "student123" },
  { label: "Club Head", email: "head@clubconnect.edu", password: "head123" },
  { label: "Admin", email: "admin@clubconnect.edu", password: "admin123" },
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required.";
    else if (!isValidEmail(form.email)) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const res = login(form.email, form.password);
      setLoading(false);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Welcome back, ${res.user.name.split(" ")[0]}!`);
      navigate(res.user.role === "admin" ? "/admin" : res.user.role === "clubhead" ? "/club-head" : "/dashboard");
    }, 700);
  };

  const fillDemo = (a) => {
    setForm({ email: a.email, password: a.password });
    setErrors({});
  };

  const handleForgot = (ev) => {
    ev.preventDefault();
    if (!isValidEmail(forgotEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }
    toast.success(`Password reset link sent to ${forgotEmail}. Check your inbox!`);
    setForgot(false);
    setForgotEmail("");
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center">
      <div className="relative hidden flex-1 overflow-hidden rounded-[2rem] lg:block">
        <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80" alt="Students working together" className="h-[560px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-violet-950/85 via-violet-900/30 to-transparent" />
        <div className="absolute bottom-0 p-8">
          <Sparkles className="h-8 w-8 text-white/90" />
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white">Welcome back to your community.</h2>
          <p className="mt-2 max-w-md text-sm text-white/80">Your clubs, events and announcements are waiting for you. Pick up right where you left off.</p>
        </div>
      </div>

      <div className="animate-fade-up w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-9">
        <h1 className="font-display text-2xl font-extrabold">Login to Club Connect</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter your credentials to continue.</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <Field label="Email Address" error={errors.email}>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@university.edu" className={`${inputCls} pl-10`} />
            </div>
          </Field>
          <Field label="Password" error={errors.password}>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className={`${inputCls} pl-10 pr-11`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label="Show/hide password" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600">
                {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </Field>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <input type="checkbox" defaultChecked className="h-4 w-4 rounded accent-violet-600" /> Remember me
            </label>
            <button type="button" onClick={() => setForgot(true)} className="font-semibold text-violet-700 hover:underline dark:text-violet-300">Forgot password?</button>
          </div>
          <button disabled={loading} className="grad-bg flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:opacity-90 disabled:opacity-60">
            {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <LogIn className="h-4 w-4" />}
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/40">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300"><Info className="h-3.5 w-3.5" /> Demo accounts — click to fill</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.label} onClick={() => fillDemo(a)} className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-violet-700 shadow-sm transition hover:bg-violet-600 hover:text-white dark:bg-slate-800 dark:text-violet-300">
                {a.label}: {a.password}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Don't have an account? <Link to="/signup" className="font-bold text-violet-700 hover:underline dark:text-violet-300">Sign up free</Link>
        </p>
      </div>

      {forgot && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setForgot(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleForgot} className="animate-scale-in w-full max-w-sm rounded-3xl bg-white p-6 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold">Reset Password</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter your registered email and we'll send you a reset link.</p>
            <input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@university.edu" className={`${inputCls} mt-4`} />
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setForgot(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
              <button className="grad-bg flex-1 rounded-xl py-2.5 text-sm font-bold text-white">Send Reset Link</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
