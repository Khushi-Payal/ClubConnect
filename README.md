# Club Connect — Club & Society Management

A complete, production-style **university club management platform** built with React, React Router, Tailwind CSS and Lucide icons. Students discover clubs, apply for membership and register for events; club heads manage applications, members, events, announcements and attendance; admins control the entire platform.

> **Live demo accounts** (also shown on the Login page — click to autofill):
> | Role | Email | Password |
> |---|---|---|
> | Student | `student@clubconnect.edu` | `student123` |
> | Club Head | `head@clubconnect.edu` | `head123` |
> | Admin | `admin@clubconnect.edu` | `admin123` |

## Features

- **14 pages**: Home, Login, Sign Up, Explore Clubs, Club Details, Student Dashboard, My Clubs, Events, Announcements, About Us, Contact Us, Profile, Club Head Dashboard, Admin Dashboard (+ 404)
- **Role-based authentication** — Student, Club Head, Admin with protected routes
- **Club discovery** — search, category filters (Technology, Sports, Arts, Culture, Literature, Media), sorting
- **Membership workflow** — apply → approve/reject → role assignment, with in-app notifications
- **Events** — create/edit/delete (club head), register/unregister with capacity tracking
- **Announcements** — publish, pin, search; members get notified
- **Attendance** — mark present/absent per event registration
- **Admin panel** — manage students, clubs, club heads, events + platform statistics
- **Profile** — edit details, upload photo (stored as base64), change password
- **UX polish** — light/dark mode, toast notifications, loading skeletons, count-up stats, animations, fully responsive mobile layout
- **Data layer** — localStorage-backed service (`src/services/db.js`) seeded with realistic data; swap it for Supabase/Firebase without touching the UI

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router DOM 6 |
| Styling | Tailwind CSS 4, Google Fonts (Inter + Sora) |
| Icons | Lucide React |
| Build | Vite 5 |
| Backend (demo) | localStorage service layer |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
club-connect/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx                  # Entry point + DB init
    ├── App.jsx                   # Routes & providers
    ├── index.css                 # Tailwind + theme + animations
    ├── data/seed.js              # Clubs, events, users, announcements
    ├── services/
    │   ├── db.js                 # localStorage data layer
    │   └── helpers.js            # Formatting & validation helpers
    ├── context/
    │   ├── AuthContext.jsx       # Login/signup/session/notifications
    │   ├── ThemeContext.jsx      # Light/dark mode
    │   └── ToastContext.jsx      # Toast notifications
    ├── components/
    │   ├── Navbar.jsx            # Responsive navbar + notifications + user menu
    │   ├── Footer.jsx
    │   ├── ProtectedRoute.jsx    # Role-based route guard
    │   └── ui.jsx                # Reusable cards, modal, fields, badges
    └── pages/
        ├── Home.jsx              # Hero, stats, clubs, events, testimonials
        ├── Login.jsx             # + demo accounts + forgot password
        ├── Signup.jsx            # Full validation
        ├── ExploreClubs.jsx      # Search + filters + sort
        ├── ClubDetails.jsx       # About, activities, members, apply
        ├── StudentDashboard.jsx  # Welcome, stats, clubs, events, alerts
        ├── MyClubs.jsx           # Joined / pending / rejected
        ├── Events.jsx            # Register/unregister
        ├── Announcements.jsx     # Pinned + search
        ├── About.jsx             # Mission, vision, team
        ├── Contact.jsx           # Form + info + socials
        ├── Profile.jsx           # Edit, photo upload, password
        ├── ClubHeadDashboard.jsx # Applications, roles, events, attendance
        ├── AdminDashboard.jsx    # Students, clubs, events, stats
        └── NotFound.jsx
```

## How It Works

1. **Data** — On first load, `initDB()` seeds localStorage with 10 clubs, 6 events, 5 announcements and demo users. All mutations go through `src/services/db.js`, so the app works fully offline as a demo.
2. **Auth** — `AuthContext` stores the session in localStorage; `ProtectedRoute` redirects unauthenticated users to `/login` and wrong-role users to `/`.
3. **Notifications** — Actions like application approvals and event registrations push notifications via `pushNotification()`, shown in the navbar bell.
4. **Going live with a backend** — Replace the functions in `src/services/db.js` with Supabase/Firebase calls; the pages and contexts already consume a clean async-friendly API.

## License

Built for educational purposes. © 2026 Club Connect.
