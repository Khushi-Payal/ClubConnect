import { useEffect, useMemo, useState } from "react";
import { Search, Megaphone, Pin, Clock } from "lucide-react";
import { db } from "../services/db.js";
import { PageHeader, EmptyState, Badge } from "../components/ui.jsx";
import { timeAgo } from "../services/helpers.js";

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const sorted = [...db.getAnnouncements()].sort((a, b) => (b.pinned - a.pinned) || (new Date(b.date) - new Date(a.date)));
    setItems(sorted);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return items.filter(
      (a) =>
        !q ||
        String(a.title || "").toLowerCase().includes(q) ||
        String(a.body || "").toLowerCase().includes(q) ||
        String(a.clubName || "").toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <PageHeader title="Announcements" subtitle="Club announcements, meeting updates and important notices — all in one place." />

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search announcements..." className="w-full rounded-full border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm shadow-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-slate-700 dark:bg-slate-900" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Megaphone} title="No announcements" subtitle="No announcements match your search. Check back soon!" />
      ) : (
        <div className="space-y-4">
          {filtered.map((a, i) => (
            <article key={a.id} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{a.clubName}</Badge>
                {a.pinned && <span className="flex items-center gap-1 text-xs font-bold text-amber-600"><Pin className="h-3.5 w-3.5" /> Pinned</span>}
                <span className="ml-auto flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3.5 w-3.5" /> {timeAgo(a.date)}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{a.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
