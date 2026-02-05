/**
 * Normalize photo credits coming from API payloads.
 */

export function normalizeCredits(data) {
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
