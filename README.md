# Club Connect — Club & Society Management

A complete, production-style **university club management platform** built with React, React Router, Tailwind CSS and Lucide icons. Students discover clubs, apply for membership and register for events; club heads manage applications, members, events, announcements and attendance; admins control the entire platform.

> **Live demo accounts** (also shown on the Login page — click to autofill):
>
> | Role | Email | Password |
> |---|---|---|
> | Student | `student@clubconnect.edu` | `student123` |
> | Club Head | `head@clubconnect.edu` | `head123` |
> | Admin | `admin@clubconnect.edu` | `admin123` |
>
> Ten seeded club heads also have accounts (`priya.sharma@clubconnect.edu`, `rahul.verma@clubconnect.edu`, …) — all with the password `head123`.

## Features

- **15 pages**: Home, Login, Sign Up, Explore Clubs, Club Details, Student Dashboard, My Clubs, Events, Announcements, About Us, Contact Us, Profile, Club Head Dashboard, Admin Dashboard (+ 404)
- **Role-based authentication** — Student, Club Head, Admin with protected routes
- **Club discovery** — search, category filters (Technology, Sports, Arts, Culture, Literature, Media), sorting
- **Membership workflow** — apply → approve/reject → role assignment, with in-app notifications
- **Events** — create/edit/delete (club head), register/unregister with capacity tracking
- **Announcements** — publish, pin, search; members get notified
- **Attendance** — explicit Present / Absent / Not marked states per event registration
- **Admin panel** — manage students, clubs, club heads, events + platform statistics
- **Profile** — edit details, upload photo (stored as base64), change password
- **UX polish** — light/dark mode, toast notifications, loading skeletons, count-up stats, animations, fully responsive mobile layout
- **Data layer** — localStorage-backed service (`src/services/db.js`) seeded with realistic data; swap it for Supabase/Firebase without touching the UI

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router DOM 7 |
| Styling | Tailwind CSS 4, Google Fonts (Inter + Sora) |
| Icons | Lucide React |
| Build | Vite 7 |
| Tests | Vitest 5 + Testing Library (jsdom) |
| Lint | ESLint 9 (flat config) |
| Backend (demo) | localStorage service layer |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Lint, test and build
npm run lint
npm run test
npm run build

# Run everything CI runs
npm run check

# Preview the production build
npm run preview
```

The dev server binds to `0.0.0.0:5173` and accepts any host header, so it also works behind a tunnel or proxy.

> **Opening the app in your browser**
>
> `localhost:5173` only works if the browser runs on the same machine as the
> server. When the app runs in a remote sandbox, open the preview URL instead —
> it is shown as a **Live Preview** next to the running process, and it follows
> the pattern `https://{port}-{sandboxId}.e2b.app`:
>
> ```
> https://5173-<sandbox-id>.e2b.app
> ```
>
> The preview proxy forwards both HTTP and the HMR websocket, so hot reload
> keeps working. `vite.config.js` is set up for this:
>
> - `server.allowedHosts: true` — without it the dev server answers **403**
>   for the proxy's host header.
> - `server.origin` — tells the dev server its public HTTPS origin so it
>   generates `wss://` URLs instead of `ws://` behind the TLS-terminating proxy.
> - `server.hmr.host` / `clientPort` / `protocol` — points the HMR socket at
>   the public host over `wss` on port 443.
>
> The preview host is derived automatically from the `E2B_SANDBOX_ID`
> environment variable; override it with `PREVIEW_HOST` if needed.


## Project Structure

```
club-connect/
├── index.html
├── package.json
├── vite.config.js            # Vite + Tailwind plugins + Vitest config
├── eslint.config.js          # ESLint 9 flat config
├── .github/workflows/ci.yml  # Lint → test → build on every push
├── README.md
└── src/
    ├── main.jsx                  # Entry point + DB init + migrations
    ├── App.jsx                   # Routes & providers
    ├── index.css                 # Tailwind + theme + animations
    ├── data/seed.js              # Clubs, events, users, announcements
    ├── services/
    │   ├── db.js                 # localStorage data layer
    │   ├── helpers.js            # Formatting & validation helpers
    │   └── migrate.js            # Schema migrations for existing installs
    ├── context/
    │   ├── AuthContext.jsx       # Login/signup/session/notifications
    │   ├── ThemeContext.jsx      # Light/dark mode
    │   └── ToastContext.jsx      # Toast notifications
    ├── hooks/
    │   └── useReveal.js          # Scroll-reveal animation (fail-safe)
    ├── components/
    │   ├── Navbar.jsx            # Responsive navbar + notifications + user menu
    │   ├── Footer.jsx
    │   ├── ProtectedRoute.jsx    # Role-based route guard
    │   └── ui.jsx                # Reusable cards, modal, fields, badges
    ├── test/                     # Vitest suites
    │   ├── setup.js
    │   ├── helpers.test.js
    │   ├── db.test.js
    │   ├── migrate.test.js
    │   ├── ui.test.jsx
    │   ├── auth.test.jsx
    │   ├── pages.test.jsx
    │   ├── flows.test.jsx
    │   └── attendance.test.jsx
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

1. **Data** — On first load, `runMigrations()` (in `src/services/migrate.js`) seeds localStorage with 10 clubs, 6 events, 5 announcements and demo users, then backfills anything an older install is missing. All mutations go through `src/services/db.js`, so the app works fully offline as a demo.
2. **Auth** — `AuthContext` stores the session in localStorage; `ProtectedRoute` redirects unauthenticated users to `/login` and wrong-role users to `/`.
3. **Notifications** — Actions like application approvals and event registrations push notifications via `pushNotification()`, shown in the navbar bell. The unread badge updates reactively and stays in sync across browser tabs.
4. **Migrations** — `runMigrations()` is idempotent and runs on every boot. It backfills missing club-head users, club ratings/venues, membership timestamps, and prunes records whose parent no longer exists. The schema version is stored under `cc_schema_version`.
5. **Going live with a backend** — Replace the functions in `src/services/db.js` with Supabase/Firebase calls; the pages and contexts already consume a clean async-friendly API.

## Deploying as a static site

The app is a pure front-end bundle, so it can be published to any static host
(GitHub Pages, Netlify, Cloudflare Pages, S3, …) without a server.

```bash
npm run build:static     # outputs to dist-static/
npm run build:standalone # outputs a single self-contained file to docs/index.html
npm run build:docs       # both of the above
```

`build:static` sets `VITE_USE_HASH_ROUTER=1` and `--base=./`, which:

- switches `BrowserRouter` → `HashRouter`, so deep links such as
  `/#/clubs/club-coding` work on hosts that do not rewrite unknown paths to
  `index.html`
- emits relative asset paths (`./assets/…`) so the bundle works from any
  sub-directory

`build:standalone` then inlines the CSS and the JavaScript into one HTML file.
That matters for preview hosts that serve `.html` with the wrong
`Content-Type` (GitHub raw and jsDelivr both send `text/plain`, so the browser
shows the markup as text instead of rendering it) and for `<script type="module">`
which needs CORS headers the preview hosts do not send. One file, one request,
no MIME or CORS surprises — it renders on any host that can serve `text/html`.

The default build (`npm run build`) keeps `BrowserRouter` and is what you want
behind a real web server that does the SPA fallback.

Both outputs are covered by `npm run smoke`, which loads the built file in
jsdom and asserts that the app actually mounts and renders.

### Running behind a preview proxy

`vite.config.js` derives the public origin from the sandbox id and the port,
so the dev server advertises `wss://` asset and HMR URLs the browser can
actually reach. If you serve on a port other than 5173, pass the same port in
`PREVIEW_PORT` so the two stay in sync:

```bash
PREVIEW_PORT=3000 npm run dev -- --host 0.0.0.0 --port 3000
```

## Testing

```bash
npm run test           # run the suite once
npm run test:watch     # watch mode
npm run test:coverage  # with a coverage report
```

The suite covers the data layer, schema migrations, the shared UI contracts, the auth flow, every page's render path, and the end-to-end interaction flows (login → apply → approve → attendance, admin CRUD, event registration).

## Security Notes

This is a **front-end demo** — the "backend" is the browser's localStorage:

- Passwords are stored in plaintext and compared in the client. Anyone with access to the browser profile can read them. Use a real backend with hashed credentials (bcrypt/argon2) before handling real users.
- Route guards are a UX convenience only; they are trivially bypassed because all data lives client-side.
- Profile photos are stored as base64 data URLs and share the localStorage quota (~5 MB). Uploads over 2 MB are rejected.
- The `localStorage` wrapper in `src/services/db.js` never throws — a disabled or full store degrades gracefully instead of crashing the app — but it also means data can be lost when storage is cleared.

## License

MIT — built for educational purposes. © 2026 Club Connect.
