/**
 * pages/home.js — Portfolio
 * Bootstraps the single-page site: i18n, theme, then fetches every section's
 * content from the API and renders it.
 *
 * Rendering rule: every interpolated value that isn't a hardcoded literal or
 * a translation-file string is passed through escapeHtml() — including
 * inside href/src attributes, where it also neutralises quote-breakout.
 */

import { initI18n, t, getLanguage } from '../core/i18n.js';
import { initThemeToggle } from '../core/theme.js';
import { escapeHtml } from '../core/html.js';
import { formatMonthYear, formatFullDate } from '../core/date.js';

import { showToast } from '../components/toast.js';
import { initScrollReveal, initCounters, initSkillBars } from '../components/scroll-reveal.js';
import { initTypedText } from '../components/typed.js';
import { initNavbarScroll, initMobileNavClose, initActiveSectionTracking, initBackToTop } from '../components/navbar.js';

import { getSiteShell } from '../services/site-service.js';
import { getSkills } from '../services/skills-service.js';
import { getProjects, getTechnologies } from '../services/projects-service.js';
import { getEducation } from '../services/education-service.js';
import { getExperience } from '../services/experience-service.js';
import { getCertificates } from '../services/certificates-service.js';
import { submitContactMessage, ContactSubmitError } from '../services/contact-service.js';

const SOCIAL_ICON_FALLBACK = 'bi-link-45deg';

/**
 * Content fields from assets/data/*.json are either a plain string (proper
 * nouns like project brand names, which don't get translated) or a
 * `{ en, ar }` object. This picks the right one for the current language,
 * falling back to English if a translation is missing.
 * @param {string|{en?:string, ar?:string}|null|undefined} field
 * @param {string} [lang]
 */
function pickText(field, lang = getLanguage()) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[lang] ?? field.en ?? '';
}

async function main() {
  await initI18n();
  document.documentElement.classList.remove('pf-init');

  initThemeToggle();
  initLanguageToggle();
  initNavbarScroll();
  initMobileNavClose();
  initActiveSectionTracking();
  initBackToTop();
  initContactForm();

  // Static markup (hero/about) already carries [data-reveal] at parse time.
  initScrollReveal();
  initCounters();

  // Each loader re-registers reveal/skill-bar observers for its own content
  // once it's in the DOM — see refreshRevealObservers().
  await Promise.allSettled([
    loadSiteShell(),
    loadSkills(),
    loadProjectsSection(),
    loadExperience(),
    loadEducation(),
    loadCertificates(),
  ]);
}

/* ----------------------------------------------------------------------------
   Language toggle (EN <-> AR)
   ---------------------------------------------------------------------------- */
function initLanguageToggle() {
  const btn = document.querySelector('[data-lang-toggle]');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const next = getLanguage() === 'ar' ? 'en' : 'ar';
    const { setLanguage } = await import('../core/i18n.js');
    await setLanguage(next);
    // Re-render every section sourced from bilingual JSON in the new language.
    // loadJson() already cached the underlying fetch, so these are all
    // free re-renders, not new network calls.
    await Promise.allSettled([
      loadSiteShell(),
      loadSkills(),
      loadExperience(),
      loadEducation(),
      loadCertificates(),
      loadProjectsSection(),
    ]);
  });
}

/**
 * Content loaded/replaced after the initial page load (language switches,
 * project-filter clicks) carries [data-reveal]/[data-fill] attributes that
 * the ONE-TIME observers set up in main() never see — they only inspect the
 * DOM at the moment they're created. Re-running them re-scans the DOM and
 * attaches fresh observers to whatever's new; elements already marked
 * .is-visible are unaffected (querying/re-observing them is a harmless no-op).
 */
function refreshRevealObservers() {
  initScrollReveal();
  initSkillBars();
}

/* ----------------------------------------------------------------------------
   Site shell: branding, nav, hero, about, footer, social links, SEO meta
   ---------------------------------------------------------------------------- */
async function loadSiteShell() {
  try {
    const shell = await getSiteShell();
    renderNav(shell.navigation);
    renderSocialLinks(shell.socialLinks);
    renderBranding(shell.settings);
    renderHero(shell.settings);
    renderAbout(shell.settings);
    renderSeoMeta(shell.settings);
  } catch (err) {
    console.error('[home] Failed to load site shell', err);
  }
}

function renderNav(items) {
  const nav = document.getElementById('pf-nav-menu');
  if (!nav || !items?.length) return;

  nav.innerHTML = items.map((item) => {
    const href = escapeHtml(item.targetSection || item.externalUrl || '#');
    const isExternal = !item.targetSection && item.externalUrl;
    const extraAttrs = isExternal ? ' target="_blank" rel="noopener"' : '';
    return `
      <li class="nav-item">
        <a class="pf-nav-link" href="${href}"${extraAttrs}>${escapeHtml(pickText(item.label))}</a>
      </li>`;
  }).join('');
}

function renderSocialLinks(links) {
  const targets = [document.getElementById('pf-hero-social'), document.getElementById('pf-footer-social')];
  if (!links?.length) return;

  const markup = links.map((link) => `
    <a class="pf-btn-icon" href="${escapeHtml(link.url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(link.platform)}">
      <i class="bi ${escapeHtml(link.iconClass || SOCIAL_ICON_FALLBACK)}"></i>
    </a>`).join('');

  targets.forEach((el) => { if (el) el.innerHTML = markup; });
}

function renderBranding(settings) {
  if (!settings) return;

  document.querySelectorAll('#pf-nav-sitename, #pf-footer-sitename').forEach((el) => {
    el.textContent = settings.siteName || '';
  });

  if (settings.logoUrl) {
    document.querySelectorAll('#pf-nav-logo, #pf-footer-logo').forEach((el) => {
      el.src = settings.logoUrl;
      el.alt = settings.siteName || '';
    });
  }

  if (settings.faviconUrl) {
    const favicon = document.getElementById('pf-favicon');
    if (favicon) favicon.href = settings.faviconUrl;
  }

  const copyright = document.getElementById('pf-footer-copyright');
  if (copyright && settings.copyrightText) {
    copyright.textContent = pickText(settings.copyrightText);
  }
}

function renderHero(settings) {
  if (!settings) return;

  const headlineEl = document.getElementById('pf-hero-headline');
  const headline = pickText(settings.heroHeadline);
  if (headlineEl && headline) {
    initTypedText(headlineEl, [headline], { typeSpeed: 38 });
  }

  const subEl = document.getElementById('pf-hero-subheadline');
  if (subEl) subEl.textContent = pickText(settings.heroSubheadline);

  const imgEl = document.getElementById('pf-hero-image');
  if (imgEl && settings.heroImageUrl) {
    imgEl.src = settings.heroImageUrl;
    imgEl.alt = settings.siteName || '';
  }

  const resumeEl = document.getElementById('pf-hero-resume');
  if (resumeEl) {
    if (settings.resumeUrl) {
      resumeEl.href = settings.resumeUrl;
      resumeEl.classList.remove('d-none');
    } else {
      resumeEl.classList.add('d-none');
    }
  }
}

function renderAbout(settings) {
  if (!settings) return;

  const aboutText = document.getElementById('pf-about-text');
  if (aboutText) aboutText.textContent = pickText(settings.aboutText);

  const email = document.getElementById('pf-about-email');
  if (email) email.textContent = settings.contactEmail || '—';

  const phone = document.getElementById('pf-about-phone');
  if (phone) phone.textContent = settings.contactPhone || '—';

  const location = document.getElementById('pf-about-location');
  if (location) location.textContent = pickText(settings.location) || '—';
}

function renderSeoMeta(settings) {
  if (!settings) return;

  const metaDescription = pickText(settings.metaDescription);
  if (metaDescription) {
    document.querySelector('meta[name="description"]')?.setAttribute('content', metaDescription);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', metaDescription);
  }
  const metaKeywords = pickText(settings.metaKeywords);
  if (metaKeywords) {
    let keywordsTag = document.querySelector('meta[name="keywords"]');
    if (!keywordsTag) {
      keywordsTag = document.createElement('meta');
      keywordsTag.name = 'keywords';
      document.head.appendChild(keywordsTag);
    }
    keywordsTag.setAttribute('content', metaKeywords);
  }
  if (settings.siteName) {
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', settings.siteName);
  }
  if (settings.ogImageUrl) {
    let ogImage = document.querySelector('meta[property="og:image"]');
    if (!ogImage) {
      ogImage = document.createElement('meta');
      ogImage.setAttribute('property', 'og:image');
      document.head.appendChild(ogImage);
    }
    ogImage.setAttribute('content', settings.ogImageUrl);
  }
}

/* ----------------------------------------------------------------------------
   Skills
   ---------------------------------------------------------------------------- */
async function loadSkills() {
  const grid = document.getElementById('pf-skills-grid');
  if (!grid) return;

  try {
    const categories = await getSkills();
    if (!categories?.length) { grid.innerHTML = ''; return; }

    grid.innerHTML = categories.map((cat, i) => `
      <div class="col-md-6 col-lg-3" data-reveal="fade" data-reveal-delay="${i * 80}">
        <div class="pf-card p-4 h-100">
          <h3 class="pf-skill-category-title">${escapeHtml(pickText(cat.categoryName))}</h3>
          ${cat.skills.map((skill) => `
            <div class="pf-skill-item">
              <div class="pf-skill-header">
                <span>${escapeHtml(skill.name)}</span>
                <span class="pf-skill-percent">${Number(skill.proficiencyPercent) || 0}%</span>
              </div>
              <div class="pf-skill-track">
                <div class="pf-skill-bar" data-fill="${Number(skill.proficiencyPercent) || 0}"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');
    refreshRevealObservers();
  } catch (err) {
    console.error('[home] Failed to load skills', err);
    grid.innerHTML = '';
  }
}

/* ----------------------------------------------------------------------------
   Projects (list + technology filter chips)
   ---------------------------------------------------------------------------- */
let _activeTechnologyId = null;

async function loadProjectsSection() {
  const filtersEl = document.getElementById('pf-project-filters');
  const gridEl = document.getElementById('pf-projects-grid');
  if (!gridEl) return;

  try {
    const [technologies, page] = await Promise.all([
      getTechnologies(),
      getProjects({ technologyId: _activeTechnologyId }),
    ]);

    renderProjectFilters(filtersEl, technologies || []);
    renderProjects(gridEl, page?.items || []);
    refreshRevealObservers();
  } catch (err) {
    console.error('[home] Failed to load projects', err);
    gridEl.innerHTML = `<p class="pf-text-muted">${escapeHtml(t('projects.loadError'))}</p>`;
  }
}

function renderProjectFilters(container, technologies) {
  if (!container) return;

  container.innerHTML = [
    `<button type="button" class="pf-filter-chip${_activeTechnologyId === null ? ' is-active' : ''}" data-tech-id="">${escapeHtml(t('projects.filterAll'))}</button>`,
    ...technologies.map((tech) => `
      <button type="button" class="pf-filter-chip${_activeTechnologyId === tech.technologyId ? ' is-active' : ''}" data-tech-id="${tech.technologyId}">${escapeHtml(tech.name)}</button>`),
  ].join('');

  // Re-bind fresh — the whole filter bar was just re-rendered.
  container.querySelectorAll('.pf-filter-chip').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const techId = chip.dataset.techId ? Number(chip.dataset.techId) : null;
      if (techId === _activeTechnologyId) return;
      _activeTechnologyId = techId;

      container.querySelectorAll('.pf-filter-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');

      const gridEl = document.getElementById('pf-projects-grid');
      gridEl.innerHTML = renderProjectsSkeleton();
      try {
        const filtered = await getProjects({ technologyId: techId });
        renderProjects(gridEl, filtered?.items || []);
        refreshRevealObservers();
      } catch {
        gridEl.innerHTML = `<p class="pf-text-muted">${escapeHtml(t('projects.loadError'))}</p>`;
      }
    });
  });
}

function renderProjectsSkeleton() {
  return Array.from({ length: 3 }).map(() => `
    <div class="col-md-6 col-lg-4">
      <div class="pf-skeleton" style="height:320px;border-radius:var(--pf-radius-lg)"></div>
    </div>`).join('');
}

const STATUS_LABEL_KEYS = { 1: 'projects.statusCompleted', 2: 'projects.statusInProgress', 3: 'projects.statusArchived' };

function renderProjects(container, projects) {
  if (!container) return;

  if (!projects.length) {
    container.innerHTML = `<p class="pf-text-muted text-center w-100">${escapeHtml(t('projects.empty'))}</p>`;
    return;
  }

  container.innerHTML = projects.map((project, i) => {
    const statusLabel = escapeHtml(t(STATUS_LABEL_KEYS[project.statusId] || 'projects.statusCompleted'));
    const title = pickText(project.title);
    const shortDescription = pickText(project.shortDescription);

    const thumb = project.thumbnailUrl
      ? `<img src="${escapeHtml(project.thumbnailUrl)}" alt="${escapeHtml(title)}" loading="lazy">`
      : '';

    const techTags = (project.technologies || [])
      .map((tech) => `<span class="pf-tech-tag">${escapeHtml(tech.name)}</span>`)
      .join('');

    const demoLink = project.demoUrl ? `
      <a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener" class="pf-btn pf-btn-primary flex-fill justify-content-center">
        <i class="bi bi-box-arrow-up-right"></i><span>${escapeHtml(t('projects.viewDemo'))}</span>
      </a>` : '';

    const codeLink = project.repoUrl ? `
      <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener" class="pf-btn pf-btn-outline flex-fill justify-content-center">
        <i class="bi bi-github"></i><span>${escapeHtml(t('projects.viewCode'))}</span>
      </a>` : '';

    return `
      <div class="col-md-6 col-lg-4" data-reveal="fade" data-reveal-delay="${(i % 3) * 90}">
        <article class="pf-card pf-card-hover pf-project-card">
          <div class="pf-project-thumb">
            ${thumb}
            <span class="pf-project-badge">${statusLabel}</span>
          </div>
          <div class="pf-project-body">
            <h3 class="pf-project-title">${escapeHtml(title)}</h3>
            <p class="pf-project-desc">${escapeHtml(shortDescription)}</p>
            <div class="d-flex flex-wrap gap-2 mt-3">${techTags}</div>
            <div class="pf-project-links">${demoLink}${codeLink}</div>
          </div>
        </article>
      </div>`;
  }).join('');
}

/* ----------------------------------------------------------------------------
   Experience / Education timelines
   ---------------------------------------------------------------------------- */
async function loadExperience() {
  const el = document.getElementById('pf-experience-timeline');
  if (!el) return;

  try {
    const items = await getExperience();
    const lang = getLanguage();

    el.innerHTML = (items || []).map((item) => {
      const period = `${escapeHtml(formatMonthYear(item.startDate, lang))} — ${item.isCurrent ? escapeHtml(t('experience.current')) : escapeHtml(formatMonthYear(item.endDate, lang))}`;
      const location = item.location ? ` &middot; ${escapeHtml(pickText(item.location, lang))}` : '';
      const description = item.description ? `<p class="pf-text-muted mb-0">${escapeHtml(pickText(item.description, lang))}</p>` : '';

      return `
        <div class="pf-timeline-item${item.isCurrent ? ' is-current' : ''}" data-reveal="fade">
          <span class="pf-timeline-dot"></span>
          <div class="pf-timeline-period">${period}</div>
          <h3 class="pf-timeline-title">${escapeHtml(pickText(item.role, lang))}</h3>
          <p class="pf-timeline-sub">${escapeHtml(pickText(item.company, lang))}${location}</p>
          ${description}
        </div>`;
    }).join('');
    refreshRevealObservers();
  } catch (err) {
    console.error('[home] Failed to load experience', err);
  }
}

async function loadEducation() {
  const el = document.getElementById('pf-education-timeline');
  if (!el) return;

  try {
    const items = await getEducation();
    const lang = getLanguage();

    el.innerHTML = (items || []).map((item) => {
      const period = `${escapeHtml(formatMonthYear(item.startDate, lang))} — ${item.endDate ? escapeHtml(formatMonthYear(item.endDate, lang)) : escapeHtml(t('experience.current'))}`;
      const field = item.fieldOfStudy ? ` &middot; ${escapeHtml(pickText(item.fieldOfStudy, lang))}` : '';
      const description = item.description ? `<p class="pf-text-muted mb-0">${escapeHtml(pickText(item.description, lang))}</p>` : '';

      return `
        <div class="pf-timeline-item" data-reveal="fade">
          <span class="pf-timeline-dot"></span>
          <div class="pf-timeline-period">${period}</div>
          <h3 class="pf-timeline-title">${escapeHtml(pickText(item.degree, lang))}</h3>
          <p class="pf-timeline-sub">${escapeHtml(pickText(item.institution, lang))}${field}</p>
          ${description}
        </div>`;
    }).join('');
    refreshRevealObservers();
  } catch (err) {
    console.error('[home] Failed to load education', err);
  }
}

/* ----------------------------------------------------------------------------
   Certificates
   ---------------------------------------------------------------------------- */
async function loadCertificates() {
  const el = document.getElementById('pf-certificates-grid');
  if (!el) return;

  try {
    const items = await getCertificates();
    const lang = getLanguage();

    if (!items?.length) { el.innerHTML = ''; return; }

    el.innerHTML = items.map((cert, i) => {
      const credentialLink = cert.credentialUrl ? `
        <a href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener" class="small fw-semibold d-inline-block mt-2">
          ${escapeHtml(t('certificates.viewCredential'))} <i class="bi bi-arrow-up-right"></i>
        </a>` : '';

      return `
        <div class="col-md-6 col-lg-4" data-reveal="fade" data-reveal-delay="${(i % 3) * 90}">
          <div class="pf-card pf-card-hover pf-cert-card">
            <span class="pf-cert-icon"><i class="bi bi-patch-check"></i></span>
            <div>
              <div class="pf-cert-name">${escapeHtml(pickText(cert.name, lang))}</div>
              <div class="pf-cert-issuer">${escapeHtml(pickText(cert.issuer, lang))}</div>
              <div class="pf-cert-date">${escapeHtml(formatFullDate(cert.issueDate, lang))}</div>
              ${credentialLink}
            </div>
          </div>
        </div>`;
    }).join('');
    refreshRevealObservers();
  } catch (err) {
    console.error('[home] Failed to load certificates', err);
  }
}

/* ----------------------------------------------------------------------------
   Contact form
   There's no backend anymore, so client-side validation is no longer a UX
   nicety layered on top of server-side enforcement — it's the only
   validation. Rules mirror what the old API validated: name/message
   required, email format checked, and the same max lengths as the (now
   retired) database columns.
   ---------------------------------------------------------------------------- */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initContactForm() {
  const form = document.getElementById('pf-contact-form');
  if (!form) return;

  const submitBtn = document.getElementById('pf-contact-submit');
  const spinner = document.getElementById('pf-contact-spinner');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormErrors(form);

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim() || null,
      message: form.message.value.trim(),
    };

    const errors = validateContactForm(payload);
    if (Object.keys(errors).length > 0) {
      showFormErrors(form, errors);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(payload);
      showToast(t('contact.successTitle'), 'success');
      form.reset();
    } catch (err) {
      const message = err instanceof ContactSubmitError ? err.message : null;
      showToast(message || t('contact.genericError'), 'error');
    } finally {
      setSubmitting(false);
    }
  });

  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    spinner.classList.toggle('d-none', !isSubmitting);
    submitBtn.querySelector('span').textContent = isSubmitting ? t('contact.submitting') : t('contact.submit');
  }
}

/** @returns {Record<string, string>} field name -> translated error message */
function validateContactForm({ name, email, subject, message }) {
  const errors = {};

  if (!name) errors.name = t('contact.errors.nameRequired');
  else if (name.length > 150) errors.name = t('contact.errors.nameTooLong');

  if (!email) errors.email = t('contact.errors.emailRequired');
  else if (!EMAIL_PATTERN.test(email)) errors.email = t('contact.errors.emailInvalid');

  if (subject && subject.length > 200) errors.subject = t('contact.errors.subjectTooLong');

  if (!message) errors.message = t('contact.errors.messageRequired');
  else if (message.length > 2000) errors.message = t('contact.errors.messageTooLong');

  return errors;
}

function clearFormErrors(form) {
  form.querySelectorAll('.pf-form-error').forEach((el) => {
    el.textContent = '';
    el.classList.add('d-none');
  });
  form.querySelectorAll('.pf-form-control').forEach((el) => el.classList.remove('is-invalid'));
}

/** @param {Record<string, string>} errors field name -> message */
function showFormErrors(form, errors) {
  Object.entries(errors).forEach(([field, message]) => {
    const input = form.querySelector(`[name="${field}"]`);
    const errorEl = form.querySelector(`[data-error-for="${field}"]`);
    if (input) input.classList.add('is-invalid');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove('d-none');
    }
  });
}

main();
