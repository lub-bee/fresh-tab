/**
 * Settings page entry point.
 */

import { initQuickLinksSettings } from "./settings/quickLinks.js";
import { initLocationSettings } from "./settings/location.js";
import { initUnitsSettings } from "./settings/units.js";
import { initAboutSettings } from "./settings/about.js";
import { initPhotoCreditsSettings } from "./settings/photoCredits.js";

initQuickLinksSettings();
initLocationSettings();
initUnitsSettings();
initAboutSettings();
initPhotoCreditsSettings();
