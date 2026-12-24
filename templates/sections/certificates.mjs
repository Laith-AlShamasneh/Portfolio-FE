import { html } from '../html.mjs';
import { icon } from '../icons.mjs';
import { sectionHead } from '../partials.mjs';

function certificateCard(cert, { t, pick, monthYear }) {
  const name = pick(cert.name);

  return html`<div class="card card-pad card-interactive cert">
          <span class="cert-icon" aria-hidden="true">${icon('badge')}</span>
          <div>
            <h3 class="cert-name bidi-auto">${name}</h3>
            <p class="cert-issuer bidi-auto">${pick(cert.issuer)}</p>
            <p class="cert-date bidi-auto">${monthYear(cert.date)}</p>
            ${cert.url && html`<a class="cert-link" href="${cert.url}" target="_blank" rel="noopener noreferrer" aria-label="${t('certificates.viewCredential')} — ${name}"><span>${t('certificates.viewCredential')}</span>${icon('external')}</a>`}
          </div>
        </div>
        `;
}

/** Left out entirely while there are no certificates to show. */
export const certificates = (ctx) => ctx.certificates.length > 0 && html`<section class="section" id="certificates" aria-labelledby="certificates-title">
    <div class="container">
      ${sectionHead({ eyebrow: ctx.t('certificates.eyebrow'), title: ctx.t('certificates.title'), id: 'certificates-title' })}
      <div class="grid cert-grid">
        ${ctx.certificates.map((cert) => certificateCard(cert, ctx))}
      </div>
    </div>
  </section>`;
