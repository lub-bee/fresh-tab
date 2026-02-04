/**
 * Tiny storage wrapper around browser.storage.local.
 */

export async function getStored(keys) {
  return browser.storage.local.get(keys);
}

export async function setStored(values) {
  return browser.storage.local.set(values);
}
