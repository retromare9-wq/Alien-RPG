// Reine Hilfsfunktionen für den NSC-Import (ohne Oberfläche, testbar).

const key = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const isTraitsDoc = (doc) => doc?.format === 'alien-rpg-npc-traits' && Array.isArray(doc.npcs);

// Passenden NPC suchen: gleicher Name, oder Vorname bzw. Namensanfang stimmt überein.
export function findNpc(name, npcs, taken = new Set()) {
  const k = key(name);
  const free = npcs.filter((c) => !taken.has(c.id));
  return free.find((c) => key(c.name) === k)
    || free.find((c) => key(c.name).startsWith(`${k} `) || k.startsWith(`${key(c.name)} `))
    || free.find((c) => key(c.name).split(' ')[0] === k.split(' ')[0] && k.split(' ').length === 1);
}

// **Text** wird fett und rot dargestellt (Markierungen aus den NSC-Tabellen).
export const markRed = (html) => html.replace(/\*\*(.+?)\*\*/g, '<b class="mark-red">$1</b>');
