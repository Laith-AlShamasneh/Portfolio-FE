import { post } from '../core/api.js';
import { Config } from '../core/config.js';

export function getCertificates() {
  return post(Config.API.CERTIFICATES.LIST);
}
