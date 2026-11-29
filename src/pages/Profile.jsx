import { useRef, useState } from "react";
import { Camera, Save, KeyRound, ShieldCheck, GraduationCap, Mail, Hash, Building2, CalendarDays } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate, validatePassword } from "../services/helpers.js";
import { PageHeader, Field, inputCls, Badge } from "../components/ui.jsx";

const DEPARTMENTS = ["Computer Science", "Information Technology", "Electronics & Communication", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Business Administration", "Design", "Other"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Staff"];

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user.name, department: user.department, year: user.year, bio: user.bio || "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");

  const save = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      toast.error("Name must be at least 3 characters.");
      return;
    }
    updateProfile({ name: form.name.trim(), department: form.department, year: form.year, bio: form.bio.trim() });
    toast.success("Profile updated successfully!");
  };

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: reader.result });
      toast.success("Profile photo updated!");
    };
    reader.readAsDataURL(file);
  };

  const savePassword = (e) => {
    e.preventDefault();
    setPwError("");
    const err = validatePassword(pw.next);
    if (err) return setPwError(err);
    if (pw.next !== pw.confirm) return setPwError("New passwords do not match.");
    const res = changePassword(pw.current, pw.next);
    if (!res.ok) return setPwError(res.error);
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Password changed successfully!");
  };

  const roleLabel = user.role === "clubhead" ? "Club Head" : user.role === "admin" ? "Administrator" : "Student";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="My Profile" subtitle="View and update your personal information, photo and security settings." />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Card */}
        <section className="animate-fade-up h-fit rounded-3xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative mx-auto w-fit">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-28 w-28 rounded-3xl object-cover" />
            ) : (
              <span className="flex h-28 w-28 items-center justify-center rounded-3xl text-3xl font-extrabold text-white" style={{ background: avatarColor(user.name) }}>{initials(user.name)}</span>
            )}
            <button onClick={() => fileRef.current?.click()} aria-label="Upload photo" className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg transition hover:bg-violet-700">
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold">{user.name}</h2>
          <Badge>{roleLabel}</Badge>
          <div className="mt-5 space-y-2.5 text-left text-sm">
            <p className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400"><Mail className="h-4 w-4 text-violet-600" /> {user.email}</p>
            <p className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400"><Hash className="h-4 w-4 text-violet-600" /> {user.studentId}</p>
            <p className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400"><Building2 className="h-4 w-4 text-violet-600" /> {user.department}</p>
            <p className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400"><GraduationCap className="h-4 w-4 text-violet-600" /> {user.year}</p>
            <p className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400"><CalendarDays className="h-4 w-4 text-violet-600" /> Joined {formatDate(user.joinedAt)}</p>
          </div>
          {user.bio && <p className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-left text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">{user.bio}</p>}
        </section>

        <div className="space-y-8 lg:col-span-2">
          {/* Edit */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h3 className="font-display text-lg font-bold">Edit Profile</h3>
            <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full Name">
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Department">
                <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputCls}>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Year of Study">
                <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className={inputCls}>
                  {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </Field>
              <Field label="Email (read-only)">
                <input value={user.email} disabled className={`${inputCls} opacity-60`} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Bio">
                  <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Tell the community about yourself..." className={inputCls} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <button className="grad-bg flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:opacity-90">
                  <Save className="h-4 w-4" /> Save Changes
                </button>
              </div>
            </form>
          </section>

          {/* Password */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold"><KeyRound className="h-5 w-5 text-violet-600" /> Change Password</h3>
            <form onSubmit={savePassword} className="mt-5 grid gap-4 sm:grid-cols-3">
              <Field label="Current Password">
                <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={inputCls} required />
              </Field>
              <Field label="New Password">
                <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={inputCls} required />
              </Field>
              <Field label="Confirm New">
                <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className={inputCls} required />
              </Field>
              {pwError && <p className="text-sm font-medium text-red-500 sm:col-span-3">{pwError}</p>}
              <div className="sm:col-span-3">
                <button className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900">
                  <ShieldCheck className="h-4 w-4" /> Update Password
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
