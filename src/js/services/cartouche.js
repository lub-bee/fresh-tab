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
  dateFormat: "ymd",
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
    datePartsFormatter: new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone,
    }),
    monthShortFormatter: new Intl.DateTimeFormat("en-US", {
      month: "short",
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

async function copyToClipboard(text) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "absolute";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
  }
}

function setupClipboardActions() {
  const { timeEl } = getCartoucheElements();
  const timeAreaEl = document.getElementById("timeCopyArea");
  const dateAreaEl = document.getElementById("dateCopyArea");

  const copyDateTime = () => {
    ensureFormatters();
    const now = new Date();
    const date = formatDateForCopy(now);
    const time = formatTimeForCopy(now);
    copyToClipboard(`${date} ${time}`);
  };

  const copyDateOnly = () => {
    ensureFormatters();
    const now = new Date();
    copyToClipboard(formatDateForCopy(now));
  };

  timeAreaEl?.addEventListener("click", copyDateTime);
  timeEl?.addEventListener("click", copyDateTime);
  dateAreaEl?.addEventListener("click", copyDateOnly);

  const onKey = (handler) => event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handler();
    }
  };

  timeAreaEl?.addEventListener("keydown", onKey(copyDateTime));
  dateAreaEl?.addEventListener("keydown", onKey(copyDateOnly));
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

function getDateParts(date) {
  const parts = cachedFormatters.datePartsFormatter.formatToParts(date);
  return {
    day: parts.find(p => p.type === "day")?.value ?? "--",
    month: parts.find(p => p.type === "month")?.value ?? "--",
    year: parts.find(p => p.type === "year")?.value ?? "--",
  };
}

function formatDateForCopy(date) {
  const { day, month, year } = getDateParts(date);
  switch (cachedConfig.dateFormat) {
    case "dmy":
      return `${day}/${month}/${year}`;
    case "mdy":
      return `${month}/${day}/${year}`;
    case "dmy_short": {
      const monthShort = cachedFormatters.monthShortFormatter.format(date);
      return `${day} ${monthShort} ${year}`;
    }
    case "mdy_short": {
      const monthShort = cachedFormatters.monthShortFormatter.format(date);
      return `${monthShort} ${day}, ${year}`;
    }
    case "ymd":
    default:
      return `${year}-${month}-${day}`;
  }
}

function formatTimeForCopy(date) {
  const parts = cachedFormatters.timeFormatter.formatToParts(date);
  const hour = parts.find(p => p.type === "hour")?.value ?? "--";
  const minute = parts.find(p => p.type === "minute")?.value ?? "--";
  const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value ?? "";
  const time = `${hour}:${minute}`;
  return dayPeriod ? `${time} ${dayPeriod.toUpperCase()}` : time;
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
    dateFormat: units.dateFormat || "ymd",
  };

  cachedFormatters = buildFormatters(cachedConfig.timeZone, cachedConfig.hour12);
  updateCartouche();
  setupClipboardActions();
  setInterval(updateCartouche, 60 * 1000);
}
