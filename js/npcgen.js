// NPC-Generator: Vorlage wählen, Name und Alter vergeben, NPC mit fertigem Bogen anlegen.
import { NPC_TEMPLATES } from './data/npc-templates.js';
import { ATTRIBUTES, SKILLS, deriveHealth } from './rules.js';
import * as store from './store.js';
import { esc, ui, saveUi, render, toast } from './app.js';
import { fillWeapon, fillArmor, fillGear } from './catalog.js';

const byName = (n) => NPC_TEMPLATES.find((t) => t.name === n);
const skillText = (t) => SKILLS.filter((s) => t.skills[s.key]).map((s) => `${s.label} ${t.skills[s.key]}`).join(', ');
const gearName = (g) => (Array.isArray(g) ? g[1] : g);

export function npcGenView() {
  const t = byName(ui.npcTemplate) || NPC_TEMPLATES[0];
  const opts = NPC_TEMPLATES.map((x) => `<option ${x === t ? 'selected' : ''}>${esc(x.name)}</option>`).join('');
  const attrs = ATTRIBUTES.map((a, i) => `<div class="gen-attr"><span>${a.label}</span><b>${t.a[i]}</b></div>`).join('');
  const gear = [...t.gear.map(gearName), t.cash].filter(Boolean);
  return `
    <form id="npc-gen" autocomplete="off">
      <div class="card form-sec">
        <label class="field"><span>Vorlage (Regelbuch S. 258–259)</span>
          <select name="template" data-npc-template>${opts}</select>
        </label>
        <button type="button" class="btn wide" data-act="npc-random">🎲 Zufällige Vorlage</button>
      </div>
      <div class="card gen-preview">
        <h3>${esc(t.name)}</h3>
        <div class="gen-attrs">${attrs}<div class="gen-attr"><span>Health</span><b>${t.h}</b></div></div>
        <dl class="kv kv-stack">
          <dt>Skills</dt><dd>${esc(skillText(t)) || '—'}</dd>
          <dt>Talent</dt><dd>${esc(t.talent) || '—'}</dd>
          <dt>Gear</dt><dd>${esc(gear.join(', ')) || '—'}</dd>
        </dl>
      </div>
      <div class="card form-sec">
        <div class="field-row">
          <label class="field"><span>Name</span><input name="name" required placeholder="z. B. Dana Holt"></label>
          <label class="field num"><span>Alter</span><input name="age" inputmode="numeric" placeholder="z. B. 42"></label>
        </div>
        <button type="submit" class="btn btn-primary wide">NPC anlegen</button>
      </div>
      <p class="hint">Der NPC bekommt einen normalen Bogen mit den Werten der Vorlage. Alles lässt sich danach wie gewohnt bearbeiten. Gear aus der Equipment-Liste wird mit allen Werten übernommen.</p>
    </form>`;
}

export function pickTemplate(name) {
  ui.npcTemplate = name;
  saveUi();
  render();
}

export function randomTemplate() {
  pickTemplate(NPC_TEMPLATES[Math.floor(Math.random() * NPC_TEMPLATES.length)].name);
}

export function buildNpc(t, name, age) {
  const c = store.newCharacter('NPC');
  c.name = name;
  c.age = age;
  c.career = t.name;
  ATTRIBUTES.forEach((a, i) => { c.attributes[a.key] = t.a[i]; });
  for (const s of SKILLS) c.skills[s.key] = t.skills[s.key] || 0;
  c.health = { current: t.h, max: t.h };
  c.auto.health = deriveHealth(c.attributes) === t.h;
  c.talents = t.talent;
  c.cash = t.cash || '';
  const catalog = store.equipment();
  let w = 0;
  let g = 0;
  for (const entry of t.gear) {
    const [ref, label] = Array.isArray(entry) ? entry : [entry, entry];
    const it = catalog.find((x) => x.name.toLowerCase() === ref.toLowerCase());
    if (it?.kind === 'weapon') {
      if (w >= c.weapons.length) c.weapons.push(store.blankWeapon());
      Object.assign(c.weapons[w++], fillWeapon(it), { name: label });
    } else if (it?.kind === 'armor' && !c.armor.name) {
      Object.assign(c.armor, fillArmor(it));
    } else {
      if (g >= c.gear.length) c.gear.push(store.blankGear());
      Object.assign(c.gear[g++], it ? fillGear(it) : {}, { name: label });
    }
  }
  return c;
}

export function createFromForm(form) {
  const t = byName(form.elements.template.value);
  const name = form.elements.name.value.trim();
  if (!t || !name) return;
  const c = store.save(buildNpc(t, name, form.elements.age.value.trim()));
  toast(`${name} angelegt`);
  location.hash = `#/c/${c.id}`;
}
