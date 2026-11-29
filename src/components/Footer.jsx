import { Link } from "react-router-dom";
import { Sparkles, Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grad-bg flex h-10 w-10 items-center justify-center rounded-xl text-white"><Sparkles className="h-5 w-5" /></span>
            <span className="font-display text-lg font-extrabold text-white">Club <span className="grad-text">Connect</span></span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">The all-in-one platform for university clubs and societies. Discover clubs, join events, and grow your community.</p>
          <div className="mt-5 flex gap-2">
            {[Facebook, Instagram, Twitter, Linkedin, Youtube].map((Icon, i) => (
              <a key={i} href="#" onClick={(e) => e.preventDefault()} aria-label="Social link" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition hover:bg-violet-600 hover:text-white">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/clubs" className="hover:text-violet-400">Explore Clubs</Link></li>
            <li><Link to="/events" className="hover:text-violet-400">Events</Link></li>
            <li><Link to="/announcements" className="hover:text-violet-400">Announcements</Link></li>
            <li><Link to="/about" className="hover:text-violet-400">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-violet-400">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Popular Clubs</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/clubs/club-coding" className="hover:text-violet-400">Coding Club</Link></li>
            <li><Link to="/clubs/club-robotics" className="hover:text-violet-400">Robotics Club</Link></li>
            <li><Link to="/clubs/club-cultural" className="hover:text-violet-400">Cultural Club</Link></li>
            <li><Link to="/clubs/club-sports" className="hover:text-violet-400">Sports Club</Link></li>
            <li><Link to="/clubs/club-music" className="hover:text-violet-400">Music Club</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">Get in Touch</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" /> support@clubconnect.edu</li>
            <li className="flex items-start gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" /> +91 98765 43210</li>
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" /> Student Activity Center, University Campus, Ludhiana, Punjab</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Club Connect — Club & Society Management. Built for students, by students.
      </div>
    </footer>
  );
}
