import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Users, Clock, CalendarDays, Megaphone, ArrowRight, Ticket, CheckCircle2, Bell, GraduationCap, Sparkles } from "lucide-react";
import { db } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate, timeAgo } from "../services/helpers.js";
import { StatCard, Badge, EmptyState } from "../components/ui.jsx";

export default function StudentDashboard() {
  const { user, myNotifications } = useAuth();
  const toast = useToast();
  const [data, setData] = useState({ approved: [], pending: [], events: [], announcements: [] });
  const sectionRef = useRef(null);

  useEffect(() => {
    const clubs = db.getClubs();
    const ms = db.getMemberships().filter((m) => m.userId === user.id);
    const withClub = ms.map((m) => ({ ...m, club: clubs.find((c) => c.id === m.clubId) })).filter((m) => m.club);
    const myEvents = db.getEvents().filter((e) => e.registered?.includes(user.id));
    const anns = [...db.getAnnouncements()].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
    setData({ approved: withClub.filter((m) => m.status === "approved"), pending: withClub.filter((m) => m.status === "pending"), events: myEvents, announcements: anns });
  }, [user]);

  // Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const registerQuick = (event) => {
    const updated = db.getEvents().map((e) => (e.id === event.id ? { ...e, registered: [...(e.registered || []), user.id] } : e));
    db.saveEvents(updated);
    toast.success(`Registered for "${event.title}"!`);
    setData((d) => ({ ...d, events: [...d.events, event] }));
  };

  return (
    <div className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 section-reveal">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-48 -left-48 h-[600px] w-[600px] rounded-full bg-brand-500/5 blur-[200px]" />
        <div className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[200px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Welcome Banner */}
        <section ref={sectionRef} className="premium-card p-8 mb-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-brand-500/10 blur-[80px]" />
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur border border-white/20 text-sm font-bold text-white mb-3">
              <Sparkles className="h-4 w-4 text-yellow-400" /> Welcome back, {user?.name || "Student"}
            </div>
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mb-2">Your Campus Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl">Manage your clubs, track events, and stay updated with announcements.</p>
          </div>
          <div className="flex-shrink-0">
            <div className="h-24 w-24 rounded-3xl overflow-hidden border-4 border-white/20 shadow-xl flex items-center justify-center bg-brand-500/20">
              <GraduationCap className="h-12 w-12 text-brand-600" />
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Joined Clubs" value={data.approved.length} icon={Users} color="brand" delay={100} />
          <StatCard title="Pending Apps" value={data.pending.length} icon={CheckCircle2} color="blue" delay={200} />
          <StatCard title="Upcoming Events" value={data.events.length} icon={CalendarDays} color="violet" delay={300} />
          <StatCard title="Notifications" value={myNotifications?.length || 0} icon={Bell} color="purple" delay={400} />
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Joined Clubs & Pending */}
          <div className="lg:col-span-2 space-y-8">
            <section className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="h-6 w-6 text-brand-600" /> My Clubs
                </h3>
                <Link to="/my-clubs" className="text-brand-600 hover:text-brand-700 text-sm font-bold transition-colors">View All</Link>
              </div>
              {data.approved.length === 0 && data.pending.length === 0 ? (
                <EmptyState title="No clubs joined" description="Explore clubs and apply to join." actionLabel="Explore" onAction={() => navigate("/clubs")} />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.approved.slice(0, 4).map((m) => (
                    <div key={m.club.id} className="premium-card p-4 flex items-center gap-4 transition-all duration-400 group">
                      <div className="h-12 w-12 rounded-2xl overflow-hidden border border-white/20 shadow-sm">
                        <img src={m.club.image} alt={m.club.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">{m.club.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{m.position} • {m.club.category}</p>
                      </div>
                      <Link to={`/clubs/${m.club.id}`} className="text-brand-600 hover:text-brand-700">
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  ))}
                  {data.pending.length > 0 && (
                    <div className="p-4 rounded-2xl border-2 border-dashed border-brand-200 dark:border-brand-900/30 bg-brand-50/30 dark:bg-brand-950/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-brand-500" />
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{data.pending.length} Pending</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Waiting for approval</p>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-slate-400" />
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="premium-card-blue p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarDays className="h-6 w-6 text-blue-600" /> My Events
                </h3>
                <Link to="/events" className="text-blue-600 hover:text-blue-700 text-sm font-bold transition-colors">View All</Link>
              </div>
              {data.events.length === 0 ? (
                <EmptyState title="No events registered" description="Browse events and register." actionLabel="Browse Events" onAction={() => navigate("/events")} />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.events.slice(0, 4).map((e) => (
                    <div key={e.id} className="p-4 rounded-2xl border border-slate-200 bg-white/50 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 transition-all duration-400 group hover:shadow-xl hover:shadow-blue-600/10">
                      <div className="flex justify-between items-start mb-2">
                        <Badge text={e.type} color="blue" />
                        <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(e.date)}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-1">{e.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{e.venue}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Announcements & Quick Actions */}
          <div className="space-y-6">
            <section className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Megaphone className="h-6 w-6 text-violet-600" /> Announcements
                </h3>
              </div>
              {data.announcements.length === 0 ? (
                <EmptyState title="No announcements" description="Stay tuned for updates." />
              ) : (
                <div className="space-y-4">
                  {data.announcements.map((a) => (
                    <div key={a.id} className="p-4 rounded-2xl border border-slate-200 bg-white/50 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 group hover:shadow-xl hover:shadow-violet-600/10 transition-all duration-400">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${a.pinned ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {a.pinned ? 'PINNED' : 'UPDATE'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{timeAgo(a.date)}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-1">{a.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{a.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="premium-card p-6 bg-gradient-to-br from-brand-500/10 via-blue-500/10 to-transparent border border-brand-500/20 dark:border-brand-500/10">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Ticket className="h-6 w-6 text-brand-600" /> Quick Actions
              </h3>
              <div className="space-y-3">
                <Link to="/clubs" className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:bg-white/80 dark:hover:bg-slate-900 transition-all">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><GraduationCap className="h-4 w-4 text-brand-600" /> Explore Clubs</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
                <Link to="/events" className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:bg-white/80 dark:hover:bg-slate-900 transition-all">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-600" /> Register Events</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
                <Link to="/profile" className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:bg-white/80 dark:hover:bg-slate-900 transition-all">
                  <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Users className="h-4 w-4 text-violet-600" /> Edit Profile</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
