import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Users, CalendarDays, MapPin, Clock, CheckCircle2, Send, ChevronLeft, BadgeCheck, Building2, Star } from "lucide-react";
import { db, uid, pushNotification } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { initials, avatarColor, formatDate } from "../services/helpers.js";
import { Badge, EmptyState, Modal } from "../components/ui.jsx";
import { useReveal } from "../hooks/useReveal.js";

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
  const [loading, setLoading] = useState(true);
  const sectionRef = useReveal();

  const load = () => {
    const c = db.getClubs().find((x) => x.id === id);
    setClub(c || null);
    if (!c) {
      setLoading(false);
      return;
    }
    const users = db.getUsers();
    const ms = db.getMemberships().filter((m) => m.clubId === id && m.status === "approved");
    setMembers(ms.map((m) => ({ ...m, user: users.find((u) => u.id === m.userId) })).filter((m) => m.user));
    setEvents(db.getEvents().filter((e) => e.clubId === id));
    const myM = user
      ? db.getMemberships().find((m) => m.userId === user.id && m.clubId === id)
      : null;
    setMyMembership(myM || null);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id, user]); // eslint-disable-line react-hooks/exhaustive-deps


  const handleApply = () => {
    if (!user) {
      toast.error("Please login first.");
      navigate("/login");
      return;
    }
    if (myMembership) {
      toast.info(myMembership.status === "approved" ? "You are already a member of this club." : "You already have an application pending.");
      setApplyOpen(false);
      return;
    }
    const newM = {
      id: uid("m"),
      userId: user.id,
      clubId: id,
      role: "Member",
      position: position.trim() || "Member",
      reason: reason.trim(),
      status: "pending",
      appliedAt: new Date().toISOString().slice(0, 10),
    };
    // `db` exposes get/save helpers — never mutate a non-existent property.
    db.saveMemberships([...db.getMemberships(), newM]);
    pushNotification(club.headId || "admin", "New Application", `Student ${user.name} applied for ${club.name}.`);
    toast.success("Application submitted! Waiting for approval.");
    setApplyOpen(false);
    setReason("");
    setPosition("");
    load();
  };

  const handleWithdraw = () => {
    if (!myMembership) return;
    db.saveMemberships(db.getMemberships().filter((m) => m.id !== myMembership.id));
    toast.success("Application withdrawn.");
    load();
  };

  if (loading) return <div className="min-h-screen p-8"><div className="h-96 rounded-3xl skeleton-gradient animate-pulse" /></div>;
  if (!club) return <EmptyState title="Club Not Found" description="The club you are looking for does not exist." actionLabel="Back to Explore" onAction={() => navigate("/clubs")} />;

  return (
    <div ref={sectionRef} className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 section-reveal">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-48 -left-48 h-[600px] w-[600px] rounded-full bg-brand-500/5 blur-[200px]" />
        <div className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[200px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 mb-8">
          <img src={club.image} alt={club.name} className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/40 to-transparent dark:from-slate-950/95" />
          <div className="relative p-8 sm:p-12 flex flex-col md:flex-row items-center gap-6">
            <div className="h-28 w-28 rounded-3xl overflow-hidden border-4 border-white/20 shadow-xl flex-shrink-0">
              <img src={club.image} alt={club.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <h1 className="font-display text-2xl font-bold text-white leading-tight">{club.name}</h1>
                <p className="text-xs text-white/80">{club.category}</p>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Badge text={club.category} color="brand" />
                <span className="text-xs text-white/70 flex items-center gap-1"><Star className="h-3 w-3 text-yellow-400" /> {club.rating}</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-white mb-3">{club.name}</h2>
              <p className="text-slate-200/90 text-sm leading-relaxed mb-6 max-w-2xl">{club.description}</p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-white/80"><Users className="h-5 w-5" /> {club.members} Members</div>
                <div className="flex items-center gap-2 text-white/80"><CalendarDays className="h-5 w-5" /> Founded {club.founded}</div>
                <div className="flex items-center gap-2 text-white/80"><MapPin className="h-5 w-5" /> {club.venue}</div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {!user ? (
                <Link to="/login" className="btn-premium w-full flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-5 w-5" /> Join Club
                </Link>
              ) : myMembership?.status === "approved" ? (
                <button className="btn-premium w-full flex items-center justify-center gap-2 bg-slate-900/80 text-white hover:bg-slate-800">
                  <BadgeCheck className="h-5 w-5" /> Member
                </button>
              ) : myMembership?.status === "pending" ? (
                <button onClick={handleWithdraw} className="rounded-full border border-slate-200 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-red-500/20 transition-colors dark:border-slate-800 dark:bg-slate-900/50">
                  Withdraw Application
                </button>
              ) : (
                <button onClick={() => setApplyOpen(true)} className="btn-premium w-full flex items-center justify-center gap-2">
                  <Send className="h-5 w-5" /> Apply Now
                </button>
              )}
              <Link to="/clubs" className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                <ChevronLeft className="h-5 w-5" /> Back to Explore
              </Link>
            </div>
          </div>
        </section>

        {/* Tabs / Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: About & Activities */}
          <div className="lg:col-span-2 space-y-8">
            <section className="premium-card p-8">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Building2 className="h-6 w-6 text-brand-600" /> About the Club
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">{club.description}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Founded</p>
                  <p className="font-display font-bold text-slate-900 dark:text-white">{club.founded}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Members</p>
                  <p className="font-display font-bold text-slate-900 dark:text-white">{club.members}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Location</p>
                  <p className="font-display font-bold text-slate-900 dark:text-white">{club.venue}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Tagline</p>
                  <p className="font-display font-bold text-slate-900 dark:text-white">{club.tagline}</p>
                </div>
              </div>
            </section>

            <section className="premium-card p-8">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Users className="h-6 w-6 text-brand-600" /> Club Members
              </h3>
              {members.length === 0 ? (
                <EmptyState title="No members yet" description="Be the first to join!" />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {members.slice(0, 8).map((m) => (
                    <div key={m.id} className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 bg-white/50 dark:border-slate-800 dark:bg-slate-900/50 transition-all duration-300 hover:scale-105">
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-white/20 shadow-sm" style={{ backgroundColor: avatarColor(m.user.name) }}>
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-white">{initials(m.user.name)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{m.user.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{m.position || m.role || "Member"}</p>
                      </div>
                    </div>
                  ))}
                  {members.length > 8 && (
                    <div className="flex items-center justify-center p-3 rounded-2xl border border-slate-200 bg-white/50 dark:border-slate-800 dark:bg-slate-900/50 hover:scale-105 transition-all cursor-pointer">
                      <span className="text-sm font-bold text-brand-600">+{members.length - 8} more</span>
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="premium-card-blue p-8">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <CalendarDays className="h-6 w-6 text-blue-600" /> Upcoming Events
              </h3>
              {events.length === 0 ? (
                <EmptyState title="No upcoming events" description="Check back soon for new activities." />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {events.slice(0, 4).map((e) => (
                    <div key={e.id} className="p-5 rounded-2xl border border-slate-200 bg-white/50 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 hover:shadow-xl hover:shadow-blue-600/10 transition-all duration-400">
                      <div className="flex justify-between items-start mb-3">
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600">{e.clubName}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(e.date)}</span>
                      </div>
                      <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">{e.title}</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{e.description.substring(0, 80)}...</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {e.time}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {e.venue}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Actions & Stats */}
          <div className="space-y-6">
            <section className="premium-card p-6">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Members</span>
                  <span className="font-display font-bold text-slate-900 dark:text-white">{club.members}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Events</span>
                  <span className="font-display font-bold text-slate-900 dark:text-white">{events.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Rating</span>
                  <span className="font-display font-bold text-slate-900 dark:text-white">{club.rating} / 5</span>
                </div>
              </div>
            </section>

            {user && (
              <section className="premium-card p-6">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Your Status</h3>
                {myMembership ? (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-50 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-900/30">
                    <BadgeCheck className="h-5 w-5 text-brand-600" />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{myMembership.status === "approved" ? "Member" : "Pending"}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{myMembership.position}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Not a member yet. Apply to join!</p>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {applyOpen && (
        <Modal title="Apply to Join Club" onClose={() => setApplyOpen(false)} open={applyOpen}>
          <form onSubmit={(e) => { e.preventDefault(); handleApply(); }} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">Desired Position</label>
              <input
                type="text"
                placeholder="e.g. Member, Treasurer, Lead"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="input-premium w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">Reason for Joining</label>
              <textarea
                rows={3}
                placeholder="Tell us why you want to join..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-premium w-full"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setApplyOpen(false)} className="px-6 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">Cancel</button>
              <button type="submit" className="btn-premium px-6 py-2">Submit Application</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
