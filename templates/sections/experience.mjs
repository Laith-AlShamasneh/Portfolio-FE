import { html } from '../html.mjs';
import { sectionHead } from '../partials.mjs';

function timelineItem(item, { t, pick, monthYear }) {
  const end = item.current ? t('experience.current') : monthYear(item.end);
  const org = [pick(item.org), pick(item.location)].filter(Boolean).join(' · ');

  return html`<div class="timeline-item" data-current="${String(item.current)}">
            <span class="timeline-marker" aria-hidden="true"></span>
            <p class="timeline-period bidi-auto">${monthYear(item.start)} – ${end}</p>
            <h3 class="timeline-title bidi-auto">${pick(item.title)}</h3>
            ${org && html`<p class="timeline-org bidi-auto">${org}</p>`}
            ${item.summary && html`<p class="timeline-desc bidi-auto">${pick(item.summary)}</p>`}
          </div>
          `;
}

/** Career and education, side by side on wide screens. */
export const experience = (ctx) => html`<section class="section section-subtle" id="experience" aria-labelledby="experience-title">
    <div class="container">
      <div class="split">
        <div>
          ${sectionHead({ eyebrow: ctx.t('experience.eyebrow'), title: ctx.t('experience.title'), id: 'experience-title', centered: false })}
          <div class="timeline">
          ${ctx.experience.map((item) => timelineItem(item, ctx))}
          </div>
        </div>
        <div>
          ${sectionHead({ eyebrow: ctx.t('education.eyebrow'), title: ctx.t('education.title'), centered: false })}
          <div class="timeline">
          ${ctx.education.map((item) => timelineItem(item, ctx))}
          </div>
        </div>
      </div>
    </div>
  </section>`;
