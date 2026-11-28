// Aufruf: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findNpc, markRed } from '../js/npcmatch.js';

const npcs = [{ id: 1, name: 'Jienni' }, { id: 2, name: 'Kris Zukowski' }, { id: 3, name: 'Cedric Hale' }, { id: 4, name: 'Mei Lin' }, { id: 5, name: 'Emma' }];

test('NPC-Zuordnung über Namen', () => {
  assert.equal(findNpc('Jienni', npcs).id, 1);
  assert.equal(findNpc('kris zukowski', npcs).id, 2);
  assert.equal(findNpc('Cedric', npcs).id, 3);
  assert.equal(findNpc('Mei Lin', npcs).id, 4);
  assert.equal(findNpc('Emily Carter', npcs), undefined);
  assert.equal(findNpc('Emma', npcs, new Set([5])), undefined);
});

test('**Text** wird rot und fett', () => {
  assert.equal(markRed('Tief, **sanft**, ruhig'), 'Tief, <b class="mark-red">sanft</b>, ruhig');
});
