/**
 * Cartouche helpers (time, greeting, timezone).
 */

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const weekdayFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
});

let cachedEls = null;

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

function getGmtOffsetLabel(date) {
  const offsetMinutes = -date.getTimezoneOffset(); // positive east of UTC
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hours = String(Math.floor(abs / 60));
  const mins = String(abs % 60).padStart(2, "0");
  return mins === "00" ? `GMT${sign}${hours}` : `GMT${sign}${hours}:${mins}`;
}

function getGreeting(date) {
  const h = date.getHours();
  if (h < 5) return "GOOD NIGHT";
  if (h < 12) return "GOOD MORNING";
  if (h < 18) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

export function updateCartouche() {
  const now = new Date();

  const parts = timeFormatter.formatToParts(now);
  const hour = parts.find(p => p.type === "hour")?.value ?? "--";
  const minute = parts.find(p => p.type === "minute")?.value ?? "--";
  const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value ?? "";

  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1);
  const day = String(now.getDate());

  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "AUTO TIMEZONE";
  const tzLabel = getGmtOffsetLabel(now);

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

  if (greetingEl) greetingEl.textContent = getGreeting(now);
  if (locationEl) locationEl.textContent = tzName.replaceAll("_", " ").toUpperCase();

  if (weekdayEl) weekdayEl.textContent = weekdayFormatter.format(now).toUpperCase();
  if (railDayEl) railDayEl.textContent = day;
  if (railMonthEl) railMonthEl.textContent = month;
  if (railYearEl) railYearEl.textContent = year;
}
