// Speicherung aller Charaktere lokal im Browser (localStorage).
import {
  ATTRIBUTES, SKILLS, STRESS_RESPONSES, PANIC_RESPONSES, MAX_STRESS, clamp,
  deriveHealth, deriveResolve, deriveEncumbranceMax,
} from './rules.js';
import { CATALOG } from './data/equipment.js';
import {
  LOCATIONS_SEED, LOCATIONS_SEED_VERSION, V1_SEED_KEYS, V2_REPLACED,
} from './data/locations.js';
import { convertOld } from './data/location-migrate.js';
import { touchFields } from './sync.js';
import { XENO_TYPES, typeByKey } from './data/xenos.js';

const KEY = 'alien-rpg-characters-v1';
export const GEAR_ROWS = 10;
export const WEAPON_ROWS = 4;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const NPC_FIELDS = [
  { key: 'voice', label: 'Stimme' },
  { key: 'speech', label: 'Sprachmuster' },
  { key: 'temperament', label: 'Temperament' },
  { key: 'body', label: 'Körper' },
  { key: 'desire', label: 'Wunsch' },
  { key: 'fear', label: 'Angst' },
  { key: 'secret', label: 'Geheimnis' },
  { key: 'danger', label: 'Stressreaktion' },
  { key: 'attitude', label: 'Haltung zu PCs' },
  { key: 'pressure', label: 'Verhalten unter PC-Druck' },
  { key: 'company', label: 'Haltung zur Firma' },
  { key: 'anchor', label: 'Ankersatz' },
];

const flags = (list) => Object.fromEntries(list.map((r) => [r.key, false]));

export function blankWeapon() {
  return { name: '', skill: 'rangedCombat', modifier: 0, damage: '', range: '', ammo: '', weight: '' };
}

export function blankGear() {
  return { name: '', airPower: '', weight: '' };
}

export function newCharacter(type = 'PC') {
  const attributes = Object.fromEntries(ATTRIBUTES.map((a) => [a.key, 2]));
  const health = deriveHealth(attributes);
  return {
    id: uid(),
    type,
    hasStress: type === 'PC',
    name: '',
    career: '',
    age: '',
    category: '',
    portrait: '',
    portraitId: '',
    appearance: '',
    agenda: '',
    buddy: '',
    rival: '',
    talents: '',
    xp: 0,
    storyPoints: 0,
    attributes,
    skills: Object.fromEntries(SKILLS.map((s) => [s.key, 0])),
    stress: 0,
    health: { current: health, max: health },
    fatigued: false,
    resolve: deriveResolve(attributes),
    radiation: 0,
    responses: flags(STRESS_RESPONSES),
    panic: flags(PANIC_RESPONSES),
    injuries: '',
    tinyItems: '',
    signatureItem: '',
    armor: { name: '', level: '', weight: '' },
    encumbrance: { max: deriveEncumbranceMax(attributes) },
    // true = Wert folgt automatisch der Regel-Formel, false = von Hand überschrieben
    auto: { health: true, resolve: true, encMax: true },
    lastRoll: null,
    cash: '',
    weapons: Array.from({ length: WEAPON_ROWS }, blankWeapon),
    gear: Array.from({ length: GEAR_ROWS }, blankGear),
    notes: '',
    npc: Object.fromEntries(NPC_FIELDS.map((f) => [f.key, ''])),
    initiative: '',
    updatedAt: Date.now(),
  };
}

// Fehlende Felder (z. B. aus älteren Exporten) mit Standardwerten auffüllen.
export function normalize(c) {
  const base = newCharacter(c.type === 'NPC' ? 'NPC' : 'PC');
  const out = { ...base, ...c };
  for (const k of ['attributes', 'skills', 'health', 'responses', 'panic', 'armor', 'encumbrance', 'npc']) {
    out[k] = { ...base[k], ...(c[k] || {}) };
  }
  out.weapons = (Array.isArray(c.weapons) ? c.weapons : []).map((w) => ({ ...blankWeapon(), ...w }));
  while (out.weapons.length < WEAPON_ROWS) out.weapons.push(blankWeapon());
  out.gear = (Array.isArray(c.gear) ? c.gear : []).map((g) => ({ ...blankGear(), ...g }));
  while (out.gear.length < GEAR_ROWS) out.gear.push(blankGear());
  out.hasStress = out.type === 'PC'; // NPCs haben laut Regeln kein Stress Level
  out.stress = out.hasStress ? clamp(Number(out.stress) || 0, 0, MAX_STRESS) : 0;
  delete out.encumbrance.current; // wird jetzt aus Gear und Waffen berechnet
  if (!c.auto) {
    // Ältere Charaktere: Auto nur dort, wo noch der Regelwert oder der alte Standardwert steht.
    const a = out.attributes;
    out.auto = {
      health: [deriveHealth(a), 2].includes(Number(out.health.max)),
      resolve: [deriveResolve(a), 0].includes(Number(out.resolve)),
      encMax: ['', String(deriveEncumbranceMax(a))].includes(String(out.encumbrance.max ?? '')),
    };
    applyDerived(out);
  } else {
    out.auto = { ...base.auto, ...c.auto };
  }
  out.id = out.id || uid();
  return out;
}

// Werte mit Auto-Flag aus den Attributen neu berechnen.
export function applyDerived(c) {
  const a = c.attributes;
  if (c.auto.health) {
    const max = deriveHealth(a);
    if (c.health.current === c.health.max || c.health.current > max) c.health.current = max;
    c.health.max = max;
  }
  if (c.auto.resolve) c.resolve = deriveResolve(a);
  if (c.auto.encMax) c.encumbrance.max = deriveEncumbranceMax(a);
  return c;
}

let cache = null;

export function all() {
  if (!cache) {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      cache = Array.isArray(raw) ? raw.map(normalize) : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

function persist() {
  localStorage.setItem(KEY, JSON.stringify(cache));
}

export const get = (id) => all().find((c) => c.id === id);

export function save(character) {
  const list = all();
  character.updatedAt = Date.now();
  const i = list.findIndex((c) => c.id === character.id);
  if (i >= 0) list[i] = character;
  else list.push(character);
  persist();
  return character;
}

export function update(id, fn) {
  const c = get(id);
  if (!c) return null;
  fn(c);
  return save(c);
}

export function remove(id) {
  cache = all().filter((c) => c.id !== id);
  persist();
}

export function sorted(list = all()) {
  return [...list].sort((a, b) => (a.type === b.type ? (a.name || '').localeCompare(b.name || '', 'de') : a.type === 'PC' ? -1 : 1));
}

// ---------- Locations ----------

const LOC_KEY = 'alien-rpg-locations-v2';
const LOC_KEY_V1 = 'alien-rpg-locations-v1'; // alte Liste, bleibt als Sicherung liegen
const LOC_VERSION_KEY = 'alien-rpg-locations-seed';
let locCache = null;

export function blankLocation() {
  return {
    id: uid(), area: '', subarea: '', name: '', roomId: '', level: '0',
    cluttered: true, terminal: false, shafts: 0, doors: 0, core: false,
    aesthetics: '', smell: '', look: '', sound: '', investigate: '', interaction: '', items: '', notes: '',
  };
}

const withDefaults = (l) => (l.deleted ? { id: l.id, deleted: true, updatedAt: l.updatedAt || 0 } : withFields(l));
const withFields = (l) => ({ ...blankLocation(), ...(l.department !== undefined ? convertOld(l) : l), id: l.id || uid() });

// Sichtbare Orte (ohne gelöschte). Gelöschte bleiben intern für den Abgleich erhalten.
export const locations = () => rawLocations().filter((l) => !l.deleted);

function rawLocations() {
  if (!locCache) {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(LOC_KEY) || 'null'); } catch { raw = null; }
    if (Array.isArray(raw)) {
      locCache = upgradeLocations(raw.map(withDefaults));
    } else {
      locCache = initialLocations();
    }
    persistLocations();
    localStorage.setItem(LOC_VERSION_KEY, String(LOCATIONS_SEED_VERSION));
  }
  return locCache;
}

const seedLocations = () => LOCATIONS_SEED.map(withDefaults);

// Neue Raumliste für Level -1 bis 3 (Version 2): die alten mitgelieferten Räume dieser
// Ebenen werden ersetzt. Level 0, eigene Orte, Sterne und Änderungen bleiben.
function upgradeLocations(list) {
  const version = Number(localStorage.getItem(LOC_VERSION_KEY) || 1);
  if (version < 2) {
    const replaced = new Set(V2_REPLACED);
    list = [...list.filter((l) => !replaced.has(`${l.level}|${l.name}`)), ...seedLocations().filter((l) => l.level !== '0')];
  }
  if (version < 3) {
    // Version 3: Quartiere ohne Raum-ID bekommen ihr Kopplungsfeld für den Karten-Editor.
    const links = new Map(LOCATIONS_SEED.filter((l) => l.linkId).map((l) => [`${l.level}|${l.name}`, l.linkId]));
    list.forEach((l) => { if (!l.deleted && !l.linkId && links.has(`${l.level}|${l.name}`)) l.linkId = links.get(`${l.level}|${l.name}`); });
  }
  return list;
}

// Erster Start mit dem neuen Schema: komplette Raumliste übernehmen. Gab es noch die
// erste Ortsliste, bleiben dort selbst angelegte Orte erhalten.
function initialLocations() {
  const seed = seedLocations();
  let old = null;
  try { old = JSON.parse(localStorage.getItem(LOC_KEY_V1) || 'null'); } catch { old = null; }
  if (!Array.isArray(old)) return seed;
  const known = new Set(V1_SEED_KEYS);
  const own = old.filter((o) => !known.has(`${o.department}|${o.name}`)).map((o) => ({ ...blankLocation(), ...convertOld(o) }));
  return [...seed, ...own];
}

function persistLocations() {
  localStorage.setItem(LOC_KEY, JSON.stringify(locCache));
}

export const getLocation = (id) => locations().find((l) => l.id === id);

const locListeners = [];
// Wird nach jeder eigenen Änderung an den Orten aufgerufen (z. B. für den Abgleich).
export const onLocationsChanged = (fn) => locListeners.push(fn);
const locationsChanged = () => locListeners.forEach((fn) => fn());

export function saveLocation(loc) {
  const list = rawLocations();
  const i = list.findIndex((l) => l.id === loc.id);
  loc = touchFields(i >= 0 ? list[i] : null, loc);
  if (i >= 0) list[i] = loc;
  else list.push(loc);
  persistLocations();
  locationsChanged();
  return loc;
}

// Für den Abgleich: alle Einträge inkl. gelöschter lesen bzw. komplett ersetzen.
export const allLocationsRaw = () => rawLocations().map((l) => ({ ...l }));
export function replaceLocationsRaw(list) {
  locCache = list.map(withDefaults);
  persistLocations();
}

export function updateLocation(id, fn) {
  const old = getLocation(id);
  if (!old) return null;
  const l = structuredClone(old);
  fn(l);
  return saveLocation(l);
}

export function removeLocation(id) {
  const list = rawLocations();
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) return;
  list[i] = { id, deleted: true, updatedAt: Date.now() };
  persistLocations();
  locationsChanged();
}

// ---------- Equipment ----------
// Katalog aus dem Code, eigene Änderungen und neue Items liegen lokal.

const EQ_KEY = 'alien-rpg-equipment-v1';
let eqCache = null;

function eqState() {
  if (!eqCache) {
    try { eqCache = JSON.parse(localStorage.getItem(EQ_KEY) || 'null'); } catch { eqCache = null; }
    if (!eqCache || typeof eqCache !== 'object') eqCache = {};
    eqCache.edits ||= {};
    eqCache.custom ||= [];
  }
  return eqCache;
}

function persistEquipment() {
  localStorage.setItem(EQ_KEY, JSON.stringify(eqCache));
}

export function equipment() {
  const st = eqState();
  return [...CATALOG.map((it) => (st.edits[it.id] ? { ...it, ...st.edits[it.id], edited: true } : it)), ...st.custom.map((it) => ({ ...it, custom: true }))];
}

export const getItem = (id) => equipment().find((it) => it.id === id);

export function saveItem(item) {
  const st = eqState();
  const clean = { ...item };
  delete clean.edited;
  delete clean.custom;
  if (CATALOG.some((it) => it.id === clean.id)) st.edits[clean.id] = clean;
  else {
    const i = st.custom.findIndex((it) => it.id === clean.id);
    if (i >= 0) st.custom[i] = clean;
    else st.custom.push(clean);
  }
  persistEquipment();
  return clean;
}

// Katalog-Item: eigene Änderungen verwerfen. Eigenes Item: löschen.
export function resetItem(id) {
  const st = eqState();
  delete st.edits[id];
  st.custom = st.custom.filter((it) => it.id !== id);
  persistEquipment();
}

export const newItemId = () => `custom-${uid()}`;

// Sucht einen Katalog-Eintrag passend zum eingegebenen Namen (ohne Groß-/Kleinschreibung).
export function findItem(name, kinds = null) {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return null;
  return equipment().find((it) => it.name.toLowerCase() === n && (!kinds || kinds.includes(it.kind))) || null;
}

// ---------- Xenos ----------
// Jeder Eintrag ist ein konkreter Xeno mit eigener Health; Beschreibung und
// Angriffstabelle kommen aus dem Typ (data/xenos.js).

const XENO_KEY = 'alien-rpg-xenos-v1';
let xenoCache = null;

export function newXeno(typeKey, name) {
  const t = typeByKey(typeKey);
  return {
    id: uid(), typeKey, name: name || t.name,
    stats: { ...t.stats }, healthCurrent: t.stats.health,
    initiative: '', notes: '', lastAttack: null,
  };
}

export function xenos() {
  if (!xenoCache) {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(XENO_KEY) || 'null'); } catch { raw = null; }
    if (Array.isArray(raw)) {
      xenoCache = raw.filter((x) => typeByKey(x.typeKey)).map((x) => ({ ...newXeno(x.typeKey), ...x }));
    } else {
      xenoCache = XENO_TYPES.map((t) => newXeno(t.key));
      persistXenos();
    }
  }
  return xenoCache;
}

function persistXenos() {
  localStorage.setItem(XENO_KEY, JSON.stringify(xenoCache));
}

export const getXeno = (id) => xenos().find((x) => x.id === id);

export function saveXeno(x) {
  const list = xenos();
  const i = list.findIndex((y) => y.id === x.id);
  if (i >= 0) list[i] = x;
  else list.push(x);
  persistXenos();
  return x;
}

export function updateXeno(id, fn) {
  const x = getXeno(id);
  if (!x) return null;
  fn(x);
  return saveXeno(x);
}

export function removeXeno(id) {
  xenoCache = xenos().filter((x) => x.id !== id);
  persistXenos();
}

// Weitere Instanz desselben Typs, z. B. „Facehugger 2“.
export function copyXeno(id) {
  const src = getXeno(id);
  if (!src) return null;
  const base = typeByKey(src.typeKey).name;
  const taken = new Set(xenos().map((x) => x.name));
  let n = 2;
  while (taken.has(`${base} ${n}`)) n++;
  const copy = { ...newXeno(src.typeKey, `${base} ${n}`), stats: { ...src.stats } };
  copy.healthCurrent = copy.stats.health;
  return saveXeno(copy);
}

// ---------- Initiative ----------

// "3" → [3], "3, 8" → [3, 8]; nur Zahlen 1–99.
export function parseInitiative(v) {
  return String(v ?? '').split(/[,;\s]+/).map((n) => parseInt(n, 10)).filter((n) => n >= 1 && n <= 99);
}

export function clearInitiative() {
  for (const c of all()) c.initiative = '';
  persist();
  for (const x of xenos()) x.initiative = '';
  persistXenos();
}

// ---------- Backup ----------

export function exportJson() {
  return JSON.stringify({
    app: 'alien-rpg-characters', version: 2, exportedAt: new Date().toISOString(),
    characters: all(), locations: locations(), equipment: eqState(), xenos: xenos(),
  }, null, 2);
}

// Import: vorhandene Charaktere mit gleicher ID werden überschrieben, neue hinzugefügt.
export function importJson(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data.characters || [];
  if (!Array.isArray(list)) throw new Error('Keine Charakterliste in der Datei gefunden.');
  let locs = 0;
  if (Array.isArray(data.locations)) {
    for (const l of data.locations) saveLocation(withDefaults(l));
    locs = data.locations.length;
  }
  if (Array.isArray(data.xenos)) {
    for (const x of data.xenos) if (typeByKey(x.typeKey)) saveXeno({ ...newXeno(x.typeKey), ...x });
  }
  if (data.equipment && typeof data.equipment === 'object') {
    const st = eqState();
    Object.assign(st.edits, data.equipment.edits || {});
    for (const it of data.equipment.custom || []) {
      const i = st.custom.findIndex((x) => x.id === it.id);
      if (i >= 0) st.custom[i] = it;
      else st.custom.push(it);
    }
    persistEquipment();
  }
  const current = all();
  let added = 0;
  let updated = 0;
  for (const raw of list) {
    const c = normalize(raw);
    const i = current.findIndex((x) => x.id === c.id);
    if (i >= 0) {
      current[i] = c;
      updated++;
    } else {
      current.push(c);
      added++;
    }
  }
  persist();
  return { added, updated, locs };
}
