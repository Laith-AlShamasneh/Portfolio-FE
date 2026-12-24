import { html } from '../html.mjs';
import { externalLink } from '../partials.mjs';

const entry = ({ period, title, aside, place, body }) => html`<li class="entry">
            <p class="entry-period">${period}</p>
            <div>
              <div class="entry-head"><h4>${title}</h4>${aside && html`<p>${aside}</p>`}</div>
              ${place && html`<p class="entry-place">${place}</p>`}
              ${body}
            </div>
          </li>
          `;

const group = ({ title, note, id, entries }) => entries.length > 0 && html`<div class="record"${id && html` id="${id}"`}>
        <div>
          <h3>${title}</h3>
          ${note && html`<p>${note}</p>`}
        </div>
        <ol>
          ${entries.map(entry)}
        </ol>
      </div>
      `;

/** A role or a degree: something with a start and an end. */
const position = ({ t, pick, monthYear, list }) => (item) => ({
  period: `${monthYear(item.start)} – ${item.current ? t('experience.current') : monthYear(item.end)}`,
  title: pick(item.title),
  place: list(pick(item.org), pick(item.location)),
  body: item.summary && html`<p>${pick(item.summary)}</p>`,
});

const course = ({ t, pick, monthYear, hours }) => (item) => ({
  period: monthYear(item.date),
  title: pick(item.name),
  aside: hours(item.hours),
  place: pick(item.issuer),
  body: item.url && html`<p>${externalLink(item.url, t('experience.viewCredential'), `${t('experience.viewCredential')}: ${pick(item.name)}`)}</p>`,
});

export function experience(ctx) {
  const { t, certificates } = ctx;
  const totalHours = certificates.reduce((sum, item) => sum + item.hours, 0);

  return html`<section class="section" id="experience" aria-labelledby="experience-title">
    <div class="container">
      <h2 id="experience-title">${t('experience.title')}</h2>
      ${group({ title: t('experience.roles'), entries: ctx.experience.map(position(ctx)) })}
      ${group({ title: t('experience.education'), entries: ctx.education.map(position(ctx)) })}
      ${group({
        title: t('experience.training'),
        note: t('experience.trainingTotal').replace('{hours}', ctx.hours(totalHours)),
        id: 'certificates', // links to the old Certificates section land here
        entries: certificates.map(course(ctx)),
      })}
    </div>
  </section>`;
}
