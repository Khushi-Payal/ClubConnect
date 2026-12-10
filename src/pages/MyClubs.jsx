import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Clock, XCircle, BadgeCheck, CalendarDays } from "lucide-react";
import { db, adjustClubMembers } from "../services/db.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { PageHeader, EmptyState, Badge } from "../components/ui.jsx";
import { formatDate } from "../services/helpers.js";

export default function MyClubs() {
  const { user } = useAuth();
  const toast = useToast();
  const [approved, setApproved] = useState([]);
  const [pending, setPending] = useState([]);
  const [rejected, setRejected] = useState([]);

  const load = () => {
    if (!user) {
      setApproved([]);
      setPending([]);
      setRejected([]);
      return;
    }
    const clubs = db.getClubs();
    const ms = db.getMemberships().filter((m) => m.userId === user.id);
    const withClub = ms.map((m) => ({ ...m, club: clubs.find((c) => c.id === m.clubId) })).filter((m) => m.club);
    setApproved(withClub.filter((m) => m.status === "approved"));
    setPending(withClub.filter((m) => m.status === "pending"));
    setRejected(withClub.filter((m) => m.status === "rejected"));
  };
  useEffect(load, [user]);

  const leave = (m) => {
    db.saveMemberships(db.getMemberships().filter((x) => x.id !== m.id));
    adjustClubMembers(m.club.id, -1);
    toast.info(`You left ${m.club.name}.`);
    load();
  };

  const withdraw = (m) => {
    db.saveMemberships(db.getMemberships().filter((x) => x.id !== m.id));
    toast.info(`Application to ${m.club.name} withdrawn.`);
    load();
  };

  const ClubRow = ({ m, status }) => (
    <div className="animate-fade-up flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
      <img src={m.club.image} alt={m.club.name} className="h-24 w-full rounded-2xl object-cover sm:h-20 sm:w-32" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-bold">{m.club.name}</h3>
          {status === "approved" && <Badge color="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><BadgeCheck className="mr-1 h-3 w-3" /> Member</Badge>}
          {status === "pending" && <Badge color="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>}
          {status === "rejected" && <Badge color="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"><XCircle className="mr-1 h-3 w-3" /> Rejected</Badge>}
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{m.club.tagline}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {m.club.members} members</span>
          <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Applied {formatDate(m.appliedAt)}</span>
          {status === "approved" && <span>Role: <strong className="text-violet-700 dark:text-violet-300">{m.role}</strong></span>}
        </p>
      </div>
      <div className="flex gap-2">
        <Link to={`/clubs/${m.club.id}`} className="rounded-full border border-violet-600 px-4 py-2 text-sm font-bold text-violet-700 transition hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-slate-800">View</Link>
        {status === "approved" && <button onClick={() => leave(m)} className="rounded-full border border-red-300 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/40">Leave</button>}
        {status !== "approved" && <button onClick={() => withdraw(m)} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">Withdraw</button>}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="My Clubs" subtitle={`You are a member of ${approved.length} club${approved.length !== 1 ? "s" : ""}. Manage your memberships here.`} />

      {approved.length === 0 && pending.length === 0 && rejected.length === 0 ? (
        <EmptyState
          icon={Users}
          title="You haven't joined any clubs yet"
          subtitle="Explore clubs and apply to join. Your memberships will appear here."
          action={<Link to="/clubs" className="grad-bg mt-5 rounded-full px-6 py-2.5 text-sm font-bold text-white">Explore Clubs</Link>}
        />
      ) : (
        <div className="space-y-8">
          {approved.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-lg font-bold">Joined Clubs ({approved.length})</h2>
              <div className="space-y-4">{approved.map((m) => <ClubRow key={m.id} m={m} status="approved" />)}</div>
            </section>
          )}
          {pending.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-lg font-bold">Pending Applications ({pending.length})</h2>
              <div className="space-y-4">{pending.map((m) => <ClubRow key={m.id} m={m} status="pending" />)}</div>
            </section>
          )}
          {rejected.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-lg font-bold">Rejected ({rejected.length})</h2>
              <div className="space-y-4">{rejected.map((m) => <ClubRow key={m.id} m={m} status="rejected" />)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
