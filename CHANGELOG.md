# Änderungsprotokoll

## 2026-12-13: Grafik realistischer

- **Umgebungslicht aus einem HDRI** (Poly Haven, CC0): weicheres Licht und echte Spiegelungen auf Tänzern und Parkett. Es ist eingebettet und funktioniert deshalb auch per Doppelklick. Im Ballsaal stark gedämpft, damit die Scheinwerferstimmung bleibt.
- **Umgebungsverdeckung (GTAO)** bei Grafik „hoch“: weiche Schatten in Ecken, unter den Armen und zwischen den Körpern. Eigenes Häkchen. Die Automatik schaltet bei zu niedriger Bildrate zuerst nur sie ab.
- **Weiche Kontaktschatten** unter den Tänzern (Grafik „hoch“ und „mittel“): die Füße stehen sichtbar auf dem Boden.
- **Tänzer:** fließende Gelenke statt Kugeln, Deltamuskel an der Schulter, geformter Rumpf, weichere Haut, ein ruhigeres Gesicht statt des Comic-Lächelns, vollere Haare. Der Rock ist oben etwas weiter, damit das Bein nicht mehr durchsticht.
- **Werkzeuge:** `tests/bild.mjs` (Bildschirmfotos zum Vergleichen), `tests/verpacke.js` (three.js-Module als normale Skripte), `tests/hdri.js` (HDRI einbetten). Neue Prüfungen für Bausteine, HDRI, Videoclip mit Verdeckung, Automatik, Kontaktschatten, Gelenke und Kopf. Die Prüfung „Einwickeln“ misst jetzt an einer festen Stelle.

## 2026-12-11: Prüfliste für den Tanzlehrer, Prüfstatus, Lizenz

- **Prüfliste** (`pruefliste.html`): die Figuren der neun Kerntänze (Discofox, Langsamer Walzer, Wiener Walzer, Foxtrott, Cha-Cha-Cha, Rumba, Jive, Tango, Slowfox) bis Bronze zum Ausdrucken, insgesamt 145. Je Figur Schrittdiagramm, Schritte von Herr und Dame, internationaler Name, Stufe, Zählung, Prüfcode und Kästchen zum Ankreuzen. Öffnet per Doppelklick, `?tanz=Rumba` zeigt einen Tanz.
- **Prüfstatus:** Vom Tanzlehrer bestätigte Figuren stehen in `figuren/geprueft.js` und zeigen in der Karte „Zur Figur“ und der Tanzlehrer-Ansicht „✓ vom Tanzlehrer geprüft“. Ändern sich ihre Schritte, passt der Prüfcode nicht mehr: das Kennzeichen verschwindet und ein Test schlägt fehl. `node tests/geprueft.js <ID> …` erzeugt die Einträge.
- **Schrittplan zum Ausdrucken** liegt jetzt in `js/schrittplan.js` (vorher in `js/app.js`) und wird von der Druckfunktion und der Prüfliste genutzt. `esc` liegt in `js/basis.js`. Ein Test stellt sicher, dass kein globaler Name in zwei Skripten deklariert ist.
- **Lizenz:** MIT (`LICENSE`), Abschnitt im README. Beschreibungstexte mit Quelle stichprobenartig gegen die Quellen geprüft: eigene Formulierungen.
- **Aufgeräumt:** `Vorstellung/` und `docs/claude-code-prompt.md` stehen in `.gitignore`.
- **Tests:** Kerntänze, Auswahl der Prüffiguren, doppelte globale Namen, Wiederherstellung von Raum und Lenkung im Schrittplan, Skripte der Prüfliste, Prüfcode, geänderte und unbekannte geprüfte Figuren, Kennzeichen.

## 2026-12-05 (2): Feste Kursstufen für alle Figuren

- **Keine geschätzten Stufen mehr:** 205 Figuren hatten keine festgelegte Kursstufe, sondern eine aus dem Schwierigkeitsgrad geschätzte (in der App „geschätzt“, im Katalog mit *). Betroffen waren vor allem Foxtrott, Blues, Rock'n'Roll, Polka, Bachata, Merengue, Boogie-Woogie, Tango Argentino, West Coast Swing und die übrigen Tänze des Welttanzprogramms. Alle stehen jetzt fest in `figuren/info.js`.
- **31 Stufen korrigiert:** Die Schätzung setzte einfache Unterarmdrehungen auf „Gold“. Im Discofox ist die Damendrehung aber Einsteiger-Stufe. Jetzt: Damendrehung rechts in Rock'n'Roll, Bachata, Merengue und Bugg sowie Platzwechsel im Bugg auf Einsteiger, in Foxtrott, Blues, Two Step, Disco-Samba, Cumbia und Mambo auf Bronze; Damendrehung links auf Bronze. West Coast Swing: Sugar Push, Left und Right Side Pass, Underarm Turn und Starter Step auf Einsteiger, Sugar Tuck auf Bronze. Polka-Grundschritte (vorwärts, rückwärts, seitwärts, Seitgalopp) auf Einsteiger, Rechtsdrehung auf Bronze. Merengue-Paardrehungen auf Einsteiger, Ochos im Tango Argentino auf Bronze, Salsa-Herrendrehung auf Silber. Keine Stufe wurde angehoben; bestehende Folgen bleiben also innerhalb ihrer Stufe.

## 2026-12-05: Führung vor dem ersten Schritt, Modi sauber wechseln, Takt-„1“ für Liedteile, Video Bild für Bild

- **Führung vor dem ersten Schritt (Discofox):** Vor jeder Figur mit erhobener Hand (Damendrehung, Platzwechsel, doppelte Drehung …) hebt der Herr die Hand schon im Tap davor. Zum Beginn der Figur ist sie zu drei Vierteln oben. Beim Platzwechsel zieht die Hand dabei schon zu seiner linken Seite, bei der Drehung geht sie gerade hoch. Die Führung in Zeitlupe zeigt „Herr hebt die Hand – schon vor dem ersten Schritt“.
- **🧩 Führung lesen:** Das Quiz hält jetzt vor der Figur an (0,45 Schläge vorher). Die Hand ist halb oben, die Dame hat noch nicht gedreht und der Herr noch keinen Schritt gemacht. Man erkennt die Figur also nur an der Führung. Die Hinweise sind entsprechend angepasst.
- **Ansage verriet die Lösung:** Mit eingeschalteter Figuransage hat das Führungsquiz die nächste Figur laut genannt. In beiden Quiz wird jetzt keine Figur angesagt, solange die Namen verdeckt sind.
- **Übungsmodi sauber wechseln:** Führungsquiz, Figuren-Quiz, Fehler-Lupe, Anschluss-Trainer und Führung in Zeitlupe merken sich den markierten Abschnitt und stellen ihn beim Schließen wieder her. Wechselt man direkt von einem Modus in den nächsten, kehrt man beim Schließen zur eigentlichen Folge zurück, nicht zur Übungsfolge des vorigen Modus.
- **Liedteile auf dem Taktanfang:** Wer mit Musik „Hier ist die 1“ drückt, legt die Takt-Eins für dieses Lied fest. Liedteile rasten dann auf den nächsten Taktanfang statt nur auf den nächsten Schlag, auch bei Liedern mit Auftakt. Schon gesetzte Teile werden nachgerückt. Das Einzählen vor einem Teil endet immer mit der „4“ direkt vor dem Teil, auch wenn am Liedanfang weniger als zwei Takte Vorlauf bleiben.
- **🎬 Video Bild für Bild:** Bisher nahm der Browser in Echtzeit auf. Auf langsamen Rechnern lief der Tanz im Video dadurch zu langsam (im Test 13,6 s statt 5,5 s). Jetzt ist jedes Videobild genau 1/25 s Tanzzeit; zeichnet der Rechner langsamer, dauert nur die Aufnahme länger. Gespeichert wird als WebM (VP9 oder VP8) mit richtiger Längenangabe und Sprungtabelle, damit Player spulen können. Browser ohne WebCodecs nehmen weiter in Echtzeit auf.
- **Tests:** Hand vor der Figur, Haltestelle des Quiz, Takt-Einrasten und Einzählen, WebM-Datei (auch über 30 s); im Browser Modiwechsel mit Abschnitt, Kamera, Tempo und stummer Ansage, kurzer und längerer Clip mit Länge und hellem erstem und letztem Bild.

## 2026-12-04 (5): Führung lesen, Schrittgröße, Liedteile, Übungsclip als Video

- **🧩 Führung lesen (Quiz):** Aus Sicht der Dame (Kamera hinter der Dame) tanzt das Paar den Discofox-Grundschritt. Kurz nachdem der Herr die nächste Figur einleitet, hält das Bild an. Figurname und Schrittansagen sind verdeckt. Zur Wahl stehen „Nächster Grundschritt“, „Damendrehung“ und „Platzwechsel“. Danach steht da, woran man es erkennt (Hand oben oder unten, Herr am Platz oder seitlich), und die Auflösung läuft mit 40 % in Schleife.
- **Schrittgröße:** Unter „🏛 Raum und Kleidung“ lassen sich alle Schritte kürzer (70 %) oder länger (130 %) tanzen. „📏 Vergleichen“ zeigt für die Folge Weg, Fläche und Abstand Herr–Dame bei kurzen, normalen und langen Schritten. Beispiel Walzer mit Rechtsdrehung: 6,8 m statt 8,1 m Weg und 1,7 × 1,3 m statt 2,2 × 1,7 m Fläche, der Abstand bleibt bei 38 cm.
- **Liedteile:** Mit eigener Musik beim Hören „📍 Teil hier“ drücken (Intro, Strophe, Refrain …). Der Teil wird auf den Schlag gelegt und je Musikdatei gespeichert. Zu jedem Teil lässt sich die Figur wählen, die dort beginnt; erreicht die Musik den Teil, springt der Tanz an den Anfang dieser Figur. „▶“ springt zum Teil, zwei Takte vorher, und zählt laut ein.
- **🎬 Als Video speichern:** Unter „🔁 Üben“ nimmt der Knopf den markierten Abschnitt (sonst die aktuelle Figur) einmal auf und speichert ihn als Video, mit Zählzeit, Schritten von Herr und Dame in ihren Farben, Figurname und der gewählten Kamera. Am Anfang und Ende steht das Bild je eine halbe Sekunde still. Das Format ist MP4, wenn der Browser es kann, sonst WebM. Die Aufnahme ist höchstens 960 Pixel breit.
- **Schwung über Figurengrenzen:** Gemessen: In den schwingenden Standardtänzen gleitet das Paar über die Figurengrenzen weiter, auch bei Walzer Rechtsdrehung → Rückwärts-Wechsel. Kurz still steht es nur dort, wo die Schritte es verlangen (Schließschritt, Schritte am Platz, Richtungswechsel). Ein Test sichert das ab.
- **Tests:** Führungsquiz (Hand, Drehung der Dame und Weg des Herrn an der Haltestelle), Schwung, Schrittgröße, Liedteile; im Browser alle vier neuen Funktionen, auch eine echte Videoaufnahme.

## 2026-12-04 (4): Fehler-Lupe, Führung in Zeitlupe, Wege von oben, Zählleiste im Editor, Standfuß dreht auf dem Ballen

- **🔍 Fehler-Lupe:** Die aktuelle Figur läuft im Wechsel mit einem typischen Fehler und richtig. Die Box sagt, welche Fassung gerade läuft und worauf man achten soll. Fehler je nach Tanz: auf der „3“ zu früh abgesenkt, kein Heben und Senken, vorwärts über die Spitze (Standard), mit der Ferse zuerst (Latein), Schritte zu groß, gehetzt statt im Takt, zu früh zu weit gedreht. Aufruf unter „🔁 Üben“ und in der Tanzlehrer-Ansicht.
- **🎯 Führung in Zeitlupe:** Die aktuelle Figur mit dem Schritt davor läuft mit 40 % in Schleife. Drei Spuren zeigen, wann der Herr führt (Hand heben, Haltung wechseln), wann die Dame ihr Gewicht verlagert und wann sie dreht; ein Zeiger läuft mit, darunter steht, was gerade passiert.
- **🗺 Wege von oben:** Die Wege aller Paare einer Runde auf der Tanzfläche, enge Begegnungen (Paarmitten näher als 90 cm) rot markiert. Ein Klick auf die Markierung oder in der Liste springt kurz davor und tanzt bis zur engsten Stelle.
- **Zählleiste im Figuren-Editor:** Unter der Schritttabelle stehen Herr und Dame auf derselben Zeitachse. Dreht einer noch, während der andere schon den nächsten Schritt setzt, erscheint eine Warnung. Ein Schritt in der Leiste antippen wählt ihn in der Tabelle.
- **Standfuß dreht auf dem Ballen:** Bisher drehte sich der Standfuß um den Knöchel, und der Ballen rutschte bei Drehungen bis zu 10 cm seitlich. Jetzt bleibt der Ballen am Boden stehen, die Ferse schwenkt. Der Versatz gilt nur für die Darstellung und wird abgebaut, während der Fuß beim nächsten Schritt in der Luft ist – die Schrittfolgen selbst bleiben unverändert.
- **Tests:** Ballen bleibt in allen Drehungen stehen, keine sichtbaren Fußsprünge über 1 cm, Fehler-Lupe für alle passenden Figuren, Zählleiste, Führungsdaten, Begegnungen; im Browser alle vier neuen Ansichten.

## 2026-12-04 (3): Tempo unabhängig von der Bildrate, saubere Übergänge, Abschnitt üben, Rhythmus mittippen

- **Tempo:** Die Wiedergabe rechnete pro Bild höchstens 50 ms weiter. Auf langsamen Rechnern (unter 20 Bildern pro Sekunde) tanzte das Paar dadurch zu langsam, bei 10 Bildern pro Sekunde nur mit halbem Tempo. Jetzt zählt der Takt die echte Zeit (bis 0,25 s je Bild); nur die weichen Bewegungen bleiben bei 50 ms begrenzt.
- **Weitere Paare:** Jedes Paar beendet seine eigene Runde. Durch Eckfiguren kann sie länger sein (Quickstep Bronze: 68, 74 und 74 Schläge). Bisher wechselten alle nach der Runde des ersten Paares, und den anderen fehlten Schläge.
- **Rumba-Übergang:** Beginnt eine Figur in fester Stellung (zum Beispiel Alemana aus dem Fächer) und steht die Dame woanders, wurde sie an den Startplatz versetzt; ihr Fuß sprang um bis zu 59 cm (Rumba Bronze nach dem Closed Hip Twist). Jetzt geht jeder Fuß mit seinem ersten Schritt vom alten Platz hinüber.
- **Technik und Animation stimmen überein:** Ob der Fuß mit der Ferse oder dem Ballen aufsetzt und wohin sich der Oberkörper neigt (Sway), kommt jetzt aus denselben Technikdaten wie die Techniktabelle – belegt aus der Quelle, sonst abgeleitet. Beispiel: Slowfox Basic Weave, Dame Schritt 1 „Ferse → Spitze“.
- **Abschnitt üben:** Unter „🔁 Üben“ Anfang und Ende beim gerade getanzten Schritt setzen, etwa die letzten zwei Schritte einer Figur und die ersten drei der nächsten. Der Abschnitt läuft in Schleife, mit dem Tempo-Trainer ab 60 % und jede Runde schneller.
- **🥁 Rhythmus mittippen:** Zu jedem Schritt die Leertaste oder „Tipp“ drücken. Angezeigt wird sofort „genau“, „zu früh“ oder „zu spät“ (in ms) und je Zählzeit der Durchschnitt – so sieht man, ob man etwa das „und“ im Cha-Cha immer zu früh setzt.
- **Tests:** keine Fußsprünge in allen eingebauten Folgen, Fußarbeit der Animation gleich der Tabelle in allen belegten Figuren, Sway im Basic Weave, Rhythmus-Auswertung; im Browser Tempo bei 10 Bildern pro Sekunde, eigene Runden der weiteren Paare, Abschnitt üben und Mittippen.

## 2026-12-04 (2): Fortschritt, Figuren-Quiz, QR-Code, mehr Tänze zum Einstieg

- **Fortschritt:** Im Dialog „Tanzen lernen“ zeigt „📊 Dein Fortschritt“ je Tanz, wie viele Figuren der Kursfolgen schon gelernt (◐) und sicher (✔, kommt erst in zwei Wochen oder später wieder) sind, dazu die geübten Übergänge. Eine Figur antippen startet den Lernmodus.
- **Quiz „❓ Figur erraten“:** Das Paar tanzt eine Figur des gewählten Tanzes ohne Namen. Ablauf, Figurenname, Erklärung und Figurenkarte sind verdeckt. Drei Namen stehen zur Wahl; danach folgen die Auflösung mit Stufe, Haltung und Drehung, der Spielstand und „🎓 Lernen“.
- **Anschluss-Trainer in Cha-Cha-Cha und Rumba:** Auch hier gibt es jetzt eine echte Frage. Der falsche Anschluss scheitert an der Haltung (zum Beispiel aus dem Fächer nur mit einer Fächer-Figur weiter). Die Frage nennt, worauf zu achten ist: freier Fuß oder Haltung.
- **Tanzen lernen für mehr Tänze:** Unter „Weitere Tänze“ stehen Cha-Cha-Cha, Rumba, Jive, Wiener Walzer, Tango, Samba, Salsa und Paso Doble mit ihrer ersten Kursfolge.
- **Teilen mit QR-Code:** „Link zum Teilen“ (Tanzfolge) und 🔗 (Übungsaufgabe) öffnen ein Fenster mit dem kopierten Link und einem QR-Code. Der Code lässt sich als Bild speichern (zum Ausdrucken im Kurs). Auf dem Handy gibt es „📤 Teilen …“. Der QR-Code entsteht im Browser (`js/qr.js`), ohne fremden Dienst.
- **Sicherung mit Wiederholungsplan:** „Exportieren“ nimmt den Wiederholungsplan mit, „Importieren“ führt ihn mit dem vorhandenen zusammen (je Übung gilt der zuletzt geübte Stand).
- **Suche:** Tänze sind jetzt auch Treffer („viennese“, „chacha“) und stellen den Tanzfilter um. Im leeren Suchfeld stehen die zuletzt gewählten Treffer.
- **Behoben:** Die Zwei-Figuren-Folge des Anschluss-Trainers zeigte „Beim Neubeginn passt der Anschluss nicht“, obwohl dort nur der Übergang zählt.
- **Tests:** Datentests für Haltungsfragen, Zusammenführen und Fortschritt des Plans, Quiz, Tänze in der Suche, Einstiegsfolgen und QR-Code (Suchmuster, Taktlinien, Formatinformation); der Kodierer wurde zusätzlich mit einem QR-Leser in allen Größen bis Version 40 geprüft. Browserprüfungen für Fortschritt, Quiz, Teilen-Fenster und Suche.

## 2026-12-04: Anschluss-Trainer im Walzer, Wiederholungsplan, Suche, Übungsaufgaben per Link

- **Anschluss-Trainer mit echter Frage:** In Tänzen, in denen ein Anschluss am Fuß scheitern kann (zum Beispiel Langsamer Walzer), stehen zwei passende und ein falscher Anschluss zur Wahl. Wer den falschen antippt, erfährt den Grund („Herr beginnt rechts, steht aber schon auf diesem Fuß“), der Knopf wird gesperrt, und man wählt noch einmal. Im Discofox passen wie bisher alle drei.
- **Wiederholungsplan:** Was im Lernmodus bis zur letzten Stufe geübt wurde (je Figur und Rolle) und jeder im Anschluss-Trainer geübte Übergang kommt nach 1, 3, 7, 14, 30 und 60 Tagen wieder.
  - „🔁 Wiederholen (Anzahl)“ neben „Tanzen lernen“ zeigt, was heute fällig ist. Die Liste steht im Dialog „Tanzen lernen“.
  - Eine Figur wird ab Stufe 3 („Zu zweit, langsam“) wiederholt. Wer eine Stufe zurück muss oder im Trainer falsch wählt, bekommt sie schon am nächsten Tag wieder. Früheres Üben verlängert den Abstand nicht.
- **Suche:** Neues Suchfeld unter „Was soll getanzt werden?“. Es findet Figuren und Folgen auch unter anderen Namen, vor allem den internationalen Turniernamen („Natural Turn“, „Closed Change“, „Fan“, „Cuddle“, „Change of Places“).
  - Groß- und Kleinschreibung, Umlaute („Koerbchen“) und ein Tippfehler je Wort („ploka“, „hokey stik“) stören nicht. Mehrere Wörter grenzen ein („walzer rechtsdrehung“).
  - Pfeiltasten wählen, Enter spielt, Esc schließt.
- **Übungsaufgaben per Link:** 🔗 in der Lernleiste und im Anschluss-Trainer kopiert einen Link zur gerade geübten Figur (mit Stufe und Rolle) oder zum Übergang, auf Wunsch mit einem Hinweis in eigenen Worten.
  - Wer den Link öffnet, sieht die Aufgabe mit dem Hinweis und startet sie mit einem Klick.
  - Eigene Figuren und Folgen reisen im Link mit und werden wie ein Import geprüft. Beschädigte oder unpassende Links werden verständlich abgelehnt.
- **Tests:** Datentests für Anschlusswahl im Walzer, Wiederholungsplan und Suche; Browserprüfungen für alle vier Funktionen. Die Browsertests warten nach dem Neuladen, bis alle Skripte geladen sind.

## 2026-12-03: Lernablauf für Einsteiger, Anschluss-Trainer, verlässliches Speichern und Offline-Update

- **Tanzen lernen:** Neuer Einstieg mit Discofox oder Langsamem Walzer und der Wahl Herr oder Dame. Ein Klick startet die Einsteiger-Kursfolge in Lernstufe 1 am ersten Schritt. Neue Besucher sehen die Auswahl beim ersten Start, sonst über „🎓 Tanzen lernen“.
- **Lernstand:** Folge, Figur, Rolle und Stufe werden im Browser gespeichert. „▶ Weiterüben“ führt nach dem Neuladen genau dorthin. Ungültige oder nicht mehr vorhandene Einträge werden beim Start still entfernt.
- **Lernmodus auf dem Handy:** Das Menü wird ausgeblendet, die Lernleiste steht unten. Zählzeit, Schrittdiagramm und „Nächster Schritt“ sind gleichzeitig sichtbar.
- **Folgenwechsel:** Fehler behoben, durch den ein Teil des Zurücksetzens in `setSource()` hinter einem Zeilenkommentar stand und nie ausgeführt wurde. Das betraf Einzelschritt-Ziel, Fußspuren, Schrittdiagramm, aktuelle Figur und Tänzerhaltung. Wer während der Einzelschritt-Wiedergabe neu begann oder Raum, Wandmodus oder Paarzahl änderte, lief bis zum alten Schrittziel weiter. Eine offene Frage der Übung Ausrichtung wird jetzt ebenfalls geschlossen.
- **Speichern:** „✔ Gespeichert“ erscheint nur, wenn der Browser die Daten wirklich geschrieben hat. Bei vollem oder gesperrtem Speicher erscheint eine Meldung mit dem Grund. Die Änderung bleibt in der Sitzung erhalten und lässt sich exportieren. Kurze Knopfmeldungen bleiben bei schnellen Wiederholungen nicht mehr hängen.
- **Herkunft der Technik:** Figurenkarte und Tanzlehrer-Ansicht nennen den echten Quellennamen. Bisher stand dort immer „BallroomGuide“, auch bei Figuren von Couple-Linedance Potsdam.
  - Sichtbar ist jetzt, ob Fußarbeit und Sway belegt sind (73 Figuren), ob nur die Schrittfolge einer Quelle folgt (34) oder ob alles abgeleitet ist.
  - In der Technikansicht tragen belegte Felder ein ✓. Der Technikkatalog hat eine Übersicht zum Belegstatus.
- **Offline-Update:** Der Service Worker lädt eine neue Fassung zuerst vollständig in einen Zwischenspeicher und aktiviert sie erst dann. Bei einem abgebrochenen Download bleibt die letzte vollständige Fassung aktiv, und ein Offline-Neustart funktioniert. Neuer Test `tests/offline.mjs`.
- **Anschluss-Trainer (zuerst für Discofox):** Im Ablauf steht vor jeder Figur ab der zweiten ein „⇄“: „Diesen Übergang üben“. Drei Schritte:
  1. Die vorige Figur wird gezeigt, am Ende hält der Simulator an.
  2. Drei mögliche Anschlüsse zur Wahl: der aus der Folge, möglichst einer ohne und einer mit Haltungswechsel. Danach die Erklärung, auf welchem Fuß Herr und Dame stehen, welcher Fuß frei ist und wie die Haltung wechselt.
  3. Die letzten drei Schritte der ersten und die ersten drei der gewählten Figur laufen in Schleife, ab 60 % Tempo, jede Runde 10 % schneller bis zum vollen Tempo.
  - Im Discofox endet jede Figur so, dass der Fuß für jede Folgefigur passt. Falsche Antworten gibt es deshalb nicht; der Trainer erklärt, dass hier die Haltung entscheidet. In Tänzen mit ungültigen Anschlüssen nennt er zusätzlich ein Beispiel, das nicht geht, und warum.
  - „Fertig“ kehrt zur ursprünglichen Folge an den Anfang der zweiten Figur zurück und stellt Tempo, Schleife, Einzähler und Lehrer wieder her.
- **Tests:**
  - Der Browsertest zum Rundenwechsel wartet nicht mehr fest 10 Sekunden, sondern auf den beobachtbaren Neubeginn. Er prüft genau einen Neubeginn und die lückenlose Zählung. Ursache der früheren Aussetzer: Der Testbrowser schafft mit Software-Grafik nur etwa 1 Bild pro Sekunde, die Spielzeit hängt an der Bildrate.
  - Mit `NUR=…` lassen sich einzelne Browserprüfungen ausführen.

## 2026-12-03: Weitere Country-Paartänze

- Vier weitere Tänze aus derselben Quelle (Couple-Linedance Potsdam):
  - **Cowboy Cha Cha** (Kelly Gellette & Michelle Stremche, 20 Zählzeiten, 4 Wände): Sweetheart mit der Dame links, beide gleich; bei den halben Drehungen am Platz wechselt sie die Seite, zum Schluss zwei Step Turns.
  - **Paula** (Kreistanz, 32 Zählzeiten, Sweetheart): stampfen, Seite tippen, Kicks, je eine ganze Drehung rechts und links mit fünf Schritten, vier Shuffles.
  - **Tango With The Sheriff** (Adrian Churm, 48 Zählzeiten, 4 Wände, geschlossene Haltung): Box, Seitschritte mit Stampfen, Rocks, Jazz Box, Kreuzschritte mit Sweep, Hitches. Die Dame tanzt gegengleich.
  - **Country & Western Cha Cha** (48 Zählzeiten, geschlossene Haltung): Rocks und Shuffles, Step Turns der Dame in die Schattenposition und zurück, Cross Rocks, Rocks mit ¼ Drehung, ganze Drehungen am Platz.
- Neue Haltung **Sweetheart links** (die Dame steht links vom Herrn).
- Der Two Step der Quelle (Shuffle, Schritt) wurde nicht übernommen; der vorhandene Two Step mit „schnell, schnell, lang, lang“ bleibt.

## 2026-12-03: Sixteen Step und Barn Dance

- Zwei neue Country-Kreistänze für Paare nach den Tanzbeschreibungen von Bernhard & Bianca (Couple-Linedance Potsdam, dieselbe Quelle wie die Annemarie-Polka):
  - **Sixteen Step** (24 Zählzeiten, Sweetheart): Fersen und Spitze tippen, zweimal stampfen, er tanzt einen Rocking Chair, während sie sich mit zwei Step Turns einmal links herum dreht, dann vier Shuffles vorwärts.
  - **Barn Dance** (32 Zählzeiten, gegenüber mit beiden Händen, er schaut zur Wand): Seite-ran-Seite, Grapevine mit Abklatschen (sie rollt mit ganzer Drehung), nebeneinander vier Hitch-Schritte in Tanzrichtung, rückwärts auseinander und wieder zusammen.
  - Je ein ganzer Ablauf, die einzelnen Teile zum Üben und zwei Folgen (viermal ganz; Teile üben, dann ganz). Beide laufen im Wandmodus in Tanzrichtung.
- Den Sweetheart Scottish derselben Quelle gibt es nicht: Nach der Beschreibung schauen Herr und Dame am Ende in entgegengesetzte Richtungen.

## 2026-12-02: Bogenweg der Dame, Partnerwechsel

- **Annemarie-Polka mit Partnerwechsel:** Mit mehreren Paaren an der Wand wandert jede Dame am Ende jeder Runde während ihrer zwei halben Drehungen zum Herrn des Paares davor und tanzt die nächste Runde mit ihm (Schalter unter „Raum und Kleidung“).
- Wandmodus: Übungsfolge Tango Argentino 1 neu zusammengestellt (lief falsch herum). Jetzt laufen 81 von 87 Folgen in Tanzrichtung, keine kommt der Wand oder den Partnern zu nahe; die Annäherung in der Tango-Kursfolge Gold ist durch den Bogenweg behoben.
- Engine: Führt der Weg der Dame näher als 30 cm am Herrn vorbei, geht sie in einem Bogen um ihn herum (Fuß und Körpergewicht folgen einer Kurve), statt durch ihn hindurch. In der Bibliothek sinken enge Stellen unter 25 cm von 76 auf 52 Figurenpaare.
- Damit nach der Quelle umgesetzt: **Paso Doble Spanish Lines** (mindestens 28 cm Abstand, vorher 4–12 cm) und **Jive Catapult** (die Dame geht am Herrn vorbei in den Tandem hinter ihm). La Passe bleibt schematisch (die Dame umrundet den Herrn zu dicht).

## 2026-12-02: Eckfiguren, Generator für die Wand, Ballsaal, Übung Ausrichtung

- **Übung Ausrichtung** (Profi-Bereich): Die Wiedergabe hält am Anfang jeder Figur an, du wählst, wohin der Herr schaut (in Tanzrichtung, diagonal zur Mitte, zur Mitte … zur Wand, diagonal zur Wand); die App zeigt richtig oder falsch, die richtige Antwort und den Punktestand und tanzt weiter.
- Weitere Paare und die nächste Runde werden schon 8 Schläge vor dem Rundenende vorausberechnet, die weiteren Paare nacheinander (kein Ruckeln am Rundenende).
- **Ballsaal-Betrieb:** bis zu 5 Paare. Im Wandmodus stehen sie gleichmäßig verteilt auf der Bahn rund um die Fläche; jedes weitere Paar kennt die Wege der schon berechneten und lenkt so, dass es ihnen nicht näher als etwa 1,3 m kommt. Auf der großen Fläche (12 × 9 m) bleiben 5 Paare immer über 1,2 m auseinander; auf der mittleren Fläche sind 3 Paare in höchstens 1,4 % der Zeit näher als 1 m (vorher bis 5,6 %). Mehr als 3 Paare sind auf der mittleren Fläche eng.
- Folgen-Generator: Ist „An der Wand entlang“ eingeschaltet, vergleicht er bei den fortschreitenden Tänzen drei Entwürfe und nimmt den, der am weitesten in Tanzrichtung um die Fläche kommt (je nach Tanz 20–150 % mehr Umlauf; etwa 2 Sekunden).
- Im Wandmodus wird an jeder Ecke eine passende Eckfigur eingeschoben (Slowfox Richtungswechsel oder Linksdrehung, Quickstep Linksdrehung mit Chassé oder Quick Open Reverse, Walzer Karree mit Linksdrehung, Tango Wiegeschritt mit Linksdrehung, Foxtrott/Marschfox/Two Step/Nordic Tango Linksdrehung, Wiener Walzer Linksdrehung …). Sie muss nach Fuß und Haltung zur vorigen und nächsten Figur passen und erscheint als „Ecke: …“. Abschaltbar unter „Raum und Kleidung“. Über alle Folgen der fortschreitenden Tänze: 141 Eckfiguren, 79 von 87 Folgen laufen in Tanzrichtung.

## 2026-12-02: Annemarie-Polka

- Neue Haltungen **Sweetheart** (Herr links hinter der Dame, beide Hände über ihren Schultern) und **rechte Hand hoch** (Drehung unter der rechten Hand); die Annemarie-Polka nutzt beide.
- Neuer Tanz **Annemarie-Polka** (Partytanz im Kreis, 16 Zählzeiten, Sweetheart-Position, Herr und Dame mit denselben Schritten): linke Ferse zweimal vorn auftippen, rechte Ferse zweimal, vier Shuffles vorwärts, bei den letzten beiden dreht die Dame je ½ rechts unter seiner rechten Hand. Nach der Tanzbeschreibung von Bernhard & Bianca (Couple-Linedance Potsdam, 2020). Dazu die Teile einzeln zum Üben und zwei Folgen. Im Wandmodus läuft sie im Kreis in Tanzrichtung, der Herr beginnt mit Blick in Tanzrichtung.
- Engine: Bei der Raumlenkung von Figuren mit eigenen Damenschritten wurde die Nachführung am Figurenende falsch gedreht angewendet; bei viel Lenkung entfernte sich die Dame (bei der Annemarie-Polka bis 2,8 m). Behoben.
- Engine: Tipps ohne Gewicht drehen bei der Raumlenkung nicht mehr mit, lange Figuren (über 8 Schritte) werden anteilig weniger gelenkt; im Wandmodus schaut die Lenkung höchstens etwa 16 Schläge voraus. Im Wandmodus laufen jetzt 80 von 87 Folgen in Tanzrichtung (vorher 77 von 85).

## 2026-11-24: An der Wand entlang in Tanzrichtung

- Neue Einstellung unter „Raum und Kleidung“: **An der Wand entlang in Tanzrichtung** (Standard: an). In den fortschreitenden Tänzen (Langsamer und Wiener Walzer, Tango, Slowfox, Quickstep, Foxtrott, Marschfox, Tango Americano, Nordic Tango, Tangowalzer, Walzer-Musette, Polka, Two Step, Tango Argentino) beginnt das Paar an der langen Seite der Fläche und tanzt gegen den Uhrzeigersinn an der Wand entlang, an den Ecken links herum.
- **Start des Herrn** wählbar: mit Blick zur Wand (Standard), diagonal zur Wand oder in Tanzrichtung. Weitere Paare beginnen an den anderen Seiten.
- Engine: Die Raumlenkung bewertet dann Vorankommen in Tanzrichtung, eine Bahn etwa 1,7 m von der Wand und den Partnerabstand in der nächsten Figur (unter 20 cm wird gemieden).
- Ergebnis: 77 von 85 Folgen dieser Tänze laufen in Tanzrichtung um die Fläche, keine kommt der Wand näher als 60 cm oder den Partnern näher als 20 cm. Zwei Folgen laufen noch falsch herum (Tango – Beispielfolge 4, Übungsfolge Langsamer Walzer 3), sechs bewegen sich kaum (am Platz getanzte Figuren).

## 2026-11-24: Discofox Push & Pull, Körbchen mit Drehung

- Engine: Neues Schrittfeld `dd` legt die Schrittrichtung der Dame fest, ohne ihren Platz in der Haltung zu ändern (Import und geteilte Links übernehmen es).
- Neue Figur **Körbchen mit Drehung**: eindrehen, im Körbchen gemeinsam eine ganze Drehung rechts herum – der Herr geht vorwärts, die Dame rückwärts, das Paar dreht um seine Mitte –, ausdrehen. Nur diese drei Teile, ohne zusätzliche Grundschritte (12 Zählzeiten). Dazu **Körbchen mit zwei Drehungen** (18 Zählzeiten, Stufe Silber). Schematisch, Stufe Bronze, mit Beispielfolge.
- Neue Figuren **Push & Pull mit einer Hand** (Hand L–R) und **mit beiden Händen** (offene Haltung): auf 1-2-3 schiebt der Herr die Dame weg, auf 4-5-6 zieht er sie heran; mit Armführung Stopp und Zug. Schematisch, Stufe Bronze. Dazu die Beispielfolge „Discofox – Push & Pull mit einer und beiden Händen“.

## 2026-11-24: Standardfiguren mit Quelle, Reverse Pivot

**Neu**
- 36 Standardfiguren nach den Schritttabellen von BallroomGuide neu aufgebaut, nicht mehr schematisch, mit Fußarbeit: Langsamer Walzer (Open Telemark, Wing, Contra Check, Hover Corté, Double Reverse Spin, Outside Spin, Turning Lock, Drag Hesitation, Back Whisk, Reverse Corté, Weave aus der Promenade, Progressives Chassé nach rechts, Cross Hesitation, Fallaway Reverse and Slip Pivot), Quickstep (Fishtail, V6, Running Right Turn, Running Finish, Cross Swivel, Quick Open Reverse, Hover Corté), Slowfox (Open Impetus, Hover Feather, Natural Weave, Weave aus der Promenade, Open Telemark, Fallaway Reverse and Slip Pivot, Bounce Fallaway), Tango (Open Reverse Turn, Back Open Promenade, Outside Swivel, Natural Twist Turn, Natural Promenade Turn, Contra Check, Fallaway Four Step), Wiener Walzer (Reverse Fleckerl).
- Langsamer Walzer **Reverse Pivot** als Kombination mit den ersten drei Schritten der Linksdrehung (1 2 3 &). Offen bleiben nur Sweetheart und Follow My Leader.
- Engine: Figuren mit eigenen Damenschritten, die in der Promenade beginnen, stellen die Dame in die V-Stellung.
- 84 Figuren mit Quelle, 72 mit belegter Fußarbeit; 85 noch schematisch.

**Geändert**
- Quickstep-Kursfolgen Bronze, Silber, Gold und 14 Übungsfolgen neu zusammengestellt, weil sich Start- und Endfuß einiger Figuren nach der Quelle geändert haben; fünf neue Übungsfolgen.
- Pivots (halbe Drehung auf einem Schlag) in zwei Vierteln, damit das Paar um seine Mitte dreht; Quickstep Reverse Pivot rück außenseitlich (CBMP).
- Spanish Drag (Tango) endet geschlossen.

**Nicht übernommen**
- Six Quick Run, Tipsy nach links, Top Spin, Slowfox Natural Twist Turn (Quelldaten widersprüchlich), Tango Oversway (mit der Fersendrehung der Dame zu eng), Paso Spanish Lines (Dame müsste danach im Bogen um den Herrn gehen).

## 2026-11-23 (Nacht): Abstände, Quellenabgleich, Übungsfolgen, Arme

**Behoben**
- Engine: Bei der Raumlenkung drehte eine Dame mit eigenen Schritten um ihren eigenen Fuß statt mit dem Paar und driftete seitlich weg (z. B. Spanish Lines nach Grand Circle: 8 cm). Jetzt wird ihre Lage mit der Drehung des Herrn mitgeführt.
- Engine: Der Anfangsausgleich ging bei Platz-Schritten verloren (z. B. Stop and Go nach dem Grundschritt: 8 cm, jetzt 31 cm); er greift schon ab 6 cm Abweichung.
- Alle 551 Figuren mit je drei Anschlüssen geprüft: 11 zu nahe Paare behoben (Promenade mit Damendrehung, Lasso, Turkish Towel, Alemana, Sixteen, Fregolina u. a.). Gemessen am Körperschwerpunkt bleibt die Dame überall unter 3,6 m/s.
- Generator: Eine Startfigur, zu der keine Figur hinführt, blockierte die Schleifensuche (Samba).
- Rope Spinning: Die Dame lief durch den Herrn; jetzt steht er im Mittelpunkt ihres Bogens.

**Neu**
- 18 Lehrplanfiguren nach den Schritttabellen von BallroomGuide neu aufgebaut, nicht mehr schematisch, mit Fußarbeit: Jive Toe Heel Swivels, Link, Simple Spin, Miami Special, Rolling off the Arm, Spanish Arms; Samba Corta Jaca, Argentine Crosses, Maypole, Natural Roll; Paso Doble Separation, Twist Turn, Coup de Pique, Flamenco Taps; Rumba Three Threes, Rope Spinning, Fencing; Cha-Cha Rope Spinning (`figuren/quellen.js`). 35 Figuren haben jetzt belegte Fußarbeit (vorher 22).
- Paso Doble Twist Turn in der Kursfolge Silber; Rumba Gold beginnt Fencing nach der Quelle aus dem Fächer.
- Einsteigerfolgen für Samba, Paso Doble und Salsa; 42 Übungsfolgen, damit fast jede Figur in einer festen Folge vorkommt (185 Folgen).
- Armaktionen für Dile que no, Sácala, Exhíbela, American Spin, Rolling off the Arm, Miami Special, Flamenco Taps, Three Threes; Browsertest misst, ob Arme durch den Partner gehen.

- Langsamer Walzer **Fallaway Whisk** (Gold) nach Dance Central ergänzt, als schematisch gekennzeichnet, weil die Quellseite nur gekürzt vorlag.

**Offen**
- Drei Figuren der Abgleichliste bleiben offen: Reverse Pivot (Walzer), Sweetheart und Follow My Leader (Cha-Cha); für die beiden Cha-Cha-Figuren gibt es keine frei zugängliche Schritttafel (Laird-Technik nur als Buch).

## 2026-11-23 (Abend): Kurslücken geschlossen, Einwickeln

**Neu**
- Zehn feste Kursfolgen: Gold für Jive, Quickstep, Slowfox und Salsa (kubanischer Stil), Silber für Samba, Bronze/Silber/Gold für Paso Doble, Bronze/Silber für Wiener Walzer. Alle schleifbar, innerhalb ihrer Stufe und mit mindestens 18 cm Abstand beim Wiederholen.
- Ein- und Auswickeln als Armbewegung: Beim Wechsel in oder aus Körbchen, Hammerlock, Brezel, Schal und Schatten führt das gefasste Händepaar über den Kopf dessen, um den gewickelt wird (`wickelWeg()` in `js/szene.js`).

**Behoben**
- Double Reverse Spin (Langsamer Walzer): Drehung anders verteilt (75°/105°/30° statt 75°/75°/60°), zweimal hintereinander kommen sich die Partner nicht mehr näher als 24 cm (vorher 15 cm).

**Bekannt**
- Paso Doble Twist Turn kommt der Dame nach manchen Figuren zu nahe; er ist deshalb in keiner Kursfolge.

## 2026-11-23: Lehrplan vollständig, Armführung

**Neu**
- 73 Figuren der Abgleichliste ergänzt (`figuren/lehrplan.js`), damit sind alle Figuren umgesetzt außer vier bewusst offenen (mit Grund im Lückenbericht). Alle sind schematisch (Kennzeichen „s“):
  - Langsamer Walzer: Fallaway Reverse and Slip Pivot, Hinge Line, Curved Feather, Natural Fallaway; Wiener Walzer: Reverse Fleckerl
  - Slowfox: Fallaway Reverse and Slip Pivot, Extended Reverse Wave, Curved Three Step, Oversway, Hover Corté
  - Quickstep: Tipsy nach links, Fallaway Natural Turn, Scatter Chassés, Oversway; Tango: Same Foot Lunge, Throwaway Oversway
  - Cha-Cha-Cha und Rumba: Rope Spinning, Sliding Doors, Advanced Hip Twist, Hip Twist Spiral, Three Threes; nur Cha-Cha: Turkish Towel, Chase; nur Rumba: Opening Out from Reverse Top, Three Alemanas, Continuous Hip Twist
  - Samba (10), Jive (11), Paso Doble (11), Salsa (7), Discofox: Lasso, Seilwurf, Sliding Doors
- Armführung innerhalb einer Haltung: Linie (freier Arm gestreckt), Zug (Hand holt heran), Stopp (Hand hält dagegen) je Schritt; bei Drehungen unter dem Arm kreist die Hand über dem Kopf dessen, der dreht. Zugeordnet u. a. für New Yorker, Hand to Hand, Fencing, Hockeystick, Alemana, Hip Twists, Cross Body Lead, Enchufla, Stop and Go, Spanish Lines.
- Schritt-Editor: Auswahl „Armführung“; die Technik-Tabelle zeigt die Armaktion. Import und geteilte Links übernehmen sie.
- Tests: jede neue Figur ohne Zusammenstoß (mindestens 20 cm), Abgleichliste vollständig, Armführung, Abspielen mit Armführung im Browser.


## 2026-11-22 (Abend): Technik je Schritt vollständig, Prüfung im Editor

- Technikdaten: Heben (Rise) und Senken (Fall) getrennt, Ferse/Spitze/Ballen/ganzer Fuß einzeln. Die Regel für Heben und Senken folgt jetzt dem Höhenverlauf (Walzer: Heben am Ende von 1, weiter auf 2, Senken am Ende von 3; Slow-Quick-Tänze: S hebt am Ende, Q oben, letztes Q senkt).
- `technikFigur()`: vollständige Technik jeder Figur für Herr und Dame, mit Ausrichtung bei festem Anfang (lange Seite, Blick in Tanzrichtung).
- Technikkatalog je Tanz unter `docs/technik/`: jeder Schritt jeder Figur mit allen Feldern.
- Figuren-Editor: Die bearbeitete Figur wird sofort geprüft (Startfuß, Endfuß, Gewichtswechsel, Takt, Anschlüsse).

## 2026-11-22 (Nachmittag): Offline, Import, Arme und Figuren mit Quelle

**Neu**
- Offline: Die installierte App speichert beim ersten Start alle Dateien und läuft danach vollständig ohne Internet.
- Import und geteilte Links werden geprüft. Nur gültige Figuren und Folgen werden übernommen, Probleme werden angezeigt.
- Fünf neue Haltungen mit eigener Handführung: beide Arme hoch (Tunnel), Hammerlock, Schal, Brezel, Schulterfassung. Neue Figur: Discofox Schulterfasser.
- 17 Figuren mit Quelle (BallroomGuide):
  - Langsamer Walzer: Left Whisk, Open Impetus, Closed Wing, Turning Lock nach rechts
  - Slowfox: Natural Telemark, Hover Cross, Natural Zig-Zag
  - Quickstep: Tipsy, Rumba Cross
  - Tango: Promenade Link, The Chase, Reverse Outside Swivel
  - Cha-Cha-Cha und Rumba: Reverse Top und Curl, Rumba Closed Hip Twist
- Fußarbeit laut Quelle für fünf vorhandene Walzerfiguren. Insgesamt 22 Figuren mit belegter Technik.
- Feste Kursfolgen: Cha-Cha-Cha und Rumba Bronze und Gold, Tango Silber, Langsamer Walzer Gold.

**Geändert**
- Abstandsausgleich für alle Figuren mit eigenen Damenschritten, wenn die Dame zu nah steht.
- Fächer, Hockeystick und Alemana: Stufe Bronze statt Silber (wie in der Abgleichliste).
- West Coast Swing Right Side Pass: Die Dame hat eigene Schritte statt eines 1,3-m-Schritts.
- Lückenbericht nennt Gründe für bewusst offen gelassene Figuren.

## 2026-11-22: Folgenprüfung, Takt und belegte Figuren

**Behoben**
- Generator: Endfigur und „zurück in die Grundhaltung“ gelten gemeinsam. Eine unmögliche Kombination liefert eine Fehlermeldung statt einer Folge.
- Generator: Die erzwungene Endfigur hält die Wiederholungsregel ein. Start- und Endfigur über der Höchststufe werden abgelehnt; in der Oberfläche sind sie nicht wählbar.
- `folgePruefen([])` meldet eine leere Folge. Die Simulation nutzt dieselbe Figurenbibliothek wie die Metadaten (`flatten(src, figs)`). Eine fehlgeschlagene Simulation ist ein Fehler, kein grünes Ergebnis.
- Neue Schleifenprüfung (letzte → erste Figur). Sie gilt für erzeugte Folgen und wird im Editor und in der Ablaufliste angezeigt.
- Haltungsregeln ergänzt: Seitenposition nur in dieselbe Position; Promenade im Standardtanz nur in eine Promenaden-Figur. Der Wechsel in die Promenade ist als „vereinfacht“ markiert.
- Tango Argentino bekam fälschlich den Bewegungsstil des Tangos, Disco-Samba den des Discofox. Neu ist die Tabelle `TANZ_DATEN` mit Stil, Takt, Zählschema und Phrase je Tanz.
- Metronom: Die betonte Eins läuft über Figurenwechsel und Neubeginn durch. Beginnt eine Figur auf 2, endet das Einzählen auf der Eins davor.
- Tipple-Chassé: letzter Schritt war 2 statt 1 Schlag lang.
- „Seitschritte (Chassé nach links)“ führte nach rechts. Umbenannt und als Alias von „Chassés nach rechts“ gekennzeichnet; sechs Dubletten insgesamt als Alias gekennzeichnet. Zwei doppelte Namen eindeutig gemacht.
- Abgleichliste: Link und Whip zeigten auf dieselbe Figur. Jetzt gibt es einen kombinierten Eintrag, „Link (allein)“ steht als offen.
- Qualitätsprüfung: Pausen ohne Zählzeit sind erlaubt, Rhythmusvarianten werden ausgenommen. Ergebnis: 0 Fehler, 0 Warnungen.

**Neu**
- Sechs Figuren mit Quelle (BallroomGuide): Slowfox Basic Weave, Quickstep Natural Pivot Turn und Reverse Pivot, Tango-Rock links und rechts, Cha-Cha-Cha Closed Hip Twist. Fußarbeit und Sway beider Rollen sind hinterlegt.
- Feste Kursfolgen Bronze und Silber für Slowfox, Quickstep und Salsa (kubanischer Stil).
- Regressionstests (72 Tests) und erweiterter Starttest mit Abspielen, Schleife und Takt.

## 2026-11-18: Ausbau zum Lernsystem

**Neu**
- 57 Aufbaufiguren für Slowfox, Quickstep, Langsamen Walzer, Tango, Cha-Cha-Cha, Rumba und Salsa (`figuren/profi.js`), darunter Open Impetus, Feather Finish, Curved Feather, Hover Feather, Tumble Turn, Bounce Fallaway, Natural Weave, Fishtail, V6, Six Quick Run, Running Right Turn, Open Telemark, Wing, Contra Check, Hover Corté, Spanish Drag, Oversway, Throwaway Oversway, Same Foot Lunge und Chair
- Abgleichliste je Tanz mit den Stufen Bronze, Silber, Gold, Goldstar und Turnier (`figuren/syllabus.js`)
- Technikdaten je Schritt, optional einblendbar: Belastungsfuß, freier Fuß, Fußtechnik, Heben und Senken, CBM, CBMP, Sway, Ausrichtung (`js/technik.js`)
- Tanzlehrer-Ansicht mit Beschreibung, Technik, typischen Fehlern, Hinweisen für Herren und Damen und Unterrichtsmodus
- Profi-Lernmodus: Stopp nach jedem Schritt, Markierung von belastetem Fuß und nächstem Schritt, Ansage der Zählzeit
- Turniermodus: Tanzrichtung, Ausrichtung, Ecken und Raumaufteilung auf der Fläche
- Figuren-Qualitätsprüfung in der App
- Folgen-Generator: fertige Bronze-, Silber-, Gold- und Goldstarfolgen, berücksichtigt Technik und Tanzrichtung
- Kataloge unter `docs/`, Entwicklerdokumentation, dieses Protokoll

**Geändert**
- Kursstufen um Goldstar und Turnier erweitert
- `docs/tanzfiguren.md` heißt jetzt `docs/figurenkatalog.md`

## 2026-11-17: Kursstufen und Folgen-Generator

- Kursstufen, Filter nach Stufe, Typ und Haltung, Karte „Zur Figur“
- Übergangsprüfung und Folgen-Generator
- 21 Kursfiguren und 19 Kursfolgen, Testsuite unter `tests/`
