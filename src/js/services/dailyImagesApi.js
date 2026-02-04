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
  if (!anchor) return current || prev || next || null;
  const localToday = ymdToUtc(localYmd(new Date()));
  if (!localToday) return current || prev || next || null;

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
  if (typeof ymd !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    return null;
  }
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return null;
  return date;
}
