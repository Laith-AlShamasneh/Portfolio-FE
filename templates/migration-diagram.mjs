/**
 * migration-diagram.mjs — one request passing through the old system, and
 * through the new one built to replace it.
 *
 * The same four parts are on the page in both states. Two radio buttons choose
 * the state and the stylesheet moves the parts, so it needs no script. The
 * drawing itself is hidden from screen readers: each radio button is described
 * by the caption that says the same thing in words.
 */

import { html } from './html.mjs';

const part = (name, before, after, note) => html`<div class="part part-${name}">
          <span class="part-before">${before}</span>
          <span class="part-after"><b>${after}</b> <span>${note}</span></span>
        </div>`;

export const migrationDiagram = ({ t }) => html`<div class="migration" role="radiogroup" aria-labelledby="migration-title">
      <p class="migration-title" id="migration-title">${t('migration.title')}</p>
      <input class="visually-hidden" type="radio" name="system" id="system-legacy" aria-describedby="caption-legacy">
      <input class="visually-hidden" type="radio" name="system" id="system-now" aria-describedby="caption-now" checked>
      <div class="switch">
        <label for="system-legacy">${t('migration.legacy')}</label>
        <label for="system-now">${t('migration.now')}</label>
      </div>

      <div class="migration-canvas" aria-hidden="true">
        <svg class="wires wires-legacy" viewBox="0 0 100 88">
          <marker id="tip-legacy" viewBox="0 0 4 4" refX="3.4" refY="2" markerWidth="2.6" markerHeight="2.6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 4 2 0 4z"/></marker>
          <path d="M44 10C44 14 26 11 26 17"/>
          <path d="M56 10C58 20 78 18 78 31"/>
          <path d="M46 23C58 23 62 24 62 31"/>
          <path d="M12 29C5 35 20 38 14 45"/>
          <path d="M36 29C38 45 62 42 60 59"/>
          <path d="M49 51C62 51 68 50 68 43"/>
          <path d="M86 43C97 48 80 54 88 59"/>
          <path d="M42 66C32 66 40 63 36 57"/>
          <path d="M7 29C-3 50 -2 82 33 83"/>
          <path d="M91 43C104 58 100 83 67 83"/>
          <path d="M26 57C24 70 43 66 43 78"/>
          <path d="M72 71C72 77 57 71 56 78"/>
          <path d="M54 59C56 44 42 44 42 29"/>
          <path d="M49 47C80 50 78 52 78 59"/>
          <path d="M53 40C40 37 36 40 33 45"/>
        </svg>
        <span class="layers"></span>
        ${part('api', t('migration.before.pages'), t('migration.after.api'), t('migration.after.apiNote'))}
        ${part('application', t('migration.before.logic'), t('migration.after.application'), t('migration.after.applicationNote'))}
        ${part('data', t('migration.before.data'), t('migration.after.data'), t('migration.after.dataNote'))}
        ${part('domain', t('migration.before.rules'), t('migration.after.domain'), t('migration.after.domainNote'))}
        <span class="endpoint endpoint-request">${t('migration.request')}</span>
        <span class="endpoint endpoint-database">${t('migration.database')}</span>
        <svg class="wires wires-now" viewBox="0 0 100 88">
          <marker id="tip-now" viewBox="0 0 4 4" refX="3.4" refY="2" markerWidth="3" markerHeight="3" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 4 2 0 4z"/></marker>
          <path d="M50 10V40"/>
          <path d="M50 66V54"/>
          <path d="M50 66V78"/>
          <circle cx="50" cy="66" r="1.1"/>
        </svg>
      </div>

      <div class="migration-captions">
        <p class="caption-legacy" id="caption-legacy">${t('migration.legacyCaption')}</p>
        <p class="caption-now" id="caption-now">${t('migration.nowCaption')}</p>
      </div>
    </div>`;
