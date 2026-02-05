/**
 * User settings stored in browser.storage.local
 */

import { getStored, setStored } from "./storage.js";

export const LOCATION_KEY = "location_v1";
export const UNITS_KEY = "units_v1";

export const DEFAULT_LOCATION = {
  mode: "system",
  cityQuery: "",
  displayName: "",
  timezone: "",
  latitude: null,
  longitude: null,
};

export const DEFAULT_UNITS = {
  tempUnit: "celsius",
  timeFormat: "12h",
  dateFormat: "ymd",
  colorPop: false,
};

function normalizeLocation(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_LOCATION };

  const mode = raw.mode === "city" ? "city" : "system";
  return {
    mode,
    cityQuery: typeof raw.cityQuery === "string" ? raw.cityQuery : "",
    displayName: typeof raw.displayName === "string" ? raw.displayName : "",
    timezone: typeof raw.timezone === "string" ? raw.timezone : "",
    latitude: Number.isFinite(raw.latitude) ? raw.latitude : null,
    longitude: Number.isFinite(raw.longitude) ? raw.longitude : null,
  };
}

function normalizeUnits(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_UNITS };

  const tempUnit = raw.tempUnit === "fahrenheit" ? "fahrenheit" : "celsius";
  const timeFormat = raw.timeFormat === "24h" ? "24h" : "12h";
  const allowedDateFormats = new Set([
    "ymd",
    "dmy",
    "mdy",
    "dmy_short",
    "mdy_short",
  ]);
  const dateFormat = allowedDateFormats.has(raw.dateFormat) ? raw.dateFormat : "ymd";

  const colorPop = typeof raw.colorPop === "boolean" ? raw.colorPop : DEFAULT_UNITS.colorPop;

  return { tempUnit, timeFormat, dateFormat, colorPop };
}

export async function getLocationSettings() {
  const stored = await getStored([LOCATION_KEY]);
  return normalizeLocation(stored?.[LOCATION_KEY]);
}

export async function setLocationSettings(location) {
  const value = normalizeLocation(location);
  await setStored({ [LOCATION_KEY]: value });
  return value;
}

export async function getUnitsSettings() {
  const stored = await getStored([UNITS_KEY]);
  return normalizeUnits(stored?.[UNITS_KEY]);
}

export async function setUnitsSettings(units) {
  const value = normalizeUnits(units);
  await setStored({ [UNITS_KEY]: value });
  return value;
}
