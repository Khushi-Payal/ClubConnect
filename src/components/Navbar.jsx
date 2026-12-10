import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Sun, Moon, Bell, ChevronDown, LayoutDashboard, Users, CalendarDays, Megaphone, User, LogOut, ShieldCheck, Crown, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { initials, avatarColor, timeAgo } from "../services/helpers.js";

const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/clubs", label: "Explore Clubs" },
  { to: "/events", label: "Events" },
  { to: "/announcements", label: "Announcements" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout, unreadCount, myNotifications, markNotificationsRead } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setOpen(false);
    navigate("/");
  };

  const dashboardLink = user?.role === "admin" ? "/admin" : user?.role === "clubhead" ? "/club-head" : "/dashboard";

  const linkCls = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition ${
      isActive ? "bg-violet-600 text-white shadow-md shadow-violet-600/30" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grad-bg flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg shadow-violet-600/30">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold leading-tight">
            <span className="font-extrabold">Club</span> <span className="grad-text font-extrabold">Connect</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">Club & Society Management</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={toggle} aria-label="Toggle theme" className="rounded-full p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700 dark:text-slate-300 dark:hover:bg-slate-800">
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user ? (
            <>
              <div className="relative" ref={notifRef}>
                <button onClick={() => { setNotifOpen((o) => !o); markNotificationsRead(); }} aria-label="Notifications" className="relative rounded-full p-2.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700 dark:text-slate-300 dark:hover:bg-slate-800">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unreadCount}</span>}
                </button>
                {notifOpen && (
                  <div className="animate-scale-in absolute right-0 mt-2 w-80 max-w-[85vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                    <p className="border-b border-slate-100 px-4 py-3 text-sm font-bold dark:border-slate-800">Notifications</p>
                    <div className="max-h-80 overflow-y-auto">
                      {myNotifications().length === 0 && <p className="px-4 py-6 text-center text-sm text-slate-400">No notifications yet.</p>}
                      {myNotifications().map((n) => (
                        <div key={n.id} className="border-b border-slate-50 px-4 py-3 last:border-0 dark:border-slate-800">
                          <p className="text-sm font-semibold">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                          <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.at)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2 transition hover:bg-violet-50 dark:hover:bg-slate-800">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(user.name) }}>{initials(user.name)}</span>
                  )}
                  <span className="hidden text-left sm:block">
                    <span className="block max-w-28 truncate text-sm font-semibold leading-tight">{user.name.split(" ")[0]}</span>
                    <span className="block text-[11px] capitalize leading-tight text-slate-400">{user.role === "clubhead" ? "Club Head" : user.role}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {menuOpen && (
                  <div className="animate-scale-in absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <Link to={dashboardLink} onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                      <LayoutDashboard className="h-4 w-4 text-violet-600" /> Dashboard
                    </Link>
                    <Link to="/my-clubs" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                      <Users className="h-4 w-4 text-violet-600" /> My Clubs
                    </Link>
                    <Link to="/events" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                      <CalendarDays className="h-4 w-4 text-violet-600" /> Events
                    </Link>
                    <Link to="/announcements" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                      <Megaphone className="h-4 w-4 text-violet-600" /> Announcements
                    </Link>
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                      <User className="h-4 w-4 text-violet-600" /> Profile
                    </Link>
                    {user.role === "admin" && (
                      <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                        <ShieldCheck className="h-4 w-4 text-violet-600" /> Admin Panel
                      </Link>
                    )}
                    {user.role === "clubhead" && (
                      <Link to="/club-head" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">
                        <Crown className="h-4 w-4 text-violet-600" /> Club Head Panel
                      </Link>
                    )}
                    <button onClick={handleLogout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-slate-800">Login</Link>
              <Link to="/signup" className="grad-bg rounded-full px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-600/30 transition hover:opacity-90">Sign Up</Link>
            </div>
          )}

          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="rounded-full p-2.5 text-slate-600 hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="animate-fade-in border-t border-slate-100 px-4 pb-4 pt-2 dark:border-slate-800 lg:hidden">
          {PUBLIC_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">{l.label}</NavLink>
          ))}
          {user ? (
            <>
              <NavLink to={dashboardLink} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">Dashboard</NavLink>
              <NavLink to="/profile" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-violet-50 dark:hover:bg-slate-800">Profile</NavLink>
              <button onClick={handleLogout} className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">Logout</button>
            </>
          ) : (
            <div className="mt-2 flex gap-2">
              <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-violet-600 py-2.5 text-center text-sm font-semibold text-violet-700 dark:text-violet-300">Login</Link>
              <Link to="/signup" onClick={() => setOpen(false)} className="grad-bg flex-1 rounded-full py-2.5 text-center text-sm font-semibold text-white">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
