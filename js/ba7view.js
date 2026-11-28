// BA-7-Bildschirm eines PCs (Hausregel „Compound BA-7“).
import * as store from './store.js';
import { esc, render, toast } from './app.js';
import {
  ba7Of, bodyBonus, typLabel, wahnMods, setPegel, addRoll, decay, setIntakes, rollTyp, rollWahn,
  rollAusreisser, rollKontrollverlust, WAHN_TABLE, AUSREISSER, KONTROLLVERLUST, TYP_TABLE,
} from './ba7rules.js';

const opts = { gnaedig: null, frage: false }; // Bildschirm-Optionen, nicht gespeichert
const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '±0');

// Kurzfassung für Bogen und Übersicht.
export function ba7Summary(c) {
  if (c.type !== 'PC') return '';
  const b = ba7Of(c);
  const bits = [];
  if (b.pegel > 0) bits.push(`Pegel ${b.pegel} · STR/AGI +${bodyBonus(b.pegel)}`);
  if (b.nachhall) bits.push('Nachhall: STR/AGI −1');
  if (b.klDue) bits.push('⚠ Kontrollverlust fällig');
  if (b.ausreisserDue) bits.push('⚠ Ausreißer');
  if (b.panicDue) bits.push('⚠ Panikwurf');
  return `<a class="btn btn-small ba7-btn ${bits.length ? 'on' : ''}" href="#/ba7/${c.id}">BA7</a>${bits.length ? `<span class="ba7-sum">${bits.map(esc).join(' · ')}</span>` : ''}`;
}

const stepper = (act, value, label, id, extra = '') => `
  <div class="ba7-step">
    <span class="stepper-label">${label}</span>
    <span class="stepper compact">
      <button class="btn-round" data-act="${act}" data-id="${id}" data-d="-1" aria-label="${label} −1">−</button>
      <span class="stepper-value">${value}</span>
      <button class="btn-round" data-act="${act}" data-id="${id}" data-d="1" aria-label="${label} +1">+</button>
    </span>
    ${extra}
  </div>`;

function resultCard(e) {
  if (!e || !['wahn', 'ausreisser', 'kv', 'typ'].includes(e.kind)) return '';
  const bad = e.kind === 'kv' || ['entgrenzung', 'kontrollverlust', 'gewissheit'].includes(e.result) || (e.kind === 'ausreisser' && e.roll === 6);
  return `<div class="card ba7-result ${bad ? 'bad' : ''} ${e.ausreisser ? 'outlier' : ''}">
    <div class="ba7-res-text">${esc(e.text)}</div>
    ${e.label ? `<h3>${esc(e.label)}</h3>` : ''}
    ${e.effect ? `<p>${esc(e.effect)}</p>` : ''}
    ${(e.notes || []).map((n) => `<p class="${/Ausreißer/.test(n) ? 'ba7-red' : 'hint'}">${esc(n)}</p>`).join('')}
  </div>`;
}

export function ba7View(id) {
  const c = store.get(id);
  if (!c || c.type !== 'PC') return '<p class="empty">BA-7 gibt es nur für PCs.</p>';
  const b = ba7Of(c);
  if (opts.gnaedig === null || opts.for !== id) { opts.gnaedig = !b.firstDone; opts.frage = false; opts.for = id; }
  const mods = wahnMods(c);
  const modSum = mods.reduce((s, m) => s + m.value, 0);
  const ritusOff = b.ritus && c.stress > 2;
  const alerts = [
    b.klDue ? `<div class="ba7-alert">⚠ Kontrollverlust fällig (${esc(b.klDue)}) <button class="btn btn-small" data-act="ba7-kv" data-id="${id}">Jetzt würfeln</button></div>` : '',
    b.ausreisserDue ? `<div class="ba7-alert">⚠ Ausreißer: Der W6 des Wahnwurfs zeigte eine 6 <button class="btn btn-small" data-act="ba7-aus" data-id="${id}">Jetzt würfeln</button></div>` : '',
    b.panicDue ? `<div class="ba7-alert">⚠ Entgrenzung: sofort Panikwurf <button class="btn btn-small" data-act="ba7-panic" data-id="${id}">Panic Roll</button></div>` : '',
  ].join('');
  const states = [
    b.gewissheit ? 'Gewissheit aktiv (bis Pegel 0)' : '',
    b.vorahnung ? 'Vorahnung: 1 automatischer Erfolg (solange Pegel > 0)' : '',
    b.nachhall ? 'Nachhall: −1 Würfel auf STR und AGI' : '',
  ].filter(Boolean);
  const body = bodyBonus(b.pegel);
  const log = (b.log || []).slice(0, 10).map((e) => `<li>${esc(e.text)}</li>`).join('');

  return `
    <div class="sheet-head ba7-head">
      <div class="sheet-title"><h2>${esc(c.name || 'Ohne Namen')} <span class="ba7-tag">BA-7</span></h2>
        <div class="li-sub">Stress ${c.stress} · Empathy ${c.attributes.empathy}</div></div>
      <a class="btn btn-small" href="#/c/${id}">Zum Bogen</a>
    </div>
    ${alerts}
    <div class="card">
      <label class="check"><input type="checkbox" data-ba7-ritus="${id}" ${b.ritus ? 'checked' : ''}>
        <span><b>im Ritus</b><small>Ruhig (Stress höchstens 2) und mit jemandem, der führt: −1 auf den Wahnwurf.${ritusOff ? ' <b class="ba7-red">Gilt gerade nicht: Stress über 2.</b>' : ''}</small></span></label>
    </div>
    <div class="card ba7-grid">
      ${stepper('ba7-pegel', b.pegel, 'Pegel (0–6)', id, `
        <div class="ba7-dice">
          <button class="btn btn-small" data-act="ba7-add" data-id="${id}" data-n="6">+W6</button>
          <button class="btn btn-small" data-act="ba7-add" data-id="${id}" data-n="3">+W3</button>
          <button class="btn btn-small" data-act="ba7-decay" data-id="${id}" ${b.pegel ? '' : 'disabled'}>Abbau</button>
        </div>
        <div class="meter ba7-meter"><div style="width:${(b.pegel / 6) * 100}%"></div></div>`)}
      ${stepper('ba7-intake', b.intakes, 'Einnahmen / Shift', id, `<button class="btn btn-small" data-act="ba7-newshift" data-id="${id}" ${b.intakes ? '' : 'disabled'}>Neue Shift</button>`)}
    </div>
    <div class="card ba7-body">
      <span>Körper: <b class="${body ? 'ba7-plus' : ''}">STR/AGI ${body ? `+${body}` : '±0'}</b>${b.nachhall ? ' <b class="ba7-red">−1 Nachhall</b>' : ''}</span>
      <small class="hint">Pegel 1: +1 Würfel, Pegel 2–6: +2 Würfel. Wird auf dem Bogen und beim Würfeln lila angezeigt.</small>
      ${b.max ? `<small class="hint">Höchststand dieser Wirkung: ${b.max}${b.max >= 4 ? ' (Nachhall −1 bei Pegel 0)' : ''}</small>` : ''}
      ${states.length ? `<div class="chips">${states.map((s) => `<span class="chip chip-ba7">${esc(s)}</span>`).join('')}</div>` : ''}
      ${b.nachhall ? `<button class="btn btn-small" data-act="ba7-rest" data-id="${id}">Stretch Ruhe: Nachhall beenden</button>` : ''}
    </div>
    <div class="card">
      <div class="ba7-row"><span>Typ / Veranlagung: <b>${b.typ === null ? '—' : `${typLabel(b.typ)} ${signed(b.typ)}`}</b></span>
        <button class="btn btn-small" data-act="ba7-typ" data-id="${id}">Typ</button></div>
      ${b.typRoll ? `<small class="hint">3W6 [${b.typRoll.dice.join(' ')}] ${signed(b.typRoll.mod)} (EMP − 3) = ${b.typRoll.total}</small>` : '<small class="hint">3W6 + (Empathy − 3), verdeckt beim ersten Mal.</small>'}
    </div>
    <div class="card">
      <div class="ba7-row"><b>Wahnwurf</b><span class="ba7-formula">W6 ${modSum >= 0 ? '+' : '−'} ${Math.abs(modSum)}</span></div>
      <ul class="ba7-mods">${mods.map((m) => `<li><span>${esc(m.label)}</span><b class="${m.value > 0 ? 'neg' : m.value < 0 ? 'pos' : ''}">${signed(m.value)}</b></li>`).join('')}</ul>
      <label class="check"><input type="checkbox" data-ba7-opt="gnaedig" ${opts.gnaedig ? 'checked' : ''}><span><b>Erstes Mal aus dem Tropffläschchen</b><small>Ergebnis höchstens Rauschen (nicht bei Ampulle oder Schlucken).</small></span></label>
      <label class="check"><input type="checkbox" data-ba7-opt="frage" ${opts.frage ? 'checked' : ''}><span><b>Nach einer Frage (Zweites Gesicht)</b><small>Klarheit senkt dann keinen Stress.</small></span></label>
      <button class="btn btn-primary wide" data-act="ba7-wahn" data-id="${id}">Wahn</button>
    </div>
    ${resultCard(b.last)}
    <div class="ba7-actions">
      <button class="btn ${b.ausreisserDue ? 'btn-danger' : ''}" data-act="ba7-aus" data-id="${id}">Ausreißer</button>
      <button class="btn ${b.klDue ? 'btn-danger' : ''}" data-act="ba7-kv" data-id="${id}">Kontrollverlust</button>
    </div>
    ${b.pegel ? `<div class="card"><b>Zweites Gesicht</b><p class="hint">Langsame Aktion, ab Pegel 1. Die GM würfelt verdeckt Empathy + Pegel + Typ = <b>${Math.max(1, c.attributes.empathy + b.pegel + (b.typ || 0))} Base Dice</b> plus ${c.stress} Stress Dice. 0: Rauschen · 1: Gefühl · 2: Gedanke/Erinnerung · 3+: Unwissbares. Eine 1 auf einem Stresswürfel: Die Antwort ist falsch. Ab der zweiten Frage je ein Wahnwurf.</p></div>` : ''}
    ${log ? `<div class="card"><h4>Verlauf</h4><ul class="time-log ba7-log">${log}</ul></div>` : ''}
    <details class="card ba7-ref"><summary>Tabellen</summary>
      <h4>Typ (3W6 + EMP − 3)</h4><p>${TYP_TABLE.map((t, i) => `${i ? `${TYP_TABLE[i - 1].max + 1}${t.max < 99 ? `–${t.max}` : '+'}` : `bis ${t.max}`}: ${t.label} ${signed(t.value)}`).join(' · ')}</p>
      <h4>Wahnwurf</h4><p>${WAHN_TABLE.map((w, i) => `<b>${i ? `${WAHN_TABLE[i - 1].max + 1}${w.max < 99 ? `–${w.max}` : '+'}` : `bis ${w.max}`} ${w.label}</b>: ${esc(w.effect)}`).join('<br>')}</p>
      <h4>Ausreißer (W6)</h4><p>${AUSREISSER.map((a, i) => `<b>${i + 1} ${a.label}</b>: ${esc(a.effect)}`).join('<br>')}</p>
      <h4>Kontrollverlust (W6)</h4><p>${KONTROLLVERLUST.map((k, i) => `<b>${i + 1} ${k.label}</b>: ${esc(k.effect(() => (i === 2 ? 'W6' : 'W3')))}`).join('<br>')}</p>
      <p class="hint">Fällig bei Pegel über 6, Wahnwurf 13+ und ab der dritten Einnahme pro Shift. Nachhall bei Pegel 0: Stress +1; Höchststand 4+: −1 STR/AGI bis Stretch Ruhe. Ritus: ein Tropfen je Auge (Pegel +2), einmal pro Shift, nur ruhig und begleitet.</p>
    </details>`;
}

function apply(id, fn) {
  let entry = null;
  store.update(id, (c) => { entry = fn(c); });
  (entry?.notes || []).forEach((n, i) => setTimeout(() => toast(n), i * 1600));
  render();
  return entry;
}

export function ba7Action(act, el, quickPanic) {
  const id = el.dataset.id;
  const c = store.get(id);
  if (!c) return false;
  const b = ba7Of(c);
  switch (act) {
    case 'ba7-pegel': apply(id, (x) => setPegel(x, b.pegel + Number(el.dataset.d), el.dataset.d > 0 ? '+1 Tropfen' : 'Pegel −1')); break;
    case 'ba7-add': apply(id, (x) => addRoll(x, Number(el.dataset.n))); break;
    case 'ba7-decay': apply(id, (x) => decay(x)); break;
    case 'ba7-intake': apply(id, (x) => setIntakes(x, b.intakes + Number(el.dataset.d))); break;
    case 'ba7-newshift': apply(id, (x) => setIntakes(x, 0)); break;
    case 'ba7-typ':
      if (b.typ !== null && !confirm('Veranlagung neu würfeln? Der bisherige Typ wird ersetzt.')) return true;
      apply(id, (x) => rollTyp(x));
      break;
    case 'ba7-wahn': {
      apply(id, (x) => rollWahn(x, { gnaedig: opts.gnaedig, frage: opts.frage }));
      opts.gnaedig = false;
      render();
      navigator.vibrate?.(60);
      break;
    }
    case 'ba7-aus': apply(id, (x) => rollAusreisser(x)); break;
    case 'ba7-kv': apply(id, (x) => rollKontrollverlust(x)); navigator.vibrate?.([100, 50, 100]); break;
    case 'ba7-rest': apply(id, (x) => { x.ba7 = { ...ba7Of(x), nachhall: false }; return null; }); toast('Nachhall beendet'); break;
    case 'ba7-panic':
      store.update(id, (x) => { x.ba7 = { ...ba7Of(x), panicDue: false }; });
      quickPanic(id);
      location.hash = `#/overview`;
      toast('Panic Roll: Ergebnis in der Übersicht');
      break;
    default: return false;
  }
  return true;
}

export function ba7Change(el) {
  if (el.dataset.ba7Ritus) {
    store.update(el.dataset.ba7Ritus, (x) => { x.ba7 = { ...ba7Of(x), ritus: el.checked }; });
    render();
    return true;
  }
  if (el.dataset.ba7Opt) {
    opts[el.dataset.ba7Opt] = el.checked;
    return true;
  }
  return false;
}
