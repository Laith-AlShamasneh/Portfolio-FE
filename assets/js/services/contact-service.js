import { post } from '../core/api.js';
import { Config } from '../core/config.js';

/** @param {{ name: string, email: string, subject?: string, message: string }} payload */
export function submitContactMessage(payload) {
  return post(Config.API.CONTACT.SUBMIT, payload);
}
