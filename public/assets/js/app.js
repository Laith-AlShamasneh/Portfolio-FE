/**
 * app.js — entry point.
 *
 * Every page arrives complete from the build, in its own language. Script only
 * adds behaviour, so if any of this fails the content is still all there.
 */

import { initTheme } from './core/theme.js';
import { initNavigation } from './features/navigation.js';
import { initWorkFilter } from './features/work-filter.js';

initTheme();
initNavigation();
initWorkFilter();

// The form is only on the page when a Web3Forms key is configured.
if (document.getElementById('contact-form')) {
  import('./features/contact.js').then(({ initContactForm }) => initContactForm());
}
