export function formatDate(iso) {
  if (!iso) return "—";
  try {
    const value = typeof iso === "string" ? iso : iso.toISOString();
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric",
    });
  } catch {
    return "—";
  }
}

export function timeAgo(iso) {
  if (!iso) return "—";
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "—";
  const diff = Date.now() - time;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

export function initials(name = "?") {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""));
}

/** Deterministic accent colour derived from a name (used for avatar initials). */
export function avatarColor(name = "") {
  const colors = ["#7c3aed", "#2563eb", "#db2777", "#059669", "#d97706", "#0891b2"];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % colors.length;
  return colors[h];
}

/**
 * Validates a password.
 * @returns an error message string, or "" when the password is acceptable.
 */
export function validatePassword(pw) {
  if (!pw || pw.length < 6) return "Password must be at least 6 characters.";
  return "";
}
