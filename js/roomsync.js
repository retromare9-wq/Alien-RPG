// Abgleich der Ortsliste mit dem Karten-Editor über GitHub (siehe sync.js).
import { createRoomSync, syncSettings } from './sync.js';
import * as store from './store.js';
import { esc, render, toast } from './app.js';

const onListView = () => /^#\/(locations|loc\/)/.test(location.hash);

export const roomSync = createRoomSync({
  load: store.allLocationsRaw,
  save: store.replaceLocationsRaw,
  canCreate: true, // die Handy-App ist der Ausgangspunkt der Raumliste
  onRemoteChange: () => { if (onListView()) render(); },
  onStatus: (s) => {
    document.querySelectorAll('[data-sync-status]').forEach((el) => { el.outerHTML = syncStatusHtml(s); });
  },
});

store.onLocationsChanged(() => roomSync.changed());

const ago = (t) => {
  const min = Math.round((Date.now() - t) / 60000);
  return min < 1 ? 'gerade eben' : min === 1 ? 'vor 1 Min.' : `vor ${min} Min.`;
};

export function syncStatusHtml(s = roomSync.status()) {
  const icon = { ok: '☁', syncing: '⟳', error: '⚠', off: '☁' }[s.state] || '☁';
  const text = s.state === 'ok' && s.lastSync ? `Synchron mit dem Karten-Editor · ${ago(s.lastSync)}` : s.message;
  return `<p class="sync-status sync-${s.state}" data-sync-status>${icon} ${esc(text)}</p>`;
}

export function syncSettingsHtml() {
  const { gistId } = syncSettings();
  return `
    <div class="card form-sec">
      <h3>Orte mit dem Karten-Editor abgleichen</h3>
      ${syncStatusHtml()}
      ${gistId ? `
        <div class="form-actions">
          <button class="btn btn-primary" data-act="sync-now">Jetzt abgleichen</button>
          <button class="btn" data-act="sync-off">Trennen</button>
        </div>
        <p class="hint">Änderungen an Orten werden automatisch hochgeladen; Änderungen aus dem Editor kommen beim Öffnen der App und alle 30 Sekunden an.</p>`
      : `
        <ol class="rules">
          <li>Am PC auf <b>github.com</b> anmelden, dann <b>Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)</b>.</li>
          <li>Name z. B. „Alien RPG Raumliste“, Ablauf nach Wunsch, <b>nur das Häkchen „gist“</b> setzen, ganz unten „Generate token“.</li>
          <li>Den Token (beginnt mit <code>ghp_</code>) hier eintragen und „Verbinden“ tippen. Die App legt dann ein privates Gist mit deiner Ortsliste an.</li>
          <li>Denselben Token danach im Karten-Editor eintragen.</li>
        </ol>
        <label class="field"><span>GitHub-Token</span><input type="password" id="sync-token" autocomplete="off" placeholder="ghp_…"></label>
        <button class="btn btn-primary wide" data-act="sync-connect">Verbinden</button>
        <p class="hint">Der Token bleibt nur auf diesem Gerät gespeichert.</p>`}
    </div>`;
}

export async function syncAction(act) {
  if (act === 'sync-connect') {
    try {
      await roomSync.connect(document.getElementById('sync-token')?.value);
      toast('Raumliste verbunden');
    } catch (err) {
      toast(err.message);
    }
    render();
    return true;
  }
  if (act === 'sync-now') { roomSync.syncNow(); return true; }
  if (act === 'sync-off') {
    if (confirm('Abgleich auf diesem Gerät beenden? Die Orte bleiben erhalten.')) { roomSync.disconnect(); render(); }
    return true;
  }
  return false;
}
