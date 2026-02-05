/**
 * Background image selection using Daily Images API.
 */

import { fetchDailyImagesPack, pickImageForToday } from "./dailyImagesApi.js";
import { setBackgroundImage } from "./background.js";
import { setPhotoCredits } from "./photoCredits.js";
import { setStored } from "./storage.js";

const PHOTO_CREDITS_KEY = "photo_credits_v1";

export async function ensureDailyApiBackground() {
  const pack = await fetchDailyImagesPack();
  const chosen = pickImageForToday(pack);

  // expected fields: chosen.imageUrl
  setBackgroundImage(chosen?.imageUrl || chosen?.image_url || chosen?.url || "");
  setPhotoCredits(chosen?.credit || chosen);

  if (chosen?.credit) {
    await setStored({ [PHOTO_CREDITS_KEY]: chosen.credit });

    const downloadUrl =
      chosen.credit.unsplashDownloadUrl ||
      chosen.credit.downloadUrl ||
      chosen.credit.download_location ||
      chosen.credit.unsplashDownloadLocation ||
      "";

    if (downloadUrl) {
      fetch(downloadUrl, { cache: "no-store" }).catch(err => {
        console.warn("[Custom New Tab] Unsplash download trigger failed:", err);
      });
    }
  }
}
