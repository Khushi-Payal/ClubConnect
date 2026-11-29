import { useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, ChevronRight, Filter, Star } from "lucide-react";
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
  const sectionRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => { setClubs(db.getClubs()); setLoading(false); }, 500);
    return () => clearTimeout(t);
  }, []);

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
    <div className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 section-reveal">
      {/* Background decorative */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 h-[400px] w-[400px] rounded-full bg-brand-500/5 blur-[160px]" />
        <div className="absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <PageHeader
          title="Explore Clubs"
          subtitle="Discover 10+ active societies across technology, arts, sports and culture."
          icon={<Filter className="h-6 w-6 text-brand-600" />}
        />

        {/* Filters Bar */}
        <div className="glass rounded-3xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center transition-all duration-400">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search clubs, categories, or tags..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent pl-10 pr-4 py-3 rounded-2xl border border-slate-200 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white transition-all"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm font-medium shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white transition-all"
            >
              <option value="All">All Categories</option>
              {CLUB_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm font-medium shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white transition-all"
            >
              <option value="popular">Most Popular</option>
              <option value="name">A-Z Name</option>
              <option value="newest">Newest Clubs</option>
            </select>
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-3xl skeleton-gradient animate-pulse" />
            ))
          ) : filtered.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <EmptyState
                title="No clubs found"
                description={`We couldn't find clubs matching "${query}" in "${category}" category.`}
                actionLabel="View All Clubs"
                onAction={() => { setQuery(""); setCategory("All"); }}
              />
            </div>
          ) : (
            filtered.map((club, idx) => (
              <div key={club.id} className="section-reveal" style={{ animationDelay: `${idx * 100}ms` }}>
                <ClubCard club={club} delay={0} />
              </div>
            ))
          )}
        </div>

        {/* Pagination / Load More Placeholder */}
        {filtered.length > 0 && !loading && (
          <div className="mt-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">Showing {filtered.length} clubs</p>
          </div>
        )}
      </div>
    </div>
  );
}
