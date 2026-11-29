import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { db } from "../services/db.js";
import { CLUB_CATEGORIES } from "../data/seed.js";
import { PageHeader, ClubCard, EmptyState, SkeletonCard } from "../components/ui.jsx";
import { useEffect } from "react";

export default function ExploreClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    const t = setTimeout(() => { setClubs(db.getClubs()); setLoading(false); }, 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    let list = clubs.filter((c) => {
      const matchCat = category === "All" || c.category === category;
      const q = query.toLowerCase();
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (sort === "popular") list = [...list].sort((a, b) => b.members - a.members);
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "newest") list = [...list].sort((a, b) => b.founded - a.founded);
    return list;
  }, [clubs, query, category, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Explore Clubs" subtitle="Discover clubs that match your passion. Search, filter by category and apply in one click." />

      <div className="animate-fade-up mb-8 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clubs by name, tagline or keyword..." className="w-full rounded-full border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm shadow-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-slate-700 dark:bg-slate-900" />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900">
            <option value="popular">Most Popular</option>
            <option value="name">Name (A–Z)</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {CLUB_CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${category === c ? "grad-bg text-white shadow-md shadow-violet-600/30" : "border border-slate-300 bg-white hover:border-violet-400 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:hover:text-violet-300"}`}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No clubs found" subtitle="Try a different search term or category. New clubs are added every semester!" />
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Showing <strong className="text-slate-800 dark:text-white">{filtered.length}</strong> club{filtered.length !== 1 ? "s" : ""}</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c, i) => <ClubCard key={c.id} club={c} delay={i * 60} />)}
          </div>
        </>
      )}
    </div>
  );
}
