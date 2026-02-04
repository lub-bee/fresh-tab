/**
 * Settings page for Quick Links.
 */

import { getStored, setStored } from "./services/storage.js";
import {
  getLocationSettings,
  setLocationSettings,
  getUnitsSettings,
  setUnitsSettings,
} from "./services/userSettings.js";
import {
  QUICK_LINKS_KEY,
  DEFAULT_LINKS,
  sanitizeLinks,
  isValidUrl,
} from "./services/quickLinks.js";

const listEl = document.getElementById("linksList");
const addBtn = document.getElementById("addLink");
const saveBtn = document.getElementById("saveLinks");
const resetBtn = document.getElementById("resetDefaults");
const statusEl = document.getElementById("status");
const aboutNameEl = document.getElementById("aboutName");
const aboutVersionEl = document.getElementById("aboutVersion");
const aboutDescriptionEl = document.getElementById("aboutDescription");
const aboutDonateEl = document.getElementById("aboutDonate");
const versionBadgeEl = document.getElementById("versionBadge");
const locationModeSystemEl = document.getElementById("locationModeSystem");
const locationModeCityEl = document.getElementById("locationModeCity");
const systemTimezoneEl = document.getElementById("systemTimezone");
const cityInputEl = document.getElementById("cityInput");
const saveLocationEl = document.getElementById("saveLocation");
const locationStatusEl = document.getElementById("locationStatus");
const tempUnitSelectEl = document.getElementById("tempUnitSelect");
const timeFormatSelectEl = document.getElementById("timeFormatSelect");
const saveUnitsEl = document.getElementById("saveUnits");
const unitsStatusEl = document.getElementById("unitsStatus");

function setStatus(message, isError = false) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.classList.toggle("is-error", isError);
}

function setInlineStatus(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("is-error", isError);
}

function createRow(link) {
  const row = document.createElement("li");
  row.className = "link-row";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.placeholder = "Titre (ex: GitHub)";
  titleInput.value = link?.title || "";

  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.placeholder = "https://example.com";
  urlInput.value = link?.url || "";

  const iconInput = document.createElement("input");
  iconInput.type = "text";
  iconInput.placeholder = "fa-solid fa-star";
  iconInput.value = link?.icon || "";

  const actions = document.createElement("div");
  actions.className = "row-actions";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-ghost btn-icon";
  removeBtn.title = "Supprimer";
  removeBtn.innerHTML = "<i class=\"fa-solid fa-trash\"></i>";

  removeBtn.addEventListener("click", () => {
    row.remove();
  });

  actions.appendChild(removeBtn);

  row.appendChild(titleInput);
  row.appendChild(urlInput);
  row.appendChild(iconInput);
  row.appendChild(actions);

  return row;
}

function renderLinks(links) {
  if (!listEl) return;
  listEl.innerHTML = "";

  const entries = links.length > 0 ? links : [{ title: "", url: "", icon: "" }];
  entries.forEach(link => listEl.appendChild(createRow(link)));
}

function readLinksFromUI() {
  if (!listEl) return [];
  const rows = Array.from(listEl.querySelectorAll(".link-row"));

  return rows.map(row => {
    const inputs = row.querySelectorAll("input");
    return {
      title: inputs[0]?.value.trim() || "",
      url: inputs[1]?.value.trim() || "",
      icon: inputs[2]?.value.trim() || "",
    };
  });
}

function validateLinks(rawLinks) {
  if (!listEl) return false;

  let hasError = false;
  const rows = Array.from(listEl.querySelectorAll(".link-row"));

  rows.forEach((row, index) => {
    const inputs = row.querySelectorAll("input");
    const titleInput = inputs[0];
    const urlInput = inputs[1];
    const iconInput = inputs[2];

    const link = rawLinks[index];
    const titleOk = Boolean(link.title);
    const urlOk = isValidUrl(link.url);
    const iconOk = Boolean(link.icon);

    titleInput.classList.toggle("is-invalid", !titleOk);
    urlInput.classList.toggle("is-invalid", !urlOk);
    iconInput.classList.toggle("is-invalid", !iconOk);

    if (!titleOk || !urlOk || !iconOk) hasError = true;
  });

  return !hasError;
}

async function loadLinks() {
  const stored = await getStored([QUICK_LINKS_KEY]);
  const links = sanitizeLinks(stored?.[QUICK_LINKS_KEY]);
  renderLinks(links.length > 0 ? links : DEFAULT_LINKS);
}

async function saveLinks() {
  const rawLinks = readLinksFromUI();
  if (!validateLinks(rawLinks)) {
    setStatus("Merci de corriger les champs en rouge.", true);
    return;
  }

  const sanitized = sanitizeLinks(rawLinks);
  await setStored({ [QUICK_LINKS_KEY]: sanitized });
  setStatus("Enregistre avec succes.");
}

async function resetLinks() {
  await setStored({ [QUICK_LINKS_KEY]: DEFAULT_LINKS });
  renderLinks(DEFAULT_LINKS);
  setStatus("Restaurer par defaut.");
}

addBtn?.addEventListener("click", () => {
  listEl?.appendChild(createRow({ title: "", url: "", icon: "" }));
});

saveBtn?.addEventListener("click", () => {
  saveLinks().catch(err => {
    console.error("[Settings] Save failed:", err);
    setStatus("Erreur lors de l'enregistrement.", true);
  });
});

resetBtn?.addEventListener("click", () => {
  resetLinks().catch(err => {
    console.error("[Settings] Reset failed:", err);
    setStatus("Erreur lors de la restauration.", true);
  });
});

loadLinks().catch(err => {
  console.error("[Settings] Load failed:", err);
  setStatus("Erreur lors du chargement.", true);
});

function setLocationModeUI(mode) {
  if (locationModeSystemEl) locationModeSystemEl.checked = mode === "system";
  if (locationModeCityEl) locationModeCityEl.checked = mode === "city";
  if (cityInputEl) cityInputEl.disabled = mode !== "city";
}

async function loadLocation() {
  const location = await getLocationSettings();
  const systemTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "AUTO TIMEZONE";

  if (systemTimezoneEl) systemTimezoneEl.textContent = systemTz;
  if (cityInputEl) cityInputEl.value = location.cityQuery || "";
  setLocationModeUI(location.mode);
}

async function fetchCityLocation(query) {
  const params = new URLSearchParams({
    name: query,
    count: "1",
    language: "en",
    format: "json",
  });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
  if (!res.ok) throw new Error(`Geocoding error: ${res.status}`);
  const data = await res.json();
  const result = data?.results?.[0];
  if (!result) return null;
  return {
    name: result.name,
    country: result.country,
    timezone: result.timezone,
    latitude: result.latitude,
    longitude: result.longitude,
    admin1: result.admin1,
  };
}

async function saveLocation() {
  const isCity = locationModeCityEl?.checked;
  if (!isCity) {
    await setLocationSettings({ mode: "system" });
    setInlineStatus(locationStatusEl, "Localisation systeme enregistree.");
    setLocationModeUI("system");
    return;
  }

  const query = cityInputEl?.value.trim();
  if (!query) {
    setInlineStatus(locationStatusEl, "Merci de saisir une ville.", true);
    return;
  }

  try {
    setInlineStatus(locationStatusEl, "Recherche en cours...");
    const geo = await fetchCityLocation(query);
    if (!geo) {
      setInlineStatus(locationStatusEl, "Aucun resultat trouve.", true);
      return;
    }

    const displayName = `${geo.country}/${geo.name}`;
    await setLocationSettings({
      mode: "city",
      cityQuery: query,
      displayName,
      timezone: geo.timezone,
      latitude: geo.latitude,
      longitude: geo.longitude,
    });

    if (cityInputEl) cityInputEl.value = geo.name;
    setInlineStatus(locationStatusEl, `Ville enregistree: ${displayName}.`);
  } catch (err) {
    console.error("[Settings] Location save failed:", err);
    setInlineStatus(locationStatusEl, "Erreur lors de la sauvegarde.", true);
  }
}

async function loadUnits() {
  const units = await getUnitsSettings();
  if (tempUnitSelectEl) tempUnitSelectEl.value = units.tempUnit;
  if (timeFormatSelectEl) timeFormatSelectEl.value = units.timeFormat;
}

async function saveUnits() {
  const tempUnit = tempUnitSelectEl?.value || "celsius";
  const timeFormat = timeFormatSelectEl?.value || "12h";
  await setUnitsSettings({ tempUnit, timeFormat });
  setInlineStatus(unitsStatusEl, "Unites enregistrees.");
}

locationModeSystemEl?.addEventListener("change", () => setLocationModeUI("system"));
locationModeCityEl?.addEventListener("change", () => setLocationModeUI("city"));
saveLocationEl?.addEventListener("click", () => {
  saveLocation().catch(err => {
    console.error("[Settings] Location save failed:", err);
    setInlineStatus(locationStatusEl, "Erreur lors de la sauvegarde.", true);
  });
});

saveUnitsEl?.addEventListener("click", () => {
  saveUnits().catch(err => {
    console.error("[Settings] Units save failed:", err);
    setInlineStatus(unitsStatusEl, "Erreur lors de la sauvegarde.", true);
  });
});

loadLocation().catch(err => {
  console.error("[Settings] Location load failed:", err);
  setInlineStatus(locationStatusEl, "Erreur lors du chargement.", true);
});

loadUnits().catch(err => {
  console.error("[Settings] Units load failed:", err);
  setInlineStatus(unitsStatusEl, "Erreur lors du chargement.", true);
});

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
        aboutDonateEl.textContent = "Faire un don";
      } else {
        aboutDonateEl.href = "#";
        aboutDonateEl.textContent = "Aucun lien";
        aboutDonateEl.setAttribute("aria-disabled", "true");
      }
    }
  } catch (err) {
    console.error("[Settings] About load failed:", err);
    if (aboutNameEl) aboutNameEl.textContent = "Fresh Tab";
    if (aboutVersionEl) aboutVersionEl.textContent = "--";
    if (aboutDescriptionEl) aboutDescriptionEl.textContent = "--";
    if (aboutDonateEl) aboutDonateEl.textContent = "Indisponible";
    if (versionBadgeEl) versionBadgeEl.textContent = "Version --";
  }
}

loadAbout();
