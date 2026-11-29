import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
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
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
