/**
 * Location settings (timezone + city).
 */

import { getLocationSettings, setLocationSettings } from "../services/userSettings.js";

const locationModeSystemEl = document.getElementById("locationModeSystem");
const locationModeCityEl = document.getElementById("locationModeCity");
const systemTimezoneEl = document.getElementById("systemTimezone");
const cityInputEl = document.getElementById("cityInput");
const saveLocationEl = document.getElementById("saveLocation");
const locationStatusEl = document.getElementById("locationStatus");

function setInlineStatus(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("is-error", isError);
}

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

export function initLocationSettings() {
  locationModeSystemEl?.addEventListener("change", () => setLocationModeUI("system"));
  locationModeCityEl?.addEventListener("change", () => setLocationModeUI("city"));
  saveLocationEl?.addEventListener("click", () => {
    saveLocation().catch(err => {
      console.error("[Settings] Location save failed:", err);
      setInlineStatus(locationStatusEl, "Error while saving.", true);
    });
  });

  loadLocation().catch(err => {
    console.error("[Settings] Location load failed:", err);
    setInlineStatus(locationStatusEl, "Error while loading.", true);
  });
}
