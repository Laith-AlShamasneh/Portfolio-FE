import { html, json } from '../html.mjs';
import { icon } from '../icons.mjs';
import { externalLink } from '../partials.mjs';

export const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

/** An address may wrap after the @, never in the middle of a word. The <span>
    keeps both halves in order in right-to-left Firefox. */
function emailText(email) {
  const [user, host] = email.split('@');
  return html`<span>${user}@<wbr>${host}</span>`;
}

/* Needs no script and no third party, so there's always a working way to get in
   touch, with or without the form. The addresses are the links: they can be
   read and copied even where no mail or phone app is set up. */
const channels = ({ site, t }) => html`<dl class="channels">
          <div>
            <dt>${t('contact.email')}</dt>
            <dd><a class="text-link" href="mailto:${site.email}">${emailText(site.email)}</a></dd>
          </div>
          <div>
            <dt>${t('contact.phone')}</dt>
            <dd><a class="text-link bidi-ltr" href="tel:${site.phone.replace(/\s/g, '')}">${site.phone}</a></dd>
          </div>
          <div>
            <dt>LinkedIn</dt>
            <dd>${externalLink(site.linkedin, t('contact.linkedinCta'))}</dd>
          </div>
        </dl>`;

const field = (name, label, required, control) => html`<div class="field">
            <label class="field-label" for="cf-${name}"><span>${label}</span>${required && html`<span class="req" aria-hidden="true">*</span>`}</label>
            ${control}
            <p class="field-error" id="cf-${name}-err" data-error-for="${name}" hidden>${icon('alert')}<span></span></p>
          </div>`;

/* Posts straight to Web3Forms if script never runs; contact.js upgrades it to
   inline validation and an in-page confirmation. The key is public by design:
   it only allows sending to the site owner's own inbox. */
const form = ({ site, t, text, lang }) => html`<form class="contact-form" id="contact-form" action="${FORM_ENDPOINT}" method="post">
        <input type="hidden" name="access_key" value="${site.web3formsKey}">
        <div class="form-row">
          ${field('name', t('contact.nameLabel'), true, html`<input class="input" id="cf-name" name="name" type="text" maxlength="150" autocomplete="name" required aria-describedby="cf-name-err" placeholder="${t('contact.namePlaceholder')}">`)}
          ${field('email', t('contact.emailLabel'), true, html`<input class="input" id="cf-email" name="email" type="email" maxlength="256" autocomplete="email" required aria-describedby="cf-email-err" placeholder="${t('contact.emailPlaceholder')}">`)}
        </div>
        ${field('subject', t('contact.subjectLabel'), false, html`<input class="input" id="cf-subject" name="subject" type="text" maxlength="200" aria-describedby="cf-subject-err" placeholder="${t('contact.subjectPlaceholder')}">`)}
        ${field('message', t('contact.messageLabel'), true, html`<textarea class="input" id="cf-message" name="message" rows="5" maxlength="2000" required aria-describedby="cf-message-err" placeholder="${t('contact.messagePlaceholder')}"></textarea>`)}
        <div class="form-foot">
          <button class="btn btn-primary" type="submit" id="cf-submit"><span>${t('contact.submit')}</span></button>
          <span class="spinner" id="cf-spinner" hidden></span>
          <p class="form-status" id="cf-status" role="status"></p>
        </div>
        <script type="application/json" id="contact-messages">${json({
          submit: t('contact.submit'),
          sending: t('contact.sending'),
          success: t('contact.success'),
          genericError: t('contact.genericError'),
          errors: text[lang].contact.errors,
        })}</script>
      </form>`;

export const contact = (ctx) => html`<section class="section section-band" id="contact" aria-labelledby="contact-title">
    <div class="container duo">
      <div>
        <h2 id="contact-title">${ctx.t('contact.title')}</h2>
        <p class="lede">${ctx.t('contact.lede')}</p>
      </div>
      <div>
        ${channels(ctx)}
        ${ctx.site.web3formsKey && form(ctx)}
      </div>
    </div>
  </section>`;
