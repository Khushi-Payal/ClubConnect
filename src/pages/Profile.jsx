import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Save, KeyRound, ShieldCheck, GraduationCap, Mail, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, validatePassword } from "../services/helpers.js";
import { PageHeader, Field } from "../components/ui.jsx";
import { useReveal } from "../hooks/useReveal.js";

const DEPARTMENTS = ["Computer Science", "Information Technology", "Electronics & Communication", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Business Administration", "Design", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Staff"];

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  // The session is restored asynchronously, so `user` can be null on the first
  // render — fall back to empty values instead of throwing.
  const [form, setForm] = useState({
    name: user?.name || "",
    department: user?.department || "",
    year: user?.year || "",
    bio: user?.bio || "",
  });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [loading, setLoading] = useState(false);
  const sectionRef = useReveal();

  // Keep the form in sync once the session has been restored.
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      name: user.name ?? prev.name,
      department: user.department ?? prev.department,
      year: user.year ?? prev.year,
      bio: user.bio ?? prev.bio,
    }));
  }, [user]);


  const save = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      toast.error("Name must be at least 3 characters.");
      return;
    }
    setLoading(true);
    updateProfile({ name: form.name.trim(), department: form.department, year: form.year, bio: form.bio.trim() });
    toast.success("Profile updated successfully!");
    setLoading(false);
  };

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    // Keep the base64 payload small — localStorage has a ~5 MB quota.
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image is too large. Please pick one under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) {
        toast.error("Could not read that image.");
        return;
      }
      const saved = updateProfile({ avatar: dataUrl });
      if (saved === false) {
        toast.error("Could not save the photo — browser storage is full.");
      } else {
        toast.success("Profile photo updated!");
      }
    };
    reader.onerror = () => toast.error("Could not read that image.");
    reader.readAsDataURL(file);
    // Allow re-selecting the same file.
    e.target.value = "";
  };

  const savePassword = (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      setPwError("Passwords do not match.");
      return;
    }
    // validatePassword returns an error message ("" when the password is fine).
    const pwError = validatePassword(pw.next);
    if (pwError) {
      setPwError(pwError);
      return;
    }
    setLoading(true);
    const result = changePassword(pw.current, pw.next);
    setLoading(false);
    if (!result.ok) {
      setPwError(result.error || "Could not update the password.");
      return;
    }
    setPw({ current: "", next: "", confirm: "" });
    setPwError("");
    toast.success("Password updated successfully!");
  };

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 section-reveal">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-48 -left-48 h-[600px] w-[600px] rounded-full bg-brand-500/5 blur-[200px]" />
        <div className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[200px]" />
      </div>

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <PageHeader
            title="Profile Settings"
            subtitle="Manage your personal information and security."
            icon={<ShieldCheck className="h-6 w-6 text-brand-600" />}
          />
          <Link to="/dashboard" className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/50 px-4 py-2 text-sm font-bold text-slate-900 shadow-sm hover:bg-white/80 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white dark:hover:bg-slate-900 transition-all">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Info */}
          <section className="premium-card p-8 lg:col-span-2">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-brand-600" /> Personal Information
            </h2>
            <form onSubmit={save} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Field label="Full Name" className="input-premium">
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="bg-transparent outline-none w-full"
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Email Address" className="input-premium">
                    <div className="flex items-center gap-2">
                      <Mail className="h-5 w-5 text-slate-400" />
                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="bg-transparent outline-none w-full text-slate-500"
                      />
                    </div>
                  </Field>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Field label="Department" className="input-premium">
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="bg-transparent outline-none w-full text-slate-900 dark:text-white"
                    >
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </Field>
                </div>
                <div>
                  <Field label="Academic Year" className="input-premium">
                    <select
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      className="bg-transparent outline-none w-full text-slate-900 dark:text-white"
                    >
                      {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </Field>
                </div>
              </div>
              <div>
                <Field label="Bio / About Me" className="input-premium">
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="bg-transparent outline-none w-full text-slate-900 dark:text-white resize-none"
                  />
                </Field>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={loading} className="btn-premium flex items-center gap-2">
                  {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Save className="h-5 w-5" />}
                  Save Changes
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Photo & Security */}
          <div className="space-y-8">
            <section className="premium-card p-6 text-center">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Profile Photo</h3>
              <div className="relative inline-block mb-4">
                <div className="h-24 w-24 rounded-3xl overflow-hidden border-4 border-white/20 shadow-xl bg-brand-500/10 flex items-center justify-center">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span style={{ backgroundColor: avatarColor(user.name) }} className="text-3xl font-bold text-brand-600 h-full w-full flex items-center justify-center rounded-3xl">
                      {initials(user.name)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-2 rounded-full bg-brand-600 text-white shadow-lg hover:scale-110 transition-transform"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={onPhoto} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            </section>

            <section className="premium-card p-6">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <KeyRound className="h-6 w-6 text-brand-600" /> Change Password
              </h3>
              <form onSubmit={savePassword} className="space-y-5">
                <div>
                  <Field label="Current Password" className="input-premium">
                    <input
                      type="password"
                      value={pw.current}
                      onChange={(e) => setPw({ ...pw, current: e.target.value })}
                      className="bg-transparent outline-none w-full"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Field label="New Password" className="input-premium">
                      <input
                        type="password"
                        value={pw.next}
                        onChange={(e) => setPw({ ...pw, next: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                    </Field>
                  </div>
                  <div>
                    <Field label="Confirm Password" className="input-premium">
                      <input
                        type="password"
                        value={pw.confirm}
                        onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                    </Field>
                  </div>
                </div>
                {pwError && <p className="text-xs text-red-500">{pwError}</p>}
                <button type="submit" disabled={loading} className="btn-premium w-full mt-2 flex items-center justify-center gap-2">
                  {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Save className="h-5 w-5" />}
                  Update Password
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
