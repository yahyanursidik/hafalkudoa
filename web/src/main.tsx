import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/app.js";
import { welcomeEagerTaps } from "./app/eager-taps.js";
import { reloadAfterUpdate } from "./app/fresh-build.js";
import "./styles/app.css";
import "./styles/child.css";
import "./styles/lesson.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Application root is unavailable.");
}

reloadAfterUpdate();
welcomeEagerTaps();

// Lessons open in the right letters at once, instead of swapping them under a child's eyes.
window.addEventListener("load", () => {
  void document.fonts.load('400 1em "Scheherazade New"', "ب");
  void document.fonts.load('700 1em "Andika"', "a");
});

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline support is a bonus; the app works without it.
    });
  });
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
