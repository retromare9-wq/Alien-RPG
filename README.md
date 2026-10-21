# Alien RPG

Private Web-App (PWA) für ALIEN RPG (Evolved Edition): Charakterbögen für PCs und NPCs, Würfeln mit Basis- und Stresswürfeln, Pushen, Stress Response und eine Übersicht über Stress und Health aller Figuren.

Alle Daten bleiben lokal im Browser des Geräts. Backups gehen über **Daten → Backup exportieren**.

## Auf dem Android-Handy installieren

1. GitHub Pages aktivieren: *Settings → Pages → Build and deployment → Source: Deploy from a branch*, Branch auswählen, Ordner `/ (root)`.
2. Die angezeigte Adresse (`https://<user>.github.io/Alien-RPG/`) in Chrome öffnen.
3. Menü ⋮ → **Zum Startbildschirm hinzufügen** bzw. **App installieren**.

## Zweite App: RPG INSP

Im Ordner [`inspiration/`](inspiration/) liegt eine eigenständige App, die für ausgewählte Kategorien zufällige Ideen würfelt (Gegenstände, Räume, Gerüche, Graffiti, Buchtitel …). Sie ist unter `https://<user>.github.io/Alien-RPG/inspiration/` erreichbar und wird genauso installiert wie Alien RPG. Danach hat sie ein eigenes Icon.

Die Listen stehen in [`inspiration/js/listen.js`](inspiration/js/listen.js). Dort kannst du einfach Einträge ergänzen oder ändern oder neue Kategorien anhängen.

## Orte mit dem Karten-Editor abgleichen

Die Ortsliste lässt sich mit dem Karten-Editor im Projekt `apollo-terminal` abgleichen – über ein privates GitHub Gist (`oxi-neroponti-raumliste.json`):

1. Auf GitHub einen Token (classic) mit nur dem Recht **gist** erstellen.
2. In der App unter **⚙ Daten → Orte mit dem Karten-Editor abgleichen** eintragen und „Verbinden“ – die App legt das Gist mit ihrer Ortsliste an.
3. Im Editor oben **RAUMLISTE ☁** öffnen und denselben Token eintragen.

Änderungen werden nach wenigen Sekunden hochgeladen und spätestens nach 30 Sekunden (bzw. beim Öffnen der App) übernommen. Beim Zusammenführen gewinnt je Feld die neuere Änderung; gelöschte Orte werden ebenfalls übertragen. Die Logik steckt in `js/sync.js` (identisch in beiden Projekten).

## Lokal starten

```sh
npx http-server -c-1 .
```

## Tests

```sh
npm test
```

## Umgesetzte Regeln

- Basiswürfel = Attribut + Skill (+ Modifikatoren), mindestens 1. Stresswürfel = Stress Level.
- 6 = Erfolg. 1 auf einem Stresswürfel löst eine Stress Response aus.
- Pushen: einmal, nicht nach einer 1 auf Stresswürfeln, nicht wenn Deflated, nie bei NPCs. Stress +1 (Jumpy: +2), entsprechend mehr Stresswürfel, alle Würfel ohne 6 werden neu gewürfelt.
- Stress Response: D6 + Stress Level − Resolve. Eine bereits aktive Response gibt stattdessen +1 Stress. Mess Up (7+): Aktion scheitert, +1 Stress. Deflated entfernt Jumpy.
- Tunnel Vision / Aggravated / Shakes / Frantic ziehen automatisch 2 Würfel bei Würfen auf Wits / Empathy / Agility / Strength ab.
