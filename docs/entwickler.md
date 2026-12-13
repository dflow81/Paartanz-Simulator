# Entwicklerdokumentation

Der Simulator ist eine statische Webseite ohne Build-Schritt. Alle Skripte sind normale `<script>`-Dateien und teilen sich einen globalen Namensraum. Die Ladereihenfolge steht in `tanzsimulator.html`.

## Ladereihenfolge und Aufgaben

| Datei | Aufgabe | braucht Fenster |
|---|---|---|
| `js/basis.js` | Richtungen, Haltungen, `S()`, `tanz()`, `folge()` | nein |
| `figuren/*.js` | Figuren und Folgen | nein |
| `figuren/info.js` | Kursstufe, Typ, Beschreibung je Figur (`INFO`) | nein |
| `figuren/belegt.js` | Figuren mit Quelle (`QUELLEN`) und belegter Fußarbeit (`TECHNIK_DATEN`) | nein |
| `figuren/lehrplan.js` | Lehrplan-Ergänzung: 73 schematische Figuren der Abgleichliste mit Stufe und Beschreibung (`LEHRPLAN_NEU`) | nein |
| `figuren/quellen.js` | Mit Quelle abgeglichene Figuren (BallroomGuide): ersetzen die schematischen Fassungen, mit Fußarbeit in `TECHNIK_DATEN` (`QUELLE_GEPRUEFT`) | nein |
| `figuren/arme.js` | Armaktionen je Schritt (Feld `arm`), per Regel und gezielt | nein |
| `figuren/syllabus.js` | Abgleichliste je Tanz und Stufe (`SYLLABUS`) | nein |
| `figuren/aliase.js` | Zweitnamen für die Suche (`ALIASE`, `SYNONYME`, `TANZ_ALIASE`) | nein |
| `js/speicher.js` | eigene Figuren und Folgen im Browser | nein (`localStorage`) |
| `js/engine.js` | Schrittsimulation von Herr und Dame, Raumlenkung | nein |
| `js/figurdaten.js` | `figMeta`, `uebergang`, `schleifePruefen`, `folgePruefen`, `folgeErzeugen`, `folgeFuerStufe` | nein |
| `js/technik.js` | `technikVon`, `ausrichtung`, `lehrerDaten`, `qualitaetFigur`, `qualitaetAlle` | nein |
| `lib/three.js`, `lib/*.js` | three.js r160 und verpackte Bausteine (siehe „Grafik“) | ja |
| `lib/umgebung.js` | eingebettetes HDRI (`UMGEBUNG_HDR`, base64) | nein |
| `js/szene.js` | 3D-Szene und Tänzer, Umgebung (`ENV`), Umgebungsverdeckung (`zeichne`, `aoAktiv`), Kontaktschatten (`kontakt`) | ja |
| `js/app.js` | Wiedergabe, Menüs, Editoren, Musik | ja |
| `js/lernen.js` | Lernmodus in fünf Stufen, Einstieg für Anfänger | ja |
| `js/anschluss.js` | Anschluss-Trainer („⇄“ im Ablauf) | ja |
| `js/wiederholen.js` | Wiederholungsplan („🔁 Wiederholen“) | ja |
| `js/suche.js` | Suchfeld für Figuren und Folgen | ja |
| `js/qr.js` | QR-Code-Kodierer (Byte-Modus, Fehlerkorrektur M/L, Version 1–40) | ja |
| `js/aufgabe.js` | Übungsaufgaben per Link (`#aufgabe=`), Teilen-Fenster mit QR-Code | ja |
| `js/fquiz.js` | Quiz „❓ Figur erraten“ | ja |
| `js/ueben.js` | Abschnitt üben (Schleife über frei gewählte Schritte), Rhythmus mittippen | ja |
| `js/lupe.js` | Fehler-Lupe (Figur mit Fehler und richtig im Wechsel) | ja |
| `js/fuehrung.js` | Führung in Zeitlupe (Spuren Hand, Gewicht, Drehung) | ja |
| `js/fuehrquiz.js` | Führungsquiz „🧩 Führung lesen“ (Discofox, aus Sicht der Dame) | ja |
| `js/raum.js` | Wege von oben, enge Begegnungen, Schrittgröße mit Vergleich | ja |
| `js/lied.js` | Liedteile in der eigenen Musik (Figur je Teil, Sprung mit Einzählen) | ja |
| `js/clip.js` | Übungsclip als Video (Bild für Bild mit WebCodecs, sonst MediaRecorder) | ja |
| `js/webm.js` | WebM-Datei aus kodierten Bildern schreiben und lesen (`webmBauen`, `webmLesen`) | nein |
| `js/profi.js` | Technikanzeige, Tanzlehrer, Profi-Lernmodus, Turniermodus, Qualitätsprüfung | ja |

## Datenmodell

Eine Figur ist `{name, dance, bpm, steps, dame?}`. Ein Schritt entsteht mit `S(Fuß, Richtung, cm, Schläge, Zählung, Drehung°, Haltung)`. Drehung positiv heißt links. Fehlt `dame`, tanzt die Dame gegengleich und die Engine berechnet ihre Position aus dem Herrn.

Zusätzliche Schrittfelder:
- `tip`: Führungshinweis
- `df`: besondere Fußarbeit der gegengleichen Dame, z. B. `'ferse'`

Zusätzliches Figurenfeld:
- `ganz`: Die Dame gleicht ihren Anfangsabstand schon in der ersten Figurenhälfte aus.

Alles Ableitbare wird nicht gespeichert, sondern von `figMeta()` berechnet: Füße, Haltungen, Drehung, Schläge, Rhythmus, Schwierigkeit.

`INFO[id] = [Stufe, Typ, Beschreibung, Hinweis]`. Stufen: 1 Einsteiger, 2 Bronze, 3 Silber, 4 Gold, 5 Goldstar, 6 Turnier, 7 Freies Tanzen. Hinweis `v` = Armführung vereinfacht, `s` = Schrittfolge schematisch.

`SYLLABUS[Tanz][Stufe]` enthält Einträge `'Name=kurzeId'` (umgesetzt, ohne Präfix `b_`) oder `'Name'` (fehlt noch). Trägt man eine neue Figur dort ein, verschwindet sie aus dem Lückenbericht und bekommt die Stufe, sofern `INFO` keine festlegt.

## Tanzdaten: Stil, Takt, Zählschema, Phrase

`TANZ_DATEN` in `js/engine.js` ist die einzige Quelle für Bewegungsstil, Takt (Schläge pro Takt), Zählschema und Phrase (Schläge, in deren Vielfachen eine Figur aufgehen soll) je Tanz. Engine (Metronom), Metadaten (`taktOf`) und Qualitätsprüfung (`phraseVon`) lesen daraus. Tanznamen, die dort fehlen (eigene Figuren), werden über den Namen eingeordnet; „Argentin…“ wird vor der allgemeinen Tango-Regel geprüft.

Weitere Tabellen in `figuren/info.js`:
- `ALIAS[id] = [zielId, Erklärung, 'v'?]` für Figuren mit denselben Schritten wie eine andere Figur. Beide IDs bleiben gültig.
- `RHYTHMUS_VARIANTE[id]` für bewusst abweichende Figurenlängen; die Qualitätsprüfung meldet sie nicht als Fehler.

Pausen (`halt`) dürfen ohne Zählzeit stehen. Ein Schritt ohne Zählzeit gilt als Datenfehler.

## Takt in der Wiedergabe

Die betonte Eins wird ab dem Anfang der Folge durchgezählt (`taktZaehl` in `js/app.js`), über Figurenwechsel und den Neubeginn hinweg (`taktBasis`). Beginnt die erste Figur nicht auf 1 (Cha-Cha auf 2), zählt das Einzählen bis zur Eins davor (`einzaehl`).

## Regeln der Übergangsprüfung

`uebergang(A,B)` verlangt denselben Tanz, den freien Fuß für Herr und Dame und eine passende Haltung. Feste Haltungsregeln:
- Fächer schließt nur an Fächer an.
- Aus einer Seitenposition (Körbchen, Schatten) geht es nur in dieselbe Position.
- In den fünf Standardtänzen folgt auf eine Figur, die in der Promenade endet, eine Figur, die in der Promenade beginnt.

Alle anderen Haltungswechsel sind erlaubt und werden als Hinweis gemeldet. Beginnt eine Standardfigur in der Promenade, obwohl die vorige nicht dort endet, ist der Wechsel als „vereinfacht“ markiert.

`schleifePruefen(items)` prüft den Übergang von der letzten zur ersten Figur. `folgePruefen(items, {schleife:true})` nimmt ihn in die Fehlerliste auf. Der Folgen-Generator erzeugt nur schleifbare Folgen. Alle Vorgaben (Start, Ende, Höchststufe, Wiederholung, Grundhaltung, Schleife) gelten gemeinsam. Unmögliche Kombinationen liefern eine Fehlermeldung und keine Folge.

## Technikableitung

`technikVon(steps, sty)` arbeitet mit Regeln:
- Fußtechnik aus Richtung und Tanzstil
- Heben und Senken aus der Zählzeit (`RISE` in der Engine)
- CBM bei Vor- oder Rückschritten mit mindestens 30° Drehung in Standardtänzen
- CBMP bei gekreuzten und außenseitlichen Schritten
- Sway zur Innenseite der Drehung in Schwungtänzen

Die Ergebnisse sind Näherungen. Für Figuren mit Quelle stehen Fußarbeit und Sway beider Rollen in `TECHNIK_DATEN` (`figuren/belegt.js`) und ersetzen die abgeleiteten Werte.

## Prüfen und Dokumentation erzeugen

```
node tests/test.js     # Daten, Übergänge, Generator, Technik, Qualität, Grafik-Bausteine und HDRI
node tests/start.mjs   # Seite in Chromium ohne Fenster bedienen (per file://): Lernablauf, Speichern, Folgen abspielen, Takt und Schleife, Grafik
                       # NUR="Speichern|Lernmodus" node tests/start.mjs  führt nur passende Prüfungen aus
node tests/offline.mjs # Offline-Update mit Service Worker: unterbrochenes und erfolgreiches Update, Offline-Neustart
node tests/bild.mjs <ordner>   # Bildschirmfotos für Grafikvergleiche (Paar je Grafikstufe, Ballsaal, Saal, Gesichter, Füße, durchsichtig, gespiegelt)
node tests/doku.js     # Kataloge unter docs/ neu erzeugen
```

Die Browser-Tests (`start.mjs`, `offline.mjs`, `bild.mjs`) brauchen Chromium (`/usr/bin/chromium`). Unter Node 20 mit `node --experimental-websocket tests/….mjs` starten, ab Node 22 ohne die Option.

Vor jedem Hochladen die `?v=`-Nummer in `tanzsimulator.html` und `pruefliste.html` erhöhen.

## Grafik

- **Bausteine:** three.js r160 hat Lader und Nachbearbeitung nur als ES-Module. Sie liegen verpackt als normale Skripte in `lib/` (`RGBELoader`, `Pass` mit `FullScreenQuad`, `GTAOPass` mit Shadern, `SimplexNoise`, Weichzeichner). Neu verpacken: `node tests/verpacke.js <quelle.js> <Name> > lib/<Name>.js`. Eigene Änderungen sind mit `// geändert:` markiert (in `GTAOPass.js`: durchsichtige Objekte erzeugen keine Verdeckung, Normalen werden je Fläche mit deren Seite gezeichnet, damit der nur von innen sichtbare Raum auch von außen stimmt).
- **Umgebung:** `lib/umgebung.js` enthält das HDRI „photo_studio_loft_hall“ von Poly Haven (CC0) als base64, damit es auch per Doppelklick (`file://`) ohne Nachladen da ist. Neu erzeugen: `node tests/hdri.js <datei.hdr> [name]`. `ENV` wird daraus gebaut; ohne die Datei gibt es einen gebauten Ersatzraum. Die Stärke je Ambiente steht in `ENV_FAKTOR`.
- **Umgebungsverdeckung (GTAO):** nur bei Grafik „hoch“, mit Häkchen „Umgebungsverdeckung“ (`look.ao`) und nur bei einem Paar. Gezeichnet wird immer über `zeichne()`: erst die Szene direkt (Farben, Hintergrund und Durchsichtigkeit wie ohne Verdeckung), dann wird nur das Verdeckungsbild auf das fertige Bild multipliziert. Die Automatik schaltet bei zu niedriger Bildrate zuerst nur die Verdeckung ab (`look.aoAus`), erst danach eine Stufe herunter.
- **Kontaktschatten:** eine Kamera unter dem Parkett zeichnet die Tänzer (Layer `KONTAKT_LAYER`) als nach oben auslaufende Tiefe und zeichnet das Bild weich (`kontaktSchatten()`), bei „hoch“ und „mittel“.
- **Tänzer:** Gliedmaßen schließen an den Gelenken rund (`limb` mit fester Knochenlänge), die Schulter ist ein Deltamuskel, der Rumpf ist geformt (`formRumpf`). Der Kopf kommt aus `kopfNeu`; der frühere Comic-Kopf steht noch als `kopfAlt` im Code, bis das neue Gesicht abgenommen ist.

## Offline-Speicher

`sw.js` speichert jede Fassung der Seite (Kennung: `?v=`-Nummer, `fassungVon`) als Ganzes: das HTML und alle Dateien, die es einbindet (`dateienAus`), dazu Manifest und Icons.

- Mit Internet wird die Seite frisch aus dem Netz gezeigt. Im Hintergrund lädt `fassungLaden` die Fassung nacheinander in den Zwischenspeicher `tanzsim-laden-<v>`.
- Erst wenn alles vollständig angekommen ist, wird daraus `tanzsim-v<v>` und die aktive Offline-Fassung (Eintrag `stand` im Speicher `tanzsim-meta`). Danach löscht `aufraeumen` ältere Fassungen.
- Bricht ein Download ab oder fehlt eine Datei, wird der Zwischenspeicher verworfen und die letzte vollständige Fassung bleibt aktiv.
- Ohne Internet liefert der Service Worker immer die aktive, vollständige Fassung aus. Der Speicher `tanzsim-1` früherer Versionen dient nur noch als Rückfall, bis das erste vollständige Update gelungen ist.
- Registriert wird der Service Worker unter `https:` und für Tests unter `localhost`/`127.0.0.1`, nicht per `file://`.

## Lernmodus und Einstieg

`js/lernen.js`: `EINSTIEG` legt die Einsteiger-Folgen fest (Discofox `k_disco1`, Langsamer Walzer `k_walzer1`). Der Lernstand steht im Browser unter `tanzsim_lernen` (`{v, quelle, item, stage, role, fertig}`). `lernStandLesen()` prüft ihn beim Start; ungültige oder nicht mehr vorhandene Einträge werden still entfernt. Die Einstiegsauswahl öffnet sich von selbst nur bei neuen Besuchern (noch kein `tanzsim_look`, kein geteilter Link).

## Anschluss-Trainer

`anschlussWahl(idA,idB)` in `js/figurdaten.js` liefert für einen gültigen Übergang A → B drei Optionen: B selbst, möglichst eine gültige Folgefigur ohne und eine mit Haltungswechsel (bevorzugt bis Kursstufe max(2, Stufe von A und B)). Dazu kommen die Lage am Ende von A (belasteter und freier Fuß, Haltung), ein ungültiges Beispiel mit Grund (`nicht`, falls es eines gibt) und `alleFuss` (kein Kandidat scheitert am Fuß – so im Discofox). Bei einem ungültigen Übergang gibt die Funktion `null` zurück.

`js/anschluss.js` führt durch die drei Phasen zeigen → wählen → üben. Er spielt eine eigene Zwei-Figuren-Folge. Zum Üben setzt er die globale `schleife={a,b,runde}` in `js/app.js`: Die Wiedergabe springt bei Schlag `b` zurück nach `a` und ruft `runde()` auf, die das Tempo um 10 % erhöht. `setSource()` setzt `schleife` zurück. `anschlussEnde(true)` stellt die gesicherten Einstellungen und die ursprüngliche Folge wieder her. Ein Wechsel von Tanz oder Folge und der Lernmodus beenden den Trainer, ohne die alte Folge zurückzuholen.

Scheitern im Tanz Anschlüsse am Fuß (Walzer, Samba) oder an der Haltung (Fächer, Seitenposition, Promenade im Standard – Cha-Cha, Rumba), stellt `anschlussWahl` eine echte Frage (`frageArt:'fuss'|'haltung'`; der Fuß hat Vorrang) (`frage:true`): B, ein weiterer passender und ein falscher Anschluss (`falsch:true`, Text mit Grund). Eine falsche Wahl wird erklärt und gesperrt; `ans.fehler` zählt die Fehlversuche (für den Wiederholungsplan).

## Wiederholungsplan

Logik in `js/figurdaten.js` (ohne Fenster testbar): `wdhEintragen(plan, daten, ok, jetzt)`, `wdhPruefen`, `wdhFaellig`, `wdhNaechster`, Abstände `WDH_TAGE` = 1, 3, 7, 14, 30, 60 Tage. Neu: morgen; Erfolg: eine Stufe weiter; Fehler: zurück auf einen Tag; vor dem Termin geübt: Abstand bleibt. Einträge `{art:'fig', fig, role}` und `{art:'ueb', a, b}` mit `box`, `faellig`, `zuletzt`, `n` stehen in `localStorage` unter `tanzsim_wdh` (`{v:1, e:{…}}`); ungültige Einträge werden beim Lesen verworfen.

`js/wiederholen.js` trägt ein: im Lernmodus beim Abschluss der letzten Stufe einer Figur (`ok`, wenn währenddessen keine Stufe zurück), im Anschluss-Trainer bei „Fertig“ (`ok` ohne Fehlversuch). Wiederholt wird eine Figur ab Stufe 3, ein Übergang über `anschlussFuer(a, b, titel)`.

Fortschritt: `wdhFortschritt(plan, figs, seqs)` fasst je Tanz die Figuren der Kursfolgen (`k_…`) zusammen (gelernt = im Plan, sicher = Stufe ≥ `WDH_SICHER` = 3, also ≥ 14 Tage). Angezeigt in „📊 Dein Fortschritt“ im Einstieg (`fortschrittZeigen` in `js/lernen.js`). Export und Import nehmen den Plan mit (`wdh`), `wdhZusammen(alt, neu)` behält je Übung den zuletzt geübten Stand.

## Wiedergabezeit, weitere Paare, Technik in der Animation

- `animate()` in `js/app.js`: `beat` läuft mit der echten Zeit (`dtTakt`, höchstens 0,25 s je Bild), die Glättung der Bewegungen mit `dt` (höchstens 50 ms). `taktZeit` merkt sich den Zeitpunkt, damit `js/ueben.js` beim Mittippen zwischen zwei Bildern genau rechnen kann.
- Weitere Paare haben eigene Runden: `p.off` ist der Versatz ihres Schlags zu `beat`, `drawPair(…, bt)` bekommt ihn mit. Beim Rundenwechsel des ersten Paares wächst `p.off` um dessen Rundenlänge; jedes weitere Paar wechselt, sobald `beat + p.off` seine eigene Rundenlänge erreicht.
- Feste Anfangsstellung der Dame (`simBlock`, eigene Damenschritte): Steht sie mehr als 40 cm entfernt, wird sie für die Rechnung an den Startplatz gesetzt, und `umsetzenGehen()` lässt jeden Fuß bis zu seinem ersten Schritt am alten Platz stehen – kein Sprung.
- `technikAnwenden()` setzt nach jeder Figur Fußaufsatz (`pit[1]`: negativ = Ferse zuerst) und `sway` (1 links, −1 rechts) aus `technikKurz()` in `js/technik.js` – dieselben Regeln und belegten Daten (`TECHNIK_DATEN`, über `block.id`) wie die Techniktabelle. `szene.js` neigt den Oberkörper danach (zusätzlich zur Neigung aus der Bewegung).

## Fehler-Lupe, Führung, Wege von oben, Zählleiste

- Fehler-Lupe: `LUPE_FEHLER`, `lupeFehler(F)`, `fehlerFigur(F, id, fehlerId)` in `js/figurdaten.js`. Fehler im Schrittbild ändern die Kopie der Figur; Technikfehler stehen als `F.lupe` in der Kopie und werden in `simBlock` über `lupeAnwenden()` in die Zeitleiste gesetzt (Rise mit `frueh`, Fußaufsatz). `setSource` versteht `s.figs` (Figuren nur für diese Wiedergabe), die Kopie heißt `_lupe`; `F.techId` hält die belegten Technikdaten des Originals.
- Führung: `fuehrungDaten(H, D, a, b)` → Spuren `herr` (Haltungswechsel, Armführung), `gewicht` (Fenster der Gewichtsübertragung der Dame), `drehung` (ab 20°). `js/fuehrung.js` setzt `schleife` vom Schritt vor der Figur bis zu ihrem Ende und das Tempo auf 40 %.
- Wege von oben: `begegnungen(wege, abstand)` fasst zusammenhängende enge Momente zusammen und meldet den engsten. `js/raum.js` tastet die Runde alle ½ Schlag ab (weitere Paare mit ihrem `off`).
- Zählleiste: `spurDaten(tl)` (Schritte beider Rollen mit Körperdrehung, Konflikte), angezeigt von `zaehlSpur()` in `js/app.js` unter der Schritttabelle.
- Standfuß: `doStep` setzt `r.oball` (Ballen, um den der Standfuß dreht) und führt den sichtbaren Knöchelversatz in `st.vL/st.vR`; `r.ov`/`r.fv` tragen ihn in die Zeitleiste, `evalRaw` baut ihn beim nächsten Schritt in der Luft ab (`fvBleibt` bei Platz und Pause).

## Führungsquiz, Schrittgröße, Liedteile, Übungsclip

- Führungsquiz: `FUEHRUNGS_QUIZ` (Startfigur, drei Optionen mit `zeichen` und `aufloesung`), `FQ_STOP` (Schläge vor der nächsten Figur, an denen angehalten wird; negativ) und `fuehrungsQuizRunde(zufall)` in `js/figurdaten.js`. `js/fuehrquiz.js` hält mit `stepTarget` an, verdeckt Namen (`fquizVerdeckt`) und Schrittansagen (`fuqVerdeckt`) und spielt die Auflösung als `schleife` mit 40 %.
- Schrittgröße: `SCHRITT_GROESSE` in `js/engine.js` (Faktor in `doStep`), `SCHRITT_STUFEN` und `platzBedarf(tl)` in `js/figurdaten.js`. Der Vergleich rechnet ohne Raumlenkung (`noSteer`) und setzt den Faktor danach zurück.
- Liedteile: `user.lieder[name|größe]` = `[{name, t, item, fig}]`. `liedEinrasten`, `liedSprung`, `liedKreuzung` in `js/figurdaten.js`. Eine Figur wird nur angesprungen, wenn `src.items[item].fig` noch zu `fig` passt, und nicht in Übungsmodi oder Schleifen.
- Übungsclip: `js/clip.js` zeichnet je Bild das WebGL-Bild und die Texte in eine 2D-Fläche (im `requestAnimationFrame` nach `animate`). Mit WebCodecs setzt es `festDt=1/25` (js/app.js): `animate` rückt dann je Bild genau so weit vor, unabhängig von der Uhr; kommt der `VideoEncoder` nicht nach, steht `festDt` auf 0 und der Tanz wartet. `js/webm.js` packt die Bilder in eine WebM-Datei (Duration, Cluster je Schlüsselbild, Cues). Ohne WebCodecs: `captureStream` und `MediaRecorder` in Echtzeit.
- Führung vor dem ersten Schritt: `fuehrVorlauf(H,D,tb)` und `vorlaufZiel` in `js/engine.js` (`VORLAUF`=1,2 Schläge, `VOR_W`=0,75, nur Tänze in `VORLAUF_TAENZE`). `drawPair` nimmt daraus alte/neue Haltung und Überblendung; `seite` verschiebt beim Platzwechsel die gefassten Hände seitlich.
- Übungsmodi: `uebGrund()`, `absMerken()`, `absWieder()` in `js/ueben.js` – jeder Modus merkt sich Folge und Abschnitt beim Start und stellt sie beim Schließen wieder her.
- Takt-„1“ der Liedteile: `user.liedEins[name|größe]` (gesetzt mit „Hier ist die 1“), sonst die geschätzte „1“ (`mOne`). `liedEinrasten(t,mOff,bpm,eins,takt)` rastet auf Taktanfänge, `liedZahl` zählt rückwärts vom Teil ein.
- Schwung: Ein Test prüft, dass die Paarmitte an Walzer-Figurengrenzen ohne Richtungswechsel nicht unter die Hälfte der Geschwindigkeit davor und danach fällt.

## Abschnitt üben und Rhythmus mittippen

`js/ueben.js`: „Anfang: hier“ / „Ende: hier“ nehmen den Schritt des Herrn an der aktuellen Stelle und setzen die globale `schleife` (wie der Anschluss-Trainer). Wird `schleife` von außen ersetzt (Folgenwechsel, Trainer), verfällt der Abschnitt. Mittippen: `rhythmusTreffer(schritte, schlag, gesamt)` sucht den nächsten Schritt mit Gewicht oder Tipp (auch den ersten der nächsten Runde), `rhythmusAuswertung(treffer, bps)` mittelt je Zählzeit; „genau“ heißt höchstens `RHYTHMUS_GENAU` = 60 ms daneben.

## Quiz „Figur erraten“

`quizRunde(tanz, {figs, seqs, zufall, ausser})` in `js/figurdaten.js`: eine Figur aus den eingebauten Folgen des Tanzes (zu wenige: alle bis Silber) und zwei Falschantworten mit anderem Kurznamen und anderem Schrittbild. `js/fquiz.js` spielt sie als Ein-Figur-Folge (`einmal:true`, kein Hinweis zum Neubeginn) in Schleife; `body.fquizVerdeckt` blendet bis zur Antwort Ablauf, Figurenname, Erklärung und Figurenkarte aus. `quelleStarten` und `anschlussStart` beenden das Quiz.

## Suche

`figurSuche(q, {figs, seqs, max})` in `js/figurdaten.js` durchsucht Figurenname (Gewicht 4), Zweitnamen aus `ALIASE` (3), Wortgruppen aus `SYNONYME` und den Tanz mit `TANZ_ALIASE` (2) sowie die Beschreibung (1). Treffer je Wort: gleich 4, Wortanfang 3, Wortteil ab 4 Buchstaben 2, ein Tippfehler (Damerau-Abstand 1) 1 – Tippfehler nur, wenn das Suchwort sonst nichts findet. Ganze Suche gleich einem Namen oder Zweitnamen gibt Vorrang. `suchNorm` gleicht Groß-/Kleinschreibung, Umlaute (ä = ae) und Akzente an. Der Index wird nur neu gebaut, wenn sich Figuren oder Folgen ändern. Neue Zweitnamen: in `figuren/aliase.js` eintragen; der Test prüft, dass es die Figur gibt.

## Übungsaufgaben per Link

`js/aufgabe.js`: Link `…#aufgabe=<Base64 von JSON>`. Lernmodus: `{v:1, t:'lern', k:'seq:…'|'fig:…' oder e:{n,b,i,f}, i, s, r, h}`; Übergang: `{v:1, t:'ueb', a, b, f, h}`. Eingebaute, unveränderte Folgen und Figuren werden als Schlüssel übergeben, eigene eingebettet und über `folgeAusLink()` (`js/app.js`, auch für `#folge=`) wie ein Import geprüft. `aufgabeLesen(code)` prüft alles und liefert die Aufgabe oder `{fehler}`; der Hinweis ist auf 300 Zeichen begrenzt und wird nur als Text angezeigt.


Teilen-Fenster: `linkZeigen(url, titel, knopf)` kopiert den Link, zeigt ihn mit QR-Code (`qrSvg` aus `js/qr.js`), bietet „QR-Code als Bild“ (PNG über Canvas) und auf dem Handy `navigator.share`. Genutzt von 🔗 (Aufgabe) und „Link zum Teilen“ (Tanzfolge). Ab etwa 2900 Zeichen gibt es keinen QR-Code, nur den Link.
## Speichern

`saveStore()` in `js/speicher.js` gibt `true` oder `false` zurück. Bei einem Schreibfehler steht der Grund in `speicherFehler` (Speicher voll oder gesperrt), und `speicherMeldung()` erklärt, dass die Änderung bis zum Schließen erhalten bleibt und sich exportieren lässt. „Gespeichert“ erscheint nur nach erfolgreichem Schreiben.

## Herkunft der Technikangaben

`quelleName(url)` und `belegStatus(id)` in `js/figurdaten.js` unterscheiden drei Stufen:

| Stufe | Bedeutung |
|---|---|
| `technik` | Fußarbeit und Sway stehen in `TECHNIK_DATEN` |
| `quelle` | nur die Schrittfolge folgt der Quelle; die Technik ist abgeleitet |
| `abgeleitet` | keine Quelle |

Figurenkarte, Tanzlehrer-Ansicht, Technikansicht (belegte Felder mit ✓) und Technikkatalog nutzen sie.

## Import und geteilte Links

`importPruefen(daten)` in `js/figurdaten.js` übernimmt nur gültige eigene Figuren und Folgen:
- Schritte mit gültigem Fuß, gültiger Richtung, Dauer, Länge, Drehung und Haltung
- gleiche Länge von Herr und Dame
- Folgen nur mit bekannten Figuren

Vorgegebene Figuren können nicht überschrieben werden, und Werte werden begrenzt. Geteilte Links laufen durch dieselbe Prüfung.

## Abstandsausgleich

Steht die Dame am Anfang einer Figur mit eigenen Schritten mehr als 15 cm näher als in der Anfangshaltung üblich, gleicht sie den Abstand in der ersten Figurenhälfte aus (`simBlock` in `js/engine.js`). Mit `F.ganz` wird immer ausgeglichen, auch seitlich.

## Haltungen und Arme

Jede Haltung in `HOLDS` (`js/basis.js`) hat eine Geometrie in `holdGeo` (`js/engine.js`) und Handziele in `haltungsHaende` (`js/szene.js`). Für eine neue Haltung braucht man alle drei Einträge, dazu einen Führungshinweis in `HOLD_TIP`, eine Haltungsart in `HALT_ART` (`js/figurdaten.js`) und die gefassten Hände in `GEFASST`.

**Armführung innerhalb einer Haltung:** Ein Schritt kann das Feld `arm` tragen (`ARME` in `js/basis.js`): `aus` = Linie (freier Arm seitlich gestreckt), `zug` = die gefasste Hand holt die Dame heran, `stopp` = die gefasste Hand hält dagegen. `armFuehrung()` in `js/szene.js` verschiebt die Handziele über den Schritt (Ein- und Ausblenden). In der Haltung „Arm hoch“ steht die Hand über dem Kopf dessen, der sich gerade dreht, und kreist mit seiner Drehung. Beim Ein- und Auswickeln (Haltungswechsel in oder aus `WICKEL`: Körbchen, Hammerlock, Brezel, Schal, Schatten) führt `wickelWeg()` jedes weit wandernde Händepaar in einem Bogen über den Kopf dessen, um den gewickelt wird; andere Wechsel nehmen einen kleinen Bogen. Die Zuordnung zu Figuren steht in `figuren/arme.js`; im Schritt-Editor gibt es dafür die Auswahl „Armführung“.

## Raumlenkung und Abstandsausgleich bei eigenen Damenschritten

Lenkt die Engine das Paar vom Rand weg (Zusatzdrehung `extra` je Schritt des Herrn), tanzt eine Dame mit eigenen Schritten diese im Schatten ohne Lenkung; ihre Lage relativ zum Herrn wird dann mit seiner Zusatzdrehung mitgedreht (`mit()` in `simBlock`). Beginnt eine solche Figur in der Promenade, steht die Dame in der V-Stellung (Blick ¼ links vom Herrn), damit „vor und über Kreuz“ aus der Quelle richtig läuft. Der Anfangsausgleich verteilt den Gesamtversatz auf die ersten echten Schritte (mit `F.ganz` auf die ersten zwei); Platz-Schritte holen nur den Rückstand zum anderen Fuß auf (`shift.platz`, dabei keine Fußwarnung).

**Schrittrichtung der Dame (`dd`):** Bei gegengleich geführter Dame bestimmt sonst die Haltung ihre Schrittrichtung (gespiegelt, in Körbchen und Schatten gleich wie der Herr). Mit `dd` am Schritt des Herrn wird nur die Richtung der Dame festgelegt; ihr Platz folgt weiter der Haltung (Beispiel: Körbchen mit Drehung, Herr vor, Dame rück).

## An der Wand entlang (Tanzrichtung)

`WAND` in `js/engine.js` (`an`, `start`: `W`/`DW`/`LOD`, Gewichte `kv`, `kb`, `ko`). Für Tänze in `FORTSCHREITEND` startet das Paar mit `startWand(i)` an der langen Seite (weitere Paare an den Seiten C und B). In `simulate()` bewertet die Raumlenkung dann statt der Nähe zur Mitte das Vorankommen entlang `lodVon(p)` (Tanzrichtung der nächsten Wand), den Abstand zur Bahn `BAHN()` und den kleinsten Partnerabstand in der nächsten Figur. **Ballsaal:** `simulate(blocks,{andere:[…]})` bewertet bei der Lenkung zusätzlich den Abstand zu den Wegen anderer Paare (`WAND.ka`); `startWand(i,F,n)` verteilt n Paare gleichmäßig auf der Bahn. **Eckfiguren:** `ECKFIGUR` je Tanz, `eckBlock()` schiebt vor der nächsten Figur eine passende ein, wenn die Wand voraus näher als `ECK_ABST` ist (einmal je Ecke, `letzteEcke`). Die App schaltet das über `#wandOn`/`#wandStart`/`#eckeOn` ein (gespeichert unter `tanzsim_wand`); die Node-Tests rechnen ohne, außer dem eigenen Test dafür.

## Bogenweg der Dame

`bogenweg()` (am Ende von `simBlock`) prüft jeden Schritt der Dame: Führt ihr Weg (Fuß `from→to`, Gewicht `supB→supA`) näher als `BOGEN.r` an der Position des Herrn zur Schrittmitte vorbei, bekommt der Schritt einen Wegpunkt `via`/`supVia` im Abstand `BOGEN.w`; `evalRaw` folgt dann einer Kurve durch diesen Punkt.

## Fachliche Prüfung

Die Figuren der neun Kerntänze (`KERNTAENZE` in `js/figurdaten.js`) prüft ein Tanzlehrer. Ablauf:

1. `pruefliste.html` öffnen und drucken. Sie zeigt je Kerntanz die Figuren bis Bronze (`prueflisteFiguren(tanz, bisStufe)`), unter jeder Figur steht ihr **Prüfcode**.
2. Mit dem Tanzlehrer die Liste durchgehen, unklare Figuren gemeinsam in der App ansehen.
3. Abweichungen in den Figurendaten korrigieren. Eine korrigierte Figur bekommt einen neuen Prüfcode und wird erst nach erneuter Durchsicht eingetragen.
4. Für jede bestätigte Figur einen Eintrag erzeugen: `node tests/geprueft.js b_w_box b_d_gs --datum=2027-01-15 --anmerkung="…"`. Die Ausgabe in `GEPRUEFT` in `figuren/geprueft.js` einfügen. Der Code in der Ausgabe muss mit dem auf der Liste übereinstimmen.
5. `node tests/test.js` ausführen.

Der Prüfcode (`figurSignatur(F)`) ist ein FNV-1a-Wert über das, was die Prüfliste zeigt: die getanzten Schritte von Herr und Dame (Fuß, Richtung, Länge, Drehung, Zählzeit, Führungshinweis) und die Haltung je Schritt. Die Dame-Schritte kommen aus der Engine. Deshalb ändert sich der Code auch, wenn sich die Spiegelung in `js/engine.js` ändert. `figMeta` setzt `geprueft` nur, wenn der gespeicherte Code noch zum aktuellen passt; dann zeigen die Karte „Zur Figur“ und die Tanzlehrer-Ansicht „✓ vom Tanzlehrer geprüft“.

**Wenn der Test „Schritte seit der Prüfung geändert“ meldet:** Eine geprüfte Figur wurde verändert. Entweder die Änderung zurücknehmen, oder die Figur neu prüfen lassen und den Eintrag mit neuem Code ersetzen. Eine unbekannte Figur in `GEPRUEFT` (Tippfehler, umbenannte ID) meldet derselbe Test.

## Offene Folgeaufgaben

- Figurgenaue Technikdaten: Belegt sind 73 Figuren (`TECHNIK_DATEN`), alle übrigen Technikangaben sind abgeleitet.
- 54 Figuren sind in `figuren/quellen.js` mit der Quelle abgeglichen (18 Latein, 36 Standard). Noch schematisch: 85 Figuren, darunter Windmill, Curly Whip, Chugging, Stalking Walks, Catapult (Jive), Plait, Rolling off the Arm, Three Step Turn, Contra Bota Fogos, Samba Locks, Criss Cross Voltas (Samba), Sixteen, Grand Circle, La Passe, Spanish Lines, Fregolina, Syncopated Separation (Paso), Sliding Doors, Three Alemanas, Continuous Hip Twist, Opening Out from Reverse Top (Rumba), Turkish Towel, Chase, Hip Twist Spiral (Cha-Cha). Gründe: Die Quelltabellen sind dort in sich widersprüchlich (Drehungen von Herr und Dame passen nicht zusammen, derselbe Fuß zweimal), oder die Figur beginnt in Promenade, Tandem oder Kontra-Stellung, die die Engine bei eigenen Damenschritten nicht als Anfangsstellung kennt.
- La Passe (Paso Doble) bleibt schematisch: die Dame umrundet den Herrn mit 16 Schritten zu dicht.
- Weitere Figuren der Abgleichliste: siehe `docs/figurenluecken.md` (mit Gründen bei bewusst offen gelassenen Figuren).
