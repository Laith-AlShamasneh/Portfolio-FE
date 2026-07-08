/**
 * core/api.js — Portfolio
 *
 * Generic HTTP layer. ALL fetch calls in the application must go through here.
 * Never use fetch() directly in page scripts or components.
 *
 * The public site has no authentication — this is a slimmed version of
 * MyMoney-FE's api.js without token refresh/401 handling, but keeping the
 * same envelope parsing, error typing, and Accept-Language integration.
 */

import { Config } from './config.js';

const DEFAULT_TIMEOUT_MS = 15_000;

function _withTimeout(callerSignal, ms) {
  const controller = new AbortController();
  let timedOut = false;

  if (callerSignal) {
    if (callerSignal.aborted) controller.abort(callerSignal.reason);
    else callerSignal.addEventListener('abort', () => controller.abort(callerSignal.reason), { once: true });
  }

  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, ms);

  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer),
    didTimeout: () => timedOut,
  };
}

export class ApiError extends Error {
  /**
   * @param {string}   message
   * @param {string[]} errors
   * @param {number}   code - InternalResponseCode from the backend.
   */
  constructor(message, errors = [], code = 0) {
    super(message);
    this.name = 'ApiError';
    this.isApiError = true;
    this.errors = errors;
    this.code = code;
  }
}

/**
 * @param {'GET'|'POST'} method
 * @param {string} endpoint - Path relative to API_BASE_URL, e.g. '/api/projects/list'
 * @param {object|null} body
 * @param {{ signal?: AbortSignal, timeout?: number }} [options]
 * @returns {Promise<any>} Resolves to response.result on success.
 * @throws {ApiError} On business/validation errors.
 * @throws {Error}    On network/server errors.
 */
async function request(method, endpoint, body = null, options = {}) {
  const url = Config.API_BASE_URL + endpoint;

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  try {
    const lang = localStorage.getItem(Config.STORAGE_KEYS.LANGUAGE) || Config.DEFAULT_LANGUAGE;
    headers['Accept-Language'] = lang;
  } catch { /* localStorage unavailable */ }

  const timeout = _withTimeout(options.signal, options.timeout ?? DEFAULT_TIMEOUT_MS);

  const fetchOptions = { method, headers, signal: timeout.signal };
  if (body != null && method !== 'GET') fetchOptions.body = JSON.stringify(body);

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (networkError) {
    if (timeout.didTimeout()) {
      throw new ApiError('Request timed out.', [], Config.RESPONSE_CODES.REQUEST_TIMEOUT);
    }
    if (networkError.name === 'AbortError') throw networkError;
    throw networkError;
  } finally {
    timeout.cleanup();
  }

  if (response.status === 429) {
    let envelope = {};
    try { envelope = await response.json(); } catch { /* ignore */ }
    throw new ApiError(
      envelope.message || 'Too many requests.',
      envelope.errors || [],
      Config.RESPONSE_CODES.TOO_MANY_REQUESTS,
    );
  }

  if (response.status >= 500) {
    throw new ApiError('Server error.', [], Config.RESPONSE_CODES.INTERNAL_SERVER_ERROR);
  }

  let envelope;
  try {
    envelope = await response.json();
  } catch {
    throw new Error('Invalid server response (non-JSON).');
  }

  if (envelope.success === true) return envelope.result;

  throw new ApiError(
    envelope.message || 'Request failed.',
    envelope.errors || [],
    envelope.code || 0,
  );
}

/** GET request. Returns result payload. */
export function get(endpoint, options) {
  return request('GET', endpoint, null, options);
}

/** POST request with JSON body. Returns result payload. */
export function post(endpoint, body, options) {
  return request('POST', endpoint, body, options);
}
