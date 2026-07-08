import { post } from '../core/api.js';
import { Config } from '../core/config.js';

export function getEducation() {
  return post(Config.API.EDUCATION.LIST);
}
