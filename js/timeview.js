// Zeit-Reiter: Stretches per Knopfdruck zählen. Ein Stretch dauert D6+4 = 5–10 Minuten,
// eine Shift D6+4 = 5–10 Stunden. Ist die laufende Shift voll, wird sie gezählt.
import { esc, render, toast } from './app.js';

const KEY = 'alien-rpg-time-v1';
const HISTORY = 50;
const d6 = () => Math.floor(Math.random() * 6) + 1;
const rollShift = () => d6() + 4;

const fresh = () => ({ stretches: 0, minutes: 0, shifts: 0, shiftStart: 0, shiftLen: rollShift(), log: [], history: [] });

let state = null;
export function timeState() {
  if (!state) {
    try { state = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { state = fresh(); }
  }
  return state;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Speicher voll: Zähler läuft trotzdem weiter */ }
}

export const fmt = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
};

function snapshot() {
  const { history, ...rest } = state;
  state.history = [...history, JSON.stringify(rest)].slice(-HISTORY);
}

// Volle Shifts abschließen; gibt die Zahl neu erreichter Shifts zurück.
function closeShifts() {
  let reached = 0;
  while (state.minutes - state.shiftStart >= state.shiftLen * 60) {
    state.shiftStart += state.shiftLen * 60;
    state.shifts++;
    reached++;
    state.log.unshift({ kind: 'shift', text: `Shift ${state.shifts} vollendet (${state.shiftLen} h)`, at: state.minutes });
    state.shiftLen = rollShift();
  }
  return reached;
}

export function endStretch() {
  const s = timeState();
  snapshot();
  const d = d6() + 4;
  s.minutes += d;
  s.stretches++;
  s.log.unshift({ kind: 'stretch', text: `Stretch ${s.stretches}: +${d} min`, at: s.minutes });
  const reached = closeShifts();
  s.log = s.log.slice(0, 30);
  persist();
  navigator.vibrate?.(reached ? [100, 60, 100, 60, 200] : 40);
  toast(reached ? `Shift ${s.shifts} erreicht!` : `Stretch ${s.stretches} beendet: +${d} min`);
  s.flash = reached ? s.shifts : 0;
  render();
}

// Rest der laufenden Shift auf einmal vergehen lassen (z. B. Schlaf, lange Reparatur).
export function endShift() {
  const s = timeState();
  snapshot();
  s.minutes = s.shiftStart + s.shiftLen * 60;
  closeShifts();
  s.log = s.log.slice(0, 30);
  s.flash = s.shifts;
  persist();
  toast(`Shift ${s.shifts} beendet`);
  render();
}

export function undoTime() {
  const s = timeState();
  const last = s.history.pop();
  if (!last) return;
  state = { ...JSON.parse(last), history: s.history, flash: 0 };
  persist();
  toast('Rückgängig gemacht');
  render();
}

export function resetTime() {
  if (!confirm('Zeitzähler wirklich auf null setzen?')) return;
  state = fresh();
  persist();
  render();
}

export function timeView() {
  const s = timeState();
  const inShift = s.minutes - s.shiftStart;
  const pct = Math.min(100, Math.round((inShift / (s.shiftLen * 60)) * 100));
  const flash = s.flash;
  s.flash = 0;
  const log = s.log.map((e) => `<li class="tl-${e.kind}"><span>${esc(e.text)}</span><small>${fmt(e.at)}</small></li>`).join('');
  return `
    ${flash ? `<div class="card time-flash">Shift ${flash} erreicht</div>` : ''}
    <div class="card time-main">
      <div class="time-big"><small>Stretch</small><b>${s.stretches}</b></div>
      <div class="time-big"><small>Shifts</small><b>${s.shifts}</b></div>
      <div class="time-big"><small>Gesamtzeit</small><b class="time-total">${fmt(s.minutes)}</b></div>
    </div>
    <div class="card">
      <div class="time-shift-head"><span>Shift ${s.shifts + 1} läuft</span><span>${fmt(inShift)} von ${s.shiftLen} h</span></div>
      <div class="meter time-meter"><div style="width:${pct}%"></div></div>
    </div>
    <button class="btn btn-primary wide time-end" data-act="time-stretch">Stretch beenden ▸</button>
    <div class="form-actions">
      <button class="btn" data-act="time-shift">Rest der Shift vergehen lassen</button>
      <button class="btn" data-act="time-undo" ${s.history.length ? '' : 'disabled'}>↶ Rückgängig</button>
    </div>
    <div class="card time-remind">
      <h4>Nach jedem Stretch</h4>
      <ul>
        <li>Air-Supply-Roll für alle in Raumanzügen</li>
        <li>Panik endet (wenn nicht vorher beendet)</li>
        <li>Ruhe am sicheren Ort: Stress −1, Health +1</li>
        <li>NPCs und Xenomorphs ziehen (Stealth Mode), Countdowns prüfen</li>
      </ul>
    </div>
    ${log ? `<div class="card"><h4>Verlauf</h4><ul class="time-log">${log}</ul></div>` : ''}
    <button class="btn btn-danger wide" data-act="time-reset">Zähler zurücksetzen</button>
    <p class="hint">Ein Stretch dauert 5–10 Minuten (D6+4), eine Shift 5–10 Stunden (D6+4). Jede neue Shift bekommt ihre eigene Länge; ist sie voll, wird sie gezählt.</p>`;
}
