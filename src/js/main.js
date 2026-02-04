/**
 * Main entry point.
 * - Renders the top cartouche (date/time, greeting, timezone).
 * - Loads a daily background image from Picsum (no API key).
 */

import { getStored, setStored } from "./services/storage.js";
import { fetchDailyImagesPack, pickImageForToday } from "./services/dailyImagesApi.js";
import { setBackgroundImage } from "./services/background.js";
import { resolveEngine, getEngineList } from "./services/searchEngines.js";





/* -------------------------
 * Cartouche helpers
 * ------------------------- */

function getGmtOffsetLabel(date) {
  const offsetMinutes = -date.getTimezoneOffset(); // positive east of UTC
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hours = String(Math.floor(abs / 60));
  const mins = String(abs % 60).padStart(2, "0");
  return mins === "00" ? `GMT${sign}${hours}` : `GMT${sign}${hours}:${mins}`;
}

function getGreeting(date) {
  const h = date.getHours();
  if (h < 5) return "GOOD NIGHT";
  if (h < 12) return "GOOD MORNING";
  if (h < 18) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

function updateCartouche() {
  const now = new Date();

  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const weekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
  });

  const parts = timeFormatter.formatToParts(now);

  const hour = parts.find(p => p.type === "hour")?.value ?? "--";
  const minute = parts.find(p => p.type === "minute")?.value ?? "--";
  const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value ?? "";

  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1);
  const day = String(now.getDate());

  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "AUTO TIMEZONE";
  const tzLabel = getGmtOffsetLabel(now);

  const timeEl = document.getElementById("time");
  const ampmEl = document.getElementById("ampm");
  const tzEl = document.getElementById("tz");
  const greetingEl = document.getElementById("greetingText");
  const locationEl = document.getElementById("location");
  const weekdayEl = document.getElementById("weekday");
  const railDayEl = document.getElementById("railDay");
  const railMonthEl = document.getElementById("railMonth");
  const railYearEl = document.getElementById("railYear");

  if (timeEl) timeEl.textContent = `${hour}:${minute}`;
  if (ampmEl) ampmEl.textContent = dayPeriod.toUpperCase();
  if (tzEl) tzEl.textContent = tzLabel;

  if (greetingEl) greetingEl.textContent = getGreeting(now);
  if (locationEl) locationEl.textContent = tzName.replaceAll("_", " ").toUpperCase();

  if (weekdayEl) weekdayEl.textContent = weekdayFormatter.format(now).toUpperCase();
  if (railDayEl) railDayEl.textContent = day;
  if (railMonthEl) railMonthEl.textContent = month;
  if (railYearEl) railYearEl.textContent = year;
}

/* -------------------------
 * Background (DailyImagesApi)
 * ------------------------- */
async function ensureDailyApiBackground() {
  const pack = await fetchDailyImagesPack();
  const chosen = pickImageForToday(pack);

  // expected fields: chosen.imageUrl
  setBackgroundImage(chosen?.imageUrl || chosen?.image_url || chosen?.url || "");
}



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
});


const MOTION_STORAGE_KEY = "bg_motion_v1";

/**
 * Pick a motion preset for the day.
 * - 4 directions + zoom-only
 * - Zoom-only appears sometimes (default 25%)
 */
function pickDailyMotion(seed, zoomOnlyProbability = 0.25) {
  // Simple deterministic hash from seed string
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  // Convert to [0,1)
  const r = (hash % 10000) / 10000;

  if (r < zoomOnlyProbability) return "kb-zoom";

  const dirs = ["kb-ne", "kb-nw", "kb-se", "kb-sw"];
  const idx = Math.floor(((r - zoomOnlyProbability) / (1 - zoomOnlyProbability)) * dirs.length);
  return dirs[Math.min(Math.max(idx, 0), dirs.length - 1)];
}

function applyBackgroundMotionClass(cls) {
  const bgEl = document.querySelector(".bg");
  if (!bgEl) return;

  // Remove existing motion classes
  bgEl.classList.remove("kb-ne", "kb-nw", "kb-se", "kb-sw", "kb-zoom");
  bgEl.classList.add(cls);
}

/**
 * Daily seed for local-day stability (YYYY-MM-DD).
 * Independent from the background provider.
 */
function getDailySeed(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}


async function ensureDailyMotionPreset() {
  const now = new Date();
  const seed = getDailySeed(now);

  const stored = await getStored([MOTION_STORAGE_KEY]);
  const cache = stored?.[MOTION_STORAGE_KEY];

  if (cache?.seed === seed && cache?.motionClass) {
    applyBackgroundMotionClass(cache.motionClass);
    return;
  }

  const motionClass = pickDailyMotion(seed, 0.25);
  applyBackgroundMotionClass(motionClass);

  await setStored({
    [MOTION_STORAGE_KEY]: {
      seed,
      motionClass,
    },
  });
}

/* -------------------------
 * Search engine selection
 * ------------------------- */
const LAST_ENGINE_KEY = "last_search_engine_v1";

async function setupSearchBar() {
  const form = document.getElementById("searchForm");
  const input = document.getElementById("searchInput");
  const select = document.getElementById("engineSelect");
  if (!form || !input || !select) return;

  // Populate engine selector
  const engines = getEngineList();
  select.innerHTML = "";

  engines.forEach(engine => {
    const opt = document.createElement("option");
    opt.value = engine.id;
    opt.textContent = engine.label;
    select.appendChild(opt);
  });

  // Load last engine
  const stored = await getStored([LAST_ENGINE_KEY]);
  const lastEngineId = stored?.[LAST_ENGINE_KEY] || "google";
  select.value = lastEngineId;

  // Persist engine changes
  select.addEventListener("change", async () => {
    await setStored({ [LAST_ENGINE_KEY]: select.value });
  });

  // Submit search
  form.addEventListener("submit", e => {
    e.preventDefault();

    const q = (input.value || "").trim();
    if (!q) return;

    const engine = resolveEngine(select.value);
    window.location.href = engine.buildUrl(q);
  });
}
