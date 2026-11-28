// Freier Würfel: beliebige Würfel (2–100 Augen), Anzahl und zusätzliche Stress Dice.
import { esc, ui, saveUi } from './app.js';

const $dlg = () => document.getElementById('pick-dialog');
const QUICK = [2, 3, 4, 6, 8, 10, 12, 20, 100];
const clampN = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));
let history = []; // nur für diese Sitzung

const cfg = () => {
  ui.free = { sides: 6, count: 1, stress: 0, ...(ui.free || {}) };
  return ui.free;
};

function dieHtml(v, { stress = false, d6 = false } = {}) {
  const succ = (stress || d6) && v === 6;
  const hug = stress && v === 1;
  const cls = ['die', stress ? 'stress' : 'base', succ ? 'success' : '', hug ? 'bane' : '', 'anim'].join(' ');
  return `<span class="${cls}">${succ ? '✦' : hug ? '☣' : v}</span>`;
}

function resultHtml(r) {
  const d6 = r.sides === 6;
  const succ = (d6 ? r.base.filter((v) => v === 6).length : 0) + r.stress.filter((v) => v === 6).length;
  const hugs = r.stress.filter((v) => v === 1).length;
  const sum = r.base.reduce((s, v) => s + v, 0);
  return `<div class="free-res">
    <div class="free-label">${r.base.length ? `${r.base.length}W${r.sides}` : ''}${r.base.length && r.stress.length ? ' + ' : ''}${r.stress.length ? `${r.stress.length} Stress` : ''}</div>
    <div class="dice">${r.base.map((v) => dieHtml(v, { d6 })).join('')}${r.stress.map((v) => dieHtml(v, { stress: true })).join('')}</div>
    <div class="free-sum">
      ${r.base.length ? `<span>Summe <b>${sum}</b></span>` : ''}
      ${d6 || r.stress.length ? `<span>✦ <b>${succ}</b></span>` : ''}
      ${r.stress.length ? `<span class="${hugs ? 'bane-text' : ''}">☣ <b>${hugs}</b></span>` : ''}
    </div>
  </div>`;
}

function body() {
  const c = cfg();
  const step = (key, v, min, max, label) => `
    <div class="free-step">
      <span class="stepper-label">${label}</span>
      <span class="stepper compact">
        <button class="btn-round" data-act="free-set" data-key="${key}" data-v="${v - 1}" ${v <= min ? 'disabled' : ''} aria-label="${label} −1">−</button>
        <span class="stepper-value">${v}</span>
        <button class="btn-round" data-act="free-set" data-key="${key}" data-v="${v + 1}" ${v >= max ? 'disabled' : ''} aria-label="${label} +1">+</button>
      </span>
    </div>`;
  return `<div class="dlg">
    <div class="dlg-head"><h3>🎲 Freier Würfel</h3><button class="icon-btn" data-act="pick-close" aria-label="Schließen">✕</button></div>
    <div class="free-quick">${QUICK.map((n) => `<button class="seg ${c.sides === n ? 'active' : ''}" data-act="free-set" data-key="sides" data-v="${n}">W${n}</button>`).join('')}</div>
    <label class="field num free-sides"><span>Augen (2–100)</span><input type="number" inputmode="numeric" min="2" max="100" value="${c.sides}" data-free-sides></label>
    <div class="free-steps">
      ${step('count', c.count, 0, 30, `Anzahl W${c.sides}`)}
      ${step('stress', c.stress, 0, 10, 'Stress Dice')}
    </div>
    <button class="btn btn-primary wide" data-act="free-roll" ${c.count + c.stress ? '' : 'disabled'}>Würfeln</button>
    <div id="free-out">${history.map(resultHtml).join('')}</div>
    ${history.length ? '<button class="btn btn-small free-clear" data-act="free-clear">Verlauf leeren</button>' : ''}
    <p class="hint">Stress Dice sind W6: ✦ = Success (6), ☣ = Facehugger (1). Bei W6 zählen auch normale 6er als ✦.</p>
  </div>`;
}

export function openFree() {
  $dlg().innerHTML = body();
  if (!$dlg().open) $dlg().showModal();
}

export function freeAction(act, el) {
  const c = cfg();
  if (act === 'free-set') {
    const k = el.dataset.key;
    c[k] = k === 'sides' ? clampN(el.dataset.v, 2, 100) : clampN(el.dataset.v, 0, k === 'count' ? 30 : 10);
    saveUi();
    openFree();
    return true;
  }
  if (act === 'free-clear') {
    history = [];
    openFree();
    return true;
  }
  if (act === 'free-roll') {
    const roll = (n, s) => Array.from({ length: n }, () => Math.floor(Math.random() * s) + 1);
    history = [{ sides: c.sides, base: roll(c.count, c.sides), stress: roll(c.stress, 6) }, ...history].slice(0, 5);
    navigator.vibrate?.(30);
    openFree();
    return true;
  }
  return false;
}

export function freeChange(el) {
  if (el.dataset.freeSides === undefined) return false;
  cfg().sides = clampN(el.value, 2, 100);
  saveUi();
  openFree();
  return true;
}

