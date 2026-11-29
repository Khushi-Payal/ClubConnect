import { Link } from "react-router-dom";
import { Users, MapPin, CalendarDays, Clock, SearchX, X } from "lucide-react";
import { formatDate } from "../services/helpers.js";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="animate-fade-up mb-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-slate-500 dark:text-slate-400">{subtitle}</p>}
      {children}
    </div>
  );
}

export function ClubCard({ club, delay = 0 }) {
  return (
    <Link
      to={`/clubs/${club.id}`}
      style={{ animationDelay: `${delay}ms` }}
      className="animate-fade-up group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-violet-600/15 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative h-48 overflow-hidden">
        <img src={club.image} alt={club.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-violet-700 backdrop-blur">{club.category}</span>
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="font-display text-xl font-bold text-white">{club.name}</h3>
          <p className="text-xs font-medium text-white/80">{club.tagline}</p>
        </div>
      </div>
      <div className="flex items-center justify-between px-5 py-4">
        <span className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Users className="h-4 w-4 text-violet-600" /> {club.members} members
        </span>
        <span className="text-sm font-bold text-violet-700 dark:text-violet-300">View Club →</span>
      </div>
    </Link>
  );
}

export function EventCard({ event, delay = 0, footer }) {
  return (
    <article style={{ animationDelay: `${delay}ms` }} className="animate-fade-up group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/15 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative h-44 overflow-hidden">
        <img src={event.image} alt={event.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-blue-700 backdrop-blur">{event.clubName}</span>
        <div className="absolute bottom-3 left-4 rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-lg">
          <p className="font-display text-lg font-extrabold leading-none text-violet-700">{new Date(event.date + "T00:00:00").getDate()}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{new Date(event.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</p>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-base font-bold leading-snug">{event.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{event.description}</p>
        <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-violet-600" /> {formatDate(event.date)} · {event.time}</p>
          <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-violet-600" /> {event.venue}</p>
          <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-violet-600" /> {event.registered?.length || 0}/{event.capacity} registered</p>
        </div>
        {footer}
      </div>
    </article>
  );
}

export function EmptyState({ icon: Icon = SearchX, title, subtitle, action }) {
  return (
    <div className="animate-fade-in flex flex-col items-center rounded-3xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950"><Icon className="h-8 w-8" /></span>
      <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`animate-scale-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:rounded-3xl ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-500">{error}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-slate-700 dark:bg-slate-900";

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="skeleton h-48" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, color = "from-violet-600 to-blue-600" }) {
  return (
    <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-2xl font-extrabold">{value}</p>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

export function Badge({ children, color = "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${color}`}>{children}</span>;
}
