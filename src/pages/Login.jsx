import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, LogIn, Sparkles, Info, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { isValidEmail } from "../services/helpers.js";
import { Field } from "../components/ui.jsx";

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const res = await login(form.email, form.password);
    setLoading(false);
    if (res.ok) {
      toast.success("Welcome back! Redirecting...");
      // Send each role to the dashboard that actually belongs to them.
      const redirect =
        res.user?.role === "admin" ? "/admin" : res.user?.role === "clubhead" ? "/club-head" : "/dashboard";
      navigate(redirect, { replace: true });
    } else {
      toast.error(res.error || "Login failed. Please check credentials.");
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!isValidEmail(forgotEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }
    toast.info("If an account exists, password reset instructions would be sent. (Demo mode: check console)");
    setForgot(false);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand-500/10 blur-[120px]" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Card */}
        <div className="premium-card p-8 sm:p-10 text-center">
          <div className="mb-8 flex justify-center">
            <div className="rounded-2xl bg-brand-500 p-3 text-white shadow-lg shadow-brand-500/30 dark:bg-brand-600">
              <Sparkles className="h-8 w-8" />
            </div>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Sign in to manage your campus life</p>

          {!forgot ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Field label="Email Address" className="input-premium">
                  <div className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-slate-400" />
                    <input
                      type="email"
                      placeholder="student@clubconnect.edu"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="bg-transparent outline-none w-full"
                    />
                  </div>
                </Field>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <Field label="Password" className="input-premium">
                    <div className="flex items-center gap-2">
                      <Lock className="h-5 w-5 text-slate-400" />
                      <input
                        type={show ? "text" : "password"}
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                      <button
                        type="button"
                        onClick={() => setShow(!show)}
                        className="text-slate-400 hover:text-brand-600 transition-colors"
                      >
                        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </Field>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
              </div>

              <div className="flex justify-between items-center text-sm">
                <Link to="/signup" className="text-brand-600 hover:text-brand-700 font-medium transition-colors">
                  Create Account
                </Link>
                <button type="button" onClick={() => setForgot(true)} className="text-slate-500 hover:text-brand-600 font-medium transition-colors">
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-premium w-full mt-2 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <LogIn className="h-5 w-5" />
                    Sign In
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Forgot Password View */
            <div className="space-y-5 animate-fade-in">
              <div className="flex justify-between items-center">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Reset Password</h2>
                <button onClick={() => setForgot(false)} className="text-slate-400 hover:text-slate-600">
                  <Info className="h-5 w-5" />
                </button>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Enter your email to receive reset instructions.</p>
              <form onSubmit={handleForgot} className="space-y-4">
                <Field label="Email Address" className="input-premium">
                  <div className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-slate-400" />
                    <input
                      type="email"
                      placeholder="student@clubconnect.edu"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="bg-transparent outline-none w-full"
                    />
                  </div>
                </Field>
                <button type="submit" className="btn-premium w-full">Send Instructions</button>
              </form>
              <button onClick={() => setForgot(false)} className="w-full text-sm text-slate-500 hover:text-brand-600 transition-colors">
                Back to Login
              </button>
            </div>
          )}

          {/* Demo Accounts */}
          <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4 text-center">Demo Accounts</p>
            <div className="grid grid-cols-3 gap-3">
              {DEMO_ACCOUNTS.map((acc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setForm({ email: acc.email, password: acc.password });
                    setErrors({});
                  }}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl border border-slate-200 bg-white/50 hover:border-brand-500 hover:bg-brand-50 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-brand-400 dark:hover:bg-brand-950/20"
                >
                  <ShieldCheck className={`h-4 w-4 ${i === 0 ? 'text-blue-500' : i === 1 ? 'text-violet-500' : 'text-purple-500'}`} />
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{acc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            Secure & Encrypted Platform
          </p>
        </div>
      </div>
    </div>
  );
}
