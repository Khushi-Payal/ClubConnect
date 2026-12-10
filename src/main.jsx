import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { runMigrations } from "./services/migrate.js";

// Seeds the database on first load and backfills older installs so a
// returning user never gets stuck with stale, incomplete data.
runMigrations();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
