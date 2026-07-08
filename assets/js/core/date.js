/**
 * core/date.js — Portfolio
 * Formats "YYYY-MM-DD" DateOnly strings from the API for display.
 * Parses the parts directly instead of `new Date(str)` — a bare "YYYY-MM-DD"
 * is parsed as UTC midnight by the Date constructor, which can render as the
 * previous day in timezones behind UTC. Building the Date from explicit
 * local y/m/d components sidesteps that entirely.
 */

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/**
 * @param {string|null|undefined} dateOnlyString - "YYYY-MM-DD"
 * @param {string} lang - 'en' | 'ar'
 * @returns {string} e.g. "Jan 2026" / "يناير 2026"
 */
export function formatMonthYear(dateOnlyString, lang = 'en') {
  if (!dateOnlyString) return '';
  const [year, month] = dateOnlyString.split('-').map(Number);
  if (!year || !month) return dateOnlyString;
  const months = lang === 'ar' ? MONTHS_AR : MONTHS_EN;
  return `${months[month - 1]} ${year}`;
}

/**
 * @param {string|null|undefined} dateOnlyString - "YYYY-MM-DD"
 * @param {string} lang - 'en' | 'ar'
 * @returns {string} e.g. "Jan 5, 2026" / "5 يناير 2026"
 */
export function formatFullDate(dateOnlyString, lang = 'en') {
  if (!dateOnlyString) return '';
  const [year, month, day] = dateOnlyString.split('-').map(Number);
  if (!year || !month || !day) return dateOnlyString;
  const months = lang === 'ar' ? MONTHS_AR : MONTHS_EN;
  return lang === 'ar' ? `${day} ${months[month - 1]} ${year}` : `${months[month - 1]} ${day}, ${year}`;
}
