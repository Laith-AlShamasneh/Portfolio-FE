/**
 * services/contact-service.js — Portfolio
 *
 * The only outbound network write left on this fully static site. Submits
 * directly to Web3Forms (https://web3forms.com) — a free form-backend
 * service designed for exactly this: no server of our own required, no
 * cost, and the access key is meant to be public/client-side (it's not a
 * secret the way an API key normally is).
 *
 * Setup: create a free account at https://web3forms.com, grab your Access
 * Key, and set it in core/config.js under Config.CONTACT_FORM.ACCESS_KEY.
 */
import { Config } from '../core/config.js';

const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 15_000;

export class ContactSubmitError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ContactSubmitError';
  }
}

/** @param {{ name: string, email: string, subject?: string|null, message: string }} payload */
export async function submitContactMessage(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        access_key: Config.CONTACT_FORM.ACCESS_KEY,
        subject: `Portfolio contact form: ${payload.subject || 'New message'}`,
        from_name: payload.name,
        name: payload.name,
        email: payload.email,
        message: payload.message,
      }),
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') throw new ContactSubmitError('Request timed out.');
    throw new ContactSubmitError('Network error — please check your connection and try again.');
  }
  clearTimeout(timer);

  let envelope;
  try {
    envelope = await response.json();
  } catch {
    throw new ContactSubmitError('Unexpected response from the form service.');
  }

  if (!response.ok || envelope.success !== true) {
    throw new ContactSubmitError(envelope.message || 'Message could not be sent.');
  }

  return envelope;
}
