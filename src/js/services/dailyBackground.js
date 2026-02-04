/**
 * Background image selection using Daily Images API.
 */

import { fetchDailyImagesPack, pickImageForToday } from "./dailyImagesApi.js";
import { setBackgroundImage } from "./background.js";

export async function ensureDailyApiBackground() {
  const pack = await fetchDailyImagesPack();
  const chosen = pickImageForToday(pack);

  // expected fields: chosen.imageUrl
  setBackgroundImage(chosen?.imageUrl || chosen?.image_url || chosen?.url || "");
}
