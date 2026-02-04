/**
 * Weather module using Open-Meteo.
 */

import { getLocationSettings, getUnitsSettings } from "./userSettings.js";

const WEATHER_REFRESH_MS = 30 * 60 * 1000;

function getWeatherElements() {
  return {
    weatherEl: document.getElementById("weather"),
    iconEl: document.getElementById("weatherIcon"),
    tempEl: document.getElementById("weatherTemp"),
    greetingIconEl: document.getElementById("greetingIcon"),
  };
}

function weatherCodeToIcon(code) {
  const c = Number(code);
  if (c === 0) return { icon: "fa-solid fa-sun", label: "Clear" };
  if (c === 1 || c === 2) return { icon: "fa-solid fa-cloud-sun", label: "Partly cloudy" };
  if (c === 3) return { icon: "fa-solid fa-cloud", label: "Cloudy" };
  if (c === 45 || c === 48) return { icon: "fa-solid fa-smog", label: "Fog" };
  if (c >= 51 && c <= 57) return { icon: "fa-solid fa-cloud-rain", label: "Drizzle" };
  if (c >= 61 && c <= 67) return { icon: "fa-solid fa-cloud-showers-heavy", label: "Rain" };
  if (c >= 71 && c <= 77) return { icon: "fa-solid fa-snowflake", label: "Snow" };
  if (c >= 80 && c <= 82) return { icon: "fa-solid fa-cloud-showers-heavy", label: "Showers" };
  if (c >= 95 && c <= 99) return { icon: "fa-solid fa-bolt", label: "Thunderstorm" };
  return { icon: "fa-solid fa-cloud", label: "Weather" };
}

async function fetchCurrentWeather(lat, lon, tempUnit) {
  const base = "https://api.open-meteo.com/v1/forecast";
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,weather_code",
    temperature_unit: tempUnit === "fahrenheit" ? "fahrenheit" : "celsius",
    timezone: "auto",
  });

  const res = await fetch(`${base}?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Weather error: ${res.status}`);
  return res.json();
}

function updateWeatherUI({ temp, code, unit }) {
  const { weatherEl, iconEl, tempEl, greetingIconEl } = getWeatherElements();
  if (!weatherEl || !iconEl || !tempEl) return;

  const info = weatherCodeToIcon(code);
  iconEl.className = info.icon;
  iconEl.setAttribute("title", info.label);
  iconEl.setAttribute("aria-label", info.label);

  if (greetingIconEl) {
    greetingIconEl.className = `sun ${info.icon}`;
    greetingIconEl.setAttribute("title", info.label);
    greetingIconEl.setAttribute("aria-label", info.label);
  }

  const rounded = Math.round(Number(temp));
  const suffix = unit === "fahrenheit" ? "°F" : "°C";
  tempEl.textContent = `${Number.isFinite(rounded) ? rounded : "--"}${suffix}`;
  weatherEl.hidden = false;
}

function hideWeatherUI() {
  const { weatherEl, greetingIconEl } = getWeatherElements();
  if (weatherEl) weatherEl.hidden = true;
  if (greetingIconEl) {
    greetingIconEl.className = "sun fa-solid fa-sun";
    greetingIconEl.removeAttribute("title");
    greetingIconEl.removeAttribute("aria-label");
  }
}

async function refreshWeather() {
  const location = await getLocationSettings();
  const units = await getUnitsSettings();

  if (
    location.mode !== "city" ||
    !Number.isFinite(location.latitude) ||
    !Number.isFinite(location.longitude)
  ) {
    hideWeatherUI();
    return;
  }

  try {
    const data = await fetchCurrentWeather(location.latitude, location.longitude, units.tempUnit);
    const current = data?.current;
    if (!current) {
      hideWeatherUI();
      return;
    }
    updateWeatherUI({
      temp: current.temperature_2m,
      code: current.weather_code,
      unit: units.tempUnit,
    });
  } catch (err) {
    console.warn("[Custom New Tab] Weather fetch failed:", err);
    hideWeatherUI();
  }
}

export function startWeather() {
  hideWeatherUI();
  refreshWeather();
  setInterval(refreshWeather, WEATHER_REFRESH_MS);
}
