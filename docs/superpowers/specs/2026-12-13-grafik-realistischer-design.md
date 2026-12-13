# Grafik realistischer (Variante B): Design

Stand: 2026-12-13 · Entscheidung des Nutzers: Variante B · Funktions-Stopp am selben Tag aufgehoben

## Absicht

Die Tänzer und der Raum sollen realistischer aussehen. Der Nutzer wollte „vergleichsweise wenig Aufwand“ und hat sich für **Variante B** entschieden:

- bessere Beleuchtung: HDRI-Umgebung, Umgebungsverdeckung (GTAO) und weiche Kontaktschatten,
- Verfeinerung der vorhandenen, im Code gebauten Figuren.

Echte glTF-Menschen mit Skelett (Variante C) kommen nicht. Alles aus B soll aber bei einem späteren Umstieg auf C weiterverwendbar bleiben. Das gilt für Licht, HDRI, GTAO und Kontaktschatten, nicht für die Figurverfeinerung.

## Ziele

1. **HDRI-Umgebung:** Ein Innenraum-HDRI liefert Licht und Spiegelungen für Tänzer, Parkett und Saal. Es ersetzt den heute gebauten Ersatzraum `ENV` in `js/szene.js`. Es wirkt nur auf Materialien, die heute schon `envMap:ENV` haben (Tänzer und Parkett); `scene.environment` wird nicht gesetzt, Wände und Saal bekommen keine Umgebung *(Entscheidung des Entwurfs)*.
2. **Umgebungsverdeckung (GTAO):** Ecken, Achseln, die Stelle zwischen den Körpern und die Füße am Boden werden dunkler. Nur bei Grafikstufe „hoch“.
3. **Weiche Kontaktschatten:** Unter jedem Tänzer liegt ein weicher, nach außen auslaufender Schatten auf dem Parkett. Die Figuren stehen dann sichtbar auf dem Boden.
4. **Figuren verfeinern:**
   - Keine sichtbaren Kugelgelenke mehr an Knie, Ellbogen und Schulter. Die Gliedmaßen gehen fließend ineinander über.
   - Weichere, natürlicher wirkende Haut.
   - Ein realistischeres Gesicht statt des Comic-Gesichts mit Bogenmund, Kegelnase und Kugelaugen.
   - Etwas plastischere Rumpfformen.

## Nicht-Ziele

- Keine glTF-Modelle, kein Skelett, keine neuen Bewegungen. Die Engine, `Dancer.update`, die IK und die Zielpunkte der Hände bleiben, wie sie sind.
- Keine Änderung an Figurdaten, Prüfcodes oder Tests der Engine.
- Kein neues Bedienelement außer einem Häkchen „Umgebungsverdeckung“ (siehe 2.).

## Was es zum Misserfolg machen würde

- `tanzsimulator.html` startet per Doppelklick (file://) nicht mehr oder lädt nur teilweise.
- Auf einem normalen Laptop schaltet die automatische Grafikstufe dauerhaft auf „mittel“ herunter, weil GTAO zu teuer ist. Dann sähe die App für die meisten schlechter aus als vorher.
- Die Gesichter wirken gruseliger als die freundliche Comic-Variante (Uncanny Valley).
- Der Videoclip, der Durchsichtig-Modus, die Spiegelansicht, die Kleidungswahl oder die Farbwahl gehen kaputt.

## Rahmenbedingungen

- **Keine Module, kein Bundler:** Start per `file://` bleibt Pflicht. Neue three.js-Bausteine werden wie `lib/OrbitControls.js` als normale Skripte verpackt: `(function(){ const {…}=THREE; … THREE.X=X; })();`, Kopfzeile „three.js X r160 (MIT) – als normales Skript verpackt“.
- **Kein Nachladen von Dateien:** Chrome blockiert `fetch` und `XMLHttpRequest` auf `file://`. Das HDRI kommt deshalb base64-kodiert in eine JS-Datei und wird synchron mit `RGBELoader.parse` dekodiert.
- **three.js-Version:** bleibt r160. Die Quelltexte der Bausteine kommen aus dem Tag `r160` des three.js-Repos (`examples/jsm/...`).
- **Neue Skripte:** stehen in `tanzsimulator.html` vor `js/szene.js` und tragen die gemeinsame `?v=`-Nummer, die neu gesetzt wird. `sw.js` übernimmt sie automatisch.
- **Lizenzen:**
  - HDRI: CC0 von Poly Haven. Die Quelle kommt als Kommentar in die JS-Datei und in den README-Lizenzabschnitt.
  - three.js-Bausteine: MIT, wie `lib/LICENSE-three.txt`.

## Ansätze, die erwogen wurden

| | Was | Aufwand | Ergebnis |
|---|---|---|---|
| A | nur Licht, HDRI, GTAO und Kontaktschatten | klein | hochwertiger Raum, Figuren bleiben Puppen |
| **B (gewählt)** | A und dazu die gebauten Figuren verfeinern | mittel | realistischere Puppen, kein Risiko für die Bewegung |
| C | A und dazu glTF-Menschen mit Skelett, die Engine bewegt die Knochen | groß | wirklich menschlich; die Gelenkberechnung muss aufs Skelett übertragen und Kleidung, Rock, Farbe, Durchsichtig-Modus und Spiegelansicht neu gebaut werden |

Der Nutzer hat B gewählt: realistischer bei überschaubarem Aufwand, und die Teile aus A bleiben für C erhalten.

## Wie es gebaut wird

### 1. HDRI-Umgebung

- **Quelle:** Poly Haven, `photo_studio_loft_hall`, 1k-Auflösung als `.hdr` (CC0). Es ist ein heller Saal mit Tageslicht und mittlerem Kontrast. Passt es nach der Sichtprüfung nicht, darf der Builder ein anderes CC0-Innenraum-HDRI von Poly Haven nehmen, zum Beispiel `studio_small_08`, und hält die Wahl fest.
- **Datei `lib/umgebung.js`:** wird von einem Hilfsskript `tests/hdri.js <datei.hdr>` erzeugt. Inhalt: `const UMGEBUNG_HDR='<base64>';` plus Quellenkommentar. Geschätzte Größe: 1,5 bis 2 MB.
- **`lib/RGBELoader.js`:** verpackter `RGBELoader` aus r160.
- **In `js/szene.js`:** `ENV` wird aus dem HDRI gebaut. Base64 wird zu einem ArrayBuffer, `RGBELoader.parse` dekodiert ihn, daraus wird eine `DataTexture` mit `EquirectangularReflectionMapping`, und `PMREMGenerator.fromEquirectangular` erzeugt die Umgebung.
- **Rückfall:** Scheitert das, etwa weil die Datei fehlt oder das Dekodieren eine Ausnahme wirft, wird wie bisher der kleine gebaute Raum verwendet. `ENV` bleibt ein synchron verfügbares Texturobjekt, sodass alle bestehenden `envMap:ENV` unverändert funktionieren.
- **Nur Licht, nicht als Hintergrund:** Das HDRI wird nur für Licht und Spiegelungen verwendet. Der sichtbare Raum (Wände, Saal) bleibt; `scene.background` bleibt eine Farbe.
- **Ambiente „ball“:** Der Ballsaal bleibt bewusst dunkel. Dort wird die Umgebung stark gedimmt (`envMapIntensity` je Ambiente, im Ballsaal etwa ein Viertel), damit die Scheinwerferstimmung bleibt *(Entscheidung des Entwurfs)*.
- **Abstimmung:** Weil das HDRI Licht beiträgt, werden `hemi` und `sun` je Ambiente leicht zurückgenommen, damit die Gesamthelligkeit gleich wirkt. Die `envMapIntensity` der Materialien wird angepasst. Die genauen Werte stimmt der Builder per Sichtvergleich vorher/nachher ab. Ziel: gleiche Helligkeit, weicheres Licht.

### 2. Umgebungsverdeckung (GTAO)

- **Verpackte Bausteine aus r160:**
  - `Pass` (mit `FullScreenQuad`), `EffectComposer`, `RenderPass`, `ShaderPass`, `OutputPass`, `GTAOPass`
  - die Shader `CopyShader`, `OutputShader`, `GTAOShader` (enthält Denoise und Hilfsfunktionen) und `PoissonDenoiseShader`
  - `SimplexNoise`, falls `GTAOPass` es braucht

  Ziel ist eine Datei je Baustein unter `lib/`, Reihenfolge nach Abhängigkeit.
- **Nur bei „hoch“:** Bei Grafik „hoch“ rendert ein `EffectComposer` mit `RenderPass`, dann `GTAOPass`, dann `OutputPass`. Bei „mittel“ und „niedrig“ bleibt es bei `renderer.render(scene,camera)`, ohne Composer und ohne Mehrkosten.
- **Häkchen „Umgebungsverdeckung“:** neben dem bestehenden Häkchen „Glanz“, gleiche Machart (`glossOn` → `aoOn`, in `look` gespeichert, Standard an). Wirkt nur bei „hoch“ *(Entscheidung des Entwurfs)*.
- **Automatik:** Fällt die Bildrate bei „automatisch“ und „hoch“ unter 27, schaltet `watchFps` zuerst nur die Umgebungsverdeckung ab (gemerkt in `look`); erst beim nächsten Mal geht es wie bisher auf „mittel“. So kostet GTAO nie Glanz und weiche Schatten *(Entscheidung des Entwurfs)*.
- **Mehrere Paare:** Sind im Ballsaal-Modus mehr als ein Paar sichtbar, bleibt GTAO aus. Abnahmefall ist ein Paar auf dem Rechner des Nutzers; die Bildratenmessung fängt schwächere Geräte ab *(Entscheidung des Entwurfs)*.
- **Farbwiedergabe:** Mit Composer übernimmt `OutputPass` die Tonwertabbildung (ACES) und den sRGB-Farbraum. Das Bild muss mit und ohne Composer gleich hell und gleich farbig wirken.
- **Eine Stelle für das Rendern:** Die Renderzeile in `js/app.js` (`animate`) ruft eine neue Funktion `zeichne()` aus `js/szene.js` auf. Sie entscheidet zwischen Composer und direktem Rendern. Die Größenänderung (resize) setzt auch die Composer-Größe und berücksichtigt die Pixeldichte aus `setGfx`.
- **Leistung:**
  - GTAO läuft in halber Auflösung, falls `GTAOPass` das in r160 anbietet; sonst mit niedrigen Samples.
  - Die bestehende Bildratenmessung (`watchFps`) bleibt die Notbremse: Fällt die Bildrate unter 27, schaltet „automatisch“ auf „mittel“.
  - Ziel: Auf dem Rechner des Nutzers bleibt „hoch“ flüssig.
- **Videoclip:** `js/clip.js` kopiert `renderer.domElement` direkt nach dem Rendern. Mit Composer muss das genauso funktionieren, weil der letzte Pass auf die Zeichenfläche schreibt. Das muss geprüft werden.
- **Durchsichtig-Modus:** Durchsichtige Tänzer sollen keinen AO-Schatten werfen. `GTAOPass` zeichnet Tiefe und Normalen mit eigenem Ersatzmaterial und ignoriert dabei `depthWrite=false`. Durchsichtige Tänzer müssen deshalb für diesen Durchgang ausgeblendet werden (eigener Layer oder Sichtbarkeit nur während des AO-Durchgangs). Das ist fest eingeplante Arbeit.

### 3. Weiche Kontaktschatten

- **Technik:** wie im three.js-Beispiel „webgl_shadow_contact“, ohne Zusatzdatei, direkt in `js/szene.js`:
  - Eine Orthokamera direkt unter dem Parkett blickt nach oben und deckt den ganzen Raum ab (`ROOM.w × ROOM.d`).
  - Sie rendert nur die Tänzer mit einem Tiefenmaterial, das zur Höhe hin ausläuft, in ein Render-Ziel mit 512×512.
  - Danach wird zweimal horizontal und vertikal weichgezeichnet.
  - Das Ergebnis liegt als durchsichtige Fläche knapp über dem Parkett: über der Spiegelfläche `gloss`, unter den Fußspuren.
- **Nur die Tänzer:** Kamera und Render nutzen einen eigenen Layer. Alle Tänzer-Meshes kommen zusätzlich auf diesen Layer, auch die Paare im Ballsaal-Modus.
- **Stufen:** an bei „hoch“ und „mittel“, aus bei „niedrig“. Die Sonnenschatten bleiben, werden bei „hoch“ aber weicher (`shadow.radius`, PCFSoft). Kontaktschatten und Sonnenschatten sollen sich nicht zu einem zu dunklen Fleck addieren. Dafür wird die Deckkraft angepasst.
- **Spiegelansicht:** Sie spiegelt `world`. Die Schattenfläche hängt an `world` und spiegelt deshalb mit.
- **Raumgröße:** Bei einer Raumänderung (`buildRoom`) werden Kamera und Fläche neu skaliert.

### 4. Figuren verfeinern (`class Dancer` in `js/szene.js`)

Die Bewegung bleibt unverändert. Es ändert sich nur, was an den Punkten hängt, die `update` und `arms` berechnen.

- **Gelenke:** Die Kugeln an Knie, Ellbogen und Schulter (`this.j.kn*`, `el*`, `so*`) verschwinden als sichtbare Kugeln.
  - Die Gliedmaßen (`limb`) bekommen abgerundete Enden: Das Lathe-Profil schließt oben und unten halbkugelig. Ober- und Unterschenkel bzw. Ober- und Unterarm überlappen am Gelenk, sodass auch bei starker Beugung keine Lücke entsteht.
  - Die Positionen in `this.j` bleiben als unsichtbare Objekte erhalten, weil anderer Code sie lesen könnte. Der Builder prüft das per `grep`.
  - Die Schulter wird ein Deltamuskel: ein Ellipsoid, das zur Oberarmrichtung ausgerichtet ist und in Rumpf und Oberarm übergeht.
- **Rumpf:** Brustkorb, Taille und Rücken bekommen eine nicht rotationssymmetrische Form, zum Beispiel ein Lathe mit nachträglicher Verformung der Vertices: vorne flacher, Schulterblätter angedeutet. Jackett und Kleid folgen dieser Form.
- **Haut:** `MeshPhysicalMaterial` mit leichtem `sheen` (weicher Rand im Gegenlicht), etwas höherer Rauheit und einer warmen Farbe mit leichtem Rotstich an Ohren, Händen und Lippenpartie, umgesetzt über Vertex-Farben oder eine kleine Canvas-Textur. Echte Lichtstreuung unter der Haut (SSS) gibt es in three.js nicht; das wird nicht versucht.
- **Gesicht:** realistischer, aber zurückhaltend, um das Uncanny Valley zu vermeiden. Die Vorgabe dafür: lieber schlicht, stilisiert und ruhig als detailliert und fast echt.
  - Kopfform mit Kiefer, Wangen und Hinterkopf, aus einer verformten Kugel.
  - Nase als modellierte Form statt Kegel.
  - Mund aus zwei Lippenwülsten, entspannter Ausdruck statt Comic-Lächeln mit Zahn.
  - Augen etwas tiefer in Augenhöhlen, mit Oberlid.
  - Augenbrauen aus geschwungenen, dünnen Formen.
- **Haare:** mehr Volumen und eine weniger kugelige Silhouette. Herr mit kurzem Schnitt und Scheitelandeutung, Dame mit Dutt und Ansatz.
- **Was erhalten bleiben muss:**
  - Farbwahl (`setColor`), Kleidung (`setOutfit`: anzug, latein, freizeit bzw. ball, latein, freizeit), Rock-Schwung, Durchsichtig-Modus (`setGhost`), Sichtbarkeit (`setVisible`), Kleinteile ohne Schatten.
  - Kopfrichtung (`headG`), Hände und Schuhe. Die Schuhe sind schon detailliert und werden nur bei Bedarf angepasst.
- **Rückweg:** Der neue Kopf wird als eigene Methode gebaut (`kopfNeu`); der alte Comic-Kopf (`kopfAlt`) bleibt im Code, bis der Nutzer das neue Gesicht im Browser abgenommen hat, und wird erst dann in einem eigenen Commit entfernt. Einen Schalter in der App gibt es nicht *(Entscheidung des Entwurfs)*.
- **Leistung:** Die Zahl der Meshes je Tänzer soll nicht steigen, eher sinken, weil die Gelenkkugeln wegfallen. Mehr Unterteilung ist in Ordnung, solange ein Tänzer unter etwa 60 000 Dreiecken bleibt.

### 5. Prüfung

- **Automatisch:** `node tests/test.js` bleibt grün. Neue Tests mit `node`, ohne Browser:
  - `lib/umgebung.js` enthält ein dekodierbares RGBE-Bild: Kopf `#?RADIANCE`, Breite und Höhe größer als 0.
  - Alle neuen `lib/`-Skripte stehen in `tanzsimulator.html` in Abhängigkeitsreihenfolge vor `js/szene.js` und haben die gemeinsame `?v=`-Nummer.
  - Die neuen `lib/`-Dateien lassen sich in einer VM mit einem `THREE`-Stub laden, ohne einen Fehler zu werfen. So prüft man die Verpackung.
- **Sichtprüfung:** Der Builder versucht Bildschirmfotos mit Firefox headless. Ein erster Versuch am 2026-12-13 mit der Hauptseite lieferte kein Bild; der Grund ist offen, vermutlich WebGL oder eine laufende Animation. Gelingt das nicht, prüft der Nutzer die Ansicht im Browser. Prüfpunkte je Grafikstufe:
  - Helligkeit vorher/nachher
  - Kontaktschatten unter den Füßen
  - AO nur bei „hoch“
  - Spiegelansicht, Durchsichtig-Modus, Kleidung und Farbe
  - Videoclip
  - Start per Doppelklick
- **Kompatibilität:** `tests/start.mjs` und `tests/offline.mjs` (Node 22 + Chromium) laufen lokal nicht. Das ist im Abschlussbericht zu erwähnen.

## Dem Builder überlassen

- die genauen Licht- und Materialwerte nach Sichtvergleich
- die Form der Gelenkübergänge, des Rumpfs, des Gesichts und der Haare im Rahmen der Vorgaben oben
- ob GTAO in halber Auflösung läuft und welche Sample-Werte es nutzt
- die Aufteilung der verpackten Bausteine auf Dateien
