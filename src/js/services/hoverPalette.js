/**
 * Hover palette color cycling for key UI areas.
 */

const PALETTE = [
  "#2563eb",
  "#16a34a",
  "#ea580c",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
];

let lastColorIndex = -1;

function pickNextColor() {
  if (PALETTE.length === 1) return PALETTE[0];
  let next = lastColorIndex;
  while (next === lastColorIndex) {
    next = Math.floor(Math.random() * PALETTE.length);
  }
  lastColorIndex = next;
  return PALETTE[next];
}

function getTargets() {
  const icons = [
    document.getElementById("greetingIcon"),
    document.getElementById("weatherIcon"),
    ...Array.from(document.querySelectorAll(".quick-link i")),
  ].filter(Boolean);

  return {
    timeEl: document.getElementById("time"),
    railDayEl: document.getElementById("railDay"),
    railMonthEl: document.getElementById("railMonth"),
    railYearEl: document.getElementById("railYear"),
    icons,
  };
}

function pickDifferentColor(prev) {
  if (PALETTE.length === 1) return PALETTE[0];
  let next = prev;
  while (next === prev) {
    next = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  }
  return next;
}

function colorizeText(el) {
  if (!el) return;
  const text = el.textContent || "";
  if (!el.dataset.originalText) {
    el.dataset.originalText = text;
  }
  let last = null;
  const colors = [];
  const parts = Array.from(text).map(char => {
    if (char.trim() === "") return char;
    const color = pickDifferentColor(last);
    last = color;
    colors.push(color);
    return `<span class="colorized-letter">${char}</span>`;
  });
  el.innerHTML = parts.join("");
  const spans = el.querySelectorAll(".colorized-letter");
  spans.forEach((span, idx) => {
    span.style.color = "inherit";
    span.dataset.targetColor = colors[idx] || "";
  });
  requestAnimationFrame(() => {
    spans.forEach(span => {
      const next = span.dataset.targetColor || "";
      if (next) span.style.color = next;
    });
  });
}

function applyPalette() {
  const { timeEl, railDayEl, railMonthEl, railYearEl, icons } = getTargets();

  colorizeText(timeEl);
  colorizeText(railDayEl);
  colorizeText(railMonthEl);
  colorizeText(railYearEl);

  icons.forEach(icon => {
    icon.style.color = pickNextColor();
  });
}

function resetText(el) {
  if (!el) return;
  const spans = el.querySelectorAll(".colorized-letter");
  if (spans.length > 0) {
    spans.forEach(span => {
      span.style.color = "";
    });
    if (el._resetTimer) clearTimeout(el._resetTimer);
    el._resetTimer = setTimeout(() => {
      if (el.dataset.originalText) {
        el.textContent = el.dataset.originalText;
      }
      el._resetTimer = null;
    }, 220);
    return;
  }
  if (el.dataset.originalText) {
    el.textContent = el.dataset.originalText;
  }
}

function resetPalette() {
  const { timeEl, railDayEl, railMonthEl, railYearEl, icons } = getTargets();

  resetText(timeEl);
  resetText(railDayEl);
  resetText(railMonthEl);
  resetText(railYearEl);

  icons.forEach(icon => {
    icon.style.color = "";
  });
}

function bindHover(el) {
  if (!el) return;
  el.addEventListener("mouseenter", () => applyPalette());
  el.addEventListener("mouseleave", () => resetPalette());
}

import { getUnitsSettings } from "./userSettings.js";

export async function initHoverPalette() {
  const units = await getUnitsSettings();
  if (!units.colorPop) {
    resetPalette();
    return;
  }

  const timeEl = document.getElementById("time");
  const quickLinksEl = document.getElementById("quickLinks");
  const railEl = document.querySelector(".hero-rail");
  const searchFormEl = document.getElementById("searchForm");

  bindHover(timeEl);
  bindHover(quickLinksEl);
  bindHover(railEl);
  bindHover(searchFormEl);
}
