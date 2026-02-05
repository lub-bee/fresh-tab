/**
 * Units settings (temperature, time, date).
 */

import { getUnitsSettings, setUnitsSettings } from "../services/userSettings.js";

const tempUnitSelectEl = document.getElementById("tempUnitSelect");
const timeFormatSelectEl = document.getElementById("timeFormatSelect");
const dateFormatSelectEl = document.getElementById("dateFormatSelect");
const colorPopToggleEl = document.getElementById("colorPopToggle");
const saveUnitsEl = document.getElementById("saveUnits");
const unitsStatusEl = document.getElementById("unitsStatus");

function setInlineStatus(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle("is-error", isError);
}

async function loadUnits() {
  const units = await getUnitsSettings();
  if (tempUnitSelectEl) tempUnitSelectEl.value = units.tempUnit;
  if (timeFormatSelectEl) timeFormatSelectEl.value = units.timeFormat;
  if (dateFormatSelectEl) dateFormatSelectEl.value = units.dateFormat;
  if (colorPopToggleEl) colorPopToggleEl.checked = Boolean(units.colorPop);
}

async function saveUnits() {
  const tempUnit = tempUnitSelectEl?.value || "celsius";
  const timeFormat = timeFormatSelectEl?.value || "12h";
  const dateFormat = dateFormatSelectEl?.value || "ymd";
  const colorPop = Boolean(colorPopToggleEl?.checked);
  await setUnitsSettings({ tempUnit, timeFormat, dateFormat, colorPop });
  setInlineStatus(unitsStatusEl, "Units saved.");
}

export function initUnitsSettings() {
  saveUnitsEl?.addEventListener("click", () => {
    saveUnits().catch(err => {
      console.error("[Settings] Units save failed:", err);
      setInlineStatus(unitsStatusEl, "Error while saving.", true);
    });
  });

  loadUnits().catch(err => {
    console.error("[Settings] Units load failed:", err);
    setInlineStatus(unitsStatusEl, "Error while loading.", true);
  });
}
