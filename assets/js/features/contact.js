/**
 * contact.js — contact form: client-side validation + Web3Forms submission.
 *
 * With no backend, this validation isn't a nicety layered over server-side
 * enforcement — it's the only validation before the request leaves. Rules
 * mirror the field limits the markup declares.
 */

import { CONTACT, isContactConfigured } from '../core/config.js';
import { $, $$ } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { showToast } from '../ui/toast.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RULES = {
  name: (value) => (!value ? 'nameRequired' : value.length > 150 ? 'nameTooLong' : null),
  email: (value) => (!value ? 'emailRequired' : !EMAIL_PATTERN.test(value) ? 'emailInvalid' : null),
  subject: (value) => (value.length > 200 ? 'subjectTooLong' : null),
  message: (value) => (!value ? 'messageRequired' : value.length > 2000 ? 'messageTooLong' : null),
};

function readValues(form) {
  return {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    subject: form.elements.subject.value.trim(),
    message: form.elements.message.value.trim(),
  };
}

function setFieldError(form, field, messageKey) {
  const input = form.elements[field];
  const holder = $(`[data-error-for="${field}"]`, form);
  if (!input || !holder) return;

  if (messageKey) {
    input.setAttribute('aria-invalid', 'true');
    holder.querySelector('span').textContent = t(`contact.errors.${messageKey}`);
    holder.hidden = false;
  } else {
    input.removeAttribute('aria-invalid');
    holder.hidden = true;
    holder.querySelector('span').textContent = '';
  }
}

function clearErrors(form) {
  Object.keys(RULES).forEach((field) => setFieldError(form, field, null));
}

function validate(form, values) {
  let firstInvalid = null;

  for (const [field, rule] of Object.entries(RULES)) {
    const messageKey = rule(values[field]);
    setFieldError(form, field, messageKey);
    if (messageKey && !firstInvalid) firstInvalid = field;
  }

  return firstInvalid;
}

async function submit(values) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONTACT.timeoutMs);

  try {
    const response = await fetch(CONTACT.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        access_key: CONTACT.accessKey,
        subject: values.subject || `Portfolio enquiry from ${values.name}`,
        from_name: values.name,
        name: values.name,
        email: values.email,
        message: values.message,
      }),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success !== true) {
      throw new Error(payload.message || `HTTP ${response.status}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export function initContactForm() {
  const form = $('#contact-form');
  // Never show a form that has nowhere to send to; the direct contact options
  // in the markup cover that case.
  if (!form || !isContactConfigured()) return;
  form.hidden = false;

  const button = $('#cf-submit');
  const buttonLabel = button?.querySelector('span');
  const spinner = $('#cf-spinner');

  // Clear a field's error as soon as the visitor starts fixing it.
  $$('.input', form).forEach((input) => {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setFieldError(form, input.name, null);
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);

    const values = readValues(form);
    const firstInvalid = validate(form, values);

    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }

    const setBusy = (busy) => {
      button.disabled = busy;
      if (spinner) spinner.hidden = !busy;
      if (buttonLabel) buttonLabel.textContent = busy ? t('contact.sending') : t('contact.submit');
    };

    setBusy(true);
    try {
      await submit(values);
      showToast(t('contact.success'), 'success');
      form.reset();
    } catch (error) {
      console.error('[contact]', error);
      showToast(t('contact.genericError'), 'error');
    } finally {
      setBusy(false);
    }
  });
}
