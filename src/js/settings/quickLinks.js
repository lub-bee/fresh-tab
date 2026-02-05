/**
 * Quick Links settings (CRUD + drag/drop + icon picker).
 */

import { getStored, setStored } from "../services/storage.js";
import {
  QUICK_LINKS_KEY,
  DEFAULT_LINKS,
  sanitizeLinks,
  isValidUrl,
} from "../services/quickLinks.js";

const listEl = document.getElementById("linksList");
const addBtn = document.getElementById("addLink");
const saveBtn = document.getElementById("saveLinks");
const resetBtn = document.getElementById("resetDefaults");
const statusEl = document.getElementById("status");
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

function setStatus(message, isError = false) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.classList.toggle("is-error", isError);
}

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

export function initQuickLinksSettings() {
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

  setupIconPicker();
  setupDragAndDrop();
}
