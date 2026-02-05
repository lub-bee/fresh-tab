/**
 * Photo credits modal handling.
 */

import { normalizeCredits } from "./creditsMapper.js";

let cachedCredits = null;
let elements = null;

function getElements() {
  if (elements) return elements;
  elements = {
    modal: document.getElementById("photoCreditsModal"),
    openBtn: document.getElementById("photoInfoBtn"),
    closeBtn: document.getElementById("photoCreditsClose"),
    backdrop: document.querySelector("#photoCreditsModal .modal-backdrop"),
    text: document.getElementById("photoCreditsText"),
    link: document.getElementById("photoCreditsLink"),
  };
  return elements;
}

function updateModalUI(credits) {
  const { text, link } = getElements();
  if (!text || !link) return;

  if (!credits) {
    text.textContent = "Credits indisponibles.";
    link.href = "#";
    link.textContent = "Voir sur Unsplash";
    link.setAttribute("aria-disabled", "true");
    return;
  }

  const name = credits.photographer || "Photographer";
  const source = credits.source || "Unsplash";
  text.textContent = `Photo par ${name} sur ${source}.`;

  const href = credits.photoUrl || credits.profileUrl || credits.sourceUrl || "#";
  link.href = href;
  link.textContent = `Voir sur ${source}`;
  if (href === "#") link.setAttribute("aria-disabled", "true");
  else link.removeAttribute("aria-disabled");
}

export function setPhotoCredits(data) {
  cachedCredits = normalizeCredits(data);
  updateModalUI(cachedCredits);
}

export function setupPhotoCreditsModal() {
  const { modal, openBtn, closeBtn, backdrop } = getElements();
  if (!modal || !openBtn || !closeBtn || !backdrop) return;

  const open = () => {
    updateModalUI(cachedCredits);
    modal.hidden = false;
  };

  const close = () => {
    modal.hidden = true;
  };

  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);

  window.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
  });

  updateModalUI(cachedCredits);
}
