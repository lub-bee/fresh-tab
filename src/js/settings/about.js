/**
 * About section (manifest + about.json).
 */

const aboutNameEl = document.getElementById("aboutName");
const aboutVersionEl = document.getElementById("aboutVersion");
const aboutDescriptionEl = document.getElementById("aboutDescription");
const aboutDonateEl = document.getElementById("aboutDonate");
const versionBadgeEl = document.getElementById("versionBadge");

async function loadAbout() {
  try {
    const res = await fetch("../manifest.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`Manifest fetch failed: ${res.status}`);
    const manifest = await res.json();

    if (aboutNameEl) aboutNameEl.textContent = manifest.name || "--";
    if (aboutVersionEl) aboutVersionEl.textContent = manifest.version || "--";
    if (aboutDescriptionEl) aboutDescriptionEl.textContent = manifest.description || "--";
    if (versionBadgeEl) versionBadgeEl.textContent = `Version ${manifest.version || "--"}`;

    let donateUrl = "";
    try {
      const aboutRes = await fetch("./about.json", { cache: "no-store" });
      if (aboutRes.ok) {
        const about = await aboutRes.json();
        donateUrl = about?.donation_url || "";
      }
    } catch {
      donateUrl = "";
    }

    if (aboutDonateEl) {
      if (donateUrl) {
        aboutDonateEl.href = donateUrl;
        aboutDonateEl.textContent = "Donate";
      } else {
        aboutDonateEl.href = "#";
        aboutDonateEl.textContent = "No link available";
        aboutDonateEl.setAttribute("aria-disabled", "true");
      }
    }
  } catch (err) {
    console.error("[Settings] About load failed:", err);
    if (aboutNameEl) aboutNameEl.textContent = "Fresh Tab";
    if (aboutVersionEl) aboutVersionEl.textContent = "--";
    if (aboutDescriptionEl) aboutDescriptionEl.textContent = "--";
    if (aboutDonateEl) aboutDonateEl.textContent = "Unavailable";
    if (versionBadgeEl) versionBadgeEl.textContent = "Version --";
  }
}

export function initAboutSettings() {
  loadAbout();
}
