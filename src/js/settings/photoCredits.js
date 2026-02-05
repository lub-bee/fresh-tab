/**
 * Photo credits in Settings page.
 */

import { fetchDailyImagesPack, pickImageForToday } from "../services/dailyImagesApi.js";

const photoCreditNameEl = document.getElementById("photoCreditName");
const photoCreditSourceEl = document.getElementById("photoCreditSource");
const photoCreditLinkEl = document.getElementById("photoCreditLink");

function normalizeCredits(data) {
  if (!data || typeof data !== "object") return null;

  const credit = data.credit && typeof data.credit === "object" ? data.credit : data;

  const photographer =
    credit.photographerName ||
    data.photographer ||
    data.author ||
    data.user?.name ||
    credit.name ||
    credit.author ||
    "";

  const profileUrl =
    credit.photographerUrl ||
    data.photographer_url ||
    data.author_url ||
    data.user?.link ||
    credit.url ||
    "";

  const photoUrl =
    credit.unsplashPhotoUrl ||
    data.photo_url ||
    data.image_page ||
    data.link ||
    credit.photo_url ||
    "";

  const source =
    credit.unsplashName ||
    data.source ||
    credit.source ||
    "Unsplash";

  const sourceUrl =
    credit.unsplashUrl ||
    data.source_url ||
    credit.source_url ||
    "";

  if (!photographer && !photoUrl) return null;

  return { photographer, profileUrl, photoUrl, source, sourceUrl };
}

function setPhotoCreditsFallback() {
  if (photoCreditNameEl) photoCreditNameEl.textContent = "Unavailable";
  if (photoCreditSourceEl) photoCreditSourceEl.textContent = "--";
  if (photoCreditLinkEl) {
    photoCreditLinkEl.href = "#";
    photoCreditLinkEl.textContent = "Link unavailable";
    photoCreditLinkEl.setAttribute("aria-disabled", "true");
  }
}

async function loadPhotoCredits() {
  if (!photoCreditNameEl && !photoCreditSourceEl && !photoCreditLinkEl) return;

  try {
    const pack = await fetchDailyImagesPack();
    const chosen = pickImageForToday(pack);
    const credits = normalizeCredits(chosen?.credit || chosen);
    if (!credits) {
      setPhotoCreditsFallback();
      return;
    }

    if (photoCreditNameEl) photoCreditNameEl.textContent = credits.photographer || "Photographer";
    if (photoCreditSourceEl) photoCreditSourceEl.textContent = credits.source || "Unsplash";

    if (photoCreditLinkEl) {
      const href = credits.photoUrl || credits.profileUrl || credits.sourceUrl || "#";
      photoCreditLinkEl.href = href;
      photoCreditLinkEl.textContent = href === "#" ? "Link unavailable" : "View photo";
      if (href === "#") {
        photoCreditLinkEl.setAttribute("aria-disabled", "true");
      } else {
        photoCreditLinkEl.removeAttribute("aria-disabled");
      }
    }
  } catch (err) {
    console.error("[Settings] Photo credits load failed:", err);
    setPhotoCreditsFallback();
  }
}

export function initPhotoCreditsSettings() {
  loadPhotoCredits();
}
