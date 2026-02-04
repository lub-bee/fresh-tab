/**
 * Quick Links
 * Loads links from browser.storage.local and renders them.
 * Icons use Font Awesome Free class names.
 */

import { getStored, setStored } from "./storage.js";

export const QUICK_LINKS_KEY = "quick_links_v1";

export const DEFAULT_LINKS = [
  { title: "n8n", url: "https://n8n.io/", icon: "fa-solid fa-robot" },
  { title: "GitHub", url: "https://github.com", icon: "fa-brands fa-github" },
  { title: "Gmail", url: "https://mail.google.com", icon: "fa-solid fa-envelope" },
  { title: "Calendar", url: "https://calendar.google.com", icon: "fa-solid fa-calendar-days" },
  { title: "YouTube", url: "https://www.youtube.com", icon: "fa-brands fa-youtube" },
  { title: "ChatGPT", url: "https://chat.openai.com", icon: "fa-solid fa-comment-dots" },
  { title: "Google", url: "https://google.com", icon: "fa-brands fa-google" },
];

export function isValidUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeLinks(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(x => x && typeof x === "object")
    .map(x => ({
      title: String(x.title || "").trim(),
      url: String(x.url || "").trim(),
      icon: String(x.icon || "").trim(),
    }))
    .filter(x => x.title && isValidUrl(x.url) && x.icon);
}

function renderQuickLinks(links, rootEl) {
  rootEl.innerHTML = "";

  links.forEach(link => {
    const a = document.createElement("a");
    a.href = link.url;
    a.className = "quick-link";
    a.title = link.title;

    const i = document.createElement("i");
    i.className = link.icon;

    a.appendChild(i);
    rootEl.appendChild(a);
  });
}

export async function setupQuickLinks() {
  const root = document.getElementById("quickLinks");
  if (!root) return;

  const stored = await getStored([QUICK_LINKS_KEY]);
  const links = sanitizeLinks(stored?.[QUICK_LINKS_KEY]);

  if (links.length === 0) {
    await setStored({ [QUICK_LINKS_KEY]: DEFAULT_LINKS });
    renderQuickLinks(DEFAULT_LINKS, root);
    return;
  }

  renderQuickLinks(links, root);
}
