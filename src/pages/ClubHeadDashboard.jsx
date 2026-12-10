import { useEffect, useMemo, useState } from "react";
import { Users, CalendarDays, Megaphone, ClipboardCheck, Check, X, Plus, Trash2, Edit3, UserCheck, Crown, ClipboardList } from "lucide-react";
import { db, uid, pushNotification, adjustClubMembers } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate } from "../services/helpers.js";
import { PageHeader, StatCard, Modal, Field, inputCls, Badge, EmptyState } from "../components/ui.jsx";

const TABS = [
  { id: "overview", label: "Overview", icon: ClipboardList },
  { id: "applications", label: "Applications", icon: ClipboardCheck },
  { id: "members", label: "Members", icon: Users },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "attendance", label: "Attendance", icon: UserCheck },
];

export default function ClubHeadDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("overview");
  const [club, setClub] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [users, setUsers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [eventModal, setEventModal] = useState(false);
  const [annModal, setAnnModal] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [eventForm, setEventForm] = useState({ title: "", date: "", time: "", venue: "", capacity: 100, description: "", image: "" });
  const [annForm, setAnnForm] = useState({ title: "", body: "", pinned: false });

  const load = () => {
    if (!user) {
      setClub(null);
      return;
    }
    const clubs = db.getClubs();
    const myClub = clubs.find((c) => c.id === user.clubId) || clubs.find((c) => c.headId === user.id) || null;
    setClub(myClub);
    if (!myClub) return;
    setMemberships(db.getMemberships().filter((m) => m.clubId === myClub.id));
    setEvents(db.getEvents().filter((e) => e.clubId === myClub.id));
    setAnnouncements(db.getAnnouncements().filter((a) => a.clubId === myClub.id));
    setUsers(db.getUsers());
    setAttendance(db.getAttendance());
  };
  useEffect(load, [user]);

  const pending = memberships.filter((m) => m.status === "pending");
  const members = memberships.filter((m) => m.status === "approved");
  const userOf = (id) => users.find((u) => u.id === id);

  const decide = (m, status) => {
    const updated = db.getMemberships().map((x) => (x.id === m.id ? { ...x, status } : x));
    db.saveMemberships(updated);
    // Keep the club's member count in sync with the approved memberships.
    // Only the approved <-> non-approved transition changes the count, so
    // clicking "approve" twice (or re-approving) cannot inflate it.
    const wasApproved = m.status === "approved";
    const isApproved = status === "approved";
    if (!wasApproved && isApproved) adjustClubMembers(club.id, 1);
    else if (wasApproved && !isApproved) adjustClubMembers(club.id, -1);
    pushNotification(m.userId, status === "approved" ? `Application approved!` : "Application update", status === "approved" ? `You are now a member of ${club.name}!` : `Your application to ${club.name} was not approved this time.`);
    toast.success(status === "approved" ? `Approved ${userOf(m.userId)?.name || "member"} for ${club.name}.` : `Rejected application for ${club.name}.`);
    load();
  };

  const changeRole = (m, role) => {
    db.saveMemberships(db.getMemberships().map((x) => (x.id === m.id ? { ...x, role } : x)));
    pushNotification(m.userId, "Role updated", `Your role in ${club.name} is now ${role}.`);
    toast.success(`Role updated to ${role}.`);
    load();
  };

  const removeMember = (m) => {
    db.saveMemberships(db.getMemberships().filter((x) => x.id !== m.id));
    // Only an approved membership contributed to the member count.
    if (m.status === "approved") adjustClubMembers(club.id, -1);
    pushNotification(m.userId, "Membership revoked", `Your membership in ${club.name} has been removed.`);
    toast.info(`${userOf(m.userId)?.name} removed from ${club.name}.`);
    load();
  };

  const openNewEvent = () => {
    setEditEvent(null);
    setEventForm({ title: "", date: "", time: "", venue: "", capacity: 100, description: "", image: "" });
    setEventModal(true);
  };
  const openEditEvent = (e) => {
    setEditEvent(e);
    setEventForm({ title: e.title, date: e.date, time: e.time, venue: e.venue, capacity: e.capacity, description: e.description, image: e.image });
    setEventModal(true);
  };

  const saveEvent = (ev) => {
    ev.preventDefault();
    if (!eventForm.title.trim() || !eventForm.date || !eventForm.venue.trim()) {
      toast.error("Title, date and venue are required.");
      return;
    }
    const all = db.getEvents();
    if (editEvent) {
      db.saveEvents(all.map((e) => (e.id === editEvent.id ? { ...e, ...eventForm, capacity: Number(eventForm.capacity) } : e)));
      toast.success("Event updated.");
    } else {
      all.push({ id: uid("ev"), clubId: club.id, clubName: club.name, ...eventForm, capacity: Number(eventForm.capacity), registered: [], status: "upcoming" });
      db.saveEvents(all);
      toast.success("Event created and published!");
    }
    setEventModal(false);
    load();
  };

  const deleteEvent = (e) => {
    db.saveEvents(db.getEvents().filter((x) => x.id !== e.id));
    toast.info("Event deleted.");
    load();
  };

  const saveAnnouncement = (ev) => {
    ev.preventDefault();
    if (!annForm.title.trim() || !annForm.body.trim()) {
      toast.error("Title and message are required.");
      return;
    }
    const all = db.getAnnouncements();
    all.unshift({ id: uid("an"), clubId: club.id, clubName: club.name, ...annForm, date: new Date().toISOString().slice(0, 10) });
    db.saveAnnouncements(all);
    members.forEach((m) => pushNotification(m.userId, `New announcement: ${annForm.title}`, `${club.name}: ${annForm.body.slice(0, 80)}...`));
    toast.success("Announcement published to all members!");
    setAnnModal(false);
    setAnnForm({ title: "", body: "", pinned: false });
    load();
  };

  const deleteAnnouncement = (a) => {
    db.saveAnnouncements(db.getAnnouncements().filter((x) => x.id !== a.id));
    toast.info("Announcement deleted.");
    load();
  };

  const markAttendance = (eventId, userId, present) => {
    const all = db.getAttendance();
    const existing = all.find((a) => a.eventId === eventId && a.userId === userId);
    if (existing) {
      db.saveAttendance(all.map((a) => (a.id === existing.id ? { ...a, present } : a)));
    } else {
      all.push({ id: uid("at"), eventId, userId, present, markedAt: new Date().toISOString().slice(0, 10) });
      db.saveAttendance(all);
    }
    load();
  };

  const attendanceFor = (eventId) => {
    const ev = events.find((e) => e.id === eventId);
    const registeredIds = ev?.registered || [];
    return registeredIds.map((id) => ({ user: userOf(id), record: attendance.find((a) => a.eventId === eventId && a.userId === id) })).filter((x) => x.user);
  };

  const [attEvent, setAttEvent] = useState("");

  const stats = useMemo(() => [
    { icon: Users, label: "Total Members", value: members.length, color: "from-violet-600 to-blue-600" },
    { icon: ClipboardCheck, label: "Pending Applications", value: pending.length, color: "from-amber-500 to-orange-500" },
    { icon: CalendarDays, label: "Club Events", value: events.length, color: "from-blue-600 to-cyan-500" },
    { icon: Megaphone, label: "Announcements", value: announcements.length, color: "from-pink-600 to-rose-500" },
  ], [members, pending, events, announcements]);

  if (!club) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <PageHeader title="Club Head Dashboard" subtitle="Manage your club from one place." />
        <EmptyState icon={Crown} title="No club assigned" subtitle="Your account is not linked to a club yet. Please contact the platform admin to assign you a club." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title={`${club.name} — Head Dashboard`} subtitle={`Welcome, ${user.name}. Manage applications, members, events, announcements and attendance.`}>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge>{club.category}</Badge>
          <Badge color="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">{club.members} members</Badge>
          <Badge color="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Head: {club.headName}</Badge>
        </div>
      </PageHeader>

      <div className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? "grad-bg text-white shadow-md shadow-violet-600/30" : "border border-slate-300 bg-white hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900"}`}>
            <t.icon className="h-4 w-4" /> {t.label}
            {t.id === "applications" && pending.length > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-violet-700">{pending.length}</span>}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="animate-fade-in space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => <StatCard key={s.label} {...s} />)}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold">Recent Applications</h3>
              {pending.length === 0 ? <p className="mt-3 text-sm text-slate-400">No pending applications. New applications will appear here.</p> : (
                <div className="mt-4 space-y-3">
                  {pending.slice(0, 4).map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(userOf(m.userId)?.name || "?") }}>{initials(userOf(m.userId)?.name || "?")}</span>
                        <div>
                          <p className="text-sm font-bold">{userOf(m.userId)?.name}</p>
                          <p className="text-xs text-slate-400">{m.position || m.role || "Member"} · {formatDate(m.appliedAt)}</p>
                        </div>
                      </div>
                      <button onClick={() => setTab("applications")} className="rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white">Review</button>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-lg font-bold">Upcoming Events</h3>
              {events.length === 0 ? <p className="mt-3 text-sm text-slate-400">No events yet. Create your first event!</p> : (
                <div className="mt-4 space-y-3">
                  {events.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800">
                      <img src={e.image} alt={e.title} className="h-11 w-11 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{e.title}</p>
                        <p className="text-xs text-slate-400">{formatDate(e.date)} · {e.registered?.length || 0} registered</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={openNewEvent} className="grad-bg mt-4 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Create Event</button>
            </section>
          </div>
        </div>
      )}

      {tab === "applications" && (
        <div className="animate-fade-in">
          {pending.length === 0 ? (
            <EmptyState icon={ClipboardCheck} title="No pending applications" subtitle="When students apply to join your club, their applications will appear here for review." />
          ) : (
            <div className="space-y-4">
              {pending.map((m) => {
                const u = userOf(m.userId);
                return (
                  <div key={m.id} className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white" style={{ background: avatarColor(u?.name || "?") }}>{initials(u?.name || "?")}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-bold">{u?.name} <span className="ml-1 text-xs font-semibold text-slate-400">{u?.studentId} · {u?.department} · {u?.year}</span></p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{u?.email}</p>
                        <p className="mt-2 text-sm"><strong>Position:</strong> {m.position || m.role || "Member"}</p>
                        {m.reason && <p className="mt-1.5 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">“{m.reason}”</p>}
                        <p className="mt-2 text-xs text-slate-400">Applied on {formatDate(m.appliedAt)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => decide(m, "approved")} className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"><Check className="h-4 w-4" /> Approve</button>
                        <button onClick={() => decide(m, "rejected")} className="flex items-center gap-1.5 rounded-full border border-red-300 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-800"><X className="h-4 w-4" /> Reject</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "members" && (
        <div className="animate-fade-in">
          {members.length === 0 ? (
            <EmptyState icon={Users} title="No members yet" subtitle="Approve applications to grow your club." />
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-4">Member</th>
                      <th className="px-5 py-4">Department</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m) => {
                      const u = userOf(m.userId);
                      return (
                        <tr key={m.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(u?.name || "?") }}>{initials(u?.name || "?")}</span>
                              <div><p className="font-bold">{u?.name}</p><p className="text-xs text-slate-400">{u?.email}</p></div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{u?.department}</td>
                          <td className="px-5 py-3.5">
                            <select value={m.role} onChange={(e) => changeRole(m, e.target.value)} className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900">
                              {["Member", "Vice President", "Secretary", "Treasurer", "Technical Lead", "Event Coordinator", "Social Media Head"].map((r) => <option key={r} value={r}>{r}</option>)}
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{formatDate(m.appliedAt)}</td>
                          <td className="px-5 py-3.5">
                            <button
                              aria-label={`Remove ${u?.name || "member"}`}
                              onClick={() => removeMember(m)}
                              className="flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "events" && (
        <div className="animate-fade-in">
          <div className="mb-5 flex justify-end">
            <button onClick={openNewEvent} className="grad-bg flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25"><Plus className="h-4 w-4" /> Create Event</button>
          </div>
          {events.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No events yet" subtitle="Create your first club event and start taking registrations." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e) => (
                <div key={e.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <img src={e.image} alt={e.title} className="h-36 w-full object-cover" />
                  <div className="p-5">
                    <h4 className="font-display text-base font-bold">{e.title}</h4>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(e.date)} · {e.time} · {e.venue}</p>
                    <p className="mt-1 text-xs text-slate-400">{e.registered?.length || 0}/{e.capacity} registered</p>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => openEditEvent(e)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-violet-600 py-2 text-xs font-bold text-violet-700 dark:text-violet-300"><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                      <button onClick={() => deleteEvent(e)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-red-300 py-2 text-xs font-bold text-red-600 dark:border-red-800"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "announcements" && (
        <div className="animate-fade-in">
          <div className="mb-5 flex justify-end">
            <button onClick={() => setAnnModal(true)} className="grad-bg flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25"><Plus className="h-4 w-4" /> New Announcement</button>
          </div>
          {announcements.length === 0 ? (
            <EmptyState icon={Megaphone} title="No announcements" subtitle="Publish your first announcement to notify all club members." />
          ) : (
            <div className="space-y-4">
              {announcements.map((a) => (
                <div key={a.id} className="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <p className="font-display font-bold">{a.title} {a.pinned && <Badge color="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Pinned</Badge>}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.body}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(a.date)}</p>
                  </div>
                  <button onClick={() => deleteAnnouncement(a)} className="rounded-full p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "attendance" && (
        <div className="animate-fade-in">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold">Select Event:</label>
            <select value={attEvent} onChange={(e) => setAttEvent(e.target.value)} className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900">
              <option value="">Choose an event...</option>
              {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
          </div>
          {!attEvent ? (
            <EmptyState icon={UserCheck} title="Select an event" subtitle="Choose one of your club events above to mark attendance for registered students." />
          ) : attendanceFor(attEvent).length === 0 ? (
            <EmptyState icon={UserCheck} title="No registrations yet" subtitle="Students who register for this event will appear here for attendance marking." />
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-4">Student</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Mark Present</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceFor(attEvent).map(({ user: u, record }) => (
                      <tr key={u.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(u.name) }}>{initials(u.name)}</span>
                            <div><p className="font-bold">{u.name}</p><p className="text-xs text-slate-400">{u.studentId} · {u.department}</p></div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          {!record ? (
                            <Badge color="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Not marked</Badge>
                          ) : record.present ? (
                            <Badge color="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Present</Badge>
                          ) : (
                            <Badge color="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">Absent</Badge>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex gap-2">
                            <button onClick={() => markAttendance(attEvent, u.id, true)} className={`rounded-full px-4 py-1.5 text-xs font-bold text-white transition ${record?.present ? "bg-emerald-600" : "bg-slate-300 hover:bg-emerald-600"}`}>
                              Present
                            </button>
                            <button onClick={() => markAttendance(attEvent, u.id, false)} className={`rounded-full px-4 py-1.5 text-xs font-bold text-white transition ${record && !record.present ? "bg-red-600" : "bg-slate-300 hover:bg-red-600"}`}>
                              Absent
                            </button>
                          </div>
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

      <Modal open={eventModal} onClose={() => setEventModal(false)} title={editEvent ? "Edit Event" : "Create Event"} wide>
        <form onSubmit={saveEvent} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Event Title"><input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="e.g. Annual Hackathon" className={inputCls} /></Field></div>
          <Field label="Date"><input type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} className={inputCls} /></Field>
          <Field label="Time"><input value={eventForm.time} onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })} placeholder="e.g. 10:00 AM" className={inputCls} /></Field>
          <Field label="Venue"><input value={eventForm.venue} onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })} placeholder="e.g. Main Auditorium" className={inputCls} /></Field>
          <Field label="Capacity"><input type="number" min="1" value={eventForm.capacity} onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })} className={inputCls} /></Field>
          <div className="sm:col-span-2"><Field label="Banner Image URL"><input value={eventForm.image} onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })} placeholder="https://images.unsplash.com/..." className={inputCls} /></Field></div>
          <div className="sm:col-span-2"><Field label="Description"><textarea value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} rows={3} placeholder="Describe the event..." className={inputCls} /></Field></div>
          <div className="flex gap-2 sm:col-span-2">
            <button type="button" onClick={() => setEventModal(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
            <button className="grad-bg flex-1 rounded-xl py-2.5 text-sm font-bold text-white">{editEvent ? "Save Changes" : "Publish Event"}</button>
          </div>
        </form>
      </Modal>

      <Modal open={annModal} onClose={() => setAnnModal(false)} title="New Announcement">
        <form onSubmit={saveAnnouncement} className="space-y-4">
          <Field label="Title"><input value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Announcement title" className={inputCls} /></Field>
          <Field label="Message"><textarea value={annForm.body} onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })} rows={4} placeholder="Write your announcement..." className={inputCls} /></Field>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={annForm.pinned} onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })} className="h-4 w-4 rounded accent-violet-600" /> Pin this announcement
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setAnnModal(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
            <button className="grad-bg flex-1 rounded-xl py-2.5 text-sm font-bold text-white">Publish</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
