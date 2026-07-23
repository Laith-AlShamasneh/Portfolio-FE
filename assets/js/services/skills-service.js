import { loadJson } from '../core/data.js';

/** Loads skills grouped by category from the static data file. */
export function getSkills() {
  return loadJson('/assets/data/skills.json');
}
