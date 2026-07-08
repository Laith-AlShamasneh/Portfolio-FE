import { post } from '../core/api.js';
import { Config } from '../core/config.js';

export function getExperience() {
  return post(Config.API.EXPERIENCE.LIST);
}
