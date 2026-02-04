/**
 * Search engine selection and submission.
 */

import { getStored, setStored } from "./storage.js";
import { resolveEngine, getEngineList } from "./searchEngines.js";

const LAST_ENGINE_KEY = "last_search_engine_v1";

export async function setupSearchBar() {
  const form = document.getElementById("searchForm");
  const input = document.getElementById("searchInput");
  const select = document.getElementById("engineSelect");
  if (!form || !input || !select) return;

  // Populate engine selector
  const engines = getEngineList();
  select.innerHTML = "";

  engines.forEach(engine => {
    const opt = document.createElement("option");
    opt.value = engine.id;
    opt.textContent = engine.label;
    select.appendChild(opt);
  });

  // Load last engine
  const stored = await getStored([LAST_ENGINE_KEY]);
  const lastEngineId = stored?.[LAST_ENGINE_KEY] || "google";
  select.value = lastEngineId;

  // Persist engine changes
  select.addEventListener("change", async () => {
    await setStored({ [LAST_ENGINE_KEY]: select.value });
  });

  // Submit search
  form.addEventListener("submit", e => {
    e.preventDefault();

    const q = (input.value || "").trim();
    if (!q) return;

    const engine = resolveEngine(select.value);
    window.location.href = engine.buildUrl(q);
  });
}
