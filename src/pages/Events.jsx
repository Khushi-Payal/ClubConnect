import { useEffect, useMemo, useState } from "react";
import { Search, CheckCircle2, Ticket, Users } from "lucide-react";
import { db, pushNotification } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader, EventCard, EmptyState } from "../components/ui.jsx";

export default function Events() {
  const { user } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const load = () => setEvents(db.getEvents());
  useEffect(load, []);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      const q = query.toLowerCase();
      const matchQ =
        !q ||
        String(e.title || "").toLowerCase().includes(q) ||
        String(e.clubName || "").toLowerCase().includes(q) ||
        String(e.venue || "").toLowerCase().includes(q);
      const matchF = filter === "all" || (filter === "registered" && user && e.registered?.includes(user.id)) || (filter === "upcoming" && e.date >= new Date().toISOString().slice(0, 10));
      return matchQ && matchF;
    });
  }, [events, query, filter, user]);

  const register = (event) => {
    if (!user) {
      toast.info("Please login to register for events.");
      return;
    }
    if (event.registered?.includes(user.id)) {
      toast.info("You are already registered for this event.");
      return;
    }
    if ((event.registered?.length || 0) >= event.capacity) {
      toast.error("This event is fully booked.");
      return;
    }
    const updated = db.getEvents().map((e) => (e.id === event.id ? { ...e, registered: [...(e.registered || []), user.id] } : e));
    db.saveEvents(updated);
    const club = db.getClubs().find((c) => c.id === event.clubId);
    if (club?.headId) pushNotification(club.headId, "New event registration", `${user.name} registered for "${event.title}".`);
    toast.success(`Registered for "${event.title}"! See you there.`);
    load();
  };

  const unregister = (event) => {
    if (!user) return;
    const updated = db.getEvents().map((e) => (e.id === event.id ? { ...e, registered: (e.registered || []).filter((id) => id !== user.id) } : e));
    db.saveEvents(updated);
    toast.info(`Unregistered from "${event.title}".`);
    load();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Events" subtitle="Discover upcoming events across all clubs. Register in one click and add them to your calendar." />

      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events by title, club or venue..." className="w-full rounded-full border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-slate-700 dark:bg-slate-900" />
        </div>
        <div className="flex gap-2">
          {[
            { id: "all", label: "All Events" },
            { id: "upcoming", label: "Upcoming" },
            { id: "registered", label: "My Registrations" },
          ].map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${filter === f.id ? "grad-bg text-white shadow-md shadow-violet-600/30" : "border border-slate-300 bg-white hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Ticket} title="No events found" subtitle="Try a different search or filter. New events are added by club heads regularly." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e, i) => {
            const isReg = user && e.registered?.includes(user.id);
            const full = (e.registered?.length || 0) >= e.capacity;
            return (
              <EventCard
                key={e.id}
                event={e}
                delay={i * 60}
                footer={
                  <div className="mt-4">
                    {isReg ? (
                      <div className="flex gap-2">
                        <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-100 py-2.5 text-sm font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Registered
                        </span>
                        <button onClick={() => unregister(e)} className="rounded-full border border-red-300 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/40">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => register(e)} disabled={full} className="grad-bg flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/25 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                        <Ticket className="h-4 w-4" /> {full ? "Event Full" : "Register Now"}
                      </button>
                    )}
                    <p className="mt-2 flex items-center justify-center gap-1 text-xs text-slate-400"><Users className="h-3.5 w-3.5" /> {e.registered?.length || 0} of {e.capacity} seats filled</p>
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
