/**
 * data.js — static JSON loader with an in-flight cache.
 *
 * Caches the promise (not the resolved value) so concurrent callers — e.g. a
 * language switch re-rendering several sections at once — share one request
 * instead of each firing their own.
 */

const cache = new Map();

/**
 * @param {string} path
 * @returns {Promise<unknown>}
 */
export function loadJson(path) {
  if (cache.has(path)) return cache.get(path);

  const request = fetch(path)
    .then((response) => {
      if (!response.ok) throw new Error(`${path} → HTTP ${response.status}`);
      return response.json();
    })
    .catch((error) => {
      cache.delete(path); // never poison the cache with a failure
      throw error;
    });

  cache.set(path, request);
  return request;
}
