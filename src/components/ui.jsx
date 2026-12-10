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
  const eventDate = new Date(`${event.date}T00:00:00`);
  return (
    <article style={{ animationDelay: `${delay}ms` }} className="animate-fade-up group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-600/15 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative h-44 overflow-hidden">
        <img src={event.image} alt={event.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-blue-700 backdrop-blur">{event.clubName}</span>
        <div className="absolute bottom-3 left-4 rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-lg">
          <p className="font-display text-lg font-extrabold leading-none text-violet-700">{eventDate.getDate()}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{eventDate.toLocaleDateString("en-IN", { month: "short" })}</p>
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

/**
 * Empty state.
 * Supports both `subtitle`/`action` (original API) and
 * `description`/`actionLabel`+`onAction` (API used by the pages).
 */
export function EmptyState({
  icon: Icon = SearchX,
  title,
  subtitle,
  description,
  action,
  actionLabel,
  onAction,
}) {
  const body = subtitle ?? description;
  return (
    <div className="animate-fade-in flex flex-col items-center rounded-3xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950"><Icon className="h-8 w-8" /></span>
      <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{body}</p>}
      {action}
      {!action && actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="grad-bg mt-5 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/25 transition hover:opacity-90"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Modal. Accepts `open` (current API) and `isOpen` (legacy API used by
 * AdminDashboard / ClubDetails) so both call sites keep working.
 */
export function Modal({ open, isOpen, onClose, title, children, wide }) {
  const visible = open ?? isOpen ?? false;
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`animate-scale-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:rounded-3xl ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * Form field wrapper. `className` is forwarded to the wrapper so callers can
 * style the control group (e.g. `className="input-premium"`).
 */
export function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`.trim()}>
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

/** Named gradient presets so pages can pass a semantic colour name. */
export const STAT_COLORS = {
  brand: "from-violet-600 to-blue-600",
  blue: "from-blue-600 to-cyan-500",
  violet: "from-violet-600 to-pink-500",
  purple: "from-purple-600 to-violet-500",
  emerald: "from-emerald-600 to-teal-500",
  amber: "from-amber-500 to-orange-500",
  rose: "from-pink-600 to-rose-500",
  slate: "from-slate-600 to-slate-500",
};

/**
 * Stat card. Accepts `label` or `title` for the caption, and either a semantic
 * colour name ("brand") or a raw gradient ("from-violet-600 to-blue-600").
 */
export function StatCard({ icon: Icon, label, title, value, sub, color = "brand" }) {
  const caption = label ?? title ?? "";
  const gradient = typeof color === "string" && color.includes("from-") ? color : STAT_COLORS[color] || STAT_COLORS.brand;
  return (
    <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg`}>
        {Icon && <Icon className="h-5 w-5" />}
      </span>
      <p className="mt-4 font-display text-2xl font-extrabold">{value}</p>
      {caption && <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{caption}</p>}
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

/**
 * Semantic badge colours.
 *
 * Pages pass either a raw Tailwind class list ("bg-emerald-100 text-emerald-700
 * ...") or a short semantic name ("brand", "blue"). Passing the bare name
 * straight into `className` produced classes such as `brand` that Tailwind
 * never generates, so the badge rendered unstyled.
 */
export const BADGE_COLORS = {
  brand: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  purple: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  yellow: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

/** Badge. Accepts `children` or `text`, and a raw class list or a semantic colour name. */
export function Badge({ children, text, color = BADGE_COLORS.brand }) {
  const tone = BADGE_COLORS[color] || color;
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{children ?? text}</span>;
}
