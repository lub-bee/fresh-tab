/**
 * Cartouche helpers (time, greeting, timezone).
 */

import { getLocationSettings, getUnitsSettings } from "./userSettings.js";

let cachedEls = null;
let cachedFormatters = null;
let cachedConfig = {
  timeZone: undefined,
  hour12: true,
  locationLabel: "AUTO TIMEZONE",
};

function getCartoucheElements() {
  if (cachedEls) return cachedEls;

  cachedEls = {
    timeEl: document.getElementById("time"),
    ampmEl: document.getElementById("ampm"),
    tzEl: document.getElementById("tz"),
    greetingEl: document.getElementById("greetingText"),
    locationEl: document.getElementById("location"),
    weekdayEl: document.getElementById("weekday"),
    railDayEl: document.getElementById("railDay"),
    railMonthEl: document.getElementById("railMonth"),
    railYearEl: document.getElementById("railYear"),
  };

  return cachedEls;
}

function buildFormatters(timeZone, hour12) {
  return {
    timeZone,
    hour12,
    timeFormatter: new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12,
      timeZone,
    }),
    weekdayFormatter: new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      timeZone,
    }),
    dateFormatter: new Intl.DateTimeFormat(undefined, {
      year: "2-digit",
      month: "numeric",
      day: "numeric",
      timeZone,
    }),
    tzOffsetFormatter: new Intl.DateTimeFormat(undefined, {
      timeZone,
      timeZoneName: "shortOffset",
    }),
  };
}

function getTzOffsetLabel(date) {
  try {
    const parts = cachedFormatters.tzOffsetFormatter.formatToParts(date);
    const tzPart = parts.find(p => p.type === "timeZoneName")?.value;
    if (tzPart) return tzPart.replace("UTC", "GMT");
  } catch {
    return "GMT";
  }
  return "GMT";
}

function getGreeting(hour24) {
  const h = hour24;
  if (h < 5) return "GOOD NIGHT";
  if (h < 12) return "GOOD MORNING";
  if (h < 18) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

function getHour24FromParts(parts) {
  const hourStr = parts.find(p => p.type === "hour")?.value ?? "0";
  const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value ?? "";
  let hour = Number(hourStr);
  if (Number.isNaN(hour)) hour = 0;
  if (dayPeriod.toLowerCase() === "pm" && hour !== 12) hour += 12;
  if (dayPeriod.toLowerCase() === "am" && hour === 12) hour = 0;
  return hour;
}

function ensureFormatters() {
  if (!cachedFormatters) {
    cachedFormatters = buildFormatters(cachedConfig.timeZone, cachedConfig.hour12);
    return;
  }
  if (
    cachedConfig.timeZone !== cachedFormatters.timeZone ||
    cachedConfig.hour12 !== cachedFormatters.hour12
  ) {
    cachedFormatters = buildFormatters(cachedConfig.timeZone, cachedConfig.hour12);
  }
}

export function updateCartouche() {
  const now = new Date();
  ensureFormatters();

  const parts = cachedFormatters.timeFormatter.formatToParts(now);
  const hour = parts.find(p => p.type === "hour")?.value ?? "--";
  const minute = parts.find(p => p.type === "minute")?.value ?? "--";
  const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value ?? "";

  const dateParts = cachedFormatters.dateFormatter.formatToParts(now);
  const dayRaw = dateParts.find(p => p.type === "day")?.value ?? "--";
  const monthRaw = dateParts.find(p => p.type === "month")?.value ?? "--";
  const yearRaw = dateParts.find(p => p.type === "year")?.value ?? "--";

  const day = Number.isNaN(Number(dayRaw)) ? dayRaw : String(Number(dayRaw));
  const month = Number.isNaN(Number(monthRaw)) ? monthRaw : String(Number(monthRaw));
  const year = Number.isNaN(Number(yearRaw)) ? yearRaw : String(Number(yearRaw));

  const tzLabel = getTzOffsetLabel(now);
  const locationLabel = cachedConfig.locationLabel || "AUTO TIMEZONE";
  const hour24 = getHour24FromParts(parts);

  const {
    timeEl,
    ampmEl,
    tzEl,
    greetingEl,
    locationEl,
    weekdayEl,
    railDayEl,
    railMonthEl,
    railYearEl,
  } = getCartoucheElements();

  if (timeEl) timeEl.textContent = `${hour}:${minute}`;
  if (ampmEl) ampmEl.textContent = dayPeriod.toUpperCase();
  if (tzEl) tzEl.textContent = tzLabel;

  if (greetingEl) greetingEl.textContent = getGreeting(hour24);
  if (locationEl) locationEl.textContent = locationLabel;

  if (weekdayEl) {
    const weekdayRaw = cachedFormatters.weekdayFormatter.format(now).toUpperCase();
    weekdayEl.textContent = weekdayRaw.endsWith(".") ? weekdayRaw : `${weekdayRaw}.`;
  }
  if (railDayEl) railDayEl.textContent = day;
  if (railMonthEl) railMonthEl.textContent = month;
  if (railYearEl) railYearEl.textContent = year;
}

function buildLocationLabel(location) {
  if (location.mode === "city" && location.displayName) {
    return location.displayName.toUpperCase();
  }
  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "AUTO TIMEZONE";
  return tzName.replaceAll("_", " ").toUpperCase();
}

export async function initCartouche() {
  const [location, units] = await Promise.all([
    getLocationSettings(),
    getUnitsSettings(),
  ]);

  cachedConfig = {
    timeZone: location.mode === "city" && location.timezone ? location.timezone : undefined,
    hour12: units.timeFormat !== "24h",
    locationLabel: buildLocationLabel(location),
  };

  cachedFormatters = buildFormatters(cachedConfig.timeZone, cachedConfig.hour12);
  updateCartouche();
  setInterval(updateCartouche, 60 * 1000);
}
