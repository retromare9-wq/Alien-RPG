// Orte-Reiter: Kernorte oben, darunter alle Orte nach Oberbereich; Detailansicht
// zeigt nur gefüllte Felder, Bearbeiten zeigt alle.
import * as store from './store.js';
import { esc, nl2br, section, toast, ui } from './app.js';
import { syncStatusHtml } from './roomsync.js';

const TEXT_FIELDS = [
  ['aesthetics', 'Allgemeine Ästhetik & Designprinzipien'],
  ['smell', 'Was riecht man'],
  ['look', 'Was sieht man'],
  ['sound', 'Was hört man'],
  ['investigate', 'Was erfährt/findet man nach genauerer Untersuchung'],
  ['interaction', 'Interaktion'],
  ['items', 'Was für Gegenstände findet man'],
  ['notes', 'Notizen für die GM'],
];

const NO_AREA = 'Ohne Oberbereich';
const areaOf = (l) => l.area || NO_AREA;
const levelLabel = (l) => (l.level !== '' && l.level !== undefined ? `Level ${l.level}` : '');

// Raum-IDs natürlich sortieren: A2 vor A10.
const natural = (a, b) => String(a).localeCompare(String(b), 'de', { numeric: true, sensitivity: 'base' });
const byRoom = (a, b) => (b.core - a.core) || natural(a.subarea, b.subarea) || natural(a.level, b.level)
  || (!a.roomId - !b.roomId) || natural(a.roomId, b.roomId) || natural(a.name, b.name);

const starButton = (l, cls = '') => `<button class="star-btn ${cls} ${l.core ? 'on' : ''}" data-act="loc-star" data-id="${l.id}" aria-label="${l.core ? 'Kein Kernort mehr' : 'Als Kernort markieren'}">${l.core ? '★' : '☆'}</button>`;

function row(l, { showArea = false } = {}) {
  const sub = [showArea ? areaOf(l) : '', l.subarea, levelLabel(l)].filter(Boolean).join(' · ');
  const text = TEXT_FIELDS.map(([k]) => l[k]).join(' ');
  return `<div class="loc-row">
    <a class="loc-link" href="#/loc/${l.id}">
      <span class="loc-code">${esc(l.roomId) || '–'}</span>
      <span class="loc-name">${esc(l.name || 'Ohne Namen')}${sub ? `<small class="loc-sub">${esc(sub)}</small>` : ''}</span>
      <span class="loc-flags">${l.cluttered ? '' : '<i title="Open">O</i>'}${l.terminal ? '<i title="Terminal">T</i>' : ''}</span>
      <span class="loc-search" hidden>${esc(`${l.area} ${l.subarea} ${text}`)}</span>
    </a>
    ${starButton(l, 'small')}
  </div>`;
}

export function locationsView() {
  const list = store.locations();
  const areas = [...new Set(list.map(areaOf))].sort(natural);
  const core = list.filter((l) => l.core).sort((a, b) => natural(areaOf(a), areaOf(b)) || byRoom(a, b));
  const coreBlock = core.length
    ? section('loc-core', '★ Kernorte', core.map((l) => row(l, { showArea: true })).join(''), { open: true, badge: core.length })
    : '';
  const body = areas.map((a) => {
    const rows = list.filter((l) => areaOf(l) === a).sort(byRoom);
    const hasCore = rows.some((l) => l.core);
    return section(`loc-${a}`, esc(a), rows.map((l) => row(l)).join(''),
      { badge: `${hasCore ? '<span class="badge-star" title="Enthält Kernorte">★</span>' : ''}${rows.length}` });
  }).join('');
  return `
    <input id="loc-search" type="search" placeholder="Orte durchsuchen …" autocomplete="off">
    ${syncStatusHtml()}
    <div id="loc-list">${coreBlock}${body || '<p class="empty">Noch keine Orte.</p>'}</div>
    <a class="btn btn-primary wide" href="#/loc-edit/new">+ Neuer Ort</a>
    <p class="hint">☆/★ antippen = Kernort an/aus. O = Open (sonst Cluttered), T = Terminal.</p>`;
}

export function filterLocations(q) {
  const term = q.trim().toLowerCase();
  for (const block of document.querySelectorAll('#loc-list > details')) {
    let hits = 0;
    for (const r of block.querySelectorAll('.loc-row')) {
      const match = !term || r.textContent.toLowerCase().includes(term);
      r.hidden = !match;
      if (match) hits++;
    }
    block.hidden = hits === 0;
    block.open = term ? hits > 0 : (ui.open[block.dataset.sec] ?? block.dataset.sec === 'loc-core');
  }
}

export function locationView(id) {
  const l = store.getLocation(id);
  if (!l) return '<p class="empty">Ort nicht gefunden. <a href="#/locations">Zu den Orten</a></p>';
  const path = [l.area, l.subarea].filter(Boolean).map(esc).join(' › ');
  const facts = [
    l.roomId ? `<b>${esc(l.roomId)}</b>` : '',
    levelLabel(l),
    l.cluttered ? 'Cluttered' : 'Open',
    l.terminal ? 'Terminal' : '',
    Number(l.shafts) ? `${l.shafts} ${Number(l.shafts) === 1 ? 'Schachtzugang' : 'Schachtzugänge'}` : '',
    Number(l.doors) ? `${l.doors} ${Number(l.doors) === 1 ? 'Tür' : 'Türen'}` : '',
  ].filter(Boolean).map((f) => `<span>${f}</span>`).join('');
  const blocks = TEXT_FIELDS.filter(([k]) => String(l[k] || '').trim()).map(([k, label]) => `
    <div class="loc-block ${k === 'notes' ? 'loc-notes' : ''} ${k === 'aesthetics' ? 'loc-aesthetics' : ''}">
      <h4>${label}</h4>
      <p>${nl2br(l[k])}</p>
    </div>`).join('');
  return `
    <div class="loc-head">
      ${starButton(l)}
      <div class="loc-title">
        ${path ? `<div class="loc-path">${path}</div>` : ''}
        <h2>${esc(l.name || 'Ohne Namen')}</h2>
      </div>
      <a class="btn btn-small" href="#/loc-edit/${l.id}">Bearbeiten</a>
    </div>
    <div class="loc-facts">${facts}</div>
    ${blocks ? `<div class="card loc-card">${blocks}</div>` : '<p class="hint">Noch keine Beschreibung. Über „Bearbeiten“ kannst du den Ort ausstatten.</p>'}`;
}

export function locationEditView(id) {
  const isNew = id === 'new';
  const l = isNew ? store.blankLocation() : store.getLocation(id);
  if (!l) return '<p class="empty">Ort nicht gefunden.</p>';
  const all = store.locations();
  const opts = (key) => [...new Set(all.map((x) => x[key]).filter(Boolean))].sort(natural).map((v) => `<option value="${esc(v)}">`).join('');
  const input = (k, label, attrs = '') => `<label class="field"><span>${label}</span><input name="${k}" value="${esc(l[k])}" ${attrs}></label>`;
  const check = (k, label, hint = '') => `<label class="check"><input type="checkbox" name="${k}" ${l[k] ? 'checked' : ''}><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span></label>`;
  return `
    <form id="loc-form" data-id="${l.id}" data-new="${isNew ? '1' : ''}" autocomplete="off">
      <h2>${isNew ? 'Neuer Ort' : `${esc(l.name)} bearbeiten`}</h2>
      <datalist id="dl-areas">${opts('area')}</datalist>
      <datalist id="dl-subareas">${opts('subarea')}</datalist>
      <div class="card form-sec">
        <div class="field-row">
          ${input('area', 'Oberbereich', 'list="dl-areas"')}
          ${input('subarea', 'Unterbereich', 'list="dl-subareas"')}
        </div>
        ${input('name', 'Name des Raums', 'required')}
        <div class="field-row">
          ${input('roomId', 'Raum-ID')}
          ${input('level', 'Ebene', 'inputmode="numeric"')}
        </div>
        ${check('cluttered', 'Cluttered', 'Ohne Häkchen ist der Raum Open.')}
        ${check('core', '★ Kernort', 'Kernorte stehen in der Ortsübersicht ganz oben.')}
      </div>
      <div class="card form-sec">
        <h3>Nur angezeigt, wenn vorhanden</h3>
        ${check('terminal', 'Terminal')}
        <div class="field-row">
          <label class="field num"><span># Schachtzugänge</span><input type="number" inputmode="numeric" min="0" max="20" name="shafts" value="${Number(l.shafts) || 0}"></label>
          <label class="field num"><span># Türen</span><input type="number" inputmode="numeric" min="0" max="20" name="doors" value="${Number(l.doors) || 0}"></label>
        </div>
        <p class="hint">0 = wird in der Ortsansicht nicht angezeigt.</p>
      </div>
      <div class="card form-sec">
        ${TEXT_FIELDS.map(([k, label]) => `<label class="field"><span>${label}</span><textarea name="${k}" rows="${k === 'aesthetics' || k === 'investigate' ? 5 : 3}">${esc(l[k])}</textarea></label>`).join('')}
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Speichern</button>
        <a class="btn" href="${isNew ? '#/locations' : `#/loc/${l.id}`}">Abbrechen</a>
      </div>
      ${isNew ? '' : `<button type="button" class="btn btn-danger wide" data-act="loc-delete" data-id="${l.id}">Ort löschen</button>`}
    </form>`;
}

export function saveLocationForm(form) {
  const l = form.dataset.new ? { ...store.blankLocation(), id: form.dataset.id } : { ...store.getLocation(form.dataset.id) };
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') l[el.name] = el.checked;
    else if (el.type === 'number') l[el.name] = Math.max(0, parseInt(el.value, 10) || 0);
    else l[el.name] = el.value.trim();
  }
  store.saveLocation(l);
  toast('Ort gespeichert');
  location.hash = `#/loc/${l.id}`;
}

export function toggleCore(id) {
  const l = store.updateLocation(id, (x) => { x.core = !x.core; });
  toast(l?.core ? 'Als Kernort markiert' : 'Kein Kernort mehr');
}

export function deleteLocation(id) {
  const l = store.getLocation(id);
  if (l && confirm(`„${l.name}“ wirklich löschen?`)) {
    store.removeLocation(id);
    toast('Ort gelöscht');
    location.hash = '#/locations';
  }
}
