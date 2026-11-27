// VIS-Reiter: Bilder-Pool. Bilder liegen in IndexedDB (viel mehr Platz als localStorage),
// je Bild eine große Fassung zum Zeigen und ein Vorschaubild. Charaktere verweisen per portraitId.
import * as store from './store.js';
import { esc, render, toast } from './app.js';

const DB = 'alien-rpg-vis';
const OS = 'images';
const FULL_PX = 1600;
const THUMB_PX = 320;

let db = null;
let pool = []; // [{ id, name, createdAt }] neueste zuerst
const urls = new Map(); // id → { full, thumb } (Object-URLs)
let ready = false;
const byId = (id) => pool.find((p) => p.id === id);

// Mitgelieferte Startbilder: kommen einmalig in den Pool (gelöschte kommen nicht wieder).
const SEED_KEY = 'alien-rpg-vis-seeded';
const SEED = [
  ['seed-01', 'img/vis/portrait-01.webp', 'Brille, blauer Overall'],
  ['seed-02', 'img/vis/portrait-02.webp', 'Zöpfe, dunkelblauer Overall'],
  ['seed-03', 'img/vis/portrait-03.webp', 'Anzug, W-Y-Anstecker'],
  ['seed-04', 'img/vis/portrait-04.webp', 'Graues Haar, brauner Overall'],
  ['seed-05', 'img/vis/portrait-05.webp', 'Rote Haare, W-Y-Overall TWEX9'],
  ['seed-06', 'img/vis/portrait-06.webp', 'Lila Haare, Nacken-Tattoo, weißer Overall'],
  ['seed-07', 'img/vis/portrait-07.webp', 'Graue Locken, brauner W-Y-Overall'],
  ['seed-08', 'img/vis/portrait-08.webp', 'Blonder Dutt, brauner W-Y-Overall'],
  ['seed-09', 'img/vis/portrait-09.webp', 'Lange Haare, Bart, grauer Overall'],
  ['seed-10', 'img/vis/portrait-10.webp', 'Strähnige Haare, blauer W-Y-Overall'],
];

async function seedPool(onChange) {
  let done;
  try { done = new Set(JSON.parse(localStorage.getItem(SEED_KEY) || '[]')); } catch { done = new Set(); }
  for (const [id, file, name] of [...SEED].reverse()) { // rückwärts, damit Bild 1 vorne steht
    if (done.has(id)) continue;
    try {
      if (!byId(id)) {
        const res = await fetch(file);
        if (!res.ok) continue;
        await addBlobs([{ blob: await res.blob(), name, id }]);
        onChange();
      }
      done.add(id);
      localStorage.setItem(SEED_KEY, JSON.stringify([...done]));
    } catch { /* offline: beim nächsten Start erneut */ }
  }
}

function openDb() {
  if (db) return Promise.resolve(db);
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(OS, { keyPath: 'id' });
    req.onsuccess = () => { db = req.result; res(db); };
    req.onerror = () => rej(req.error);
  });
}

function tx(mode, fn) {
  return openDb().then((d) => new Promise((res, rej) => {
    const t = d.transaction(OS, mode);
    const out = fn(t.objectStore(OS));
    t.oncomplete = () => res(out?.result ?? out);
    t.onerror = () => rej(t.error);
  }));
}

function remember(rec) {
  const old = urls.get(rec.id);
  if (old) { URL.revokeObjectURL(old.full); URL.revokeObjectURL(old.thumb); }
  urls.set(rec.id, { full: URL.createObjectURL(rec.full), thumb: URL.createObjectURL(rec.thumb) });
}

export const visReady = () => ready;
export const visPool = () => pool;
export const fullUrl = (id) => urls.get(id)?.full || '';
export const thumbUrl = (id) => urls.get(id)?.thumb || '';

// Pool laden und alte Portraits (Bild direkt am Charakter) in den Pool übernehmen.
export async function initVis(onChange = () => {}) {
  try {
    const recs = await tx('readonly', (s) => s.getAll());
    recs.forEach(remember);
    pool = recs.map(({ id, name, createdAt }) => ({ id, name, createdAt })).sort((a, b) => b.createdAt - a.createdAt);
    for (const c of store.all()) {
      if (!c.portrait?.startsWith('data:')) continue;
      const blob = await (await fetch(c.portrait)).blob();
      const [img] = await addBlobs([{ blob, name: c.name || 'Portrait' }]);
      store.update(c.id, (x) => { x.portraitId = img.id; x.portrait = ''; });
    }
    ready = true;
    onChange();
    await seedPool(onChange);
  } catch (err) {
    console.warn('VIS nicht verfügbar', err);
  }
  ready = true;
  onChange();
}

async function scaled(blob, max, quality) {
  const bmp = await createImageBitmap(blob);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * k);
  cv.height = Math.round(bmp.height * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  return new Promise((res) => cv.toBlob(res, 'image/jpeg', quality));
}

async function addBlobs(items) {
  navigator.storage?.persist?.();
  const added = [];
  for (const { blob, name, id } of items) {
    const rec = {
      id: id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: String(name || 'Bild').replace(/\.[a-z0-9]+$/i, ''),
      createdAt: Date.now() + added.length,
      full: await scaled(blob, FULL_PX, 0.85),
      thumb: await scaled(blob, THUMB_PX, 0.8),
    };
    await tx('readwrite', (s) => s.put(rec));
    remember(rec);
    pool.unshift({ id: rec.id, name: rec.name, createdAt: rec.createdAt });
    added.push(rec);
  }
  return added;
}

export async function addFiles(fileList) {
  const files = [...fileList].filter((f) => f.type.startsWith('image/'));
  if (!files.length) return [];
  toast(`${files.length === 1 ? 'Bild wird' : `${files.length} Bilder werden`} hinzugefügt …`);
  try {
    const added = await addBlobs(files.map((f) => ({ blob: f, name: f.name })));
    toast(`${added.length} ${added.length === 1 ? 'Bild' : 'Bilder'} im VIS-Pool`);
    return added;
  } catch {
    toast('Bild konnte nicht gespeichert werden');
    return [];
  }
}

export async function renameImage(id, name) {
  const rec = await tx('readonly', (s) => s.get(id));
  if (!rec) return;
  rec.name = name.trim() || rec.name;
  await tx('readwrite', (s) => s.put(rec));
  byId(id).name = rec.name;
  toast('Name gespeichert');
}

export async function removeImage(id) {
  const users = store.all().filter((c) => c.portraitId === id);
  const msg = users.length ? `Bild löschen? Es ist Portrait von: ${users.map((c) => c.name || 'Ohne Namen').join(', ')}.` : 'Bild aus dem VIS-Pool löschen?';
  if (!confirm(msg)) return;
  await tx('readwrite', (s) => s.delete(id));
  const u = urls.get(id);
  if (u) { URL.revokeObjectURL(u.full); URL.revokeObjectURL(u.thumb); urls.delete(id); }
  pool = pool.filter((p) => p.id !== id);
  users.forEach((c) => store.update(c.id, (x) => { x.portraitId = ''; }));
  closeDlg();
  toast('Bild gelöscht');
  render();
}

// ---------- Ansichten ----------

const $dlg = () => document.getElementById('pick-dialog');
function closeDlg() { if ($dlg().open) $dlg().close(); }
const upload = (attrs, label, cls = 'btn btn-primary wide') => `<label class="${cls}">${label}<input type="file" accept="image/*" multiple ${attrs} hidden></label>`;

export function visView() {
  if (!ready) return '<p class="empty">Lade Bilder …</p>';
  const grid = pool.map((p) => `<button class="vis-thumb" data-act="vis-open" data-img="${p.id}" title="${esc(p.name)}">
      <img src="${thumbUrl(p.id)}" alt="" loading="lazy"><span>${esc(p.name)}</span></button>`).join('');
  return `
    ${upload('data-vis-upload=""', '＋ Bilder hinzufügen')}
    ${pool.length ? `<div class="vis-grid">${grid}</div>` : '<p class="empty">Noch keine Bilder. Lade welche hoch – danach kannst du sie auf den Charakterbögen als Portrait wählen.</p>'}
    <div class="card form-sec">
      <h3>Bilder sichern</h3>
      <p class="hint">Die Bilder liegen nur auf diesem Gerät und sind nicht im normalen Backup. Hier kannst du sie separat sichern und auf einem anderen Gerät wieder einlesen.</p>
      <button class="btn wide" data-act="vis-export" ${pool.length ? '' : 'disabled'}>Bilder-Backup exportieren</button>
      <label class="btn wide">Bilder-Backup importieren<input type="file" accept="application/json,.json,text/plain,.txt" data-vis-import hidden></label>
    </div>
    <p class="hint">${pool.length} ${pool.length === 1 ? 'Bild' : 'Bilder'}. Antippen zum Anzeigen, Umbenennen, Löschen oder als Vollbild für die Runde.</p>`;
}

export function openVis(id) {
  const p = byId(id);
  if (!p) return;
  const users = store.all().filter((c) => c.portraitId === id);
  $dlg().innerHTML = `<div class="dlg">
    <div class="dlg-head"><h3>${esc(p.name)}</h3><button class="icon-btn" data-act="pick-close" aria-label="Schließen">✕</button></div>
    <img class="portrait-big" src="${fullUrl(id)}" alt="" data-act="vis-full">
    <label class="field"><span>Name</span><input value="${esc(p.name)}" data-vis-name="${id}"></label>
    ${users.length ? `<p class="hint">Portrait von: ${users.map((c) => `<a href="#/c/${c.id}">${esc(c.name || 'Ohne Namen')}</a>`).join(', ')}</p>` : ''}
    <div class="form-actions">
      <button class="btn" data-act="vis-full" data-img="${id}">⛶ Vollbild</button>
      <button class="btn btn-danger" data-act="vis-delete" data-img="${id}">Löschen</button>
    </div>
  </div>`;
  $dlg().showModal();
}

export function showFull(id) {
  const img = $dlg().querySelector('.portrait-big');
  const el = img || document.createElement('img');
  if (!img) el.src = fullUrl(id);
  (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el).catch?.(() => {});
}

// Portrait-Auswahl für einen Charakter aus dem Pool.
export function openPicker(charId) {
  const c = store.get(charId);
  if (!c) return;
  const grid = pool.map((p) => `<button class="vis-thumb ${c.portraitId === p.id ? 'on' : ''}" data-act="vis-pick" data-id="${charId}" data-img="${p.id}">
      <img src="${thumbUrl(p.id)}" alt="" loading="lazy"><span>${esc(p.name)}</span></button>`).join('');
  $dlg().innerHTML = `<div class="dlg">
    <div class="dlg-head"><h3>Portrait für ${esc(c.name || 'Charakter')}</h3><button class="icon-btn" data-act="pick-close" aria-label="Schließen">✕</button></div>
    ${upload(`data-vis-upload="${charId}"`, '＋ Neues Bild hochladen', 'btn wide')}
    ${pool.length ? `<div class="vis-grid vis-grid-pick">${grid}</div>` : '<p class="empty">Der VIS-Pool ist noch leer.</p>'}
    ${c.portraitId ? `<button class="btn btn-danger wide" data-act="vis-unpick" data-id="${charId}">Portrait entfernen</button>` : ''}
  </div>`;
  $dlg().showModal();
}

export function pickPortrait(charId, imgId) {
  store.update(charId, (x) => { x.portraitId = imgId; x.portrait = ''; });
  closeDlg();
  render();
}

export function portraitHtml(c) {
  const src = c.portraitId ? fullUrl(c.portraitId) : (c.portrait || '');
  if (src) return `<button class="portrait" data-act="portrait-view" data-id="${c.id}" aria-label="Portrait anzeigen"><img src="${src}" alt=""></button>`;
  return `<button class="portrait empty" data-act="portrait-pick" data-id="${c.id}" title="Portrait wählen"><span>📷<small>Bild</small></span></button>`;
}

export function openPortrait(charId) {
  const c = store.get(charId);
  if (!c) return;
  const src = c.portraitId ? fullUrl(c.portraitId) : c.portrait;
  $dlg().innerHTML = `<div class="dlg">
    <div class="dlg-head"><h3>${esc(c.name || 'Portrait')}</h3><button class="icon-btn" data-act="pick-close" aria-label="Schließen">✕</button></div>
    <img class="portrait-big" src="${src}" alt="" data-act="vis-full">
    <div class="form-actions">
      <button class="btn" data-act="portrait-pick" data-id="${c.id}">Anderes Bild wählen</button>
      <button class="btn" data-act="vis-full">⛶ Vollbild</button>
    </div>
  </div>`;
  $dlg().showModal();
}

// ---------- Bilder-Backup ----------

const toDataUrl = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });

export async function exportVisJson() {
  const recs = await tx('readonly', (s) => s.getAll());
  const images = [];
  for (const r of recs) images.push({ id: r.id, name: r.name, createdAt: r.createdAt, data: await toDataUrl(r.full) });
  return JSON.stringify({ format: 'alien-rpg-vis', version: 1, images });
}

export async function importVisJson(text) {
  const doc = JSON.parse(text);
  if (doc?.format !== 'alien-rpg-vis' || !Array.isArray(doc.images)) throw new Error('Keine Bilder-Backup-Datei.');
  let n = 0;
  for (const im of doc.images) {
    if (byId(im.id)) continue;
    const blob = await (await fetch(im.data)).blob();
    const rec = { id: im.id, name: im.name, createdAt: im.createdAt || Date.now(), full: blob, thumb: await scaled(blob, THUMB_PX, 0.8) };
    await tx('readwrite', (s) => s.put(rec));
    remember(rec);
    pool.push({ id: rec.id, name: rec.name, createdAt: rec.createdAt });
    n++;
  }
  pool.sort((a, b) => b.createdAt - a.createdAt);
  return n;
}
