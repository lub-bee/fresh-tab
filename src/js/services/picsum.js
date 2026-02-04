/**
 * Picsum background provider.
 * No API key, no attribution required.
 */

export function buildDailyPicsumUrl({ width = 2600, height = 1600, seed }) {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}
