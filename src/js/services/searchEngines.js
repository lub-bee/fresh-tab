/**
 * Search engines registry.
 * Add/remove engines here only.
 */

export const ENGINES = {
  google: {
    id: "google",
    label: "Google",
    buildUrl: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  },

  duckduckgo: {
    id: "duckduckgo",
    label: "DuckDuckGo",
    buildUrl: q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  },

  bing: {
    id: "bing",
    label: "Bing",
    buildUrl: q => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  },

  brave: {
    id: "brave",
    label: "Brave",
    buildUrl: q => `https://search.brave.com/search?q=${encodeURIComponent(q)}`,
  },

  kagi: {
    id: "kagi",
    label: "Kagi",
    buildUrl: q => `https://kagi.com/search?q=${encodeURIComponent(q)}`,
  },

  startpage: {
    id: "startpage",
    label: "Startpage",
    buildUrl: q => `https://www.startpage.com/do/search?q=${encodeURIComponent(q)}`,
  },

  wikipedia: {
    id: "wikipedia",
    label: "Wikipedia",
    buildUrl: q => `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
  },

  github: {
    id: "github",
    label: "GitHub",
    buildUrl: q => `https://github.com/search?q=${encodeURIComponent(q)}`,
  },

  stackoverflow: {
    id: "stackoverflow",
    label: "Stack Overflow",
    buildUrl: q => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}`,
  },

  youtube: {
    id: "youtube",
    label: "YouTube",
    buildUrl: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  },
};

export function resolveEngine(id) {
  return ENGINES[id] || ENGINES.google;
}

export function getEngineList() {
  return Object.values(ENGINES);
}
