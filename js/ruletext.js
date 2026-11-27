// Regel-Nachschlagewerk nach Kategorien. Zusammenfassung der ALIEN RPG Evolved
// Edition in eigenen Worten (Seitenangaben = Regelbuch). Im Zweifel gilt das Regelbuch.

// ---------- Bausteine ----------

// Würfelsymbole wie im Regelbuch: Fadenkreuz = Success (6), Facehugger = 1 auf einem Stress Die.
export const SUCC = '<span class="sym sym-s" title="Success (6)" aria-label="Success"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.6"/><path d="M8 .8v4.4M8 10.8v4.4M.8 8h4.4M10.8 8h4.4"/></svg></span>';
export const HUG = '<span class="sym sym-f" title="Facehugger (1 auf einem Stress Die)" aria-label="Facehugger"><svg viewBox="0 0 16 16" aria-hidden="true"><ellipse cx="8" cy="6.6" rx="2.9" ry="2.3" class="fill"/><path d="M5.6 5.6C3.6 3.4 2.2 3.2 1 4.6M5.4 7.2C3 6.6 1.6 7.4 1 9M5.9 8.4C4.4 9.6 3.6 11 3.8 12.6M10.4 5.6c2-2.2 3.4-2.4 4.6-1M10.6 7.2c2.4-.6 3.8.2 4.4 1.8M10.1 8.4c1.5 1.2 2.3 2.6 2.1 4.2M8 8.9c0 2.6.8 4.4 3 6.3"/></svg></span>';

const table = (rows) => `<table class="rt">${rows.map(([n, t, cls = '']) => `<tr class="${cls}"><td class="n">${n}</td><td>${t}</td></tr>`).join('')}</table>`;
// Tabelle mit Kopfzeile, beliebig viele Spalten.
const grid = (head, rows) => `<table class="rt rt-grid"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
// Modifikator-Tabelle: + grün, − rot.
const mods = (rows) => `<table class="rt rt-mod">${rows.map(([n, t]) => `<tr class="${/^\+/.test(n) ? 'pos' : 'neg'}"><td class="n">${n}</td><td>${t}</td></tr>`).join('')}</table>`;

// Farbmarkierungen
const ok = (t) => `<span class="hl hl-ok">${t}</span>`; // Vorteil
const bad = (t) => `<span class="hl hl-bad">${t}</span>`; // Nachteil, Gefahr
const st = (t) => `<span class="hl hl-st">${t}</span>`; // Stress
const key = (t) => `<span class="hl hl-key">${t}</span>`; // Schlüsselbegriff / Aktion
const full = '<span class="act act-full">Full</span>';
const quick = '<span class="act act-quick">Quick</span>';
const intr = '<span class="act act-int">Interrupt</span>';
const chart = (k, label = 'Ablaufdiagramm') => `<button type="button" class="btn btn-small chart-btn" data-act="rule-chart" data-chart="${k}">▦ ${label}</button>`;
const page = (p) => `<span class="pg">S. ${p}</span>`;

export const RULES = [
  {
    key: 'wuerfeln',
    title: 'Skill Rolls',
    topics: [
      { title: 'The Skill Roll', html: `
        ${chart('skill')}
        <ol>
          <li><b>Base Dice</b> = Attribut + Skill.</li>
          <li>Anpassen für Schwierigkeit, Ausrüstung und Hilfe.</li>
          <li><b>Stress Dice</b> in Höhe des Stress Levels dazunehmen.</li>
          <li>Alles würfeln.</li>
        </ol>
        ${table([
          [SUCC, `Jedes ${SUCC} ist ein Success, auch auf Stress Dice. ${ok('Mindestens ein ' + SUCC + ' = geschafft.')}`],
          ['–', `Kein ${SUCC}: ${bad('gescheitert')}. Du darfst pushen.`],
          [HUG, `Ein ${HUG} auf einem Stress Die löst eine ${st('Stress Response')} aus, auch wenn der Wurf gelingt.`],
        ])}
        <ul>
          <li><b>Modifikatoren</b> (+/− Dice) ändern nur Base Dice, nie Stress Dice. Nie weniger als <b>1 Base Die</b>.</li>
          <li><b>Ohne Skill</b>: Base Dice = nur das Attribut, plus Stress Dice.</li>
          <li><b>Attribut tauschen</b>: Wenn GM oder Abenteuer es verlangen oder es passt (z. B. Strength + Manipulation zum Einschüchtern). Du darfst es vorschlagen, die GM entscheidet. Manche Talente erlauben feste Tausche.</li>
        </ul>${page(42)}` },
      { title: 'Gear', html: `
        <p>Ausrüstung <b>kann</b> den Wurf modifizieren, <b>muss aber nicht</b>: Die GM entscheidet, ob ein Item in der Situation wirklich hilft. Der Bonus steht beim Item (Equipment-Reiter).</p>
        <p>Manchmal ist ein bestimmtes Item <b>nötig</b>, um die Handlung überhaupt versuchen zu können (z. B. ein Schneidbrenner zum Versiegeln).</p>${page(43)}` },
      { title: 'Help', html: `
        <p>Bis zu <b>3</b> andere PCs oder NPCs helfen, je ${ok('+1 Die')} (max. +3). Sie müssen die Handlung konkret unterstützen können; die GM entscheidet.</p>
        <p>Im Kampf kostet Helfen die ${full} Action der Runde.</p>
        <p class="hint">Paranoid (Panik) kann weder helfen noch Hilfe annehmen.</p>${page(43)}` },
      { title: 'Failure', html: `
        <p>Kein ${SUCC}: Das Ziel ist verfehlt. Beschreibt gemeinsam, warum. Die GM kann weitere Folgen festlegen, die die Geschichte dramatisch voranbringen.</p>
        <p>Ein Fehlschlag darf die Geschichte <b>nie komplett stoppen</b>: Es gibt immer einen Weg weiter, vielleicht auf Kosten von Zeit, Risiko oder W-Y-Dollars.</p>
        <p>Letzte Chance: <b>Pushen</b>.</p>${page(43)}` },
      { title: 'Pushing Your Roll', html: `
        <p>Nach einem Fehlschlag oder wenn du mehr ${SUCC} willst:</p>
        <ol>
          <li>${st('Stress Level +1')} (Jumpy: +2). Damit kommt ein Stress Die dazu.</li>
          <li>Alle Würfel <b>ohne</b> ${SUCC} neu werfen.</li>
          <li>Danach zählen alle Würfel, auch die nicht neu geworfenen.</li>
        </ol>
        <ul>
          <li>${bad('Kein Push')}, wenn im ersten Wurf schon ein ${HUG} auf einem Stress Die lag.</li>
          <li><b>Nur einmal</b> pro Wurf, außer ein Talent erlaubt mehr.</li>
          <li>Kein Push, wenn Deflated.</li>
          <li>Auch als Ziel eines vergleichenden Wurfs darfst du pushen.</li>
          <li>NPCs, Synthetics und Xenomorphs pushen nie.</li>
        </ul>${page(43)}` },
      { title: 'Extra Successes', html: `
        <p>Jedes zusätzliche ${SUCC} bringt einen Bonus, zum Beispiel:</p>
        <ul><li>im Kampf meist ${ok('+1 Schaden')} (mehrfach wählbar)</li><li>du beeindruckst jemanden</li><li>es geht schneller</li><li>es geht leiser</li><li>ein unerwarteter Zusatzeffekt</li></ul>
        <p>Abenteuertext oder GM haben das letzte Wort, wofür Extra-${SUCC} genutzt werden können.</p>${page(43)}` },
      { title: 'Difficulty', html: `
        <p>Es gibt <b>keine benannten Schwierigkeitsstufen</b>. Regeln und Abenteuer geben situative Modifikatoren vor (z. B. Fernkampf-Tabelle), sonst legt die GM +/− Dice fest.</p>` },
      { title: 'Opposed Rolls', html: `
        <p>Leistet jemand aktiv Widerstand, würfelt ihr gegeneinander. Du brauchst ${ok('mehr ' + SUCC + ' als dein Gegner')}, um zu gewinnen. Du darfst auch als Ziel pushen.</p>
        <p>Nur sparsam einsetzen: wenn Regeln oder Abenteuer es verlangen oder die GM es für passend hält.</p>
        <p><b>PvP</b> (zwei PCs gegeneinander): Erst entscheidet der <b>aktive</b> PC, ob er pusht, und würfelt ggf. neu. Danach entscheidet der <b>passive</b> PC.</p>
        <p><b>Open Rolls</b>: Gibt es keine klar aktive Seite, bedeutet Gleichstand: kein klarer Gewinner. Passt das nicht zur Situation, wird der Gleichstand zufällig aufgelöst.</p>${page(44)}` },
      { title: 'Passive Rolls', html: `
        <p>Die GM kann Würfe verlangen, von denen du nichts weißt (meist Observation im Stealth Mode), auch verdeckt.</p>
        <p>${bad('Kein Push')}, ${ok('keine Stress Response')}. Das Stress Level wird trotzdem dazugezählt.</p>${page(44)}` },
      { title: 'Story Points', html: `
        <p>Nur in <b>cinematic</b> Abenteuern: Gib einen Story Point aus, und ${ok('ein Base Die zeigt automatisch ' + SUCC)}. Geht vor oder nach dem Pushen.</p>
        <p>Story Points gibt es für das Verfolgen der <b>Personal Agenda</b>. Maximal <b>3</b>.</p>${page(44)}` },
    ],
  },
  {
    key: 'charakter',
    title: 'Characters & Gear',
    topics: [
      { title: 'Derived Values', html: `
        <p><b>Health</b> = (Strength + Agility) ÷ 2, aufgerundet.</p>
        <p><b>Resolve</b> = (Wits + Empathy) ÷ 2, aufgerundet. Senkt Stress- und Panikwürfe.</p>
        <p><b>Encumbrance</b> = Strength × 2 normale Items.</p>
        <p class="hint">Das Talent Hardened kann die Werte erhöhen.</p>` },
      { title: 'The 12 Skills', html: `
        ${table([
          ['STR', 'Close Combat, Heavy Machinery, Stamina'],
          ['AGI', 'Mobility, Piloting, Ranged Combat'],
          ['WIT', 'Comtech, Observation, Survival'],
          ['EMP', 'Command, Manipulation, Medical Aid'],
        ])}
        <p>Skill-Stufen gehen von 0 bis 5.</p>` },
      { title: 'Encumbrance', html: `
        <p>Du trägst <b>Strength × 2</b> normale Items ohne Probleme. Ein normales Item (Gewicht 1) ist etwa eine kleine Tasche mit ein paar Kilo und belegt eine Zeile.</p>
        <ul>
          <li><b>Leicht</b> (½): zwei passen in eine Zeile. <b>Schwer</b> (2): zwei Zeilen.</li>
          <li><b>Tiny Items</b>: passen in eine geschlossene Faust, zählen nicht, werden aber notiert.</li>
        </ul>
        <p><b>Over-Encumbered</b>: Vorübergehend bis <b>Strength × 4</b>. Dann ${st('Stress +1')} jedes Mal, wenn du dich in einem Stretch (Stealth Mode) oder einer Runde (Kampf) bewegst.</p>${page(28)}` },
      { title: 'Supply Rolls (Air, Ammo, Power)', html: `
        <p>Luft, Munition und Energie sind <b>Supply Ratings</b>. Bei einem <b>Supply Roll</b> würfelst du so viele <b>Stress Dice</b> wie das aktuelle Rating (max. 6). ${bad('Jeder ' + HUG + ' senkt das Rating um 1.')} ${SUCC} haben keine Wirkung.</p>
        ${grid(['Rating', 'Supply Roll'], [
          ['Air', 'nach jedem Stretch und nach Anstrengung wie Kampf oder einem Mobility-Wurf. Bei 0: Ersticken.'],
          ['Ammo', 'nach jedem Fernkampfangriff. Bei 0: nachladen.'],
          ['Power', 'nach jeder Benutzung oder wie beim Item angegeben.'],
        ])}
        <p><b>NPCs</b>: Statt zu würfeln sinkt das Rating einfach um 1 (die GM darf auch würfeln).</p>
        <p class="hint">Ein Supply Roll ist kein Skill Roll: Ein ${HUG} löst hier keine Stress Response aus.</p>
        <p><b>Durchschnittliche Anzahl Würfe bis 0:</b></p>
        ${grid(['Rating', 'Würfe'], [['6', '15'], ['5', '14'], ['4', '13'], ['3', '11'], ['2', '9'], ['1', '6']])}${page('28–29')}` },
      { title: 'Time as a Countdown', html: `
        <p>Die GM kann <b>Zeit als Verbrauchsgut</b> nutzen, z. B. bis zur Selbstzerstörung: Die verbleibenden Minuten sind ein Rating. Nach jeder Kampfrunde ein Supply Roll, ${bad('jeder ' + HUG + ' = −1 Minute')}.</p>${page(29)}` },
    ],
  },
  {
    key: 'stress',
    title: 'Stress',
    topics: [
      { title: 'Gaining Stress', html: `
        <p>${st('Stress +1')} zum Beispiel, wenn:</p>
        <ul>
          <li>du einen Wurf pushst (Jumpy: +2)</li>
          <li>du oder ein PC in der Nähe bestimmte Stress- oder Panic Responses erleidet (z. B. Mess Up, Spooked, Flee)</li>
          <li>ein NPC in der Nähe in Panik gerät (GM entscheidet)</li>
          <li>du den 2. und 3. Feuerstoß im Full Auto abgibst</li>
          <li>du Fatigued wirst bzw. durch Fatigue Schaden nimmst</li>
          <li>dich jemand aus der eigenen Crew angreift</li>
          <li>jemand in der Nähe als Android enttarnt wird</li>
          <li>du Over-Encumbered dich bewegst, jede Runde im Vakuum, Zero-G-Fehlschlag</li>
          <li>jede andere verstörende Begegnung laut Abenteuer/GM</li>
        </ul>${page(72)}` },
      { title: 'Stress Response: D6 + Stress Level − Resolve', html: `
        <p>Ausgelöst durch ${HUG} auf einem Stress Die in einem Skill Roll. Responses bleiben, bis Stress abgebaut wird. ${st('Hast du die Response schon: stattdessen Stress +1.')}</p>
        ${table([
          ['≤0', '<b>Keeping Cool</b>: keine Wirkung.'],
          ['1', '<b>Jumpy</b>: Pushen kostet +2 Stress statt +1.', 'r1'],
          ['2', '<b>Tunnel Vision</b>: −2 Dice auf alle Wits-Würfe.', 'r1'],
          ['3', '<b>Aggravated</b>: −2 Dice auf alle Empathy-Würfe.', 'r1'],
          ['4', '<b>Shakes</b>: −2 Dice auf alle Agility-Würfe.', 'r1'],
          ['5', '<b>Frantic</b>: −2 Dice auf alle Strength-Würfe.', 'r2'],
          ['6', '<b>Deflated</b>: kein Pushen mehr. Entfernt Jumpy; weitere Jumpy-Ergebnisse werden ignoriert, solange Deflated.', 'r2'],
          ['7+', `<b>Mess Up</b>: die Handlung scheitert trotz ${SUCC}, Stress +1.`, 'r3'],
        ])}${page(44)}` },
      { title: 'Relieving Stress', html: `
        <p>Pro <b>Stretch</b> (5–10 Minuten) Ruhe an einem <b>sicheren Ort</b>: ${ok('Stress Level −1')}. Zusätzlich verschwindet pro abgebautem Punkt <b>eine Stress Response deiner Wahl</b>.</p>
        <ul>
          <li>Während der Ruhe keine Skill Rolls.</li>
          <li>${bad('Wird die Ruhe unterbrochen, zählt sie nicht.')}</li>
          <li>Auch ein Panikwurf (Seek Cover, Scream, Flee) oder bestimmte Drogen können Stress senken.</li>
        </ul>
        <p class="hint">Talent Banter: Stress sinkt um 2 statt 1, für dich und alle in Short Range.</p>${page(73)}` },
    ],
  },
  {
    key: 'panik',
    title: 'Panic',
    topics: [
      { title: 'When to Roll for Panic', html: `
        <ul>
          <li>Du siehst, wie ein anderer PC Broken wird.</li>
          <li>Du siehst einen furchteinflößenden Xenomorph zum ersten Mal.</li>
          <li>Ein solcher kommt dir auf Adjacent nahe (auch wenn schon bekannt).</li>
          <li>Du wirst Zeuge bestimmter Panic Responses anderer (Scream, Frenzy).</li>
          <li>Laut Abenteuer/GM bei einem wirklich schlimmen Moment.</li>
        </ul>
        <p>Ein ${HUG} auf dem Stress Die löst <b>keine</b> Panik aus. Broken-Charaktere würfeln nicht auf Panik.</p>${page(72)}` },
      { title: 'Panic Response: D6 + Stress Level − Resolve', html: table([
        ['≤0', '<b>Keeping Cool</b>: keine Wirkung.'],
        ['1', `<b>Spooked</b>: ${st('Stress +1')}.`, 'r1'],
        ['2', '<b>Noisy</b>: Gegner in der Nähe (GM entscheidet) bemerken dich automatisch.', 'r1'],
        ['3', '<b>Twitchy</b>: sofort Supply Roll für Luft, Munition oder Energie (GM wählt).', 'r1'],
        ['4', '<b>Lose Item</b>: Waffe oder wichtiger Gegenstand weg (GM wählt). Im Kampf per Quick Action aufheben, sonst Observation-Wurf und ein Stretch.', 'r1'],
        ['5', '<b>Paranoid</b>: weder helfen noch Hilfe annehmen, bis die Panik endet.', 'r1'],
        ['6', '<b>Hesitant</b>: automatisch Initiativekarte 10, bis die Panik endet. Sind mehrere PCs Hesitant, werden die höchsten Karten zufällig verteilt.', 'r2'],
        ['7', '<b>Freeze</b>: nächster Zug verloren, bis dahin keine Interrupts.', 'r2'],
        ['8', `<b>Seek Cover</b>: sofort volle Deckung in der Zone, wenn Cluttered (Interrupt). Dann ${ok('Stress −1')}, aber nächster Zug verloren und bis dahin keine Interrupts. In offener Zone: stattdessen Scream.`, 'r2'],
        ['9', `<b>Scream</b>: nächster Zug verloren, bis dahin keine Interrupts. ${ok('Stress −1')}, aber alle befreundeten PCs in der Zone würfeln sofort auf Panik.`, 'r2'],
        ['10', `<b>Flee</b>: sofort weg von der Ursache in eine Nachbarzone (Interrupt). Danach ${ok('Stress −1')}, alle befreundeten PCs in der Startzone ${st('Stress +1')}. In den folgenden Zügen alle Aktionen fürs Weiterfliehen, bis zu einem halbwegs sicheren Ort; dort bleiben, bis die Panik endet. Keine Interrupts. Kein Ausweg: Catatonic.`, 'r3'],
        ['11', '<b>Frenzy</b>: greift sofort die nächste Person/Kreatur an, egal ob Freund. Alle befreundeten PCs in der Zone würfeln auf Panik. Hört erst auf, wenn du oder das Ziel Broken ist oder die Panik endet. Keine Interrupts.', 'r3'],
        ['12+', '<b>Catatonic</b>: bricht zusammen, kann sich nicht bewegen, brabbelt oder starrt ins Leere, bis die Panik endet.', 'r3'],
      ]) + page(73) },
      { title: 'Ending Panic & Multiple Panic', html: `
        <p>Manche Responses wirken sofort oder bis zu deinem nächsten Zug. Alle anderen <b>enden</b>, wenn:</p>
        <ul>
          <li>jemand in Hör- oder Funkreichweite einen <b>Command</b>-Wurf schafft (im Kampf ${full} Action),</li>
          <li>du Broken wirst, oder</li>
          <li>ein Stretch vergeht.</li>
        </ul>
        <p><b>Mehrfach-Panik:</b> Kommt eine weitere Panic Response dazu, gelten beide, wenn möglich; sonst zählt die höhere. Würfelst du eine Response, die du schon hast (oder eine gleichnamige Stress Response), nimm die nächsthöhere.</p>${page(72)}` },
      { title: 'Mental Trauma', html: `
        <p>Nach einer Sitzung mit einem Panikwurf von <b>9 oder mehr</b>: reiner Empathy-Wurf (kein Push). Bei Fehlschlag D66 auf die Trauma-Tabelle. Nur in Shore-Leave-Phasen heilbar.</p>${page(74)}` },
    ],
  },
  {
    key: 'zeit',
    title: 'Time, Zones & Stealth',
    topics: [
      { title: 'Time', html: table([
        ['Round', '5–10 Sekunden · Kampf'],
        ['Stretch', '5–10 Minuten · Stealth Mode, Luftvorrat'],
        ['Shift', '5–10 Stunden · Reparatur, Erholung'],
      ]) },
      { title: 'Range', html: table([
        ['Adjacent', 'direkt dran, in Armlänge'],
        ['Short', 'gleiche Zone'],
        ['Medium', 'Nachbarzone'],
        ['Long', 'bis vier Zonen'],
        ['Extreme', 'weiter weg'],
      ]) + page(55) },
      { title: 'Zones', html: `
        <p><b>Cluttered</b>: Deckung und Verstecke vorhanden. <b>Open</b>: keine Deckung (Gänge, Schächte, leere Räume).</p>
        <p><b>Grenzen</b> zwischen Zonen sind <b>offen</b> oder <b>blockiert</b> (Wand, Schott). Blockierte sind nur per Tür oder Luke passierbar. Gänge und Schächte werden durch Türen oder Linien in Zonen geteilt.</p>
        <p><b>Sichtlinie</b>: Blockierte Grenzen blockieren die Sicht, außer man steht direkt an der offenen Tür/Luke.</p>${page(55)}` },
      { title: 'Stealth Mode', html: `
        ${chart('stealth')}
        <ol>
          <li>Die <b>PCs</b> bewegen sich eine Zone. Bei Sichtlinie zu einem NPC: passiver, offener, vergleichender <b>Observation</b>-Wurf. Gruppen: der beste Wurf zählt.</li>
          <li>Die <b>NPCs</b> ziehen eine Zone auf der verdeckten GM-Karte, Xenomorphs eine Zone pro Punkt Speed. Bei Sichtlinie: Wurf wie oben.</li>
          <li>Neuer Stretch, wieder erst PCs, dann NPCs.</li>
        </ol>
        <p><b>Gewinnt eine Seite</b>, darf sie: ${key('sich zeigen')} · ${key('aus dem Hinterhalt angreifen')} · ${key('sich in der Zone verstecken')} · ${key('auf dem Weg zurückweichen, den sie kam')}.</p>
        <p><b>Gleichstand</b>: beide sehen sich gleichzeitig, Initiative ziehen.</p>
        <p class="hint">Bei einfachem Stealth Mode bewegt die GM NPCs frei nach Gefühl, statt auf einer verdeckten Karte.</p>${page('55–56')}` },
      { title: 'PC Movement', html: `
        <p>In einem Stretch kann ein PC:</p>
        <ul>
          <li>in eine <b>Nachbarzone</b> ziehen (offene Grenze oder offene Tür/Luke),</li>
          <li>dabei nach Gegnern Ausschau halten und</li>
          <li>eine oberflächliche Beschreibung der Zone bekommen.</li>
        </ul>
        <p>PCs ziehen einzeln oder als Gruppe, in beliebiger Reihenfolge.</p>
        <p>${bad('Eine Zone durchsuchen')} oder ein Terminal bedienen kann <b>mehrere Stretches</b> (oder einen Shift) dauern.</p>${page(55)}` },
      { title: 'NPC Movement · Active & Passive', html: `
        <p>NPCs ziehen <b>verdeckt</b>, nachdem die PCs gezogen sind. Xenomorphs ziehen eine Zone pro Punkt Speed.</p>
        <p>${bad('Aktive')} Gegner bewegen sich über die Karte, pirschen sich an oder lauern versteckt.</p>
        <p>${ok('Passive')} Gegner ahnen nichts und bleiben meist an Ort und Stelle, bis sie dich entdecken oder alarmiert werden.</p>
        <p>Gegner können zwischen aktiv und passiv wechseln. Die GM kann <b>Countdowns</b> nutzen, z. B. bis ein Xenomorph aktiv wird.</p>${page(55)}` },
      { title: 'Detection', html: `
        <p>Sichtlinie zu einem NPC im Stealth Mode: passiver, vergleichender <b>Observation</b>-Wurf. ${bad('Kein Push')}, ${ok('keine Stress Responses')}. Die GM würfelt für den NPC.</p>
        <p>Der Gewinner sieht den anderen zuerst und darf sich zeigen, angreifen (Ambush), sich in der Zone verstecken oder zurückweichen. ${ok('Zurückweichen geschieht sofort und zählt nicht als Bewegung.')}</p>
        <p><b>Gruppen</b>: alle würfeln, pro Seite zählt der beste Wurf. Eine Gruppe gleicher NPCs würfelt einmal.</p>
        <p><b>Dunkelheit</b>: ${bad('−2 Dice')} auf Observation für Menschen und Androids. Xenomorphs sind nicht betroffen. Eine Taschenlampe hebt den Abzug auf.</p>${page('56–57')}` },
      { title: 'Keeping Guard', html: `
        <p>Wer einen Stretch lang in einer Zone bleibt und ${key('nichts anderes tut')}, hält Wache: ${ok('+2 Dice')} auf Observation, um etwas in Sichtlinie zu entdecken.</p>${page(56)}` },
      { title: 'Crawlspaces', html: `
        <p>Luftschächte und Kriechgänge liegen meist neben oder unter Räumen und Gängen.</p>
        <ul>
          <li><b>Access Points</b>: Einsteigen kostet die Bewegung einer Zone.</li>
          <li><b>Versiegeln</b> eines Access Points: Schneidbrenner + <b>Heavy Machinery</b> (${full} Action), ein Versuch pro Stretch. ${ok('Selbst Xenomorphs brechen ihn nicht auf.')} ${bad('Aber Säureblut frisst sich in einem Stretch durch einen Schachtboden')} (wenn die Schwerkraft mitspielt) und schafft so einen neuen Zugang.</li>
          <li><b>Open Zones</b>: Schachtzonen gelten als offen, also ${bad('kein Verstecken und keine Deckung')}.</li>
          <li>Im Schacht kann man ${bad('niemanden überholen')}, auch keine Verbündeten.</li>
        </ul>${page('56, 61')}` },
      { title: 'Hiding', html: `
        <p>Verstecken geht ${bad('nur in einer Cluttered Zone')}. Es dauert einen <b>Stretch</b> und lässt sich nicht mit Bewegen oder Durchsuchen kombinieren.</p>
        <p>${ok('Ausnahme')}: Direkt nach einem gewonnenen Observation-Wurf ist Verstecken gratis.</p>
        <p>Auch Gegenstände lassen sich verstecken.</p>
        <p><b>Aus dem Versteck handeln</b>: Wer das Versteck verlässt, mit etwas interagiert oder angreift, braucht einen vergleichenden Observation-Wurf gegen alle Gegner in Sichtlinie.</p>${page('57–58')}` },
      { title: 'Finding What’s Hidden', html: `
        <p>Betritt ein Gegner eine Zone mit einem Versteckten, gibt es ${ok('keinen vergleichenden Wurf')}. Er muss die Zone einen Stretch lang ${key('aktiv durchsuchen')} und auf Observation würfeln. Misslingt das, darf er jeden Stretch neu suchen (NPCs suchen meist nur einen Stretch). Gefunden: Initiative ziehen.</p>
        <p><b>Mehrere Suchende</b>: getrennte Würfe, oder einer würfelt und die anderen helfen.</p>
        <p><b>Mehrere versteckte Dinge</b>: Jedes ${SUCC} enthüllt eines; die Reihenfolge bestimmt die GM.</p>${page('57–58')}` },
      { title: 'Motion Tracker', html: `
        <p>Einmal pro Stretch, schließt andere Tätigkeiten nicht aus. ${bad('Vorher Power-Supply-Roll.')}</p>
        <p>Zeigt ${ok('alle NPCs in Reichweite')} (M314: 4 Zonen), auch ohne Sichtlinie, aber ${bad('nur die, die sich im vorigen Stretch bewegt haben')}.</p>
        <p>Ein Ping ist ein <b>Hinweis</b>, keine Sichtung: Was es ist, weiß man nicht.</p>${page(58)}` },
      { title: 'Ending Stealth Mode', html: `
        <p><b>Kampf beginnt</b>: Sieht ein PC einen NPC oder umgekehrt, endet der Stealth Mode und es wird Initiative gezogen, ${bad('auch wenn der NPC nicht offensichtlich feindlich ist')}. Man darf abwarten (Holding off). Ein Ambush startet ebenfalls den Kampf.</p>
        <p><b>Social Mode</b>: Wenn PCs reden, ruhen oder sich unterhalten, pausiert der Stealth Mode. Die GM schätzt die vergangenen Stretches und bewegt NPCs entsprechend. Auch für lange Tätigkeiten. Sobald die PCs sich wieder bewegen, geht der Stealth Mode weiter.</p>${page(58)}` },
      { title: 'Ambush', html: `
        <p>Wer den Observation-Wurf gewinnt, kann aus dem Hinterhalt angreifen:</p>
        <ul>
          <li>${ok('niedrigste Initiativekarten')} (bei Überraschung Karte 1),</li>
          <li>${ok('+2 Dice')} auf den ersten Angriff,</li>
          <li>${bad('das Ziel kann weder abwehren noch ausweichen')}.</li>
        </ul>${page(59)}` },
    ],
  },
  {
    key: 'kampf',
    title: 'Combat',
    topics: [
      { title: 'Rounds & Initiative', html: `
        <p>Initiativekarten 1–10, niedrigste zuerst; jede Runde neu gezogen (optional nur in Runde 1). Xenomorphs ziehen eine Karte pro Punkt Speed. NPC-Gruppen können eine gemeinsame Karte ziehen.</p>
        <p>Pro Zug: ${full} + ${quick} oder 2× ${quick} (dann keine Full Action). Aktionen werden jede Runde zurückgesetzt.</p>
        <p><b>Interrupts</b> (Abwehren, Ausweichen) laufen außerhalb der Reihenfolge und verbrauchen eine Quick Action. Du kannst Quick Actions dafür aufsparen.</p>
        <p><b>Überraschung</b>: Der Angreifer bekommt Karte 1 (mehrere Angreifer die niedrigsten).</p>
        <p><b>Holding off</b>: Du tauschst deine Karte mit jemandem, der später dran ist. Er kann nicht ablehnen und muss sofort handeln. Effekte „in deinem Zug“ (z. B. Death Rolls) wandern mit der Karte. Verbrauchte Interrupt-Aktionen bleiben verbraucht. Gegen Xenomorphs wählst du, welche ihrer Karten.</p>${page(59)}` },
      { title: 'Full Actions', html: `
        <p>Alles, was volle Konzentration braucht und unter 10 Sekunden dauert. Nur im eigenen Zug.</p>
        ${grid(['Aktion', 'Skill'], [
          ['Nahkampfangriff (auch Spezialangriff)', 'Close Combat'],
          ['Packen lösen (Break free)', 'Close Combat'],
          ['Tür aufbrechen (+2 Dice)', 'Close Combat'],
          ['Fernkampfangriff', 'Ranged Combat'],
          ['Springen, klettern', 'Mobility'],
          ['Feuer an sich/anderen löschen', 'Mobility'],
          ['Schnell in einen Raumanzug', 'Mobility'],
          ['Volle Deckung nehmen', '–'],
          ['Terminal bedienen, Elektroschloss öffnen', 'Comtech'],
          ['Maschinen bedienen', 'Heavy Machinery'],
          ['Ladehemmung beheben', 'Heavy Machinery'],
          ['Access Point versiegeln', 'Heavy Machinery'],
          ['Erste Hilfe', 'Medical Aid'],
          ['Überreden', 'Manipulation'],
          ['Befehle geben, Panik beenden', 'Command'],
          ['Jemandem beim Wurf helfen', 'wie der Wurf'],
          ['Fahrzeug steuern (Manöver)', 'Piloting'],
        ])}${page(60)}` },
      { title: 'Quick Actions', html: `
        ${grid(['Aktion', 'Skill'], [
          ['In eine Nachbarzone bewegen', '–'],
          ['Zwischen Short und Adjacent wechseln', '–'],
          ['An Tür/Luke gehen und durchspähen', '–'],
          ['Tür/Luke verriegeln', '–'],
          ['Teilweise Deckung nehmen', '–'],
          [`Abwehren ${intr}`, 'Close Combat'],
          ['Zielen', '–'],
          [`Ausweichen ${intr}`, 'Mobility'],
          ['Nachladen', '–'],
          ['Gegenstand aufheben', '–'],
          ['Broken-Charakter aufrichten (Rally)', 'Command'],
          ['In ein Fahrzeug steigen, Motor starten', '–'],
          ['Fahren (bis Speed Zonen)', '–'],
          ['Verwundeten mitschleifen', 'Stamina'],
        ])}${page(60)}` },
      { title: 'Giving Orders', html: `
        <p>${full} Action, <b>Command</b>. Das Ziel muss dich hören (Funk zählt).</p>
        <p>Jedes ${SUCC} gibt ${ok('+1 Die')} auf einen Wurf später in derselben Runde, aber nur, um <b>genau diesen Befehl</b> auszuführen.</p>${page(60)}` },
      { title: 'Movement & Doors', html: `
        <p>Eine unverschlossene Tür/Luke zu passieren ist gratis. Verriegeln: ${quick}.</p>
        <p><b>Tür aufbrechen</b>: Nahkampfangriff (${full}) mit ${ok('+2 Dice')}. Eine typische Metalltür/Luke hat ${bad('Armor 2')} und hält <b>10 Schaden</b> aus.</p>
        <p><b>Elektronisches Schloss</b>: Comtech-Wurf (${full}).</p>
        <p><b>Bewegung blockieren</b>: Wer nicht Broken ist, blockiert einen Zylinder von etwa 2 m. Um vorbeizukommen, muss der Gegner dich ausschalten oder den Spezialangriff ${key('Pass')} nutzen. Blockieren ist freiwillig.</p>
        <p>Im Schacht kann niemand überholen. Xenomorphs nutzen Schächte, aber auch Räume und unverschlossene Türen.</p>
        <p><b>Mitschleifen</b>: Eine Broken oder bewegungsunfähige Person auf Adjacent mitziehen: Stamina-Wurf. Misslingt er, bleibst du in der Zone.</p>${page(61)}` },
      { title: 'Leaving Combat', html: `
        <p>Bewege dich außer Sicht. Ist nicht offensichtlich, wohin du gegangen bist, würfeln die Gegner Observation (keine Aktion). ${ok('Misslingt das, endet der Kampf')} für dich und der Stealth Mode geht weiter (außer andere PCs bleiben im Kampf).</p>
        <p class="hint">Optional: Auch im Kampf können sich NPCs verdeckt bewegen.</p>${page(61)}` },
      { title: 'Close Combat', html: `
        ${chart('close')}
        <p>Angriff auf <b>Adjacent</b>, ${full} Action, <b>Close Combat</b> + Waffenbonus. Treffer: Grundschaden der Waffe ${ok('+1 pro weiterem ' + SUCC)}. Unbewaffnet: Grundschaden 1.</p>
        <p><b>Weak Spot</b>: ${bad('−2 Dice')}. Bei Treffer zählt die Rüstung ${ok('eine Stufe niedriger')} (nach Armor Piercing).</p>
        <p><b>Restrained & Unaware</b>: Gefesselte oder ahnungslose Ziele können ${bad('nicht abwehren')}, und du bekommst ${ok('+2 Dice')}.</p>
        <p><b>Schusswaffen im Nahkampf</b>: Close Combat, typisch ${bad('−2 Dice')} für Mindestreichweite. Kann abgewehrt werden.</p>${page('62–64')}` },
      { title: 'Defend', html: `
        <p>${key('Abwehren')}: ${quick} Action als ${intr}, <b>Close Combat</b>. Muss angesagt werden, ${bad('bevor der Angreifer würfelt')}, und du brauchst noch eine Quick Action.</p>
        <p>Wird zum vergleichenden Wurf: ${ok('Jedes deiner ' + SUCC + ' streicht ein ' + SUCC + ' des Angreifers.')} Bleibt keins übrig, verfehlt der Angriff.</p>${page(62)}` },
      { title: 'Special Attacks', html: `
        <p>Werden <b>vor dem Wurf</b> angesagt. ${bad('Kein Waffenbonus')}, ${bad('können abgewehrt werden')}, verursachen keinen Schaden, sondern:</p>
        ${grid(['Angriff', 'Wirkung'], [
          [key('Disarm'), 'Du nimmst dem Gegner ein Item ab oder wirfst es in eine Nachbarzone.'],
          [key('Pass'), 'Du kommst an einem Gegner vorbei, der dich blockiert.'],
          [key('Shove'), 'Du stößt den Gegner auf Short Range weg, auch durch eine Tür/Luke.'],
          [key('Grapple'), 'Du packst den Gegner (siehe Grappling).'],
        ])}${page(62)}` },
      { title: 'Grappling', html: `
        <p>Wer gepackt ist, kann sich ${bad('weder bewegen noch handeln')}, außer sich zu befreien: ${full} Action, vergleichender Close-Combat-Wurf gegen dich (Xenomorphs: Mobility).</p>
        <p>Solange du packst, ist deine einzige mögliche Aktion der <b>Grapple Attack</b>: ein normaler unbewaffneter Angriff, der ${ok('nicht abgewehrt werden kann')}.</p>
        <p class="hint">Auch Xenomorphs lassen sich packen.</p>${page(62)}` },
      { title: 'Ranged Combat', html: `
        ${chart('ranged')}
        <p>Ab <b>Short</b> Range, Sichtlinie, passende Waffe, ${full} Action, <b>Ranged Combat</b>. Treffer: Grundschaden ${ok('+1 pro weiterem ' + SUCC)}, außer du nutzt ein ${SUCC} zum Munitionsparen.</p>
        ${mods([
          ['+2', 'Zielen (Quick Action)'],
          ['−2', 'je Range-Stufe unter Mindestreichweite'],
          ['−2', 'Ziel in teilweiser Deckung'],
          ['−3', 'Ziel in voller Deckung'],
          ['−2', 'Weak Spot'],
          ['+2', 'großes Ziel (Fahrzeug)'],
          ['−2', 'kleines Ziel (Bildschirm, Handgerät, Chestburster)'],
        ])}${page(65)}` },
      { title: 'Aiming, Range & Weak Spot', html: `
        <p><b>Zielen</b>: ${quick} Action, ab Short Range, im eigenen Zug ${key('direkt vor dem Angriff')}: ${ok('+2 Dice')}. Du kannst in dieser Runde also nichts anderes tun.</p>
        <p><b>Range</b>: ${bad('−2 Dice')} pro Stufe unter Mindestreichweite (nicht gegen ahnungslose oder gefesselte Ziele). ${bad('Über die Maximalreichweite kein Schuss')}. Ausnahme: Mit Maximalreichweite Short darfst du in eine Nachbarzone schießen, wenn du direkt an der Tür/Luke stehst.</p>
        <p><b>Weak Spot</b>: ${bad('−2 Dice')}; bei Treffer zählt die Rüstung ${ok('eine Stufe niedriger')}.</p>${page('64–65')}` },
      { title: 'Dodge', html: `
        <p>${key('Ausweichen')}: ${quick} Action als ${intr}, <b>Mobility</b>. Nur wenn du den Angreifer bemerkt hast, und ${bad('bevor er würfelt')}.</p>
        <p>${ok('Jedes deiner ' + SUCC + ' streicht ein ' + SUCC + ' des Angreifers.')}</p>
        <p class="hint">In voller Deckung kannst du nicht ausweichen.</p>${page(65)}` },
      { title: 'Cover', html: `
        <p>Deckung gibt es ${bad('nur in Cluttered Zones')}, nie in Open Zones. ${ok('Ausnahme')}: An einer Tür/Luke gegen Gegner in der Nachbarzone. Deckung hilft auch gegen Explosionen.</p>
        <p>${key('Teilweise')} (${quick}): Fernangriffe gegen dich ${bad('−2 Dice')}, du kannst weiter ausweichen. ${bad('Kein Armor-Schutz durch die Barriere.')}</p>
        <p>${key('Volle')} (${full}): bricht die Sichtlinie, Angriffe gegen dich ${bad('−3 Dice')} und müssen ${ok('die Barriere durchschlagen')} (Armor der Barriere, siehe Barriers). ${bad('Kein Ausweichen.')}</p>
        <p class="hint">Die Richtung der Deckung wird ignoriert (die GM kann das anders entscheiden).</p>${page('66, 68')}` },
      { title: 'Barriers', html: `
        ${grid(['Barriere', 'Armor'], [
          ['Möbel', '1'],
          ['Innenschott', '2'],
          ['Außenschott', '3'],
          ['Gepanzertes Schott', '4+'],
        ])}
        <ul>
          <li>Sinkt der Schaden auf 0, wird die Barriere nicht durchschlagen.</li>
          <li><b>Breach Limit</b>: Ist der Armor-Wert ${bad('höher als der Grundschaden der Waffe')} (nach Munitions- und Weak-Spot-Modifikatoren), kommt nichts durch, egal wie viele ${SUCC}.</li>
          <li>Nur <b>volle</b> Deckung gibt Armor. In voller Deckung mit Körperpanzer: ${key('erst die Deckung, dann die Rüstung')} abziehen.</li>
        </ul>
        <p><b>Collateral Damage</b>: Neben einem Außenschott oder Reaktor: Verfehlt ein Schuss, der durchschlagen könnte (Grundschaden ≥ modifizierte Armor), würfelt die GM einen Stress Die. ${bad(HUG + ' = Durchbruch')} (siehe Explosive Decompression).</p>${page(68)}` },
      { title: 'Friendly Fire', html: `
        <p>Schießt du auf ein Ziel, das <b>Adjacent</b> zu einer anderen Person steht, und ${bad('verfehlst')}, wird diese Person mit <b>2 Base Dice</b> angegriffen:</p>
        ${table([
          [`1× ${SUCC}`, 'Grundschaden der Waffe'],
          [`2× ${SUCC}`, 'Grundschaden +1'],
        ])}
        <p>Stehen mehrere Personen Adjacent, wird das Opfer zufällig bestimmt.</p>${page(66)}` },
      { title: 'Ammo', html: `
        <p>Munition ist ein <b>Supply Rating</b>. ${bad('Nach jedem Angriffswurf ein Ammo-Supply-Roll')} (jeder ${HUG} = −1). Bei 0 musst du nachladen.</p>
        <p><b>Munition sparen</b>: Hast du mehr als ein ${SUCC}, kannst du ${key('eins opfern')}, um ${ok('keinen Supply Roll')} zu machen. Nicht möglich mit 0 Munition.</p>
        <p><b>Nachladen</b>: ${quick} Action. Reloads werden als Items notiert.</p>
        <p><b>Single-Shot</b>: nach jedem Schuss nachladen, dafür ${ok('nie Supply Roll')}, kein Sparen.</p>
        <p><b>NPCs</b>: Munition sinkt pro Angriff um 1, außer sie sparen.</p>
        <p><b>Ladehemmung</b>: ${full} Action, Heavy Machinery.</p>${page(67)}` },
      { title: 'Full Auto', html: `
        <p>Trifft die Salve <b>ohne Push</b>, darfst du als Teil derselben Aktion sofort erneut würfeln, gleiches oder neues Ziel. Bis zu <b>3 Angriffswürfe</b>; Schluss bei Fehlschuss oder Push.</p>
        <ul>
          <li>Jeder Wurf nach dem ersten: ${st('Stress +1')}.</li>
          <li>${bad('Ammo-Supply-Roll nach jedem Angriffswurf')}.</li>
          <li>${bad('Kein Munitionssparen')}.</li>
          <li>Zielen zählt nur für den ersten Wurf.</li>
        </ul>${page(67)}` },
      { title: 'Armor', html: `
        <p>Schaden minus Armor Level. Rüstung gleich hoch oder höher: nichts kommt durch.</p>
        <ul>
          <li><b>Armor Piercing</b>: Rüstung zählt 1 Stufe niedriger (min. 0).</li>
          <li><b>Weak Spot</b> (−2 Dice): bei Treffer Rüstung zusätzlich −1.</li>
          <li>Nur eine Rüstung gleichzeitig.</li>
        </ul>${page(67)}` },
    ],
  },
  {
    key: 'verletzung',
    title: 'Damage & Death',
    topics: [
      { title: 'Damage Overview', html: `
        ${chart('damage')}
        <p>Schaden minus Armor, Rest senkt Health. Bei 0: Broken, Critical Injury würfeln.</p>${page(69)}` },
      { title: 'Health 0: Broken', html: `
        <p>Bei 0 Health bist du <b>Broken</b>: sofort auf <b>Critical Injuries</b> würfeln (D66, doppelte Ergebnisse ab #14 neu würfeln). Nur noch eine Bewegung pro Runde, keine anderen Aktionen; kein weiterer Stress, keine Panikwürfe. ${bad('Weiterer Schaden: zusätzliche Critical Injury.')}</p>
        <p><b>Wieder hoch:</b></p>
        <ul>
          <li><b>Erste Hilfe</b>: jemand auf Adjacent, Medical Aid (${full}). Erfolg: ${ok('+1 Health je ' + SUCC)}.</li>
          <li><b>Rally</b>: jemand in derselben Zone, Command (${quick}). Erfolg: ${ok('+1 Health je ' + SUCC)}.</li>
          <li><b>Allein</b>: nach einem Stretch automatisch wieder auf (+1 Health).</li>
        </ul>
        <p><b>Erholung:</b> 1 Health pro Stretch Ruhe an sicherem Ort, sofern nicht Fatigued, auch mit Critical Injuries.</p>
        <p class="hint">Broken NPCs: die GM entscheidet.</p>${page('68–69')}` },
      { title: 'Critical Injuries & Death Roll', html: `
        <ul>
          <li>Tödliche Verletzungen haben ein <b>Zeitlimit</b> (Round, Stretch, Shift …). Läuft es ab: <b>Death Roll</b>.</li>
          <li>Death Roll = Stamina-Wurf, keine Aktion, ${bad('kein Push, keine Stress Dice')}. ${bad('Misslungen: tot.')} Gelungen: Zeitlimit beginnt neu.</li>
          <li>Limit „Round“: Death Roll jede Runde direkt nach deinem Zug.</li>
        </ul>
        <p><b>Erste Hilfe gegen eine tödliche Verletzung</b> (${full} Action, Medical Aid, modifiziert durch Medizin-Ausrüstung):</p>
        ${table([
          [ok('Erfolg'), 'Stabilisiert: keine Death Rolls mehr. Bist du Broken, +1 Health je ' + SUCC + '. Andere Effekte der Verletzung bleiben bis zur Heilung.'],
          [bad('Fehlschlag'), 'Zeitlimit sinkt eine Stufe (Shift → Stretch → Round). War es schon Round, stirbst du.'],
        ])}
        <ul>
          <li><b>Selbstbehandlung</b>: Nur wenn du nicht mehr Broken bist, mit ${bad('−2 Dice')}.</li>
          <li><b>Allein</b>: 3 erfolgreiche Death Rolls ohne Hilfe → du überlebst.</li>
          <li>${bad('Instant Kill')}: Ergebnisse 64–66, manche Xenomorph-Angriffe, oder ${bad('Schaden ≥ 2× max. Health')} in einem einzigen Treffer.</li>
          <li><b>Heilzeit</b> in Tagen (Talent Nurse: Tage halbieren sich). <b>Operation</b>: ein Shift + Medical Aid.</li>
        </ul>
        <p class="hint">Vollständige D66-Tabelle: Regelbuch S. 70.</p>${page(71)}` },
      { title: 'Stun Damage', html: `
        <p>Betäubungsschaden ${ok('senkt keine Health')}. Stattdessen Stamina-Wurf (keine Aktion) mit ${bad('−1 Die pro Punkt Schaden')}. Rüstung wirkt normal.</p>
        <p>${bad('Misslungen')}: keine Aktion im nächsten Zug und bis dahin keine Quick Actions. Im nächsten Zug erneut Stamina, diesmal unmodifiziert; wiederholen bis zum Erfolg.</p>
        <p>Diese Würfe ${ok('dürfen gepusht werden')}.</p>
        <p class="hint">Xenomorphs sind immun gegen Stun.</p>${page(71)}` },
    ],
  },
  {
    key: 'gefahren',
    title: 'Hazards',
    topics: [
      { title: 'Fatigue', html: `
        <p>Lebensfeindliche Umstände verlangen in Abständen einen <b>Survival</b>-Wurf:</p>
        ${grid(['Ursache', 'Intervall'], [
          ['Ersticken', 'jede Runde (keine Aktion)'],
          ['Hunger & Durst', 'nach 24 h, 1× pro Shift'],
          ['Schlafentzug', 'mind. 1 Shift Schlaf/Tag; danach 1× pro Shift'],
          ['Hitze / Kälte', 'legt die GM fest'],
        ])}
        <ul>
          <li>Erster Fehlschlag: ${bad('Fatigued')}: keine Health-Erholung.</li>
          <li>Weiter würfeln; jeder weitere Fehlschlag: ${bad('1 Schaden')} und ${st('Stress +1')}.</li>
          <li>Durch Fatigue Broken: ${bad('keine Critical Injury, aber Death Rolls im selben Intervall')}. Erste Hilfe nützt nichts, nur die Ursache zu beseitigen hilft.</li>
          <li>Ausnahme Schlaf: Broken = du schläfst einen vollen Shift ein, keine Death Rolls. Drogen helfen gegen Müdigkeit.</li>
          <li><b>Hypersleep</b> macht Fatigued; vorbei nach einem Shift wach plus kräftiger Mahlzeit (oder Hydr8tion).</li>
          <li>${ok('Erholung sofort, sobald die Ursache behoben ist.')} Androids sind immun.</li>
        </ul>${page(75)}` },
      { title: 'Vacuum', html: `
        <p>Ungeschützt im Vakuum: ${st('Stress +1 pro Runde')}. Vor jeder Handlung ein <b>Survival</b>-Wurf (keine Aktion), zuerst ±0, dann −1, −2 … Dice.</p>
        <p>${bad('Fehlschlag')}: Health sofort 0, Broken, ${bad('keine Critical Injury')}, aber Death Roll jede Runde, bis du entkommst.</p>
        <p>Schnell in einen Raumanzug: ${full} Action, Mobility.</p>
        <p><b>Luftvorrat</b> im Anzug: Air-Supply-Roll nach jedem Stretch und nach Anstrengung (${bad('jeder ' + HUG + ' = −1')}). Bei 0: Ersticken (Fatigue).</p>${page('29, 75')}` },
      { title: 'Explosive Decompression', html: `
        <p><b>Unabsichtlich</b>: Ein verfehlter Schuss neben einem durchschlagbaren Außenschott: Stress Die, ${bad(HUG + ' = Durchbruch')}.</p>
        <p><b>Absichtlich</b>: Fernkampfangriff aufs Schott mit ${ok('+2 Dice')}.</p>
        <p>Die Luft entweicht in einem Stretch pro betroffener Zone. Der Sog verlangt einen <b>Survival</b>-Wurf im eigenen Zug, um handeln zu können (keine Aktion). Schiffe versiegeln meist automatisch. Danach: Vakuum.</p>${page(75)}` },
      { title: 'Falling', html: `
        <p>Schaden = Fallhöhe in Metern ÷ 2, abgerundet. ${bad('Rüstung schützt nicht.')} Kontrollierter Sprung: Mobility, ${ok('jedes ' + SUCC + ' reduziert den Schaden um 1')}.</p>${page(75)}` },
      { title: 'Zero-G', html: `
        <ul>
          <li>${bad('−2 Dice')} auf Close Combat, Heavy Machinery, Mobility und Ranged Combat.</li>
          <li>Jede Bewegung braucht einen <b>Mobility</b>-Wurf (ohne den Abzug). Fehlschlag: du trudelst und ${st('Stress +1')}.</li>
          <li>Talent Zero-G Training hebt das auf.</li>
          <li>Bewegung in jede Richtung, kein Fallen.</li>
        </ul>${page(76)}` },
      { title: 'Explosions', html: `
        <p><b>Explosive Waffen</b>: normaler Fernkampfangriff aufs Ziel. Bei Treffer nehmen ${bad('alle anderen in der Zone denselben Schaden')}. Jeder darf einzeln ausweichen. Wer in teilweiser Deckung steht, zählt als in voller Deckung. ${bad('Geschlossener Raum: +2 Dice.')}</p>
        <p><b>Platzierte Sprengladungen</b> haben eine <b>Blast Power</b>: Ein Wurf mit Base Dice = Blast Power gegen alle in der Zone, ${bad('+1 Schaden je weiterem ' + SUCC)}. Kein Skill Roll, kein Push. Deckung gibt den vollen Armor-Wert der Barriere.</p>
        ${grid(['Blast Power', 'Grundschaden'], [['3', '1'], ['6', '2'], ['9', '3'], ['12', '4']])}${page(76)}` },
      { title: 'Fire', html: `
        <p>Brennende Zone mit <b>Intensität</b> (typisch 6–9): wer sie betritt oder die Runde darin beginnt, würfelt Base Dice = Intensität, ${bad('je ' + SUCC + ' = 1 Schaden')}. Durch Feuer Broken: statt Critical Injury Death Roll jede Runde.</p>
        <p><b>Feuer gefangen:</b> jede Runde erneut Schaden, bis ein Wurf 0 Schaden macht. Löschen: du selbst oder ein Freund auf Adjacent, Mobility, ${full} Action.</p>
        <p><b>Ausbreitung</b> (D6 zu Rundenbeginn):</p>
        ${table([['1–2', 'erlischt'], ['3–4', 'brennt weiter', 'r1'], ['5–6', 'springt auf eine Nachbarzone über', 'r3']])}${page(76)}` },
      { title: 'Acid Splash', html: `
        <p>Nimmt ein Xenomorph Schaden (außer durch Feuer), spritzt Säure auf alle <b>Adjacent</b>. Base Dice = Acid-Splash-Wert + erlittener Schaden (max. seine Health). Schaden 1, ${bad('+1 pro weiterem ' + SUCC)}. Jeder erlittene Schadenspunkt frisst die Rüstung um 1 Stufe an.</p>
        <p>Wer Schaden nahm, bekommt jede folgende Runde einen neuen Splash mit <b>halbierten</b> Würfeln, bis ein Wurf keinen Schaden macht.</p>` },
      { title: 'Disease', html: `
        <p>Ansteckung: passiver <b>Stamina</b>-Wurf, kein Push, die GM darf verdeckt würfeln. ${bad('Virulenz')} = negativer Modifikator (0, wenn nicht angegeben).</p>
        <p>Wirkung meist Fatigue, aber mit Stamina (statt Survival) modifiziert um die Virulenz, meist 1× pro Shift. ${ok('Gelingt der Wurf, ist die Krankheit besiegt.')}</p>
        <p>Ein Pfleger kann stattdessen <b>Medical Aid</b> würfeln, mit Ausrüstungsbonus.</p>
        <p class="hint">Androids sind immun.</p>${page(76)}` },
      { title: 'Radiation', html: `
        ${grid(['Strahlung', 'Rad-Punkte'], [['Weak', '1 pro Shift'], ['Strong', '1 pro Stretch'], ['Extreme', '1 pro Runde']])}
        <p>Bei jedem neuen Rad-Punkt: Base Dice = alle Rads, ${bad('je ' + SUCC + ' = 1 Schaden')}.</p>
        <p>Durch Strahlung Broken: Death Rolls im selben Intervall, bis du raus bist. Im Hotspot keine Health-Erholung. Danach heilt 1 Rad pro Shift.</p>${page(77)}` },
    ],
  },
  {
    key: 'fahrzeuge',
    title: 'Vehicles',
    topics: [
      { title: 'Vehicle Stats', html: `
        ${grid(['Wert', 'Bedeutung'], [
          ['Maneuverability', 'Modifikator auf Piloting für Manöver'],
          ['Speed', 'Zonen pro Fahr-Aktion'],
          ['Hull', 'Schaden, bis das Fahrzeug wrecked ist'],
          ['Armor', 'senkt eingehenden Schaden'],
        ])}${page(78)}` },
      { title: 'Driving', html: `
        <ul>
          <li>Normales Fahren braucht ${ok('keinen Wurf')}.</li>
          <li>Einsteigen/Aufsitzen: ${quick}. Motor starten: ${quick}.</li>
          <li>Fahren: ${quick}, bis zu Speed Zonen. Du kannst zweimal fahren.</li>
          <li>Manöver: Piloting + Maneuverability (${full}).</li>
        </ul>${page('78–79')}` },
      { title: 'Vehicle Combat', html: `
        <ul>
          <li>Armor senkt Schaden; Breach Limit gilt. Bordwaffen siehe Regelbuch S. 313.</li>
          <li><b>Person rammen</b>: Nahkampfangriff mit Piloting + Maneuverability. Grundschaden = ${bad('Hull ÷ 2')}, aufgerundet.</li>
          <li><b>Fahrzeug rammen</b>: Beide nehmen den Grundschaden, Extra-${SUCC} nur das Ziel.</li>
          <li><b>Wrecked</b> bei Schaden ≥ Hull: fahruntüchtig. Alle darin nehmen ${bad('3 Schaden')}; Mobility (keine Aktion), ${ok('jedes ' + SUCC + ' −1')}.</li>
          <li><b>Exponierte Passagiere</b> haben teilweise Deckung, aber keinen Fahrzeug-Armor.</li>
        </ul>${page(79)}` },
      { title: 'Component Damage (D6)', html: `
        <p>Wenn ein einzelner Treffer ≥ halbe Hull (aufgerundet) Schaden macht:</p>
        ${table([
          ['1', '<b>Fahrer getroffen</b>: nimmt denselben Schaden (nach Armor).', 'r2'],
          ['2', '<b>Passagier getroffen</b> (keiner da: neu würfeln).', 'r2'],
          ['3', '<b>Schleudern</b>: Piloting (keine Aktion), Fehlschlag = wrecked.', 'r2'],
          ['4', '<b>Waffe ausgefallen</b>.', 'r1'],
          ['5', '<b>Motor ausgefallen</b>. Luftfahrzeuge landen kontrolliert, eine Höhenzone pro Runde.', 'r2'],
          ['6', '<b>Treibstoffexplosion</b>: Feuer Intensität 9 für alle darin, Fahrzeug zerstört.', 'r3'],
        ])}${page(79)}` },
      { title: 'Aerial Vehicles', html: `
        <p>Höhe wird in Zonen gemessen; die Bewegung wird zwischen vertikal und horizontal aufgeteilt. Speed am Boden meist 1.</p>
        <p><b>Absturz</b>: ${bad('Schaden = Höhe × 2')}. Abfangen mit Mobility, ${ok('jedes ' + SUCC + ' −1')}.</p>${page(79)}` },
      { title: 'Vehicle Repairs', html: `
        <p>Heavy Machinery, ein Wurf pro Shift. Einer würfelt, andere helfen. ${ok('Jedes ' + SUCC + ' entfernt 1 Schaden')}; ab Hull ≥ 1 nicht mehr wrecked.</p>
        <p>Ausgefallener Motor oder Waffe: eigener Heavy-Machinery-Wurf, ein Shift.</p>${page(79)}` },
    ],
  },
  {
    key: 'wesen',
    title: 'NPCs, Synthetics & Xenomorphs',
    topics: [
      { title: 'NPCs', html: `
        <p>Kein Stress Level, pushen nie, würfeln nie Panik. Meist ohne Talente. Supply Ratings sinken pro Nutzung einfach um 1. Gruppen können gemeinsam handeln (wie Helfen).</p>` },
      { title: 'Synthetics', html: `
        <ul>
          <li>Höhere Attribute möglich. Kein Stress, keine Panik, kein Pushen, keine Fatigue.</li>
          <li>Brauchen weder Luft, Nahrung, Wasser noch Schlaf; immun gegen Vakuum, Kälte, Krankheit und meist auch gegen fremde Erreger.</li>
          <li>Bei 0 Health: D6 auf <b>Android Critical System Damage</b>. Weiterer Schaden bei 0: erneut würfeln, Dopplungen rutschen eine Zeile nach unten.</li>
        </ul>
        ${table([
          ['1', 'Pumpenriss: nächster Zug verloren'],
          ['2', 'Beinservos zerstört: Bewegung wird Full Action'],
          ['3', 'Armservos zerstört: nur einhändige Ausrüstung'],
          ['4', 'Kopf verdreht: Quick Actions werden Full Actions'],
          ['5', 'Rumpfbruch: bewegungsunfähig'],
          ['6', 'System Shutdown: nur noch per Comtech kontaktierbar'],
        ])}
        <p><b>Reparatur</b>: ein Shift + Comtech heilt alles; auch Selbstreparatur, aber nicht nach Shutdown.</p>
        <p><b>Shutdown</b>: nur reaktivierbar, um zu kommunizieren (Energiequelle, ein Stretch, Comtech, Power-Supply-Roll pro Stretch).</p>${page('77–78')}` },
      { title: 'Xenomorphs', html: `
        <ul>
          <li>Kein Stress, keine Panik, pushen nie.</li>
          <li><b>Speed</b> = Initiativekarten und volle Züge pro Runde.</li>
          <li><b>Signature Attack</b>: D6 auf der Tabelle der Kreatur.</li>
          <li>Natürliche Rüstung, oft schwächer gegen Feuer. Immun gegen Stun, Kälte, Vakuum.</li>
          <li>Unbeeinträchtigt von Dunkelheit.</li>
          <li>Treffer lösen Acid Splash aus. 1 Stretch Ruhe = volle Health.</li>
        </ul>` },
      { title: 'Broken Xenomorph (D6)', html: `${table([
        ['1', '<b>Rise Again</b>: scheinbar tot, im nächsten Zug +1 Health und steht wieder auf.', 'r1'],
        ['2', '<b>Wounded</b>: Speed −1, +1 Health; bei 1–3 auf D6 zu Zugbeginn flieht es.', 'r1'],
        ['3', '<b>Desperate Escape</b>: +1 Health, flieht sofort zwei Zonen weit.', 'r2'],
        ['4', '<b>Last Breath</b>: im nächsten Zug ein letzter Signature Attack, dann tot.', 'r2'],
        ['5–6', '<b>Torn Apart</b>: sofort tot.', 'r3'],
      ])}
        <p class="hint">Facehugger und Chestburster sterben bei 0 Health immer direkt.</p>` },
    ],
  },
];

// ---------- Ablaufdiagramme (eigene Umsetzung der Diagramme im Regelbuch) ----------

const box = (t, cls = '') => `<div class="fc-box ${cls}">${t}</div>`;
const arrow = (label = '') => `<div class="fc-arrow">${label ? `<span>${label}</span>` : ''}</div>`;
const split = (...cols) => `<div class="fc-split" style="--n:${cols.length}">${cols.map((c) => `<div class="fc-col">${c}</div>`).join('')}</div>`;

export const CHARTS = {
  skill: {
    title: 'Skill Roll',
    page: 42,
    html: `
      ${split(box('<b>Base Dice</b> = Attribut + Skill'), box('Base Dice anpassen für <b>Schwierigkeit</b>, <b>Gear</b> und <b>Hilfe</b>'))}
      ${arrow()}
      ${box('<b>Stress Dice</b> in Höhe des Stress Levels dazu', 'fc-st')}
      ${arrow()}
      ${box('<b>Alle Würfel werfen</b>', 'fc-key')}
      ${arrow()}
      ${split(
        box(`Kein ${SUCC}: <b>gescheitert</b>. Pushen möglich: Stress +1, neu würfeln.`, 'fc-bad'),
        box(`1+ ${SUCC}: <b>geschafft</b>. Für mehr ${SUCC} darfst du pushen.`, 'fc-ok'),
        box(`${HUG} auf Stress Dice: <b>Stress Response</b>.`, 'fc-st'),
      )}`,
  },
  stealth: {
    title: 'Stealth Sequence',
    page: 56,
    html: `
      ${box('<b>1 · PCs ziehen eine Zone.</b> Bei Sichtlinie zu einem NPC: passiver, vergleichender <b>Observation</b>-Wurf. Gruppe: bester Wurf zählt.', 'fc-key')}
      ${arrow()}
      ${split(box('<b>Eine Seite gewinnt</b> und darf:', 'fc-ok'), box('<b>Gleichstand</b>: Initiative ziehen.', 'fc-bad'))}
      ${arrow()}
      ${split(box('sich zeigen'), box('Ambush'), box('sich in der Zone verstecken'), box('zurückweichen, wie gekommen'))}
      ${arrow()}
      ${box('<b>2 · NPCs ziehen eine Zone</b> auf der verdeckten GM-Karte, Xenomorphs eine Zone pro Speed. Bei Sichtlinie: Wurf wie oben.', 'fc-key')}
      ${arrow()}
      ${box('<b>3 · Neuer Stretch.</b> Erst PCs, dann NPCs, wie in Schritt 1 und 2.')}`,
  },
  close: {
    title: 'Close Combat Attack',
    page: 62,
    html: `
      ${box('Ziel, Waffe und ggf. <b>Spezialangriff</b> ansagen', 'fc-key')}
      ${arrow()}
      ${box('Das Ziel entscheidet, ob es <b>abwehrt</b> (Quick Action, Interrupt)')}
      ${arrow()}
      ${split(
        box(`<b>Abwehr</b>: vergleichender Close-Combat-Wurf. Deine ${SUCC} minus die des Ziels.`),
        box('<b>Keine Abwehr</b>: normaler Close-Combat-Wurf.'),
      )}
      ${arrow()}
      ${split(
        box(`${SUCC} übrig: <b>Treffer</b>. Grundschaden +1 pro weiterem ${SUCC} (Spezialangriff: Wirkung statt Schaden).`, 'fc-ok'),
        box(`Kein ${SUCC} übrig: <b>verfehlt</b>.`, 'fc-bad'),
      )}`,
  },
  ranged: {
    title: 'Ranged Combat Attack',
    page: 66,
    html: `
      ${box('Ziel und Waffe ansagen, Modifikatoren (Zielen, Range, Deckung, Größe, Weak Spot)', 'fc-key')}
      ${arrow()}
      ${box('Das Ziel entscheidet, ob es <b>ausweicht</b> (Quick Action, Interrupt, Mobility)')}
      ${arrow()}
      ${split(
        box(`<b>Ausweichen</b>: Ranged Combat gegen Mobility. Deine ${SUCC} minus die des Ziels.`),
        box('<b>Kein Ausweichen</b>: normaler Ranged-Combat-Wurf.'),
      )}
      ${arrow()}
      ${split(
        box(`${SUCC} übrig: <b>Treffer</b>. Grundschaden +1 pro weiterem ${SUCC}, oder ein ${SUCC} zum Munitionssparen.`, 'fc-ok'),
        box(`Kein ${SUCC} übrig: <b>verfehlt</b>. Ggf. Friendly Fire.`, 'fc-bad'),
      )}
      ${arrow()}
      ${box(`<b>Ammo-Supply-Roll</b> (jeder ${HUG} = −1), außer Munition gespart.`, 'fc-st')}`,
  },
  damage: {
    title: 'Damage',
    page: 69,
    html: `
      ${box('Schaden um <b>Armor</b> senken', 'fc-key')}
      ${arrow()}
      ${box('Rest von der <b>Health</b> abziehen')}
      ${arrow('Health 0')}
      ${box('<b>Broken</b>: eine Bewegung pro Runde. <b>Critical Injury</b> würfeln.', 'fc-bad')}
      ${arrow()}
      ${split(
        box('<b>Nicht tödlich</b>: Effekt anwenden.'),
        box('<b>Tödlich</b>: Death Roll bei jedem Ablauf des Zeitlimits. Misslungen = tot.', 'fc-bad'),
      )}
      ${arrow()}
      ${split(
        box(`<b>Erste Hilfe</b> (Adjacent, Medical Aid, Full Action). ${SUCC}: stabilisiert, keine Death Rolls, +1 Health je ${SUCC}. Fehlschlag: Zeitlimit eine Stufe kürzer.`, 'fc-ok'),
        box('<b>Allein</b>: 3 gelungene Death Rolls = überlebt.'),
      )}
      ${arrow('solange Broken')}
      ${split(
        box(`<b>Erste Hilfe</b> (Adjacent) oder <b>Rally</b> (Command, Quick Action, gleiche Zone): +1 Health je ${SUCC}, nicht mehr Broken.`, 'fc-ok'),
        box('<b>Erholung</b>: 1 Health pro Stretch Ruhe, auch mit Critical Injuries.'),
      )}`,
  },
};
