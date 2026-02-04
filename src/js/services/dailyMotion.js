/**
 * Daily motion preset selection.
 */

import { getStored, setStored } from "./storage.js";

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

export async function ensureDailyMotionPreset() {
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
