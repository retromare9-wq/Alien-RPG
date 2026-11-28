// Aufruf: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ba7Mods, bodyBonus, setPegel, setIntakes, rollTyp, rollWahn, wahnMods, rollAusreisser, decay, typFromTotal,
} from '../js/ba7rules.js';
import { rollModifiers, strongestRolls } from '../js/rules.js';

const fixed = (...v) => { let i = 0; return () => (v[i++ % v.length] - 1) / 6 + 0.01; };
const pc = (over = {}) => ({ type: 'PC', stress: 0, attributes: { strength: 3, agility: 3, wits: 3, empathy: 4 }, skills: {}, responses: {}, ...over });

test('Körperbonus: Pegel 1 → +1, 2–6 → +2, nur STR/AGI, nur PCs, sichtbar als Modifikator', () => {
  assert.deepEqual([0, 1, 2, 6].map(bodyBonus), [0, 1, 2, 2]);
  const c = pc({ ba7: { pegel: 3 } });
  assert.deepEqual(ba7Mods(c, 'strength').map((m) => m.value), [2]);
  assert.deepEqual(ba7Mods(c, 'wits'), []);
  assert.deepEqual(ba7Mods({ ...c, type: 'NPC' }, 'strength'), []);
  assert.equal(rollModifiers(c, 'agility')[0].label, 'BA-7 Pegel 3');
});

test('Pegel: über 6 bleibt 6 und Kontrollverlust fällig; Sturz auf 0 = Nachhall', () => {
  const c = pc({ stress: 1 });
  setPegel(c, 8);
  assert.equal(c.ba7.pegel, 6);
  assert.ok(c.ba7.klDue);
  setPegel(c, 0);
  assert.equal(c.stress, 2);
  assert.equal(c.ba7.nachhall, true);
  assert.deepEqual(ba7Mods(c, 'strength').map((m) => m.value), [-1]);
  const d = pc();
  setPegel(d, 2); setPegel(d, 0);
  assert.equal(d.stress, 1);
  assert.equal(d.ba7.nachhall, false);
});

test('Abbau: jede 1 senkt den Pegel', () => {
  const c = pc();
  setPegel(c, 3);
  decay(c, fixed(1, 4, 1));
  assert.equal(c.ba7.pegel, 1);
});

test('Dritte Einnahme pro Shift macht Kontrollverlust fällig', () => {
  const c = pc();
  setIntakes(c, 2);
  assert.equal(c.ba7.klDue, '');
  setIntakes(c, 3);
  assert.ok(c.ba7.klDue);
});

test('Typ: 3W6 + (EMP − 3) nach Tabelle', () => {
  assert.equal(typFromTotal(6).value, -2);
  assert.equal(typFromTotal(13).value, 1);
  assert.equal(typFromTotal(15).value, 2);
  const c = pc();
  rollTyp(c, fixed(5, 5, 4)); // 14 + 1 = 15 → Seher
  assert.equal(c.ba7.typ, 2);
});

test('Wahnwurf: Modifikatoren, Ritus nur bei Stress ≤ 2, Ausreißer bei 6', () => {
  const c = pc({ stress: 3, ba7: { pegel: 2, typ: 1, intakes: 2, ritus: true } });
  assert.deepEqual(wahnMods(c).map((m) => m.value), [2, 1, 1, 1]); // kein Ritus (Stress 3)
  const r = rollWahn(c, {}, fixed(6));
  assert.equal(r.total, 11);
  assert.equal(r.result, 'entgrenzung');
  assert.equal(c.ba7.ausreisserDue, true);
  assert.equal(c.ba7.panicDue, true);
  const k = pc({ stress: 2, ba7: { pegel: 2, typ: 0, intakes: 1, ritus: true } });
  const r2 = rollWahn(k, {}, fixed(2)); // 2 + 2 + 0 − 1 = 3 → Klarheit, Stress −1
  assert.equal(r2.result, 'klarheit');
  assert.equal(k.stress, 1);
  const g = pc({ ba7: { pegel: 6, typ: 2, intakes: 1 } });
  assert.equal(rollWahn(g, { gnaedig: true }, fixed(5)).result, 'rauschen');
  assert.equal(g.stress, 1);
});

test('Ausreißer 3: Stress −2; strongestRolls rechnet BA-7 ein', () => {
  const c = pc({ stress: 3 });
  rollAusreisser(c, fixed(3));
  assert.equal(c.stress, 1);
  const s = pc({ attributes: { strength: 4, agility: 2, wits: 2, empathy: 2 }, ba7: { pegel: 2 } });
  assert.equal(strongestRolls(s, 1)[0].dice, 6);
});

import { rollSight, resetBa7, clearLog, sightPool } from '../js/ba7rules.js';

test('Zweites Gesicht: Pool, falsche Antwort, ab der 2. Frage Wahnwurf fällig; Zurücksetzen', () => {
  const c = pc({ stress: 1, ba7: { pegel: 2, typ: 1 } });
  assert.deepEqual(sightPool(c), { base: 7, stress: 1 });
  const r = rollSight(c, fixed(6, 6, 2, 2, 2, 2, 2, 1));
  assert.equal(r.dice.filter((x) => x.value === 6).length, 2);
  assert.equal(r.falsch, true);
  assert.equal(c.ba7.wahnDue, false);
  rollSight(c, fixed(2));
  assert.equal(c.ba7.wahnDue, true);
  rollWahn(c, { frage: true }, fixed(1));
  assert.equal(c.ba7.wahnDue, false);
  clearLog(c);
  assert.equal(c.ba7.log.length, 0);
  resetBa7(c);
  assert.equal(c.ba7.pegel, 0);
  assert.equal(c.ba7.typ, null);
  assert.equal(c.ba7.questions, 0);
});
