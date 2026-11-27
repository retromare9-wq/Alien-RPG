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
  const fix = s.state === 'error' && !location.hash.startsWith('#/data') ? ' <a href="#/data">Token ändern ›</a>' : '';
  return `<p class="sync-status sync-${s.state}" data-sync-status>${icon} ${esc(text)}${fix}</p>`;
}

// Token aus der Zwischenablage säubern: Leerzeichen, Zeilenumbrüche, unsichtbare Zeichen,
// Anführungszeichen raus; groß geschriebenes Präfix (Autokorrektur) reparieren.
export function cleanToken(raw) {
  return String(raw || '').replace(/[^A-Za-z0-9_]/g, '').replace(/^ghp_/i, 'ghp_').replace(/^github_pat_/i, 'github_pat_');
}

export function tokenProblem(t) {
  if (!t) return 'Bitte einen Token eintragen.';
  if (t.startsWith('ghp_')) return t.length === 40 ? '' : `Der Token ist unvollständig: ${t.length} statt 40 Zeichen. Bitte auf GitHub komplett kopieren (Kopier-Symbol neben dem Token).`;
  if (t.startsWith('github_pat_')) return t.length >= 80 ? '' : 'Der Token ist unvollständig. Bitte auf GitHub komplett kopieren.';
  return 'Das ist kein GitHub-Token: Er muss mit „ghp_“ beginnen.';
}

const tokenField = `
  <label class="field"><span>GitHub-Token</span>
    <input type="text" id="sync-token" class="token-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ghp_…">
  </label>
  <button class="btn btn-primary wide" data-act="sync-connect">Verbinden</button>`;

export function syncSettingsHtml() {
  const { gistId } = syncSettings();
  const s = roomSync.status();
  return `
    <div class="card form-sec">
      <h3>Orte mit dem Karten-Editor abgleichen</h3>
      ${syncStatusHtml()}
      ${gistId ? `
        <div class="form-actions">
          <button class="btn btn-primary" data-act="sync-now">Jetzt abgleichen</button>
          <button class="btn" data-act="sync-off">Trennen</button>
        </div>
        <p class="hint">Änderungen an Orten werden automatisch hochgeladen; Änderungen aus dem Editor kommen beim Öffnen der App und alle 30 Sekunden an.</p>
        <details class="token-replace" ${s.state === 'error' ? 'open' : ''}>
          <summary>Neuen Token eintragen</summary>
          <p class="hint">Den neuen Token einfügen und „Verbinden“ tippen. Die vorhandene Raumliste auf GitHub wird wiedergefunden.</p>
          ${tokenField}
        </details>`
      : `
        <ol class="rules">
          <li>Bei <b>github.com</b> anmelden und diese Seite öffnen: <a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Alien%20RPG%20Raumliste" target="_blank" rel="noopener">neuen Token erstellen</a> (Häkchen „gist“ ist schon gesetzt).</li>
          <li>Ablauf am besten „No expiration“, ganz unten „Generate token“.</li>
          <li>Den Token (beginnt mit <code>ghp_</code>) mit dem Kopier-Symbol kopieren, hier einfügen und „Verbinden“ tippen.</li>
          <li>Denselben Token danach im Karten-Editor eintragen.</li>
        </ol>
        ${tokenField}
        <p class="hint">Der Token bleibt nur auf diesem Gerät gespeichert.</p>`}
    </div>`;
}

export async function syncAction(act) {
  if (act === 'sync-connect') {
    const token = cleanToken(document.getElementById('sync-token')?.value);
    const problem = tokenProblem(token);
    if (problem) { toast(problem); return true; }
    try {
      await roomSync.connect(token);
      toast('Raumliste verbunden');
    } catch (err) {
      toast(/ungültig/.test(err.message) ? 'GitHub lehnt diesen Token ab. Ist er gelöscht, abgelaufen oder zu einem anderen Konto?' : err.message);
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
