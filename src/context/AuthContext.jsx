import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { db, uid, pushNotification, onNotificationsChanged } from "../services/db.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Load the session + notifications once on mount.
  useEffect(() => {
    const session = db.getSession();
    if (session) {
      const found = db.getUsers().find((u) => u.id === session.userId);
      if (found) setUser(found);
    }
    setNotifications(db.getNotifications());
    setLoading(false);
  }, []);

  // Keep notifications in sync when they change (same tab or another tab).
  useEffect(() => {
    const sync = () => setNotifications(db.getNotifications());
    const unsubscribe = onNotificationsChanged(sync);
    window.addEventListener("storage", sync);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", sync);
    };
  }, []);

  const refreshUser = useCallback(() => {
    setUser((prev) => {
      if (!prev) return prev;
      const found = db.getUsers().find((u) => u.id === prev.id);
      return found || prev;
    });
  }, []);

  const login = (email, password) => {
    const found = db.getUsers().find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!found) return { ok: false, error: "No account found with this email." };
    if (found.password !== password) return { ok: false, error: "Incorrect password. Please try again." };
    db.saveSession({ userId: found.id, at: new Date().toISOString() });
    setUser(found);
    setNotifications(db.getNotifications());
    return { ok: true, user: found };
  };

  const signup = (data) => {
    const users = db.getUsers();
    if (users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase()))
      return { ok: false, error: "An account with this email already exists." };
    if (users.some((u) => u.studentId.toLowerCase() === data.studentId.trim().toLowerCase()))
      return { ok: false, error: "This Student ID is already registered." };
    const newUser = {
      id: uid("u"),
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      role: "student",
      studentId: data.studentId.trim(),
      department: data.department,
      year: data.year,
      avatar: "",
      bio: "",
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    users.push(newUser);
    db.saveUsers(users);
    db.saveSession({ userId: newUser.id, at: new Date().toISOString() });
    setUser(newUser);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    db.saveSession(null);
    setUser(null);
    setNotifications(db.getNotifications());
  };

  const updateProfile = (patch) => {
    const users = db.getUsers().map((u) => (u.id === user.id ? { ...u, ...patch } : u));
    const saved = db.saveUsers(users);
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    return saved;
  };

  const changePassword = (current, next) => {
    if (!user) return { ok: false, error: "You are not signed in." };
    if (user.password !== current) return { ok: false, error: "Current password is incorrect." };
    updateProfile({ password: next });
    return { ok: true };
  };

  const myNotifications = useCallback(
    () => (user ? notifications.filter((n) => n.userId === user.id) : []),
    [notifications, user]
  );

  const markNotificationsRead = useCallback(() => {
    if (!user) return;
    const all = db.getNotifications().map((n) => (n.userId === user.id ? { ...n, read: true } : n));
    db.saveNotifications(all);
  }, [user]);

  /** Send a notification to any user and refresh local state. */
  const notify = useCallback((userId, title, body) => {
    const notification = pushNotification(userId, title, body);
    setNotifications(db.getNotifications());
    return notification;
  }, []);

  const unreadCount = myNotifications().filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        updateProfile,
        changePassword,
        refreshUser,
        myNotifications,
        markNotificationsRead,
        unreadCount,
        notify,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
