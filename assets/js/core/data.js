/**
 * core/data.js — Portfolio
 *
 * Loads the site's content from static JSON files under /assets/data/.
 * This is a fully static site — there is no backend API. All fetch calls
 * for content must go through here (never call fetch() on a /assets/data/
 * path directly from a service file) so caching stays centralised.
 */

const _cache = new Map();

/**
 * @param {string} path - e.g. '/assets/data/projects.json'
 * @returns {Promise<any>}
 * @throws {Error} if the file is missing or isn't valid JSON.
 */
export async function loadJson(path) {
  if (_cache.has(path)) return _cache.get(path);

  const promise = (async () => {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load ${path} (HTTP ${response.status}).`);
    }
    return response.json();
  })();

  // Cache the in-flight promise immediately so concurrent callers (e.g. the
  // language toggle re-rendering several sections at once) share one fetch
  // instead of each starting their own.
  _cache.set(path, promise);

  try {
    return await promise;
  } catch (err) {
    _cache.delete(path); // don't poison the cache with a failed load
    throw err;
  }
}
