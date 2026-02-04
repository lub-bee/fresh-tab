/**
 * Background utilities.
 */

export function setBackgroundImage(url) {
  const bgEl = document.querySelector(".bg");
  if (!bgEl) return;

  bgEl.style.backgroundImage = url ? `url("${url}")` : "";

  // Force visibility in case CSS requires a class or opacity tweak.
  bgEl.style.opacity = "1";
  bgEl.classList.add("is-visible");
}