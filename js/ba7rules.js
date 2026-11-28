// Compound BA-7: eigene Hausregel für „Kinder des Zwielichts“ (nur PCs).
// Reine Spiellogik ohne Oberfläche, damit sie testbar ist.

export const BA7_MAX = 6;
const MAX_STRESS = 10;
const d = (n, rng) => Math.floor(rng() * n) + 1;
const clampStress = (v) => Math.min(MAX_STRESS, Math.max(0, v));

export const ba7Default = () => ({
  pegel: 0, max: 0, intakes: 0, ritus: false, typ: null, typRoll: null, firstDone: false,
  klDue: '', ausreisserDue: false, panicDue: false, gewissheit: false, vorahnung: false, nachhall: false,
  questions: 0, wahnDue: false, last: null, log: [],
});

export const ba7Of = (c) => ({ ...ba7Default(), ...(c.ba7 || {}) });

// Körper: Pegel 1 → +1, Pegel 2–6 → +2 Würfel auf STR und AGI; Nachhall −1.
export const bodyBonus = (pegel) => (pegel >= 2 ? 2 : pegel === 1 ? 1 : 0);

export function ba7Mods(c, attr) {
  if (c?.type !== 'PC' || !c.ba7 || !['strength', 'agility'].includes(attr)) return [];
  const out = [];
  const b = bodyBonus(c.ba7.pegel || 0);
  if (b) out.push({ label: `BA-7 Pegel ${c.ba7.pegel}`, value: b, ba7: true });
  if (c.ba7.nachhall) out.push({ label: 'BA-7 Nachhall', value: -1, ba7: true });
  return out;
}

// ---------- Tabellen ----------

export const TYP_TABLE = [
  { max: 6, label: 'Taub', value: -2 },
  { max: 8, label: 'Dumpf', value: -1 },
  { max: 12, label: 'Normal', value: 0 },
  { max: 14, label: 'Offen', value: 1 },
  { max: 99, label: 'Seher', value: 2 },
];
export const typFromTotal = (t) => TYP_TABLE.find((x) => t <= x.max);
export const typLabel = (v) => TYP_TABLE.find((x) => x.value === v)?.label || '';

export const WAHN_TABLE = [
  { max: 4, key: 'klarheit', label: 'Klarheit', effect: 'Weite Pupillen, überscharfe Sinne. Nach einer Einnahme: Stress −1.' },
  { max: 6, key: 'rauschen', label: 'Rauschen', effect: 'Farben, Stimmen. Stress +1.' },
  { max: 8, key: 'trugbild', label: 'Trugbild', effect: 'Eine Halluzination, ohne Ansage als real beschrieben.' },
  { max: 10, key: 'gewissheit', label: 'Gewissheit', effect: 'Eine Wahnidee, verdeckt auf einem Zettel; wird ausgespielt, bis der Pegel 0 ist.' },
  { max: 12, key: 'entgrenzung', label: 'Entgrenzung', effect: 'Sofort ein Panikwurf.' },
  { max: 99, key: 'kontrollverlust', label: 'Kontrollverlust', effect: 'Sofort Wurf auf Kontrollverlust.' },
];
export const wahnFromTotal = (t) => WAHN_TABLE.find((x) => t <= x.max);

export const AUSREISSER = [
  { label: 'Vorahnung', effect: 'Ein automatischer Erfolg auf einen Wurf nach Wahl, solange der Pegel über 0 ist.' },
  { label: 'Gedehnte Zeit', effect: 'In der nächsten Kampfrunde oder Gefahr eine zusätzliche langsame Aktion.' },
  { label: 'Stille', effect: 'Stress −2.' },
  { label: 'Fremde Augen', effect: 'Ein paar Sekunden durch die Augen eines anderen sehen.' },
  { label: 'Nachbild', effect: 'Eine Szene, die sich in diesem Raum abgespielt hat.' },
  { label: 'Der Blick zurück', effect: 'Etwas im Hive bemerkt den Charakter. Stress +1, und der nächste Angriff eines Xenomorphs gilt ihm.' },
];

export const KONTROLLVERLUST = [
  { label: 'Fehlende Zeit', effect: (r) => `Der Charakter handelt ${r(3)} Runden lang und weiß nichts davon.` },
  { label: 'Krampf', effect: (r) => `${r(3)} Runden handlungsunfähig. Medical Aid beendet ihn früher.` },
  { label: 'Schwarze Augen', effect: (r) => `${r(6)} Runden blind. Nur das Zweite Gesicht funktioniert.` },
  { label: 'Fremder Mund', effect: () => 'Der Charakter spricht laut ein Geheimnis eines Anwesenden aus.' },
  { label: 'Der Feind', effect: () => 'Er hält jemanden für eine Bedrohung. Ein Angriff oder eine Anschuldigung, dann ist es vorbei. Command stoppt ihn vorher.' },
  { label: 'Der Ruf', effect: () => 'Er weiß, in welcher Richtung die Königin ist. Der nächste Angriff eines Xenomorphs gilt ihm.' },
];

// ---------- Aktionen (verändern den Charakter c direkt, geben einen Protokolleintrag zurück) ----------

function log(b, kind, text, extra = {}) {
  const entry = { kind, text, at: Date.now(), ...extra };
  b.last = entry;
  b.log = [entry, ...(b.log || [])].slice(0, 15);
  return entry;
}

// Pegel setzen inkl. Höchststand, „über 6“ und Nachhall beim Sturz auf 0.
export function setPegel(c, value, why = '') {
  const b = ba7Of(c);
  const before = b.pegel;
  let v = Math.max(0, value);
  const notes = [];
  if (v > BA7_MAX) {
    v = BA7_MAX;
    b.klDue = 'Pegel über 6';
    notes.push('Pegel über 6: bleibt 6, sofort Wurf auf Kontrollverlust.');
  }
  b.pegel = v;
  b.max = Math.max(b.max || 0, v);
  if (before > 0 && v === 0) {
    c.stress = clampStress((c.stress || 0) + 1);
    notes.push('Nachhall: Stress +1.');
    if (b.max >= 4) { b.nachhall = true; notes.push(`Höchststand ${b.max}: −1 Würfel auf STR und AGI bis zu einem Stretch Ruhe.`); }
    b.max = 0;
    b.gewissheit = false;
    b.vorahnung = false;
    b.questions = 0;
    b.wahnDue = false;
  }
  c.ba7 = b;
  return log(b, 'pegel', `${why || 'Pegel'}: ${before} → ${v}`, { notes });
}

export function addRoll(c, sides, rng = Math.random) {
  const r = d(sides, rng);
  return setPegel(c, ba7Of(c).pegel + r, `+W${sides} (${r})`);
}

// Abbau wie ein Supply Roll: Stresswürfel = Pegel, jede 1 senkt den Pegel um 1.
export function decay(c, rng = Math.random) {
  const b = ba7Of(c);
  const dice = Array.from({ length: Math.min(b.pegel, BA7_MAX) }, () => d(6, rng));
  const ones = dice.filter((x) => x === 1).length;
  const e = setPegel(c, b.pegel - ones, `Abbau [${dice.join(' ')}]`);
  e.dice = dice;
  return e;
}

export function setIntakes(c, n) {
  const b = ba7Of(c);
  const before = b.intakes;
  b.intakes = Math.max(0, n);
  const notes = [];
  if (b.intakes >= 3 && b.intakes > before) {
    b.klDue = `${b.intakes}. Einnahme in dieser Shift`;
    notes.push('Ab der dritten Einnahme pro Shift: Wurf auf Kontrollverlust.');
  }
  c.ba7 = b;
  return log(b, 'intake', `Einnahmen in dieser Shift: ${b.intakes}`, { notes });
}

export function rollTyp(c, rng = Math.random) {
  const b = ba7Of(c);
  const dice = [d(6, rng), d(6, rng), d(6, rng)];
  const mod = (c.attributes?.empathy || 0) - 3;
  const total = dice.reduce((s, x) => s + x, 0) + mod;
  const t = typFromTotal(total);
  b.typ = t.value;
  b.typRoll = { dice, mod, total };
  c.ba7 = b;
  return log(b, 'typ', `Veranlagung: 3W6 [${dice.join(' ')}] ${mod >= 0 ? '+' : '−'} ${Math.abs(mod)} (EMP − 3) = ${total} → ${t.label} (${t.value > 0 ? '+' : ''}${t.value})`);
}

// Modifikatoren des Wahnwurfs, transparent als Liste.
export function wahnMods(c) {
  const b = ba7Of(c);
  const mods = [{ label: 'Pegel', value: b.pegel }];
  mods.push({ label: `Typ${b.typ === null ? ' (noch nicht gewürfelt)' : ` ${typLabel(b.typ)}`}`, value: b.typ || 0 });
  if ((c.stress || 0) >= 3) mods.push({ label: 'Stress 3+', value: 1 });
  if (b.intakes > 1) mods.push({ label: `${b.intakes - 1} frühere Einnahme${b.intakes > 2 ? 'n' : ''} in dieser Shift`, value: b.intakes - 1 });
  if (b.ritus && (c.stress || 0) <= 2) mods.push({ label: 'im Ritus', value: -1 });
  return mods;
}

export function rollWahn(c, { gnaedig = false, frage = false } = {}, rng = Math.random) {
  const b = ba7Of(c);
  c.ba7 = b;
  const die = d(6, rng);
  const mods = wahnMods(c);
  const total = die + mods.reduce((s, m) => s + m.value, 0);
  let res = wahnFromTotal(total);
  const notes = [];
  if (gnaedig && WAHN_TABLE.indexOf(res) > 1) {
    res = WAHN_TABLE[1];
    notes.push('Erstes Mal aus dem Tropffläschchen: höchstens Rauschen.');
  }
  if (res.key === 'klarheit' && !frage) { c.stress = clampStress((c.stress || 0) - 1); notes.push('Stress −1 (Verlockung).'); }
  if (res.key === 'klarheit' && frage) notes.push('Nach einer Frage senkt Klarheit keinen Stress.');
  if (res.key === 'rauschen') { c.stress = clampStress((c.stress || 0) + 1); notes.push('Stress +1.'); }
  if (res.key === 'gewissheit') b.gewissheit = true;
  if (res.key === 'entgrenzung') b.panicDue = true;
  if (res.key === 'kontrollverlust') b.klDue = 'Wahnwurf 13+';
  if (die === 6) { b.ausreisserDue = true; notes.push('W6 zeigt 6: Ausreißer!'); }
  if (!frage) b.firstDone = true;
  if (frage) b.wahnDue = false;
  return log(b, 'wahn', `Wahnwurf: W6 ${die} + ${mods.map((m) => `${m.value >= 0 ? m.value : `(${m.value})`} ${m.label}`).join(' + ')} = ${total} → ${res.label}`,
    { die, total, result: res.key, label: res.label, effect: res.effect, notes, ausreisser: die === 6 });
}

export function rollAusreisser(c, rng = Math.random) {
  const b = ba7Of(c);
  const r = d(6, rng);
  const a = AUSREISSER[r - 1];
  if (r === 1) b.vorahnung = true;
  if (r === 3) c.stress = clampStress((c.stress || 0) - 2);
  if (r === 6) c.stress = clampStress((c.stress || 0) + 1);
  b.ausreisserDue = false;
  c.ba7 = b;
  return log(b, 'ausreisser', `Ausreißer: W6 ${r} → ${a.label}`, { label: a.label, effect: a.effect, roll: r });
}

export function rollKontrollverlust(c, rng = Math.random) {
  const b = ba7Of(c);
  const r = d(6, rng);
  const k = KONTROLLVERLUST[r - 1];
  const effect = k.effect((n) => d(n, rng));
  b.klDue = '';
  c.ba7 = b;
  return log(b, 'kv', `Kontrollverlust: W6 ${r} → ${k.label}`, { label: k.label, effect, roll: r });
}

// ---------- Zweites Gesicht ----------

export const SIGHT_TABLE = [
  'Nur Rauschen.',
  'Ein Gefühl („Er hat Angst vor dir.“).',
  'Ein Gedanke oder eine Erinnerung.',
  'Etwas, das man nicht wissen kann (Fernes, Kommendes).',
];

export const sightPool = (c) => {
  const b = ba7Of(c);
  return { base: Math.max(1, (c.attributes?.empathy || 0) + b.pegel + (b.typ || 0)), stress: c.stress || 0 };
};

// Die GM würfelt verdeckt: Empathy + Pegel + Typ, dazu die Stresswürfel. Kein Push.
export function rollSight(c, rng = Math.random) {
  const b = ba7Of(c);
  c.ba7 = b;
  const { base, stress } = sightPool(c);
  const dice = [
    ...Array.from({ length: base }, () => ({ type: 'base', value: d(6, rng) })),
    ...Array.from({ length: stress }, () => ({ type: 'stress', value: d(6, rng) })),
  ];
  const succ = dice.filter((x) => x.value === 6).length;
  const fals = dice.some((x) => x.type === 'stress' && x.value === 1);
  b.questions = (b.questions || 0) + 1;
  const notes = [];
  if (fals) notes.push(succ ? 'Ein Stresswürfel zeigt eine 1: Die Antwort ist FALSCH – eine Projektion der eigenen Angst oder Agenda, im selben Tonfall erzählt.' : 'Ein Stresswürfel zeigt eine 1: Die Angst färbt das Rauschen.');
  if (b.questions >= 2) { b.wahnDue = true; notes.push(`${b.questions}. Frage in dieser Wirkung: Nach der Antwort ein Wahnwurf (Klarheit senkt keinen Stress).`); }
  else notes.push('Die erste Frage pro Wirkung ist frei.');
  if (b.pegel >= 3) notes.push('Ab Pegel 3 darf die GM auch ungefragt Eindrücke zustecken.');
  return log(b, 'sight', `Zweites Gesicht (${b.questions}. Frage): ${base} Base + ${stress} Stress Dice → ${succ} Erfolg${succ === 1 ? '' : 'e'}${fals ? ', Stress-1' : ''}`,
    { label: `${Math.min(succ, 3)}${succ >= 3 ? '+' : ''} Erfolg${succ === 1 ? '' : 'e'}${fals ? ' · falsch' : ''}`, effect: SIGHT_TABLE[Math.min(succ, 3)], dice, notes, falsch: fals });
}

export function clearLog(c) {
  const b = ba7Of(c);
  b.log = [];
  b.last = null;
  c.ba7 = b;
  return null;
}

export function resetBa7(c) {
  c.ba7 = ba7Default();
  return null;
}
