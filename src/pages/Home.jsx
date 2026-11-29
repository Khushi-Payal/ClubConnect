import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Users, CalendarDays, Sparkles, Trophy, Quote, ChevronRight, Star, GraduationCap, Building2 } from "lucide-react";
import { db } from "../services/db.js";
import { HERO_IMAGE, CAMPUS_IMAGES, TESTIMONIALS } from "../data/seed.js";
import { ClubCard, EventCard } from "../components/ui.jsx";

function useCountUp(target, duration = 1400) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function Stat({ value, label, icon: Icon }) {
  const v = useCountUp(value);
  return (
    <div className="group relative overflow-hidden rounded-3xl bg-white/80 p-6 shadow-sm transition-all duration-400 hover:shadow-xl hover:shadow-violet-600/10 dark:bg-slate-900/80 dark:border dark:border-slate-800">
      <div className="absolute -right-6 -top-6 opacity-10 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-20">
        <Icon className="h-24 w-24 text-violet-500" />
      </div>
      <div className="relative z-10 flex flex-col items-center">
        <p className="font-display text-4xl font-extrabold text-brand-600 dark:text-brand-400">{v.toLocaleString()}+</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setClubs(db.getClubs());
      setEvents(db.getEvents().slice(0, 3));
      setLoading(false);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  // Intersection Observer for section reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const totalMembers = clubs.reduce((s, c) => s + (c.members || 0), 0);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <img src={HERO_IMAGE} alt="Students collaborating on campus" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000" />
        <div className="absolute inset-0 bg-gradient-to-r from-violet-950/90 via-indigo-950/75 to-blue-950/60" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <div className="animate-fade-up max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur border border-white/20">
              <Sparkles className="h-3.5 w-3.5" /> University Club Management
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">
              Find Your Club.<br />Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-blue-300">Community.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
              Club Connect brings every club, event and announcement of your university into one beautiful platform. Discover your passion, join a community, and make memories that last.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/clubs" className="grad-bg flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-900/40 transition hover:scale-105">
                Explore Clubs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/events" className="flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                <CalendarDays className="h-4 w-4" /> Upcoming Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="grad-bg relative -mt-1 section-reveal">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-4">
          <Stat value={clubs.length || 10} label="Active Clubs" icon={Building2} />
          <Stat value={totalMembers || 1200} label="Members" icon={Users} />
          <Stat value={events.length || 6} label="Events This Semester" icon={CalendarDays} />
          <Stat value={45} label="Awards Won" icon={Trophy} />
        </div>
      </section>

      {/* POPULAR CLUBS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 section-reveal">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">Discover</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold">Popular Clubs</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">From coding to cultural — there's a club for every passion.</p>
          </div>
          <Link to="/clubs" className="flex items-center gap-1 text-sm font-bold text-violet-700 hover:gap-2 dark:text-violet-300 transition-colors">View all clubs <ChevronRight className="h-4 w-4" /></Link>
        </div>
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-72 rounded-3xl skeleton-gradient" />)}</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clubs.slice(0, 6).map((c, i) => <ClubCard key={c.id} club={c} delay={i * 80} />)}
          </div>
        )}
      </section>

      {/* CAMPUS STRIP */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 section-reveal">
        <div className="grid gap-4 sm:grid-cols-3">
          {CAMPUS_IMAGES.map((src, i) => (
            <div key={i} className="group relative h-56 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800">
              <img src={src} alt={`Campus ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="rounded-full bg-white/90 p-3 backdrop-blur shadow-lg">
                  <GraduationCap className="h-6 w-6 text-brand-600" />
                </div>
              </div>
              <p className="absolute bottom-4 left-4 font-display text-sm font-bold text-white drop-shadow-md">{["Campus Events", "Study Groups", "Student Life"][i]}</p>
            </div>
          ))}\n        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="bg-white py-16 dark:bg-slate-900/50 section-reveal">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Don't Miss Out</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold">Upcoming Events</h2>
            </div>
            <Link to="/events" className="flex items-center gap-1 text-sm font-bold text-violet-700 hover:gap-2 dark:text-violet-300 transition-colors">All events <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e, i) => <EventCard key={e.id} event={e} delay={i * 80} />)}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 section-reveal">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">Student Stories</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold">Loved by Students</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <figure key={i} style={{ animationDelay: `${i * 100}ms` }} className="animate-fade-up relative rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900 premium-card">
              <Quote className="absolute right-6 top-6 h-8 w-8 text-violet-100 dark:text-violet-950" />
              <div className="flex gap-1">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`h-4 w-4 ${s <= t.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />)}</div>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">“{t.quote}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <img src={t.avatar} alt={t.name} loading="lazy" className="h-11 w-11 rounded-full object-cover border border-white/20 shadow-sm" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}\n        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 section-reveal">
        <div className="grad-bg relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 border-brand-gradient">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <Trophy className="mx-auto h-10 w-10 text-white/90" />
            <h2 className="mt-4 font-display text-3xl font-extrabold text-white">Ready to join your first club?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">Create your free account in under a minute and start exploring clubs, events and announcements today.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/signup" className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-violet-700 shadow-xl transition hover:scale-105">Create Free Account</Link>
              <Link to="/clubs" className="flex items-center gap-2 rounded-full border border-white/50 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"><Users className="h-4 w-4" /> Browse Clubs</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
