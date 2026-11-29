import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Clock, CalendarDays, Megaphone, ArrowRight, Ticket, CheckCircle2, Bell, GraduationCap } from "lucide-react";
import { db } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate, timeAgo } from "../services/helpers.js";
import { StatCard, Badge } from "../components/ui.jsx";

export default function StudentDashboard() {
  const { user, myNotifications } = useAuth();
  const toast = useToast();
  const [data, setData] = useState({ approved: [], pending: [], events: [], announcements: [] });

  useEffect(() => {
    const clubs = db.getClubs();
    const ms = db.getMemberships().filter((m) => m.userId === user.id);
    const withClub = ms.map((m) => ({ ...m, club: clubs.find((c) => c.id === m.clubId) })).filter((m) => m.club);
    const myEvents = db.getEvents().filter((e) => e.registered?.includes(user.id));
    const anns = [...db.getAnnouncements()].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
    setData({ approved: withClub.filter((m) => m.status === "approved"), pending: withClub.filter((m) => m.status === "pending"), events: myEvents, announcements: anns });
  }, [user]);

  const registerQuick = (event) => {
    const updated = db.getEvents().map((e) => (e.id === event.id ? { ...e, registered: [...(e.registered || []), user.id] } : e));
    db.saveEvents(updated);
    toast.success(`Registered for "${event.title}"!`);
    setData((d) => ({ ...d, events: [...d.events, event] }));
  };

  const upcoming = db.getEvents().filter((e) => !e.registered?.includes(user.id)).slice(0, 3);
  const notifs = myNotifications().slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Welcome */}
      <div className="animate-fade-up grad-bg relative overflow-hidden rounded-[2rem] p-7 text-white sm:p-10">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="h-20 w-20 rounded-3xl border-4 border-white/30 object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white/30 bg-white/20 text-2xl font-extrabold backdrop-blur">{initials(user.name)}</span>
          )}
          <div className="flex-1">
            <p className="text-sm font-semibold text-white/75">Welcome back,</p>
            <h1 className="font-display text-3xl font-extrabold">{user.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
              <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4" /> {user.department} · {user.year}</span>
              <span>ID: {user.studentId}</span>
            </p>
          </div>
          <Link to="/profile" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-violet-700 shadow-lg transition hover:scale-105">Edit Profile</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Clubs Joined" value={data.approved.length} sub="Active memberships" />
        <StatCard icon={Clock} label="Pending Applications" value={data.pending.length} sub="Awaiting club head review" color="from-amber-500 to-orange-500" />
        <StatCard icon={CalendarDays} label="Events Registered" value={data.events.length} sub="Upcoming participations" color="from-blue-600 to-cyan-500" />
        <StatCard icon={Bell} label="Notifications" value={notifs.length} sub="Latest updates for you" color="from-pink-600 to-rose-500" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Joined clubs */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">My Clubs</h2>
              <Link to="/my-clubs" className="flex items-center gap-1 text-sm font-bold text-violet-700 dark:text-violet-300">View all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {data.approved.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">No clubs joined yet. <Link to="/clubs" className="font-bold text-violet-700">Explore clubs →</Link></p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.approved.map((m) => (
                  <Link key={m.id} to={`/clubs/${m.club.id}`} className="group flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:border-violet-300 hover:shadow-md dark:border-slate-800">
                    <img src={m.club.image} alt={m.club.name} className="h-14 w-14 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold group-hover:text-violet-700 dark:group-hover:text-violet-300">{m.club.name}</p>
                      <p className="text-xs text-slate-400">{m.role} · {m.club.members} members</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {data.pending.length > 0 && (
              <div className="mt-4 rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40">
                <p className="text-sm font-bold text-amber-700 dark:text-amber-300">Pending applications</p>
                {data.pending.map((m) => (
                  <p key={m.id} className="mt-1 text-sm text-slate-600 dark:text-slate-300">• {m.club.name} — applied {formatDate(m.appliedAt)}</p>
                ))}
              </div>
            )}
          </section>

          {/* Events */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Upcoming Events</h2>
              <Link to="/events" className="flex items-center gap-1 text-sm font-bold text-violet-700 dark:text-violet-300">All events <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.events.map((e) => (
                <div key={e.id} className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                  <img src={e.image} alt={e.title} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{e.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(e.date)} · {e.time} · {e.venue}</p>
                  </div>
                  <Badge color="bg-emerald-600 text-white"><CheckCircle2 className="mr-1 h-3 w-3" /> Registered</Badge>
                </div>
              ))}
              {upcoming.map((e) => (
                <div key={e.id} className="flex flex-col gap-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                  <img src={e.image} alt={e.title} className="h-14 w-full rounded-xl object-cover sm:w-14" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{e.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{e.clubName} · {formatDate(e.date)} · {e.venue}</p>
                  </div>
                  <button onClick={() => registerQuick(e)} className="flex items-center justify-center gap-1.5 rounded-full bg-violet-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-700"><Ticket className="h-3.5 w-3.5" /> Register</button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* Announcements */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Megaphone className="h-5 w-5 text-violet-600" /> Announcements</h2>
              <Link to="/announcements" className="text-sm font-bold text-violet-700 dark:text-violet-300">View all</Link>
            </div>
            <div className="mt-4 space-y-4">
              {data.announcements.map((a) => (
                <div key={a.id} className="border-l-4 border-violet-500 pl-4">
                  <p className="text-sm font-bold">{a.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{a.body}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{a.clubName} · {timeAgo(a.date)}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Notifications */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Bell className="h-5 w-5 text-violet-600" /> Notifications</h2>
            {notifs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">No notifications yet. Application updates and event alerts will appear here.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {notifs.map((n) => (
                  <div key={n.id} className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800">
                    <p className="text-sm font-bold">{n.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.at)}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Profile card */}
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Profile</h2>
            <div className="mt-4 flex items-center gap-3">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-14 w-14 rounded-2xl object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-sm font-bold text-white" style={{ background: avatarColor(user.name) }}>{initials(user.name)}</span>
              )}
              <div>
                <p className="font-bold">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
                <p className="text-xs text-slate-400">{user.studentId} · {user.department}</p>
              </div>
            </div>
            <Link to="/profile" className="mt-4 block rounded-full border border-violet-600 py-2.5 text-center text-sm font-bold text-violet-700 transition hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-slate-800">Manage Profile</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
