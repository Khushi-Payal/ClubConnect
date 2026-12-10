import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Sparkles, CalendarDays, BarChart3, Trash2, Plus, ShieldCheck, Crown, Search, Edit3, GraduationCap } from "lucide-react";
import { db, uid } from "../services/db.js";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate } from "../services/helpers.js";
import { PageHeader, StatCard, Modal, Field, Badge, EmptyState } from "../components/ui.jsx";
import { useReveal } from "../hooks/useReveal.js";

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
  const [studentQuery, setStudentQuery] = useState("");
  const [clubQuery, setClubQuery] = useState("");
  const [eventQuery, setEventQuery] = useState("");
  const [clubModal, setClubModal] = useState(false);
  const [editClub, setEditClub] = useState(null);
  const [clubForm, setClubForm] = useState({ name: "", category: "Technology", tagline: "", description: "", image: "", headName: "", meetingDay: "", venue: "" });
  const [studentModal, setStudentModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({ name: "", email: "", department: "", year: "", role: "student", clubId: "" });
  const sectionRef = useReveal();

  const load = () => {
    setUsers(db.getUsers());
    setClubs(db.getClubs());
    setEvents(db.getEvents());
    setMemberships(db.getMemberships());
  };

  useEffect(() => {
    load();
  }, []);


  const handleSaveClub = () => {
    const name = clubForm.name.trim();
    if (!name) {
      toast.error("Club name is required.");
      return;
    }
    const all = db.getClubs();
    const payload = {
      name,
      category: clubForm.category,
      tagline: clubForm.tagline || "New Club",
      description: clubForm.description || "A new club on campus.",
      image: clubForm.image || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
      headName: clubForm.headName,
      meetingDay: clubForm.meetingDay,
      venue: clubForm.venue,
    };

    if (editClub) {
      // Update in place — never push a duplicate when editing an existing club.
      db.saveClubs(all.map((c) => (c.id === editClub.id ? { ...c, ...payload } : c)));
      toast.success(`Club "${name}" updated!`);
    } else {
      db.saveClubs([
        ...all,
        {
          id: uid("club"),
          ...payload,
          headId: "",
          members: 0,
          founded: new Date().getFullYear(),
          rating: 4.8,
          positions: ["Member", "Vice President", "Secretary", "Treasurer"],
          activities: [],
        },
      ]);
      toast.success(`Club "${name}" created!`);
    }
    setClubModal(false);
    setEditClub(null);
    load();
  };

  const handleDeleteClub = (id) => {
    const club = clubs.find((c) => c.id === id);
    // Collect the event ids BEFORE deleting the events — reading them
    // afterwards always returned an empty list and left orphaned attendance
    // records behind.
    const removedEventIds = db.getEvents().filter((e) => e.clubId === id).map((e) => e.id);

    db.saveClubs(db.getClubs().filter((c) => c.id !== id));
    db.saveEvents(db.getEvents().filter((e) => e.clubId !== id));
    db.saveMemberships(db.getMemberships().filter((m) => m.clubId !== id));
    db.saveAnnouncements(db.getAnnouncements().filter((a) => a.clubId !== id));
    if (removedEventIds.length) {
      db.saveAttendance(db.getAttendance().filter((a) => !removedEventIds.includes(a.eventId)));
    }
    toast.success(`Club "${club?.name || "Club"}" deleted successfully.`);
    load();
  };

  const handleSaveStudent = () => {
    const name = studentForm.name.trim();
    if (!name) {
      toast.error("Student name is required.");
      return;
    }
    const all = db.getUsers();
    db.saveUsers(all.map((u) => (u.id === editStudent.id ? { ...u, ...studentForm, name } : u)));
    toast.success(`User "${name}" updated!`);
    setStudentModal(false);
    setEditStudent(null);
    load();
  };

  const handleDeleteStudent = (id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    if (target.role === "admin") {
      toast.error("You cannot delete an administrator account.");
      return;
    }
    db.saveUsers(db.getUsers().filter((u) => u.id !== id));
    db.saveMemberships(db.getMemberships().filter((m) => m.userId !== id));
    db.saveEvents(
      db.getEvents().map((e) =>
        e.registered?.includes(id) ? { ...e, registered: e.registered.filter((uid) => uid !== id) } : e
      )
    );
    db.saveAttendance(db.getAttendance().filter((a) => a.userId !== id));
    toast.success(`User "${target.name}" removed.`);
    load();
  };

  const handleDeleteEvent = (id) => {
    const target = events.find((e) => e.id === id);
    db.saveEvents(db.getEvents().filter((e) => e.id !== id));
    db.saveAttendance(db.getAttendance().filter((a) => a.eventId !== id));
    toast.success(`Event "${target?.title || "Event"}" deleted.`);
    load();
  };

  return (
    <div ref={sectionRef} className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 section-reveal">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-48 -left-48 h-[600px] w-[600px] rounded-full bg-brand-500/5 blur-[200px]" />
        <div className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[200px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <PageHeader
          title="Admin Control Panel"
          subtitle="Manage the entire platform, students, clubs, and events."
          icon={<Crown className="h-6 w-6 text-brand-600" />}
        />

        {/* Tabs */}
        <div className="glass rounded-3xl p-2 mb-8 flex overflow-x-auto gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all duration-300 ${
                tab === t.id
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-600/30"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <t.icon className="h-5 w-5" />
              <span className="font-bold text-sm">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="premium-card p-8">
          {tab === "overview" && (
            <section className="animate-fade-in">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-8">Platform Overview</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard title="Total Students" value={users.length} icon={Users} color="brand" />
                <StatCard title="Active Clubs" value={clubs.length} icon={Sparkles} color="blue" />
                <StatCard title="Total Events" value={events.length} icon={CalendarDays} color="violet" />
                <StatCard title="Memberships" value={memberships.length} icon={ShieldCheck} color="purple" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="premium-card p-6">
                  <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Recent Students</h4>
                  <div className="space-y-4">
                    {users.slice(0, 5).map((u) => (
                      <div key={u.id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-white/50 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full overflow-hidden border border-white/20 shadow-sm" style={{ backgroundColor: avatarColor(u.name) }}>
                            <span className="flex h-full w-full items-center justify-center text-xs font-bold text-white">{initials(u.name)}</span>
                          </div>
                          <div>
                            <p className="font-display font-bold text-slate-900 dark:text-white">{u.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{u.department} • {u.role}</p>
                          </div>
                        </div>
                        <Badge text={u.role} color={u.role === "admin" ? "brand" : "blue"} />
                      </div>
                    ))}
                  </div>
                </section>
                <section className="premium-card p-6">
                  <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Platform Health</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-400 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-brand-600" /> System Status</span>
                      <span className="text-xs font-bold text-green-500">Online</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-400 flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-600" /> Storage</span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">LocalStorage Demo</span>
                    </div>
                  </div>
                </section>
              </div>
            </section>
          )}

          {tab === "students" && (
            <section className="animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Student Management</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    className="input-premium w-full pl-10"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Student</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Department</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Role</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users
                      .filter((u) => String(u.name || "").toLowerCase().includes(studentQuery.toLowerCase()))
                      .slice(0, 10)
                      .map((u) => (
                        <tr key={u.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="py-4 px-6 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full overflow-hidden border border-white/20 shadow-sm" style={{ backgroundColor: avatarColor(u.name) }}>
                              <span className="flex h-full w-full items-center justify-center text-xs font-bold text-white">{initials(u.name)}</span>
                            </div>
                            <div>
                              <p className="font-display font-bold text-slate-900 dark:text-white">{u.name}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">{u.department}</td>
                          <td className="py-4 px-6">
                            <Badge text={u.role} color={u.role === "admin" ? "brand" : u.role === "clubhead" ? "blue" : "violet"} />
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex gap-2">
                              <button
                                title="Edit user"
                                aria-label={`Edit ${u.name}`}
                                onClick={() => {
                                  setEditStudent(u);
                                  setStudentForm({
                                    name: u.name || "",
                                    email: u.email || "",
                                    department: u.department || "",
                                    year: u.year || "",
                                    role: u.role || "student",
                                    clubId: u.clubId || "",
                                  });
                                  setStudentModal(true);
                                }}
                                className="text-slate-400 hover:text-brand-600 transition-colors"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                title="Delete user"
                                aria-label={`Delete ${u.name}`}
                                onClick={() => handleDeleteStudent(u.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {users.length === 0 && <EmptyState title="No students found" />}
              </div>
            </section>
          )}

          {tab === "clubs" && (
            <section className="animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Club Management</h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Search clubs..."
                    value={clubQuery}
                    onChange={(e) => setClubQuery(e.target.value)}
                    className="input-premium w-48"
                  />
                  <button
                    onClick={() => { setClubModal(true); setEditClub(null); setClubForm({ name: "", category: "Technology", tagline: "", description: "", image: "", headName: "", meetingDay: "", venue: "" }); }}
                    className="btn-premium flex items-center gap-2 px-4 py-2"
                  >
                    <Plus className="h-5 w-5" /> Add Club
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Club Name</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Category</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Members</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {clubs
                      .filter((c) => String(c.name || "").toLowerCase().includes(clubQuery.toLowerCase()))
                      .slice(0, 10)
                      .map((c) => (
                        <tr key={c.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="py-4 px-6 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl overflow-hidden border border-white/20 shadow-sm">
                              <img src={c.image} alt={c.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            </div>
                            <div>
                              <p className="font-display font-bold text-slate-900 dark:text-white">{c.name}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{c.category} • {c.members} members</p>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">{c.tagline}</td>
                          <td className="py-4 px-6">
                            <Badge text={c.category} color="blue" />
                          </td>
                          <td className="py-4 px-6 flex gap-2">
                            <button
                              title="Edit club"
                              aria-label={`Edit ${c.name}`}
                              onClick={() => { setEditClub(c); setClubModal(true); setClubForm(c); }}
                              className="text-slate-400 hover:text-brand-600 transition-colors"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              title="Delete club"
                              aria-label={`Delete ${c.name}`}
                              onClick={() => handleDeleteClub(c.id)}
                              className="text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {clubs.length === 0 && <EmptyState title="No clubs found" />}
              </div>

              {/* Add/Edit Club Modal */}
              <Modal title={editClub ? "Edit Club" : "Create New Club"} open={clubModal} onClose={() => { setClubModal(false); setEditClub(null); }}>
                <form onSubmit={(e) => { e.preventDefault(); handleSaveClub(); }} className="space-y-5">
                  <div>
                    <Field label="Club Name" className="input-premium">
                      <input
                        type="text"
                        value={clubForm.name}
                        onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })}
                        className="bg-transparent outline-none w-full"
                        required
                      />
                    </Field>
                  </div>
                  <div>
                    <Field label="Category" className="input-premium">
                      <select
                        value={clubForm.category}
                        onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })}
                        className="bg-transparent outline-none w-full text-slate-900 dark:text-white"
                      >
                        {["Technology", "Sports", "Arts", "Culture", "Literature", "Media"].map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div>
                    <Field label="Tagline" className="input-premium">
                      <input
                        type="text"
                        value={clubForm.tagline}
                        onChange={(e) => setClubForm({ ...clubForm, tagline: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                    </Field>
                  </div>
                  <div>
                    <Field label="Description" className="input-premium">
                      <textarea
                        rows={3}
                        value={clubForm.description}
                        onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })}
                        className="bg-transparent outline-none w-full text-slate-900 dark:text-white resize-none"
                      />
                    </Field>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button type="button" onClick={() => setClubModal(false)} className="px-6 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors mr-2">Cancel</button>
                    <button type="submit" className="btn-premium px-6 py-2">
                      {editClub ? "Update Club" : "Create Club"}
                    </button>
                  </div>
                </form>
              </Modal>

              {/* Edit User Modal */}
              <Modal title="Edit User" open={studentModal} onClose={() => { setStudentModal(false); setEditStudent(null); }}>
                <form onSubmit={(e) => { e.preventDefault(); handleSaveStudent(); }} className="space-y-5">
                  <Field label="Full Name" className="input-premium">
                    <input
                      type="text"
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      className="bg-transparent outline-none w-full"
                      required
                    />
                  </Field>
                  <Field label="Email Address" className="input-premium">
                    <input
                      type="email"
                      value={studentForm.email}
                      onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                      className="bg-transparent outline-none w-full"
                      required
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Department" className="input-premium">
                      <input
                        type="text"
                        value={studentForm.department}
                        onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                    </Field>
                    <Field label="Year" className="input-premium">
                      <input
                        type="text"
                        value={studentForm.year}
                        onChange={(e) => setStudentForm({ ...studentForm, year: e.target.value })}
                        className="bg-transparent outline-none w-full"
                      />
                    </Field>
                  </div>
                  <Field label="Role" className="input-premium">
                    <select
                      value={studentForm.role}
                      onChange={(e) => setStudentForm({ ...studentForm, role: e.target.value })}
                      className="bg-transparent outline-none w-full text-slate-900 dark:text-white"
                    >
                      {["student", "clubhead", "admin"].map((r) => (
                        <option key={r} value={r}>{r === "clubhead" ? "Club Head" : r === "admin" ? "Admin" : "Student"}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Assigned Club" className="input-premium">
                    <select
                      value={studentForm.clubId}
                      onChange={(e) => setStudentForm({ ...studentForm, clubId: e.target.value })}
                      className="bg-transparent outline-none w-full text-slate-900 dark:text-white"
                    >
                      <option value="">No club assigned</option>
                      {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                  <div className="flex justify-end pt-2">
                    <button type="button" onClick={() => { setStudentModal(false); setEditStudent(null); }} className="px-6 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors mr-2">Cancel</button>
                    <button type="submit" className="btn-premium px-6 py-2">Save Changes</button>
                  </div>
                </form>
              </Modal>
            </section>
          )}

          {tab === "events" && (
            <section className="animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Event Management</h3>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search events..."
                      value={eventQuery}
                      onChange={(e) => setEventQuery(e.target.value)}
                      className="input-premium w-56 pl-10"
                    />
                  </div>
                  <Link to="/events" className="text-brand-600 hover:text-brand-700 text-sm font-bold transition-colors">View Public Events</Link>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Event Title</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Club</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Date</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-500 dark:text-slate-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {events
                      .filter((e) => String(e.title || "").toLowerCase().includes(eventQuery.toLowerCase()))
                      .slice(0, 10)
                      .map((e) => {
                        const c = clubs.find((cl) => cl.id === e.clubId);
                        return (
                          <tr key={e.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                            <td className="py-4 px-6 flex items-center gap-3">
                              <div className="h-10 w-10 rounded-2xl overflow-hidden border border-white/20 shadow-sm bg-blue-500/10">
                                <CalendarDays className="h-6 w-6 text-blue-600 mx-auto" />
                              </div>
                              <div>
                                <p className="font-display font-bold text-slate-900 dark:text-white">{e.title || "Untitled event"}</p>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">{c?.name || e.clubName || "—"}</td>
                            <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">{formatDate(e.date)}</td>
                            <td className="py-4 px-6">
                              <button
                                title="Delete event"
                                aria-label={`Delete ${e.title}`}
                                onClick={() => handleDeleteEvent(e.id)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    }
                  </tbody>
                </table>
                {events.length === 0 && <EmptyState title="No events found" />}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
