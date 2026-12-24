/**
 * partials.mjs — small pieces of markup used by more than one section.
 */

import { html } from './html.mjs';

/** A link to another site, in a new tab. `label` replaces the visible name for
    screen readers when several links on the page read the same. */
export const externalLink = (href, text, label) => html`<a class="text-link" href="${href}" target="_blank" rel="noopener noreferrer"${label && html` aria-label="${label}"`}>${text}</a>`;

/** The three ways to find me, as listed in the hero and the footer. */
export const profileLinks = ({ site, t }) => html`<ul class="cluster link-list">
          <li>${externalLink(site.linkedin, 'LinkedIn')}</li>
          <li>${externalLink(site.github, 'GitHub')}</li>
          <li><a class="text-link" href="mailto:${site.email}">${t('contact.email')}</a></li>
        </ul>`;

export const brand = ({ site, pick }, href = '#top') => html`<a class="brand" href="${href}">${pick(site.name)}</a>`;
