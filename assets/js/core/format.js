/**
 * format.js — locale-aware date formatting for "YYYY-MM-DD" values.
 *
 * Parses the parts explicitly rather than `new Date(str)`: a bare "YYYY-MM-DD"
 * is parsed as UTC midnight, which renders as the previous day for anyone west
 * of UTC. Building from local y/m/d components avoids that entirely.
 */

import { getLanguage } from './i18n.js';

/** @param {string} value - "YYYY-MM-DD" */
function toLocalDate(value) {
  if (!value) return null;
  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month) return null;
  return new Date(year, month - 1, day || 1);
}

/**
 * "Jan 2026" / "يناير 2026" — Intl handles Arabic month names and numerals,
 * so there's no hand-maintained month table to drift out of sync.
 */
export function monthYear(value) {
  const date = toLocalDate(value);
  if (!date) return '';
  const locale = getLanguage() === 'ar' ? 'ar-JO' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(date);
}

/** "5 January 2026" / "٥ يناير ٢٠٢٦" */
export function fullDate(value) {
  const date = toLocalDate(value);
  if (!date) return '';
  const locale = getLanguage() === 'ar' ? 'ar-JO' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
