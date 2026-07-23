import { loadJson } from '../core/data.js';

export function getCertificates() {
  return loadJson('/assets/data/certificates.json');
}
