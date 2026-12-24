import { html, json } from '../html.mjs';
import { icon } from '../icons.mjs';
import { emailText, fact, sectionHead, telHref } from '../partials.mjs';

export const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

/* Needs no script and no third party, so there's always a working way to get in
   touch, with or without the form. */
const directOptions = ({ site, t }) => html`<div class="card card-pad stack stack-5">
        <ul class="contact-channels">
          ${fact('mail', t('about.email'), html`<p class="fact-value bidi-auto">${emailText(site.email)}</p>`)}
          ${fact('phone', t('about.phone'), html`<p class="fact-value bidi-ltr">${site.phone}</p>`)}
        </ul>
        <div class="cluster">
          <a class="btn btn-primary" href="mailto:${site.email}">${icon('mail')}<span>${t('contact.emailCta')}</span></a>
          <a class="btn btn-secondary" href="${telHref(site.phone)}">${icon('phone')}<span>${t('contact.callCta')}</span></a>
          <a class="btn btn-secondary" href="${site.linkedin}" target="_blank" rel="noopener noreferrer">${icon('linkedin')}<span>${t('contact.linkedinCta')}</span></a>
        </div>
      </div>`;

const field = (name, label, required, control) => html`<div class="field">
            <label class="field-label" for="cf-${name}"><span>${label}</span>${required && html`<span class="req" aria-hidden="true">*</span>`}</label>
            ${control}
            <p class="field-error" id="cf-${name}-err" data-error-for="${name}" hidden>${icon('alert')}<span></span></p>
          </div>`;

/* Posts straight to Web3Forms if script never runs; contact.js upgrades it to
   inline validation and an in-page confirmation. The key is public by design:
   it only allows sending to the site owner's own inbox. */
const form = ({ site, t, text, lang }) => html`<form class="card card-pad stack stack-5 contact-form" id="contact-form" action="${FORM_ENDPOINT}" method="post">
        <input type="hidden" name="access_key" value="${site.web3formsKey}">
        <div class="grid form-row">
          ${field('name', t('contact.nameLabel'), true, html`<input class="input" id="cf-name" name="name" type="text" maxlength="150" autocomplete="name" required aria-describedby="cf-name-err" placeholder="${t('contact.namePlaceholder')}">`)}
          ${field('email', t('contact.emailLabel'), true, html`<input class="input" id="cf-email" name="email" type="email" maxlength="256" autocomplete="email" required aria-describedby="cf-email-err" placeholder="${t('contact.emailPlaceholder')}">`)}
        </div>
        ${field('subject', t('contact.subjectLabel'), false, html`<input class="input" id="cf-subject" name="subject" type="text" maxlength="200" aria-describedby="cf-subject-err" placeholder="${t('contact.subjectPlaceholder')}">`)}
        ${field('message', t('contact.messageLabel'), true, html`<textarea class="input" id="cf-message" name="message" rows="5" maxlength="2000" required aria-describedby="cf-message-err" placeholder="${t('contact.messagePlaceholder')}"></textarea>`)}
        <div class="form-foot">
          <button class="btn btn-primary" type="submit" id="cf-submit">${icon('send')}<span>${t('contact.submit')}</span></button>
          <span class="spinner" id="cf-spinner" hidden></span>
        </div>
        <script type="application/json" id="contact-messages">${json({
          submit: t('contact.submit'),
          sending: t('contact.sending'),
          success: t('contact.success'),
          genericError: t('contact.genericError'),
          errors: text[lang].contact.errors,
        })}</script>
      </form>`;

export const contact = (ctx) => html`<section class="section section-subtle" id="contact" aria-labelledby="contact-title">
    <div class="container container-narrow">
      ${sectionHead({ eyebrow: ctx.t('contact.eyebrow'), title: ctx.t('contact.title'), id: 'contact-title', lede: ctx.t('contact.lede') })}
      ${directOptions(ctx)}
      ${ctx.site.web3formsKey && form(ctx)}
    </div>
  </section>`;
