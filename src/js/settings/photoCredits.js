/**
 * Photo credits in Settings page.
 */

import { fetchDailyImagesPack, pickImageForToday } from "../services/dailyImagesApi.js";
import { normalizeCredits } from "../services/creditsMapper.js";
import { getStored, setStored } from "../services/storage.js";

const PHOTO_CREDITS_KEY = "photo_credits_v1";

const photoCreditNameEl = document.getElementById("photoCreditName");
const photoCreditSourceEl = document.getElementById("photoCreditSource");
const photoCreditLinkEl = document.getElementById("photoCreditLink");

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
    const stored = await getStored([PHOTO_CREDITS_KEY]);
    const cached = normalizeCredits(stored?.[PHOTO_CREDITS_KEY]);

    if (cached) {
      const href = cached.photoUrl || cached.profileUrl || cached.sourceUrl || "#";
      if (photoCreditNameEl) photoCreditNameEl.textContent = cached.photographer || "Photographer";
      if (photoCreditSourceEl) photoCreditSourceEl.textContent = cached.source || "Unsplash";
      if (photoCreditLinkEl) {
        photoCreditLinkEl.href = href;
        photoCreditLinkEl.textContent = href === "#" ? "Link unavailable" : "View on Unsplash";
        if (href === "#") {
          photoCreditLinkEl.setAttribute("aria-disabled", "true");
        } else {
          photoCreditLinkEl.removeAttribute("aria-disabled");
        }
      }
      return;
    }

    const pack = await fetchDailyImagesPack();
    const chosen = pickImageForToday(pack);
    const credits = normalizeCredits(chosen?.credit || chosen);
    if (!credits) {
      setPhotoCreditsFallback();
      return;
    }

    if (chosen?.credit) {
      await setStored({ [PHOTO_CREDITS_KEY]: chosen.credit });
    }

    if (photoCreditNameEl) photoCreditNameEl.textContent = credits.photographer || "Photographer";
    if (photoCreditSourceEl) photoCreditSourceEl.textContent = credits.source || "Unsplash";

    if (photoCreditLinkEl) {
      const href = credits.photoUrl || credits.profileUrl || credits.sourceUrl || "#";
      photoCreditLinkEl.href = href;
      photoCreditLinkEl.textContent = href === "#" ? "Link unavailable" : "View on Unsplash";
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
