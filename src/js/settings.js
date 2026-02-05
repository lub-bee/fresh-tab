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
import { fetchDailyImagesPack, pickImageForToday } from "./services/dailyImagesApi.js";

const listEl = document.getElementById("linksList");
const addBtn = document.getElementById("addLink");
const saveBtn = document.getElementById("saveLinks");
const resetBtn = document.getElementById("resetDefaults");
const statusEl = document.getElementById("status");
const aboutNameEl = document.getElementById("aboutName");
const aboutVersionEl = document.getElementById("aboutVersion");
const aboutDescriptionEl = document.getElementById("aboutDescription");
const aboutDonateEl = document.getElementById("aboutDonate");
const photoCreditNameEl = document.getElementById("photoCreditName");
const photoCreditSourceEl = document.getElementById("photoCreditSource");
const photoCreditLinkEl = document.getElementById("photoCreditLink");
const versionBadgeEl = document.getElementById("versionBadge");
const locationModeSystemEl = document.getElementById("locationModeSystem");
const locationModeCityEl = document.getElementById("locationModeCity");
const systemTimezoneEl = document.getElementById("systemTimezone");
const cityInputEl = document.getElementById("cityInput");
const saveLocationEl = document.getElementById("saveLocation");
const locationStatusEl = document.getElementById("locationStatus");
const tempUnitSelectEl = document.getElementById("tempUnitSelect");
const timeFormatSelectEl = document.getElementById("timeFormatSelect");
const dateFormatSelectEl = document.getElementById("dateFormatSelect");
const saveUnitsEl = document.getElementById("saveUnits");
const unitsStatusEl = document.getElementById("unitsStatus");
const iconPickerModalEl = document.getElementById("iconPickerModal");
const iconPickerCloseEl = document.getElementById("iconPickerClose");
const iconSearchInputEl = document.getElementById("iconSearchInput");
const iconResultsEl = document.getElementById("iconResults");

const FAVORITE_ICONS = [
  "fa-solid fa-bolt",
  "fa-solid fa-fire",
  "fa-solid fa-star",
  "fa-solid fa-heart",
  "fa-solid fa-bookmark",
  "fa-solid fa-book",
  "fa-solid fa-pen",
  "fa-solid fa-music",
  "fa-solid fa-film",
  "fa-solid fa-camera",
  "fa-solid fa-gamepad",
  "fa-solid fa-headphones",
  "fa-solid fa-video",
  "fa-solid fa-code",
  "fa-solid fa-terminal",
  "fa-solid fa-cloud",
  "fa-solid fa-cloud-sun",
  "fa-solid fa-moon",
  "fa-solid fa-sun",
  "fa-solid fa-umbrella",
  "fa-solid fa-cart-shopping",
  "fa-solid fa-bag-shopping",
  "fa-solid fa-gift",
  "fa-solid fa-ticket",
  "fa-solid fa-bell",
  "fa-solid fa-calendar",
  "fa-solid fa-clock",
  "fa-solid fa-envelope",
  "fa-solid fa-paper-plane",
  "fa-solid fa-user",
  "fa-solid fa-users",
  "fa-solid fa-user-group",
  "fa-solid fa-briefcase",
  "fa-solid fa-building",
  "fa-solid fa-graduation-cap",
  "fa-solid fa-globe",
  "fa-solid fa-location-dot",
  "fa-solid fa-map",
  "fa-solid fa-compass",
  "fa-solid fa-train",
  "fa-solid fa-plane",
  "fa-solid fa-car",
  "fa-solid fa-bicycle",
  "fa-solid fa-road",
  "fa-solid fa-tree",
  "fa-solid fa-leaf",
  "fa-solid fa-dumbbell",
  "fa-solid fa-utensils",
  "fa-solid fa-mug-hot",
  "fa-solid fa-cookie",
  "fa-solid fa-phone",
  "fa-solid fa-comment",
  "fa-solid fa-share",
  "fa-solid fa-download",
  "fa-solid fa-upload",
  "fa-solid fa-lock",
  "fa-solid fa-key",
  "fa-solid fa-shield",
  "fa-solid fa-wifi",
  "fa-solid fa-gear",
  "fa-solid fa-sliders",
  "fa-solid fa-chart-line",
  "fa-solid fa-chart-pie",
  "fa-solid fa-wallet",
];

let activeIconInput = null;

function normalizeIconClass(value) {
  return value.trim().replace(/\s+/g, " ");
}

function buildIconCard(iconClass, hasPreview = true) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "icon-card";
  card.setAttribute("role", "listitem");

  const iconEl = document.createElement("i");
  if (hasPreview) iconEl.className = iconClass;
  else iconEl.className = "fa-solid fa-circle-question";

  const label = document.createElement("span");
  label.textContent = iconClass;

  card.appendChild(iconEl);
  card.appendChild(label);

  card.addEventListener("click", () => {
    if (activeIconInput) activeIconInput.value = iconClass;
    closeIconPicker();
  });

  return card;
}

function renderIconResults(query) {
  if (!iconResultsEl) return;
  iconResultsEl.innerHTML = "";

  const search = normalizeIconClass(query || "").toLowerCase();
  const favorites = FAVORITE_ICONS.filter(icon => icon.toLowerCase().includes(search));

  const showCustom = search.length > 0 && !FAVORITE_ICONS.some(icon => icon.toLowerCase() === search);

  if (favorites.length === 0 && !showCustom) {
    const empty = document.createElement("div");
    empty.className = "icon-card";
    empty.innerHTML = "<span>No results. Try a class like fa-solid fa-bolt.</span>";
    iconResultsEl.appendChild(empty);
    return;
  }

  favorites.forEach(icon => {
    iconResultsEl.appendChild(buildIconCard(icon, true));
  });

  if (showCustom) {
    const customClass = normalizeIconClass(query);
    iconResultsEl.appendChild(buildIconCard(customClass, false));
  }
}

function openIconPicker(prefill = "") {
  if (!iconPickerModalEl) return;
  iconPickerModalEl.hidden = false;
  if (iconSearchInputEl) {
    iconSearchInputEl.value = prefill || "";
    iconSearchInputEl.focus();
  }
  renderIconResults(prefill || "");
}

function closeIconPicker() {
  if (!iconPickerModalEl) return;
  iconPickerModalEl.hidden = true;
}

function setupIconPicker() {
  if (!iconPickerModalEl) return;

  iconPickerModalEl.addEventListener("click", event => {
    const target = event.target;
    if (target?.matches("[data-close]")) closeIconPicker();
  });

  iconPickerCloseEl?.addEventListener("click", closeIconPicker);

  iconSearchInputEl?.addEventListener("input", event => {
    renderIconResults(event.target.value);
  });

  window.addEventListener("keydown", event => {
    if (!iconPickerModalEl || iconPickerModalEl.hidden) return;
    if (event.key === "Escape") closeIconPicker();
  });
}

function setupDragAndDrop() {
  if (!listEl) return;

  let dragHandleRow = null;

  listEl.addEventListener("mousedown", event => {
    const handle = event.target.closest(".drag-handle");
    if (!handle) return;
    dragHandleRow = handle.closest(".link-row");
  });

  listEl.addEventListener("dragstart", event => {
    const row = event.target.closest(".link-row");
    if (!row || row !== dragHandleRow) {
      event.preventDefault();
      return;
    }
    row.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", "reorder");
  });

  listEl.addEventListener("dragend", event => {
    const row = event.target.closest(".link-row");
    if (row) row.classList.remove("is-dragging");
    dragHandleRow = null;
  });

  listEl.addEventListener("dragover", event => {
    event.preventDefault();
    const dragging = listEl.querySelector(".is-dragging");
    const target = event.target.closest(".link-row");
    if (!dragging || !target || dragging === target) return;

    const rect = target.getBoundingClientRect();
    const shouldInsertAfter = event.clientY > rect.top + rect.height / 2;
    if (shouldInsertAfter) {
      target.after(dragging);
    } else {
      target.before(dragging);
    }
  });
}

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
  row.draggable = true;

  const dragHandle = document.createElement("button");
  dragHandle.type = "button";
  dragHandle.className = "drag-handle";
  dragHandle.title = "Reorder";
  dragHandle.innerHTML = "<i class=\"fa-solid fa-grip-vertical\"></i>";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.placeholder = "Title (e.g. GitHub)";
  titleInput.value = link?.title || "";

  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.placeholder = "https://example.com";
  urlInput.value = link?.url || "";

  const iconInput = document.createElement("input");
  iconInput.type = "text";
  iconInput.placeholder = "fa-solid fa-star";
  iconInput.value = link?.icon || "";

  const iconGroup = document.createElement("div");
  iconGroup.className = "icon-input-group";

  const iconPickerBtn = document.createElement("button");
  iconPickerBtn.type = "button";
  iconPickerBtn.className = "icon-picker-btn";
  iconPickerBtn.title = "Pick icon";
  iconPickerBtn.innerHTML = "<i class=\"fa-solid fa-icons\"></i>";

  iconPickerBtn.addEventListener("click", () => {
    activeIconInput = iconInput;
    openIconPicker(iconInput.value);
  });

  iconGroup.appendChild(iconInput);
  iconGroup.appendChild(iconPickerBtn);

  const actions = document.createElement("div");
  actions.className = "row-actions";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-ghost btn-icon btn-delete";
  removeBtn.title = "Remove";
  removeBtn.innerHTML = "<i class=\"fa-solid fa-trash\"></i>";

  removeBtn.addEventListener("click", () => {
    row.remove();
  });

  actions.appendChild(removeBtn);

  row.appendChild(dragHandle);
  row.appendChild(titleInput);
  row.appendChild(urlInput);
  row.appendChild(iconGroup);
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
    const iconGroup = row.querySelector(".icon-input-group");

    const link = rawLinks[index];
    const titleOk = Boolean(link.title);
    const urlOk = isValidUrl(link.url);
    const iconOk = Boolean(link.icon);

    titleInput.classList.toggle("is-invalid", !titleOk);
    urlInput.classList.toggle("is-invalid", !urlOk);
    iconInput.classList.toggle("is-invalid", !iconOk);
    iconGroup?.classList.toggle("is-invalid", !iconOk);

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
    setStatus("Please fix the highlighted fields.", true);
    return;
  }

  const sanitized = sanitizeLinks(rawLinks);
  await setStored({ [QUICK_LINKS_KEY]: sanitized });
  setStatus("Saved successfully.");
}

async function resetLinks() {
  await setStored({ [QUICK_LINKS_KEY]: DEFAULT_LINKS });
  renderLinks(DEFAULT_LINKS);
  setStatus("Defaults restored.");
}

addBtn?.addEventListener("click", () => {
  listEl?.appendChild(createRow({ title: "", url: "", icon: "" }));
});

saveBtn?.addEventListener("click", () => {
  saveLinks().catch(err => {
    console.error("[Settings] Save failed:", err);
    setStatus("Error while saving.", true);
  });
});

resetBtn?.addEventListener("click", () => {
  resetLinks().catch(err => {
    console.error("[Settings] Reset failed:", err);
    setStatus("Error while restoring.", true);
  });
});

loadLinks().catch(err => {
  console.error("[Settings] Load failed:", err);
  setStatus("Error while loading.", true);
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
    setInlineStatus(locationStatusEl, "System location saved.");
    setLocationModeUI("system");
    return;
  }

  const query = cityInputEl?.value.trim();
  if (!query) {
    setInlineStatus(locationStatusEl, "Please enter a city.", true);
    return;
  }

  try {
    setInlineStatus(locationStatusEl, "Searching...");
    const geo = await fetchCityLocation(query);
    if (!geo) {
      setInlineStatus(locationStatusEl, "No results found.", true);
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
    setInlineStatus(locationStatusEl, `City saved: ${displayName}.`);
  } catch (err) {
    console.error("[Settings] Location save failed:", err);
    setInlineStatus(locationStatusEl, "Error while saving.", true);
  }
}

async function loadUnits() {
  const units = await getUnitsSettings();
  if (tempUnitSelectEl) tempUnitSelectEl.value = units.tempUnit;
  if (timeFormatSelectEl) timeFormatSelectEl.value = units.timeFormat;
  if (dateFormatSelectEl) dateFormatSelectEl.value = units.dateFormat;
}

async function saveUnits() {
  const tempUnit = tempUnitSelectEl?.value || "celsius";
  const timeFormat = timeFormatSelectEl?.value || "12h";
  const dateFormat = dateFormatSelectEl?.value || "ymd";
  await setUnitsSettings({ tempUnit, timeFormat, dateFormat });
  setInlineStatus(unitsStatusEl, "Units saved.");
}

locationModeSystemEl?.addEventListener("change", () => setLocationModeUI("system"));
locationModeCityEl?.addEventListener("change", () => setLocationModeUI("city"));
saveLocationEl?.addEventListener("click", () => {
  saveLocation().catch(err => {
    console.error("[Settings] Location save failed:", err);
    setInlineStatus(locationStatusEl, "Error while saving.", true);
  });
});

saveUnitsEl?.addEventListener("click", () => {
  saveUnits().catch(err => {
    console.error("[Settings] Units save failed:", err);
    setInlineStatus(unitsStatusEl, "Error while saving.", true);
  });
});

loadLocation().catch(err => {
  console.error("[Settings] Location load failed:", err);
  setInlineStatus(locationStatusEl, "Error while loading.", true);
});

loadUnits().catch(err => {
  console.error("[Settings] Units load failed:", err);
  setInlineStatus(unitsStatusEl, "Error while loading.", true);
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
        aboutDonateEl.textContent = "Donate";
      } else {
        aboutDonateEl.href = "#";
        aboutDonateEl.textContent = "No link";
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

loadAbout();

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

loadPhotoCredits();

setupIconPicker();
setupDragAndDrop();
