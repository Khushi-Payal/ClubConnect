import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Users, CalendarDays, MapPin, Clock, User, CheckCircle2, Send, ChevronLeft, Sparkles, BadgeCheck, XCircle } from "lucide-react";
import { db, uid, pushNotification } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate } from "../services/helpers.js";
import { Badge, EmptyState } from "../components/ui.jsx";

export default function ClubDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [myMembership, setMyMembership] = useState(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [position, setPosition] = useState("");

  const load = () => {
    const c = db.getClubs().find((x) => x.id === id);
    setClub(c || null);
    if (!c) return;
    const users = db.getUsers();
    const ms = db.getMemberships().filter((m) => m.clubId === id && m.status === "approved");
    setMembers(ms.map((m) => ({ ...m, user: users.find((u) => u.id === m.userId) })).filter((m) => m.user));
    setEvents(db.getEvents().filter((e) => e.clubId === id));
    if (user) setMyMembership(db.getMemberships().find((m) => m.clubId === id && m.userId === user.id) || null);
  };

  useEffect(load, [id, user]);

  if (!club) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <EmptyState title="Club not found" subtitle="This club may have been removed or the link is incorrect." action={<Link to="/clubs" className="grad-bg mt-5 rounded-full px-6 py-2.5 text-sm font-bold text-white">Browse Clubs</Link>} />
      </div>
    );
  }

  const apply = (ev) => {
    ev.preventDefault();
    if (!user) {
      toast.info("Please login to apply for membership.");
      navigate("/login");
      return;
    }
    if (reason.trim().length < 10) {
      toast.error("Please write a short reason (min 10 characters).");
      return;
    }
    const ms = db.getMemberships();
    ms.push({ id: uid("m"), userId: user.id, clubId: club.id, role: "Member", status: "pending", appliedAt: new Date().toISOString().slice(0, 10), reason: reason.trim(), position: position || "General Member" });
    db.saveMemberships(ms);
    const clubs = db.getClubs().map((c) => (c.id === club.id ? { ...c, members: c.members + 1 } : c));
    db.saveClubs(clubs);
    if (club.headId) pushNotification(club.headId, "New membership application", `${user.name} applied to join ${club.name}.`);
    toast.success(`Application submitted for ${club.name}! The club head will review it.`);
    setApplyOpen(false);
    setReason("");
    setPosition("");
    load();
  };

  const withdraw = () => {
    const ms = db.getMemberships().filter((m) => !(m.clubId === club.id && m.userId === user.id));
    db.saveMemberships(ms);
    toast.info(`Application withdrawn from ${club.name}.`);
    load();
  };

  return (
    <div>
      {/* HERO */}
      <div className="relative h-72 sm:h-96">
        <img src={club.image} alt={club.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 sm:px-6">
          <Link to="/clubs" className="mb-auto mt-4 flex w-fit items-center gap-1 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-white/25">
            <ChevronLeft className="h-4 w-4" /> All Clubs
          </Link>
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="bg-white/90 text-violet-700">{club.category}</Badge>
              <span className="text-xs font-semibold text-white/70">Est. {club.founded}</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">{club.name}</h1>
            <p className="mt-1 text-white/80">{club.tagline}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="font-display text-xl font-bold">About the Club</h2>
            <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{club.description}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <Clock className="h-5 w-5 text-violet-600" />
                <div><p className="text-xs text-slate-400">Meetings</p><p className="text-sm font-semibold">{club.meetingDay}</p></div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <MapPin className="h-5 w-5 text-violet-600" />
                <div><p className="text-xs text-slate-400">Venue</p><p className="text-sm font-semibold">{club.venue}</p></div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <User className="h-5 w-5 text-violet-600" />
                <div><p className="text-xs text-slate-400">Club Head</p><p className="text-sm font-semibold">{club.headName}</p></div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                <Users className="h-5 w-5 text-violet-600" />
                <div><p className="text-xs text-slate-400">Total Members</p><p className="text-sm font-semibold">{club.members}</p></div>
              </div>
            </div>
          </section>

          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="font-display text-xl font-bold">Activities & Events</h2>
            <ul className="mt-4 space-y-3">
              {club.activities.map((a) => (
                <li key={a} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {a}
                </li>
              ))}
            </ul>
            {events.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Upcoming club events</h3>
                <div className="mt-3 space-y-2">
                  {events.map((e) => (
                    <Link key={e.id} to="/events" className="flex items-center justify-between rounded-2xl bg-violet-50 px-4 py-3 text-sm font-medium transition hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-950">
                      <span>{e.title}</span>
                      <span className="text-xs text-slate-500">{formatDate(e.date)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="font-display text-xl font-bold">Members ({members.length})</h2>
            {members.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">No approved members yet. Be the first to join!</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
                    {m.user.avatar ? (
                      <img src={m.user.avatar} alt={m.user.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(m.user.name) }}>{initials(m.user.name)}</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{m.user.name}</p>
                      <p className="text-xs text-slate-400">{m.role} · {m.user.department}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-6">
          <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold">Join {club.name}</h3>
            {myMembership?.status === "approved" ? (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center dark:bg-emerald-950/40">
                <BadgeCheck className="mx-auto h-8 w-8 text-emerald-500" />
                <p className="mt-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">You are a member!</p>
                <p className="text-xs text-slate-500">Role: {myMembership.role}</p>
                <Link to="/my-clubs" className="mt-3 block rounded-full bg-emerald-600 py-2.5 text-sm font-bold text-white">View My Clubs</Link>
              </div>
            ) : myMembership?.status === "pending" ? (
              <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-center dark:bg-amber-950/40">
                <Clock className="mx-auto h-8 w-8 text-amber-500" />
                <p className="mt-2 text-sm font-bold text-amber-700 dark:text-amber-300">Application Pending</p>
                <p className="text-xs text-slate-500">Applied on {formatDate(myMembership.appliedAt)}. The club head is reviewing your application.</p>
                <button onClick={withdraw} className="mt-3 w-full rounded-full border border-amber-300 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:hover:bg-amber-950">Withdraw Application</button>
              </div>
            ) : myMembership?.status === "rejected" ? (
              <div className="mt-4 rounded-2xl bg-red-50 p-4 text-center dark:bg-red-950/40">
                <XCircle className="mx-auto h-8 w-8 text-red-500" />
                <p className="mt-2 text-sm font-bold text-red-700 dark:text-red-300">Application Rejected</p>
                <p className="text-xs text-slate-500">You can apply again — tell us more about your interests!</p>
                <button onClick={() => setApplyOpen(true)} className="grad-bg mt-3 w-full rounded-full py-2.5 text-sm font-bold text-white">Apply Again</button>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Submit an application and the club head will review it.</p>
                <button onClick={() => (user ? setApplyOpen(true) : (toast.info("Please login to apply."), navigate("/login")))} className="grad-bg mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/30 transition hover:opacity-90">
                  <Send className="h-4 w-4" /> Apply Now
                </button>
              </>
            )}
          </div>

          <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold">Open Positions</h3>
            <ul className="mt-3 space-y-2">
              {club.positions.map((p) => (
                <li key={p} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium dark:bg-slate-800">
                  <Sparkles className="h-4 w-4 text-violet-600" /> {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-fade-up rounded-3xl bg-gradient-to-br from-violet-600 to-blue-600 p-6 text-white">
            <CalendarDays className="h-8 w-8" />
            <h3 className="mt-3 font-display text-lg font-bold">Next Meeting</h3>
            <p className="mt-1 text-sm text-white/85">{club.meetingDay}</p>
            <p className="text-sm text-white/85">{club.venue}</p>
          </div>
        </aside>
      </div>

      {applyOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setApplyOpen(false)}>
          <form onSubmit={apply} onClick={(e) => e.stopPropagation()} className="animate-scale-in w-full max-w-md rounded-3xl bg-white p-6 dark:bg-slate-900">
            <h3 className="font-display text-xl font-bold">Apply to {club.name}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Tell the club head why you'd like to join.</p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">Position (optional)</span>
              <select value={position} onChange={(e) => setPosition(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900">
                <option value="">General Member</option>
                {club.positions.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold">Why do you want to join?</span>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} placeholder="I want to join because..." className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setApplyOpen(false)} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
              <button className="grad-bg flex-1 rounded-xl py-2.5 text-sm font-bold text-white">Submit Application</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
