import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-100 text-violet-600 dark:bg-violet-950">
        <Compass className="h-10 w-10" />
      </span>
      <h1 className="mt-6 font-display text-5xl font-extrabold">404</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">The page you&rsquo;re looking for has wandered off campus.</p>
      <Link to="/" className="grad-bg mt-7 rounded-full px-7 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/30">Back to Home</Link>
    </div>
  );
}
