// Aufruf: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeRooms, sameRooms, touchFields } from '../js/sync.js';

test('Abgleich: je Feld gewinnt die neuere Änderung', () => {
  const base = { id: 'a', name: 'Labor', smell: '', sound: '' };
  const editor = touchFields(base, { ...base, smell: 'Kaffee' }, 100);
  const phone = touchFields(base, { ...base, sound: 'Piepen' }, 200);
  const m = mergeRooms([phone], [editor])[0];
  assert.equal(m.smell, 'Kaffee');
  assert.equal(m.sound, 'Piepen');
  assert.equal(m.updatedAt, 200);
  const later = touchFields(editor, { ...editor, smell: 'Ozon' }, 300);
  assert.equal(mergeRooms([m], [later])[0].smell, 'Ozon');
});

test('Abgleich: neue Räume von beiden Seiten bleiben erhalten', () => {
  const m = mergeRooms([{ id: 'a', updatedAt: 1 }], [{ id: 'b', updatedAt: 2 }]);
  assert.deepEqual(m.map((r) => r.id).sort(), ['a', 'b']);
});

test('Abgleich: Löschungen setzen sich durch, wenn sie neuer sind', () => {
  const m = mergeRooms([{ id: 'a', deleted: true, updatedAt: 7 }], [{ id: 'a', name: 'A', updatedAt: 6 }]);
  assert.equal(m[0].deleted, true);
  const n = mergeRooms([{ id: 'a', deleted: true, updatedAt: 5 }], [{ id: 'a', name: 'A neu', updatedAt: 6 }]);
  assert.equal(n[0].name, 'A neu');
});

test('Vergleich unabhängig von der Reihenfolge', () => {
  assert.ok(sameRooms([{ id: 'b' }, { id: 'a' }], [{ id: 'a' }, { id: 'b' }]));
  assert.ok(!sameRooms([{ id: 'a', x: 1 }], [{ id: 'a', x: 2 }]));
});
