import { useEffect, useState } from "react";
import { Users, Sparkles, CalendarDays, BarChart3, Trash2, Plus, ShieldCheck, Crown, User, Search, Edit3, Megaphone } from "lucide-react";
import { db, uid } from "../services/db.js";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate } from "../services/helpers.js";
import { PageHeader, StatCard, Modal, Field, inputCls, Badge, EmptyState } from "../components/ui.jsx";

const TABS = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "students", label: "Students", icon: Users },
  { id: "clubs", label: "Clubs", icon: Sparkles },
  { id: "events", label: "Events", icon: CalendarDays },
];

export default function AdminDashboard() {
  const toast = useToast();
  const [tab, setTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [query, setQuery] = useState("");
  const [clubModal, setClubModal] = useState(false);
  const [editClub, setEditClub] = useState(null);
  const [clubForm, setClubForm] = useState({ name: "", category: "Technology", tagline: "", description: "", image: "", headName: "", meetingDay: "", venue: "" });

  const load = () => {
    setUsers(db.getUsers());
    setClubs(db.getClubs());
    setEvents(db.getEvents());
    setMemberships(db.getMemberships());
    setAnnouncements(db.getAnnouncements());
  };
  useEffect(load, []);

  const students = users.filter((u) => u.role === "student");
  const heads = users.filter((u) => u.role === "clubhead");
  const totalRegs = events.reduce((s, e) => s + (e.registered?.length || 0), 0);

  const deleteUser = (u) => {
    if (u.role === "admin") {
      toast.error("Admin accounts cannot be deleted.");
      return;
    }
    db.saveUsers(db.getUsers().filter((x) => x.id !== u.id));
    db.saveMemberships(db.getMemberships().filter((x) => x.userId !== u.id));
    toast.info(`${u.name} deleted.`);
    load();
  };

  const changeRole = (u, role) => {
    db.saveUsers(db.getUsers().map((x) => (x.id === u.id ? { ...x, role } : x)));
    toast.success(`${u.name} is now a ${role === "clubhead" ? "Club Head" : role}.`);
    load();
  };

  const openNewClub = () => {
    setEditClub(null);
    setClubForm({ name: "", category: "Technology", tagline: "", description: "", image: "", headName: "", meetingDay: "", venue: "" });
    setClubModal(true);
  };
  const openEditClub = (c) => {
    setEditClub(c);
    setClubForm({ name: c.name, category: c.category, tagline: c.tagline, description: c.description, image: c.image, headName: c.headName, meetingDay: c.meetingDay, venue: c.venue });
    setClubModal(true);
  };

  const saveClub = (ev) => {
    ev.preventDefault();
    if (!clubForm.name.trim() || !clubForm.description.trim()) {
      toast.error("Club name and description are required.");
      return;
    }
    const all = db.getClubs();
    if (editClub) {
      db.saveClubs(all.map((c) => (c.id === editClub.id ? { ...c, ...clubForm } : c)));
      toast.success("Club updated.");
    } else {
      all.push({ id: uid("club"), ...clubForm, members: 0, founded: new Date().getFullYear(), positions: ["Vice President", "Secretary"], activities: ["Weekly club meetings", "Workshops and events"], color: "from-violet-600 to-blue-600", headId: "" });
      db.saveClubs(all);
      toast.success("Club created!");
    }
    setClubModal(false);
    load();
  };

  const deleteClub = (c) => {
    db.saveClubs(db.getClubs().filter((x) => x.id !== c.id));
    db.saveMemberships(db.getMemberships().filter((x) => x.clubId !== c.id));
    db.saveEvents(db.getEvents().filter((x) => x.clubId !== c.id));
    toast.info(`${c.name} deleted.`);
    load();
  };

  const deleteEvent = (e) => {
    db.saveEvents(db.getEvents().filter((x) => x.id !== e.id));
    toast.info("Event deleted.");
    load();
  };

  const q = query.toLowerCase();
  const filteredStudents = students.filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department.toLowerCase().includes(q));

  const roleBadge = (role) =>
    role === "admin" ? <Badge color="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"><ShieldCheck className="mr-1 h-3 w-3" /> Admin</Badge>
    : role === "clubhead" ? <Badge color="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"><Crown className="mr-1 h-3 w-3" /> Club Head</Badge>
    : <Badge color="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><User className="mr-1 h-3 w-3" /> Student</Badge>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Admin Dashboard" subtitle="Full platform control — manage students, clubs, club heads, events and statistics." />

      <div className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? "grad-bg text-white shadow-md shadow-violet-600/30" : "border border-slate-300 bg-white hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900"}`}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="animate-fade-in space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label="Total Students" value={students.length} sub={`${heads.length} club heads`} />
            <StatCard icon={Sparkles} label="Total Clubs" value={clubs.length} sub="Active societies" color="from-blue-600 to-cyan-500" />
            <StatCard icon={CalendarDays} label="Total Events" value={events.length} sub={`${totalRegs} registrations`} color="from-pink-600 to-rose-500" />
            <StatCard icon={Megaphone} label="Announcements" value={announcements.length} sub="Published notices" color="from-amber-500 to-orange-500" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold">Members per Club</h3>
              <div className="mt-5 space-y-4">
                {[...clubs].sort((a, b) => b.members - a.members).slice(0, 6).map((c) => {
                  const max = Math.max(...clubs.map((x) => x.members), 1);
                  return (
                    <div key={c.id}>
                      <div className="flex justify-between text-sm"><span className="font-semibold">{c.name}</span><span className="text-slate-400">{c.members}</span></div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="grad-bg h-full rounded-full transition-all duration-700" style={{ width: `${(c.members / max) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold">Recent Signups</h3>
              <div className="mt-4 space-y-3">
                {[...users].sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt)).slice(0, 5).map((u) => (
                  <div key={u.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(u.name) }}>{initials(u.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.department} · {formatDate(u.joinedAt)}</p>
                    </div>
                    {roleBadge(u.role)}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === "students" && (
        <div className="animate-fade-in">
          <div className="relative mb-5 max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search students..." className="w-full rounded-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900" />
          </div>
          {filteredStudents.length === 0 ? (
            <EmptyState icon={Users} title="No students found" subtitle="Try a different search term." />
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-4">Student</th>
                      <th className="px-5 py-4">Department</th>
                      <th className="px-5 py-4">Clubs Joined</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((u) => (
                      <tr key={u.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(u.name) }}>{initials(u.name)}</span>
                            <div><p className="font-bold">{u.name}</p><p className="text-xs text-slate-400">{u.email} · {u.studentId}</p></div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{u.department} · {u.year}</td>
                        <td className="px-5 py-3.5">{memberships.filter((m) => m.userId === u.id && m.status === "approved").length}</td>
                        <td className="px-5 py-3.5">
                          <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900">
                            <option value="student">Student</option>
                            <option value="clubhead">Club Head</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-5 py-3.5">
                          <button onClick={() => deleteUser(u)} className="flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "clubs" && (
        <div className="animate-fade-in">
          <div className="mb-5 flex justify-end">
            <button onClick={openNewClub} className="grad-bg flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25"><Plus className="h-4 w-4" /> Add Club</button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {clubs.map((c) => (
              <div key={c.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="relative h-36">
                  <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-violet-700">{c.category}</span>
                </div>
                <div className="p-5">
                  <h4 className="font-display font-bold">{c.name}</h4>
                  <p className="mt-0.5 text-xs text-slate-400">Head: {c.headName} · {c.members} members</p>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => openEditClub(c)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-violet-600 py-2 text-xs font-bold text-violet-700 dark:text-violet-300"><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                    <button onClick={() => deleteClub(c)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-red-300 py-2 text-xs font-bold text-red-600 dark:border-red-800"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "events" && (
        <div className="animate-fade-in">
          {events.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No events" subtitle="Events created by club heads will appear here." />
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-4">Event</th>
                      <th className="px-5 py-4">Club</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Registrations</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((e) => (
                      <tr key={e.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img src={e.image} alt={e.title} className="h-10 w-10 rounded-xl object-cover" />
                            <p className="max-w-56 truncate font-bold">{e.title}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{e.clubName}</td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{formatDate(e.date)}</td>
                        <td className="px-5 py-3.5">{e.registered?.length || 0}/{e.capacity}</td>
                        <td className="px-5 py-3.5">
                          <button onClick={() => deleteEvent(e)} className="flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={clubModal} onClose={() => setClubModal(false)} title={editClub ? "Edit Club" : "Add New Club"} wide>
        <form onSubmit={saveClub} className="grid gap-4 sm:grid-cols-2">
          <Field label="Club Name"><input value={clubForm.name} onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })} placeholder="e.g. Coding Club" className={inputCls} /></Field>
          <Field label="Category">
            <select value={clubForm.category} onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })} className={inputCls}>
              {["Technology", "Sports", "Arts", "Culture", "Literature", "Media"].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tagline"><input value={clubForm.tagline} onChange={(e) => setClubForm({ ...clubForm, tagline: e.target.value })} placeholder="Short catchy line" className={inputCls} /></Field>
          <Field label="Club Head Name"><input value={clubForm.headName} onChange={(e) => setClubForm({ ...clubForm, headName: e.target.value })} placeholder="e.g. Arjun Mehta" className={inputCls} /></Field>
          <Field label="Meeting Schedule"><input value={clubForm.meetingDay} onChange={(e) => setClubForm({ ...clubForm, meetingDay: e.target.value })} placeholder="e.g. Every Friday · 4:00 PM" className={inputCls} /></Field>
          <Field label="Venue"><input value={clubForm.venue} onChange={(e) => setClubForm({ ...clubForm, venue: e.target.value })} placeholder="e.g. Innovation Lab, Block C" className={inputCls} /></Field>
          <div className="sm:col-span-2"><Field label="Cover Image URL"><input value={clubForm.image} onChange={(e) => setClubForm({ ...clubForm, image: e.target.value })} placeholder="https://images.unsplash.com/..." className={inputCls} /></Field></div>
          <div className="sm:col-span-2"><Field label="Description"><textarea value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} rows={3} placeholder="About the club..." className={inputCls} /></Field></div>
          <div className="flex gap-2 sm:col-span-2">
            <button type="button" onClick={() => setClubModal(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
            <button className="grad-bg flex-1 rounded-xl py-2.5 text-sm font-bold text-white">{editClub ? "Save Changes" : "Create Club"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
