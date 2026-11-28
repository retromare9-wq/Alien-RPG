// NSC-Eigenschaften aus einer Datei (format: alien-rpg-npc-traits) in vorhandene NPCs übernehmen.
// Zuordnung über den Namen; fehlende NPCs werden gemeldet und können angelegt werden.
import * as store from './store.js';
import { esc, render } from './app.js';
import { findNpc } from './npcmatch.js';

export { isTraitsDoc, markRed } from './npcmatch.js';

function applyTo(c, t) {
  Object.assign(c.npc, t.fields);
  if (t.category) c.category = t.category;
  if (t.age && !String(c.age || '').trim()) c.age = t.age;
  if (t.note && !String(c.notes || '').includes(t.note)) c.notes = [t.note, c.notes].filter(Boolean).join('\n');
}

let pending = [];

export function applyTraits(doc) {
  const npcs = store.all().filter((c) => c.type === 'NPC');
  const taken = new Set();
  const done = [];
  const missing = [];
  for (const t of doc.npcs) {
    const c = findNpc(t.name, npcs, taken);
    if (!c) { missing.push(t); continue; }
    taken.add(c.id);
    store.update(c.id, (x) => applyTo(x, t));
    done.push([t.name, c.name]);
  }
  pending = missing;
  showResult(doc, done, missing);
  render();
}

function showResult(doc, done, missing) {
  const dlg = document.getElementById('pick-dialog');
  dlg.innerHTML = `<div class="dlg">
    <div class="dlg-head"><h3>${esc(doc.title || 'NSC-Eigenschaften')}</h3><button class="icon-btn" data-act="pick-close" aria-label="Schließen">✕</button></div>
    <p><b>${done.length}</b> NPCs aktualisiert.</p>
    ${done.length ? `<p class="hint">${done.map(([a, b]) => esc(a === b ? a : `${a} → ${b}`)).join(', ')}</p>` : ''}
    ${missing.length ? `
      <p class="ba7-red"><b>${missing.length} nicht in der App gefunden:</b></p>
      <p>${missing.map((t) => `${esc(t.name)} <small class="muted">(${esc(t.category || '')})</small>`).join('<br>')}</p>
      <button class="btn btn-primary wide" data-act="traits-create">Fehlende als neue NPCs anlegen</button>` : '<p class="hint">Alle Personen wurden gefunden.</p>'}
  </div>`;
  if (!dlg.open) dlg.showModal();
}

export function createMissing() {
  for (const t of pending) {
    const c = store.newCharacter('NPC');
    c.name = t.name;
    applyTo(c, t);
    store.save(c);
  }
  const n = pending.length;
  pending = [];
  document.getElementById('pick-dialog').close();
  render();
  return n;
}
