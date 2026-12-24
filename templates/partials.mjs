/**
 * partials.mjs — small pieces of markup used by more than one section.
 */

import { html } from './html.mjs';
import { icon } from './icons.mjs';

export const telHref = (phone) => `tel:${phone.replace(/\s/g, '')}`;

/** An address may wrap after the @, never in the middle of a word. */
export function emailText(email) {
  const [user, host] = email.split('@');
  return html`${user}@<wbr>${host}`;
}

export const sectionHead = ({ eyebrow, title, id, lede, centered = true }) => html`<header class="section-head${centered && ' section-head-center'}">
        <p class="eyebrow">${eyebrow}</p>
        <h2 class="section-title"${id && html` id="${id}"`}>${title}</h2>
        ${lede && html`<p class="section-lede">${lede}</p>`}
      </header>`;

/** Icon + label + value, as used in About and Contact. */
export const fact = (iconName, label, value) => html`<li class="fact">
            <span class="fact-icon" aria-hidden="true">${icon(iconName)}</span>
            <div>
              <p class="fact-label">${label}</p>
              ${value}
            </div>
          </li>`;

export const brand = (site) => html`<a class="brand" href="#top">
      <span class="brand-mark" aria-hidden="true">LA</span>
      <span class="brand-name">${site.name}</span>
    </a>`;

export const socialLinks = (site, className) => html`<ul class="${className}">
      <li><a class="btn-icon" href="${site.github}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icon('github')}</a></li>
      <li><a class="btn-icon" href="${site.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${icon('linkedin')}</a></li>
      <li><a class="btn-icon" href="mailto:${site.email}" aria-label="Email">${icon('mail')}</a></li>
    </ul>`;
