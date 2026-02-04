/**
 * Photo credits modal handling.
 */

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

function normalizeCredits(data) {
  if (!data || typeof data !== "object") return null;

  const credit = data.credit && typeof data.credit === "object" ? data.credit : data;

  const photographer =
    credit.photographerName ||
    data.photographer ||
    data.author ||
    data.user?.name ||
    credit.name ||
    credit.author ||
    "";

  const profileUrl =
    credit.photographerUrl ||
    data.photographer_url ||
    data.author_url ||
    data.user?.link ||
    credit.url ||
    "";

  const photoUrl =
    credit.unsplashPhotoUrl ||
    data.photo_url ||
    data.image_page ||
    data.link ||
    credit.photo_url ||
    "";

  const source =
    credit.unsplashName ||
    data.source ||
    credit.source ||
    "Unsplash";

  const sourceUrl =
    credit.unsplashUrl ||
    data.source_url ||
    credit.source_url ||
    "";

  if (!photographer && !photoUrl) return null;

  return { photographer, profileUrl, photoUrl, source, sourceUrl };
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
