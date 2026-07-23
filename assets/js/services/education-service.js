import { loadJson } from '../core/data.js';

export function getEducation() {
  return loadJson('/assets/data/education.json');
}
