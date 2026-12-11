# Ausrichtung des Paartanz-Simulators (Entscheidungen vom 2026-12-11)

Ergebnis einer Befragung („Grilling“) des Projektinhabers. Alle Punkte sind bestätigt.

## Zielgruppe und fachliche Instanz

- Der Simulator ist eine **Übungshilfe für den Inhaber, seinen Tanzpartner und seine Tanzschule**, nicht ein Angebot für alle Tänzer.
- Für die Kerntänze hat **ein Tanzlehrer das letzte Wort**. Für alle übrigen gelten nur veröffentlichte Quellen; ohne Quelle bleibt eine Figur „schematisch“.

## Kerntänze

Discofox, Langsamer Walzer, Wiener Walzer, Foxtrott, Cha-Cha-Cha, Rumba, Jive, Tango, Slowfox (9 Tänze).
Die übrigen 29 Tänze sind standardmäßig ausgeblendet und unter „Weitere Tänze“ einschaltbar. Gespeicherte Folgen und geteilte Links zu ihnen funktionieren weiter.

## Funktions-Stopp

- Bis der Tanzlehrer die Kerntänze geprüft hat, gibt es nur Fehlerbehebung und Inhalte, keine neuen Funktionen.
- Entfernt werden: Spotify / Apple Music, Ballsaal mit mehreren Paaren. Alte Einstellungen und Links mit diesen Angaben werden stillschweigend ignoriert.
- Unter „Erweitert“ versteckt werden: Turniermodus, Übungsclip (Video), Liedteile.

## Fachliche Prüfung

- **Prüfliste** zum Ausdrucken für die 9 Kerntänze, Stufen Einsteiger und Bronze. Je Tanz kommen die Grundschritte zuerst.
- Inhalt je Figur: Name (deutsch und international), Stufe, Zählung, die Schritte von Herr und Dame als kurze Liste, ein Schrittdiagramm von oben, Kästchen „stimmt / stimmt nicht“ und Platz für Anmerkungen. Keine Technikdaten.
- Dazu kommt eine gemeinsame Sitzung am Bildschirm für unklare Figuren.
- Ergebnis wird je Figur in `GEPRUEFT` festgehalten (Datum, „Tanzlehrer“, Anmerkung, Prüfwert über die Schritte). Ändert sich eine geprüfte Figur, schlägt ein Test fehl.
- In der App bekommen nur geprüfte Figuren ein Kennzeichen „✓ vom Tanzlehrer geprüft“. Ungeprüfte Figuren bekommen kein zusätzliches Kennzeichen.

## Technik und Mitarbeit

- Der Start per Doppelklick (`file://`) bleibt Pflicht: keine ES-Module, kein Bundler, kein Build-Schritt.
- Andere sollen mitarbeiten können: `app.js` wird schrittweise in normale Skriptdateien mit klaren Namensbereichen aufgeteilt, mit Tests nach jedem Schritt.
- GitHub Actions führt alle Tests bei Push und Pull Request aus. Dazu kommt ein `CONTRIBUTING.md`.
- Lizenz: MIT für den Code. Figurendaten mit Quellenangabe, keine wörtlich übernommenen Beschreibungen.

## Repository

- `Vorstellung/` (Video und Schnittprojekte, 125 MB) gehört nicht ins Repository. (Geprüft am 2026-12-11: war nie eingecheckt. Die Größe von `.git` kommt von unkomprimierten Einzelobjekten.)

## Reihenfolge

1. Werkzeuge (Node, git), Tests als Ausgangsstand
2. Repo aufräumen
3. Lizenz und Texte
4. Prüfliste
5. Prüfstatus (`GEPRUEFT`)
6. Umfang verkleinern („Weitere Tänze“, „Erweitert“, Spotify und Ballsaal entfernen)
7. GitHub Actions und `CONTRIBUTING.md`
8. `app.js` aufteilen
