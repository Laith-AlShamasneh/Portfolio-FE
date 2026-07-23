import { loadJson } from '../core/data.js';

/** Loads branding, hero/about copy, nav menu, and social links. */
export function getSiteShell() {
  return loadJson('/assets/data/site-shell.json');
}
