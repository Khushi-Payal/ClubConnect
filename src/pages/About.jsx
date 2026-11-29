import { Target, Eye, Heart, Users, CalendarDays, Megaphone, ShieldCheck, Zap, Sparkles } from "lucide-react";
import { PageHeader } from "../components/ui.jsx";

const TEAM = [
  { name: "Khushi Sharma", role: "Project Lead & Developer", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80" },
  { name: "Payal Verma", role: "UI/UX Designer & Developer", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80" },
  { name: "Arjun Mehta", role: "Backend & Database", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
  { name: "Priya Nair", role: "Testing & Documentation", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80" },
];

const BENEFITS = [
  { icon: Users, title: "One-Click Club Discovery", text: "Browse every club on campus with rich profiles, photos and open positions — no more notice-board hunting." },
  { icon: CalendarDays, title: "Smart Event Management", text: "Club heads create events in minutes; students register instantly and get reminders before the day." },
  { icon: Megaphone, title: "Instant Announcements", text: "Publish meeting updates and notices that reach every member the moment they are posted." },
  { icon: ShieldCheck, title: "Role-Based Access", text: "Students, club heads and admins each get a tailored dashboard with the right permissions." },
  { icon: Zap, title: "Real-Time Notifications", text: "Application approvals, event registrations and announcements — delivered instantly in-app." },
  { icon: Heart, title: "Built for Community", text: "Designed with students, for students. Fast, beautiful and mobile-friendly on every device." },
];

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="About Club Connect" subtitle="A student-built platform that brings every club, society and event of our university together." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg"><Target className="h-6 w-6" /></span>
          <h2 className="mt-4 font-display text-xl font-bold">Our Mission</h2>
          <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
            To make campus life more connected. Club Connect removes the friction of discovering clubs, applying for membership and staying updated — so students spend less time chasing information and more time building skills, friendships and memories.
          </p>
        </section>
        <section className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg"><Eye className="h-6 w-6" /></span>
          <h2 className="mt-4 font-display text-xl font-bold">Our Vision</h2>
          <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
            A university where every student finds their community on day one — where no talent goes undiscovered because a club was hard to find, and no event goes unattended because the word never reached the right people.
          </p>
        </section>
      </div>

      <section className="animate-fade-up mt-10 rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-7 text-white sm:p-10">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold"><Sparkles className="h-6 w-6" /> About the Project</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-white/85">
          Club Connect is a full-stack club & society management system built with React, React Router, Tailwind CSS and a localStorage-powered data layer (Supabase/Firebase-ready). It supports three roles — Student, Club Head and Admin — with protected routes, membership workflows, event registration, announcements, attendance tracking and notifications. The project was built as a complete, production-style application: reusable components, clean service layer, and a responsive, accessible UI with light/dark themes.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {["React 18", "React Router", "Tailwind CSS", "Lucide Icons", "localStorage DB", "Role-Based Auth", "Dark Mode", "Responsive"].map((t) => (
            <span key={t} className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold backdrop-blur">{t}</span>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold">Why Club Connect?</h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Everything a modern campus needs, in one platform.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b, i) => (
            <div key={b.title} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"><b.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-display text-base font-bold">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold">Meet the Team</h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400">The students behind Club Connect.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((m, i) => (
            <div key={m.name} style={{ animationDelay: `${i * 80}ms` }} className="animate-fade-up group overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="h-44 overflow-hidden">
                <img src={m.img} alt={m.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              </div>
              <div className="p-5">
                <h3 className="font-display text-base font-bold">{m.name}</h3>
                <p className="text-sm text-violet-700 dark:text-violet-300">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
