/**
 * Main entry point.
 * - Renders the top cartouche (date/time, greeting, timezone).
 * - Loads a daily background image from Picsum (no API key).
 */

import { initCartouche } from "./services/cartouche.js";
import { ensureDailyApiBackground } from "./services/dailyBackground.js";
import { ensureDailyMotionPreset } from "./services/dailyMotion.js";
import { initHoverPalette } from "./services/hoverPalette.js";
import { setupPhotoCreditsModal } from "./services/photoCredits.js";
import { setupSearchBar } from "./services/searchBar.js";
import { setupQuickLinks } from "./services/quickLinks.js";
import { startWeather } from "./services/weather.js";





/* -------------------------
 * Boot (after DOM is ready)
 * ------------------------- */

window.addEventListener("DOMContentLoaded", () => {
  initCartouche().catch(err => {
    console.warn("[Custom New Tab] Cartouche init failed:", err);
  });

  ensureDailyApiBackground().catch(err => {
    console.warn("[Custom New Tab] Daily API background failed:", err);
  });

  ensureDailyMotionPreset().catch(err => {
    console.warn("[Custom New Tab] Motion preset failed:", err);
  });

  setupPhotoCreditsModal();
  initHoverPalette().catch(err => {
    console.warn("[Custom New Tab] Hover palette init failed:", err);
  });

  setupSearchBar().catch(err => {
    console.warn("[Custom New Tab] Search setup failed:", err);
  });

  setupQuickLinks().catch(err => {
    console.warn("[Custom New Tab] Quick links setup failed:", err);
  });

  startWeather();
});


// Domain logic is now split into services/* for readability.
