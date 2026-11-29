import { createContext, useContext, useEffect, useState } from "react";
import { db, uid, pushNotification } from "../services/db.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = db.getSession();
    if (session) {
      const found = db.getUsers().find((u) => u.id === session.userId);
      if (found) setUser(found);
    }
    setLoading(false);
  }, []);

  const refreshUser = () => {
    if (!user) return;
    const found = db.getUsers().find((u) => u.id === user.id);
    if (found) setUser(found);
  };

  const login = (email, password) => {
    const found = db.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, error: "No account found with this email." };
    if (found.password !== password) return { ok: false, error: "Incorrect password. Please try again." };
    db.saveSession({ userId: found.id, at: new Date().toISOString() });
    setUser(found);
    return { ok: true, user: found };
  };

  const signup = (data) => {
    const users = db.getUsers();
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase()))
      return { ok: false, error: "An account with this email already exists." };
    if (users.some((u) => u.studentId === data.studentId))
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
  };

  const updateProfile = (patch) => {
    const users = db.getUsers().map((u) => (u.id === user.id ? { ...u, ...patch } : u));
    db.saveUsers(users);
    setUser((prev) => ({ ...prev, ...patch }));
  };

  const changePassword = (current, next) => {
    if (user.password !== current) return { ok: false, error: "Current password is incorrect." };
    updateProfile({ password: next });
    return { ok: true };
  };

  const myNotifications = () => {
    if (!user) return [];
    return db.getNotifications().filter((n) => n.userId === user.id);
  };

  const markNotificationsRead = () => {
    const all = db.getNotifications().map((n) => (n.userId === user?.id ? { ...n, read: true } : n));
    db.saveNotifications(all);
  };

  const unreadCount = user ? myNotifications().filter((n) => !n.read).length : 0;

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile, changePassword, refreshUser, myNotifications, markNotificationsRead, unreadCount, notify: pushNotification }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
