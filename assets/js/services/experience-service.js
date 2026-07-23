import { loadJson } from '../core/data.js';

export function getExperience() {
  return loadJson('/assets/data/experience.json');
}
