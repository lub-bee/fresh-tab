/**
 * Main entry point.
 * - Renders the top cartouche (date/time, greeting, timezone).
 * - Loads a daily background image from Picsum (no API key).
 */

import { updateCartouche } from "./services/cartouche.js";
import { ensureDailyApiBackground } from "./services/dailyBackground.js";
import { ensureDailyMotionPreset } from "./services/dailyMotion.js";
import { setupSearchBar } from "./services/searchBar.js";
import { setupQuickLinks } from "./services/quickLinks.js";





/* -------------------------
 * Boot (after DOM is ready)
 * ------------------------- */

window.addEventListener("DOMContentLoaded", () => {
  updateCartouche();
  setInterval(updateCartouche, 60 * 1000);

  ensureDailyApiBackground().catch(err => {
    console.warn("[Custom New Tab] Daily API background failed:", err);
  });

  ensureDailyMotionPreset().catch(err => {
    console.warn("[Custom New Tab] Motion preset failed:", err);
  });

  setupSearchBar().catch(err => {
    console.warn("[Custom New Tab] Search setup failed:", err);
  });

  setupQuickLinks().catch(err => {
    console.warn("[Custom New Tab] Quick links setup failed:", err);
  });
});


// Domain logic is now split into services/* for readability.
