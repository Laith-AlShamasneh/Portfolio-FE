import { post } from '../core/api.js';
import { Config } from '../core/config.js';

/** Fetches branding, hero copy, footer, SEO meta, nav menu, and social links. */
export function getSiteShell() {
  return post(Config.API.SITE.SHELL);
}
