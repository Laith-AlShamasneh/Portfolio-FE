import { loadJson } from '../core/data.js';

/**
 * Loads the full project list and filters/paginates it client-side (there's
 * no server to do this anymore — the whole file is small enough to ship as
 * one JSON payload and slice in the browser).
 * @param {{ isFeatured?: boolean|null, technologyId?: number|null, pageNumber?: number, pageSize?: number }} [filters]
 * @returns {Promise<{ items: object[], totalCount: number, pageNumber: number, pageSize: number }>}
 */
export async function getProjects(filters = {}) {
  const {
    isFeatured = null,
    technologyId = null,
    pageNumber = 1,
    pageSize = 48,
  } = filters;

  const all = await loadJson('/assets/data/projects.json');

  const filtered = all
    .filter((p) => isFeatured === null || p.isFeatured === isFeatured)
    .filter((p) => technologyId === null || p.technologies.some((t) => t.technologyId === technologyId))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const start = (pageNumber - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map(toSummary);

  return { items, totalCount: filtered.length, pageNumber, pageSize };
}

/** @param {string} slug */
export async function getProjectBySlug(slug) {
  const all = await loadJson('/assets/data/projects.json');
  return all.find((p) => p.slug === slug) ?? null;
}

/** Loads the technology tags used to populate project filter chips. */
export function getTechnologies() {
  return loadJson('/assets/data/technologies.json');
}

// The list view never needs fullDescription/images — drop them so the
// summary shape matches what it always has (harmless to keep, but keeps
// intent clear at the call site).
function toSummary(project) {
  const { fullDescription, images, sortOrder, ...summary } = project;
  return summary;
}
