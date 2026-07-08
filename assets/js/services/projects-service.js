import { post } from '../core/api.js';
import { Config } from '../core/config.js';

/**
 * @param {{ isFeatured?: boolean, technologyId?: number, pageNumber?: number, pageSize?: number }} [filters]
 */
export function getProjects(filters = {}) {
  return post(Config.API.PROJECTS.LIST, {
    isFeatured: filters.isFeatured ?? null,
    technologyId: filters.technologyId ?? null,
    pageNumber: filters.pageNumber ?? 1,
    pageSize: filters.pageSize ?? 48,
  });
}

/** @param {string} slug */
export function getProjectBySlug(slug) {
  return post(Config.API.PROJECTS.GET, { slug });
}

/** Fetches the technology tags used to populate project filter chips. */
export function getTechnologies() {
  return post(Config.API.PROJECTS.TECHNOLOGIES);
}
