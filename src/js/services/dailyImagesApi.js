/**
 * Daily Images API client.
 * This API is expected to return a 3-day pack: prev/current/next.
 */

const DAILY_API_URL = "https://api.lubbee.net/daily-images";

export async function fetchDailyImagesPack() {
  const res = await fetch(DAILY_API_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Daily API error: ${res.status}`);
  }
  return res.json();
}

/**
 * Choose an image from the pack based on user's local date vs anchorDateUtc.
 * Falls back to current if anything is missing.
 */
export function pickImageForToday(pack) {
  const current = pack?.images?.current;
  const prev = pack?.images?.prev;
  const next = pack?.images?.next;

  // Minimal defensive fallback
  if (!pack?.anchorDateUtc) return current || prev || next || null;

  // Compare by date only
  const anchor = ymdToUtc(pack.anchorDateUtc);
  const localToday = ymdToUtc(localYmd(new Date()));

  const diffDays = Math.round((localToday - anchor) / 86400000);

  if (diffDays <= -1) return prev || current || next || null;
  if (diffDays >= 1) return next || current || prev || null;
  return current || prev || next || null;
}

function localYmd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ymdToUtc(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
