import { BrowserRouter, HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ExploreClubs from "./pages/ExploreClubs.jsx";
import ClubDetails from "./pages/ClubDetails.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import MyClubs from "./pages/MyClubs.jsx";
import Events from "./pages/Events.jsx";
import Announcements from "./pages/Announcements.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Profile from "./pages/Profile.jsx";
import ClubHeadDashboard from "./pages/ClubHeadDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import NotFound from "./pages/NotFound.jsx";

/**
 * The router is configurable so the app can also be published as a static
 * bundle on a host without rewrite rules (GitHub Pages, a gist, S3, …).
 * A plain `BrowserRouter` needs the server to fall back to index.html for
 * unknown paths; `HashRouter` works from any static file host.
 *
 * Set `VITE_USE_HASH_ROUTER=1` at build time to switch. The default stays
 * `BrowserRouter`, so nothing changes for normal development.
 */
const Router = import.meta.env?.VITE_USE_HASH_ROUTER === "1" ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/clubs" element={<ExploreClubs />} />
                  <Route path="/clubs/:id" element={<ClubDetails />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/announcements" element={<Announcements />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/dashboard" element={<ProtectedRoute roles={["student", "clubhead", "admin"]}><StudentDashboard /></ProtectedRoute>} />
                  <Route path="/my-clubs" element={<ProtectedRoute><MyClubs /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/club-head" element={<ProtectedRoute roles={["clubhead", "admin"]}><ClubHeadDashboard /></ProtectedRoute>} />
                  <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/404" element={<NotFound />} />
                  <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
