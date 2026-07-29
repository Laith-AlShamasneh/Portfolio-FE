/**
 * certificates.js — credentials grid.
 * The whole section stays hidden while the data file is empty, so the site
 * never shows a bare heading over nothing.
 */

import { DATA } from '../core/config.js';
import { loadJson } from '../core/data.js';
import { el, icon, render } from '../core/dom.js';
import { monthYear } from '../core/format.js';
import { pick, t } from '../core/i18n.js';
import { observe, stagger } from '../ui/reveal.js';

function certificateCard(cert) {
  const name = pick(cert.name);

  return el('div', { class: 'card card-pad card-interactive cert', dataset: { reveal: '' } }, [
    el('span', { class: 'cert-icon', 'aria-hidden': 'true' }, [icon('i-badge')]),
    el('div', {}, [
      el('h3', { class: 'cert-name bidi-auto', text: name }),
      el('p', { class: 'cert-issuer bidi-auto', text: pick(cert.issuer) }),
      /* Month + year only — course completion dates in the CV are given as
         month/year, so rendering a specific day would invent precision. */
      cert.date ? el('p', { class: 'cert-date bidi-auto', text: monthYear(cert.date) }) : null,
      cert.url
        ? el('a', {
            class: 'cert-link',
            href: cert.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            aria: { label: `${t('certificates.viewCredential')} — ${name}` },
          }, [el('span', { text: t('certificates.viewCredential') }), icon('i-external')])
        : null,
    ]),
  ]);
}

export async function renderCertificates() {
  const section = document.getElementById('certificates');
  const grid = document.getElementById('certificates-grid');
  if (!section || !grid) return;

  try {
    const items = await loadJson(DATA.certificates);

    if (!Array.isArray(items) || !items.length) {
      section.hidden = true;
      return;
    }

    const cards = items.map(certificateCard);
    stagger(cards, 80);
    render(grid, cards);
    section.hidden = false;
    observe(grid);
  } catch (error) {
    console.error('[certificates]', error);
    section.hidden = true;
  }
}
