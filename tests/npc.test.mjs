// Aufruf: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPC_TEMPLATES } from '../js/data/npc-templates.js';
import { CATALOG } from '../js/data/equipment.js';
import { SKILLS } from '../js/rules.js';

const FREE = ['Handcuffs', 'Toy or doll', 'Penlight', 'Voice recorder'];

test('NPC-Vorlagen: 25 Einträge mit gültigen Werten', () => {
  assert.equal(NPC_TEMPLATES.length, 25);
  const keys = SKILLS.map((s) => s.key);
  for (const t of NPC_TEMPLATES) {
    assert.equal(t.a.length, 4, t.name);
    assert.ok(t.h > 0, t.name);
    for (const k of Object.keys(t.skills)) assert.ok(keys.includes(k), `${t.name}: ${k}`);
  }
});

test('NPC-Vorlagen: Gear verweist auf Katalog-Items oder ist bewusst freier Text', () => {
  const names = CATALOG.map((i) => i.name);
  for (const t of NPC_TEMPLATES) {
    for (const g of t.gear) {
      const ref = Array.isArray(g) ? g[0] : g;
      assert.ok(names.includes(ref) || FREE.includes(ref), `${t.name}: ${ref}`);
    }
  }
});
