/**
 * app.js — application entry point.
 *
 * Boot order matters: translations must land before any feature renders, or
 * sections would paint in the wrong language and then visibly re-render.
 */

import { $ } from './core/dom.js';
import { getLanguage, initialLanguage, onLanguageChange, setLanguage } from './core/i18n.js';
import { initTheme } from './core/theme.js';
import { initNavigation } from './features/navigation.js';
import { renderSkills } from './features/skills.js';
import { renderProjects } from './features/projects.js';
import { renderExperience, renderEducation } from './features/timeline.js';
import { renderCertificates } from './features/certificates.js';
import { initContactForm } from './features/contact.js';
import { observe } from './ui/reveal.js';

/** Re-renders every data-driven section. Called on boot and on language change. */
function renderContent() {
  return Promise.allSettled([
    renderSkills(),
    renderProjects(),
    renderExperience(),
    renderEducation(),
    renderCertificates(),
  ]);
}

function initLanguageToggle() {
  const button = $('#lang-toggle');
  if (!button) return;

  // The label names the *other* language in its own script, so tag it as such
  // for screen readers to pronounce it correctly.
  const tagLabel = () => { button.firstElementChild.lang = getLanguage() === 'ar' ? 'en' : 'ar'; };
  tagLabel();

  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await setLanguage(getLanguage() === 'ar' ? 'en' : 'ar');
    } finally {
      button.disabled = false;
    }
  });

  // Collections carry bilingual fields and formatted dates, so they need a
  // full re-render. loadJson caches the fetches, so this is DOM work only.
  onLanguageChange(() => { tagLabel(); renderContent(); });
}

async function main() {
  try {
    await setLanguage(initialLanguage());
  } catch (error) {
    console.error('[i18n] failed to load translations', error);
  } finally {
    // Lift boot.js's hold on Arabic even if translations failed — the markup
    // carries English defaults, so that degrades rather than blanks the site.
    document.documentElement.classList.remove('is-booting');
  }

  initTheme($('#theme-toggle'));
  initLanguageToggle();
  initNavigation();
  initContactForm();

  // Static above-the-fold content can animate immediately.
  observe();

  await renderContent();
}

main();
