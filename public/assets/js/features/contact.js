/**
 * contact.js — upgrades the contact form with inline validation and an in-page
 * confirmation. Without it the form still posts to Web3Forms natively.
 */

import { $, $$ } from '../core/dom.js';

const TIMEOUT_MS = 15000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Limits mirror the maxlength attributes in the markup. */
const RULES = {
  name: (value) => (!value ? 'nameRequired' : value.length > 150 ? 'nameTooLong' : null),
  email: (value) => (!value ? 'emailRequired' : !EMAIL_PATTERN.test(value) ? 'emailInvalid' : null),
  subject: (value) => (value.length > 200 ? 'subjectTooLong' : null),
  message: (value) => (!value ? 'messageRequired' : value.length > 2000 ? 'messageTooLong' : null),
};

function setFieldError(form, field, message) {
  const input = form.elements[field];
  const holder = $(`[data-error-for="${field}"]`, form);

  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  $('span', holder).textContent = message ?? '';
  holder.hidden = !message;
}

/** Shows every problem at once and returns the first field that has one. */
function validate(form, values, errors) {
  let firstInvalid = null;

  for (const [field, rule] of Object.entries(RULES)) {
    const problem = rule(values[field]);
    setFieldError(form, field, problem && errors[problem]);
    if (problem) firstInvalid ??= field;
  }

  return firstInvalid;
}

async function send(form, values) {
  const response = await fetch(form.action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      ...values,
      access_key: form.elements.access_key.value,
      subject: values.subject || `Portfolio enquiry from ${values.name}`,
      from_name: values.name,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success !== true) throw new Error(payload.message || `HTTP ${response.status}`);
}

export function initContactForm() {
  const form = $('#contact-form');
  const button = $('#cf-submit');
  const spinner = $('#cf-spinner');
  const status = $('#cf-status'); // role="status", so changes are read out
  const messages = JSON.parse($('#contact-messages').textContent);

  form.noValidate = true; // this module takes over from the browser's own bubbles

  // Clear a field's error as soon as the visitor starts fixing it.
  $$('.input', form).forEach((input) => {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setFieldError(form, input.name, null);
    });
  });

  const report = (message, tone = '') => {
    status.textContent = message;
    status.dataset.tone = tone;
  };

  const setBusy = (busy) => {
    button.disabled = busy;
    spinner.hidden = !busy;
    $('span', button).textContent = busy ? messages.sending : messages.submit;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    report('');
    const values = Object.fromEntries(Object.keys(RULES).map((field) => [field, form.elements[field].value.trim()]));
    const firstInvalid = validate(form, values, messages.errors);
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }

    setBusy(true);
    try {
      await send(form, values);
      report(messages.success, 'success');
      form.reset();
    } catch (error) {
      console.error('[contact]', error);
      report(messages.genericError, 'error');
    } finally {
      setBusy(false);
      // Disabling the button dropped the keyboard focus it had.
      if (document.activeElement === document.body) button.focus();
    }
  });
}
