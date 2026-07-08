import { post } from '../core/api.js';
import { Config } from '../core/config.js';

/** Fetches skills grouped by category. */
export function getSkills() {
  return post(Config.API.SKILLS.LIST);
}
