# Grafik realistischer (Variante B): Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die Szene bekommt HDRI-Licht, GTAO-Umgebungsverdeckung (nur bei „hoch“) und weiche Kontaktschatten. Die gebauten Tänzer bekommen fließende Gelenke, einen plastischeren Rumpf, weichere Haut, ein ruhigeres und realistischeres Gesicht und vollere Haare. An der Bewegung ändert sich nichts.

**Architecture:**
- Neue three.js-r160-Bausteine (RGBELoader, EffectComposer-Familie, GTAOPass) werden wie `lib/OrbitControls.js` als normale Skripte unter `lib/` verpackt.
- Das HDRI liegt base64-kodiert in `lib/umgebung.js` und wird synchron zu `ENV` dekodiert.
- `js/szene.js` bekommt eine Renderfunktion `zeichne()` (Composer oder direkt) und die Kontaktschatten.
- Die Figurverfeinerung bleibt in `class Dancer`.

**Tech Stack:**
- three.js r160 als klassische Skripte, kein Bundler, Start per `file://`
- Node 20 für die Tests: `node tests/test.js`, Browser-Tests mit `node --experimental-websocket tests/*.mjs`
- Chromium headless (`/usr/bin/chromium`) für Bildschirmfotos

**Spec:** `docs/superpowers/specs/2026-12-13-grafik-realistischer-design.md`

## Global Constraints

- Start per Doppelklick (`file://`) muss gehen: keine ES-Module, kein `fetch`/XHR für eigene Dateien.
- three.js bleibt r160. Quelltexte der Bausteine von `https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/jsm/<pfad>`.
- **Verpackung:**
  - Kopfzeile: `/* three.js <Name> r160 (MIT) – als normales Skript verpackt */`
  - Rumpf: `(function(){ const {…}=THREE; … THREE.<Name>=<Name>; })();`
  - Eigene Änderungen am Quelltext bekommen einen Kommentar `// geändert:` mit Grund.
- **Klassische Globals:** Jede `const`/`function` auf oberster Ebene ist global. Keine doppelten Namen. Der Test „keine doppelten Globals in js/“ besteht schon.
- **Skripte und `?v=`:**
  - Neue Skripte in `tanzsimulator.html` vor `js/szene.js` (Libs) bzw. passend zur Abhängigkeit.
  - Alle `?v=` gleich. Die neue Nummer wird einmal im letzten Task gesetzt: `JJMMTTHHMM`, Zeit der Fertigstellung.
- **Bewegung unverändert:** `evalDancer`, `simulate`, Prüfcodes (`figurSignatur`) und die Engine-Tests werden nicht angefasst.
- Erhalten bleiben: Farbwahl, Kleidung (`setOutfit`), Rock-Schwung, Durchsichtig-Modus (`setGhost`), `setVisible`, Spiegelansicht (`world.scale.x=-1`), Videoclip (`js/clip.js` liest `renderer.domElement`), weitere Paare (`extra`).
- **Lizenz:** HDRI CC0 von Poly Haven (`photo_studio_loft_hall`, 1k `.hdr`). Quelle in `lib/umgebung.js` und im README-Lizenzabschnitt.
- **Commits:**
  - Identität per Umgebungsvariablen `GIT_AUTHOR_NAME="David Wolf" GIT_AUTHOR_EMAIL=davidwolf@gmx.de GIT_COMMITTER_NAME="David Wolf" GIT_COMMITTER_EMAIL=davidwolf@gmx.de`.
  - Nachricht auf Deutsch, Schlusszeile `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Arbeit auf Branch `grafik-b`.
- `docs/claude-code-prompt.md` und `Vorstellung/` nie committen.

## Review Focus

1. **Farbwiedergabe mit Composer:** Bei „hoch“ muss das Bild gleich hell und gleich farbig sein wie ohne Composer. Prüfen: `OutputPass` macht ACES und sRGB genau einmal, auch beim Videoclip.
2. **Spiegelansicht:** `world.scale.x=-1` dreht die Dreieckswicklung um. Kontaktschatten, GTAO-Normalen und die neuen Figurformen müssen auch gespiegelt richtig aussehen, ohne Innenseiten und ohne schwarze AO-Flecken.
3. **Durchsichtig-Modus und weitere Transparenzen:** Durchsichtige Tänzer, Fußspuren, `gloss` und die Kontaktschattenfläche dürfen im GTAO-Normalendurchgang nicht als Fläche erscheinen.
4. **Größenänderung und Pixeldichte:** Beim Wechsel der Grafikstufe (`setPixelRatio`) und beim Ändern der Fenstergröße müssen Composer, GTAO und die Bildschirmfotos die richtige Größe haben. Sonst wird das Bild unscharf oder verschoben.
5. **Automatik:** `watchFps` schaltet bei „automatisch“ und „hoch“ zuerst nur die AO ab, gemerkt in `look`. Danach erst „mittel“. Ein manuell gesetztes „hoch“ wird nie verändert.

---

### Task 1: Bildschirmfoto-Werkzeug und Ausgangsbilder

**Files:**
- Create: `tests/bild.mjs`

**Interfaces:**
- Produces: `node --experimental-websocket tests/bild.mjs <zielordner>` erzeugt PNGs mit festen Namen (unten). Spätere Tasks vergleichen damit vorher und nachher.

- [ ] **Step 1: Branch anlegen**

Run: `git checkout -b grafik-b`

- [ ] **Step 2: `tests/bild.mjs` schreiben**

Chromium-Start und CDP-Verbindung wie in `tests/start.mjs` (gleiche Startoptionen mit `--use-angle=swiftshader --enable-unsafe-swiftshader`, eigener Port 9343, Profil in `os.tmpdir()`, danach löschen).

Ablauf:
- Fenster 1280×800 setzen.
- Seite laden, warten wie in `start.mjs`.
- `#einstiegNur` klicken, falls sichtbar.
- Quelle `seq:k_disco1` wählen.
- `setPlaying(false)`, danach `beat=6.5` setzen und zwei Bilder abwarten (`requestAnimationFrame` ×2).
- Für jede Aufnahme die Einstellungen über die Bedienelemente setzen (Wert setzen und `change` auslösen): `#gfx`, `#ambiente`, `#show`, `#mirror`, `#cam=frei`.
- Kamera: `camera.position` und `controls.target` relativ zu `herr.P`/`dame.P` setzen, dann `controls.update()`.
- Bild mit `Page.captureScreenshot` holen und als PNG speichern.

Aufnahmen:

| Datei | gfx | ambiente | Besonderes |
|---|---|---|---|
| `paar-hoch.png` | hoch | schule | Kamera 2,6 m vor dem Paar, Höhe 1,5 m |
| `paar-mittel.png` | mittel | schule | wie oben |
| `paar-niedrig.png` | niedrig | schule | wie oben |
| `paar-ball.png` | hoch | ball | wie oben |
| `paar-saal.png` | hoch | saal | wie oben |
| `nah-gesicht.png` | hoch | schule | Kamera 0,7 m vor dem Kopf des Herrn (`herr.headPos`), Ziel Kopf |
| `nah-fuesse.png` | hoch | schule | Kamera 1,2 m schräg vor dem Paar, Höhe 0,4 m, Ziel Boden zwischen den Füßen |
| `geist.png` | hoch | schule | `#show=H` (Dame durchsichtig) |
| `spiegel.png` | hoch | schule | `#mirror` an |

Nach jeder Aufnahme werden Skriptfehler gesammelt wie in `start.mjs`. Gibt es Fehler, endet das Skript mit Code 1 und listet sie.

- [ ] **Step 3: Ausgangsbilder erzeugen und ansehen**

Run: `node --experimental-websocket tests/bild.mjs /tmp/claude-1000/s/678294280953/scratchpad/bilder-vorher`
Expected: 9 PNGs, Exit 0. Jedes Bild mit dem Read-Werkzeug ansehen: Paar sichtbar, kein Dialog davor.

- [ ] **Step 4: Commit**

```bash
git add tests/bild.mjs
git commit -m "Bildschirmfoto-Werkzeug für Grafikvergleiche (Chromium ohne Fenster)"
```

---

### Task 2: HDRI-Umgebung

**Files:**
- Create: `lib/RGBELoader.js` (verpackt aus `loaders/RGBELoader.js`), `tests/hdri.js`, `lib/umgebung.js` (erzeugt)
- Modify: `js/szene.js:8-12` (`ENV`), `js/szene.js` `setAmbience`, `tanzsimulator.html`, `tests/test.js`, `tests/lade.js`

**Interfaces:**
- Produces:
  - `THREE.RGBELoader` (klassisch)
  - global `UMGEBUNG_HDR` (base64-String)
  - `ENV` bleibt ein `Texture`-Objekt (PMREM)
  - neue Funktion `envStaerke(a)` in `js/szene.js`: setzt `envMapIntensity` aller Tänzer- und Parkettmaterialien je Ambiente
  - neue globale Liste `ENV_MATS` mit allen Materialien, die `envMap:ENV` nutzen; der `Dancer`-Konstruktor trägt seine Materialien ein
  - In `tests/lade.js` eine Funktion `ladeThree(dateien)`, die `lib/three.js` und die angegebenen `lib/`-Dateien in einen VM-Kontext lädt (`c.window=c`) und den Kontext zurückgibt. Task 3 nutzt sie.

- [ ] **Step 1: Failing tests schreiben (`tests/test.js`)**

```js
test('HDRI: lib/umgebung.js enthält ein RGBE-Bild, das RGBELoader dekodiert', ()=>{
  const c=ladeThree(['lib/RGBELoader.js','lib/umgebung.js']);
  const buf=Buffer.from(lauf(c,'UMGEBUNG_HDR'),'base64');
  eq(buf.slice(0,10).toString(),'#?RADIANCE');
  const r=lauf(c,`new THREE.RGBELoader().parse(Uint8Array.from(atob(UMGEBUNG_HDR),ch=>ch.charCodeAt(0)).buffer)`);
  ok(r.width===1024&&r.height===512, r.width+'×'+r.height);
});
test('Lib-Skripte stehen vor js/szene.js und in Abhängigkeitsreihenfolge', ()=>{
  const s=skripte(), i=f=>s.indexOf(f);
  for(const f of ['lib/three.js','lib/RGBELoader.js','lib/umgebung.js']) ok(i(f)>=0&&i(f)<i('js/szene.js'), f);
  ok(i('lib/three.js')<i('lib/RGBELoader.js'));
});
```

`atob` muss im VM-Kontext vorhanden sein: `ladeThree` setzt `c.atob=atob`. Die Hilfen `eq`/`ok`/`test` heißen so wie in der bestehenden `tests/test.js`; der Builder liest die vorhandenen Namen nach und passt an.

- [ ] **Step 2: Tests laufen lassen**

Run: `node tests/test.js 2>&1 | tail -5`
Expected: die zwei neuen Tests FAIL (Datei fehlt), alle übrigen bestanden.

- [ ] **Step 3: `lib/RGBELoader.js` verpacken**

Quelle wie in den Global Constraints. Exportiert `THREE.RGBELoader`.

- [ ] **Step 4: `tests/hdri.js` schreiben und `lib/umgebung.js` erzeugen**

`tests/hdri.js` liest eine `.hdr`-Datei und schreibt `lib/umgebung.js`. Inhalt:
- Kopfkommentar: Quelle `https://polyhaven.com/a/photo_studio_loft_hall`, Lizenz CC0, Auflösung, Erzeugt-mit-Hinweis
- `const UMGEBUNG_HDR='<base64>';`

Bricht mit Code 1 ab, wenn die Datei nicht mit `#?RADIANCE` beginnt.

Run:

```bash
curl -sf -o /tmp/claude-1000/s/678294280953/scratchpad/loft.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/photo_studio_loft_hall_1k.hdr
node tests/hdri.js /tmp/claude-1000/s/678294280953/scratchpad/loft.hdr
```

Expected: `lib/umgebung.js` mit 1,5 bis 2,5 MB.

- [ ] **Step 5: Einbinden**

- `tanzsimulator.html`: `lib/RGBELoader.js` und `lib/umgebung.js` nach `lib/three.js`, vor `js/szene.js`, mit der aktuellen `?v=`-Nummer.
- `js/szene.js` `ENV`:
  - `UMGEBUNG_HDR` → `Uint8Array` → `RGBELoader().parse`
  - daraus `DataTexture` (Format, Typ und Daten aus dem Ergebnis, `mapping=EquirectangularReflectionMapping`, `needsUpdate=true`)
  - dann `PMREMGenerator(renderer).fromEquirectangular(tex).texture`, Quelle danach `dispose()`
  - `try/catch`: bei Fehler der bisherige gebaute Raum als Rückfall
- `setAmbience` ruft `envStaerke(a)` auf. Werte nach Sichtvergleich: Ausgang schule 0,6, saal 0,6, ball 0,15. `hemi` und `sun` so weit absenken, dass `paar-hoch.png` etwa gleich hell wirkt wie vorher.

- [ ] **Step 6: Tests und Sichtvergleich**

Run:

```bash
node tests/test.js 2>&1 | tail -3
node --experimental-websocket tests/start.mjs | tail -1
node --experimental-websocket tests/bild.mjs /tmp/claude-1000/s/678294280953/scratchpad/bilder-2
```

Expected:
- `… Tests bestanden, 0 fehlgeschlagen`
- `Starttest bestanden`
- Bilder: weicheres Licht, Ballsaal weiterhin dunkel, gleiche Gesamthelligkeit.

- [ ] **Step 7: Commit**

```bash
git add lib/RGBELoader.js lib/umgebung.js tests/hdri.js tests/lade.js tests/test.js js/szene.js tanzsimulator.html
git commit -m "HDRI-Umgebung (Poly Haven, CC0) für Licht und Spiegelungen, eingebettet für den Start per Doppelklick"
```

---

### Task 3: GTAO bei „hoch“ mit Häkchen und gestufter Automatik

**Files:**
- Create (verpackt aus r160):
  - `lib/Pass.js` (`Pass`, `FullScreenQuad`)
  - `lib/CopyShader.js`, `lib/ShaderPass.js`, `lib/MaskPass.js`, `lib/EffectComposer.js`, `lib/RenderPass.js`
  - `lib/OutputShader.js`, `lib/OutputPass.js`
  - `lib/SimplexNoise.js`, `lib/GTAOShader.js`, `lib/PoissonDenoiseShader.js`, `lib/GTAOPass.js`
- Modify: `js/szene.js` (`zeichne`, `setGfx`), `js/app.js:84-96` (Häkchen, `watchFps`), `js/app.js:689,696` (Renderaufruf, resize), `tanzsimulator.html` (Häkchen `#ao` nach `#gloss`, Skripte), `tests/test.js`

**Interfaces:**
- Consumes: `ladeThree` aus Task 2.
- Produces:
  - `zeichne()` in `js/szene.js`
  - `let aoOn=true` in `js/szene.js`
  - `aoAktiv()`: gibt `gfxQ==='hoch'&&aoOn&&!look.aoAus&&extra.every(p=>!p.on)` zurück. `look` und `extra` kommen aus `app.js`; sie werden erst zur Laufzeit gelesen, nicht beim Laden.
  - `look.ao` (Häkchen) und `look.aoAus` (von der Automatik gesetzt)
  - `groesse()` für resize: Renderer und Composer

- [ ] **Step 1: Failing tests schreiben**

```js
test('GTAO-Bausteine laden ohne Fehler, GTAOPass lässt sich erzeugen', ()=>{
  const c=ladeThree(['lib/Pass.js','lib/CopyShader.js','lib/ShaderPass.js','lib/MaskPass.js','lib/EffectComposer.js','lib/RenderPass.js','lib/OutputShader.js','lib/OutputPass.js','lib/SimplexNoise.js','lib/GTAOShader.js','lib/PoissonDenoiseShader.js','lib/GTAOPass.js']);
  ok(lauf(c,`typeof THREE.EffectComposer+typeof THREE.OutputPass+typeof THREE.GTAOPass`)==='functionfunctionfunction');
  ok(lauf(c,`new THREE.GTAOPass(new THREE.Scene(),new THREE.PerspectiveCamera(),64,64).isPass===true`));
});
test('GTAOPass blendet durchsichtige Objekte im Normalen-Durchgang aus', ()=>{
  const c=ladeThree([/* wie oben */]);
  ok(lauf(c,`(()=>{ const s=new THREE.Scene(), m=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({transparent:true,opacity:.1})); s.add(m);
    const p=new THREE.GTAOPass(s,new THREE.PerspectiveCamera(),8,8); p.overrideVisibility(); const v=m.visible; p.restoreVisibility(); return v===false&&m.visible===true; })()`));
});
test('Renderaufruf läuft über zeichne(), resize über groesse()', ()=>{
  const app=read('js/app.js');
  ok(/zeichne\(\)/.test(app)&&!/renderer\.render\(scene,camera\)/.test(app));
  ok(/addEventListener\('resize',\s*groesse\)/.test(app));
});
```

Den Namen `restoreVisibility` liest der Builder in `GTAOPass.js` r160 nach und passt den Test an. `read` steht für die vorhandene Hilfsfunktion zum Dateilesen in `tests/test.js`.

- [ ] **Step 2: Tests laufen lassen**

Run: `node tests/test.js 2>&1 | tail -5`
Expected: die drei neuen Tests FAIL.

- [ ] **Step 3: Bausteine verpacken**

Je Datei ein `(function(){…})()` mit `THREE.<Name>=…`. Interne Importe werden über `THREE.<Name>` aufgelöst, deshalb ist die Reihenfolge in `tanzsimulator.html` die aus Step 1.

Einzige Änderung am Quelltext, in `GTAOPass.overrideVisibility`: Zusätzlich werden Objekte ausgeblendet, deren Material `transparent` ist. Kommentar: `// geändert: durchsichtige Tänzer, Fußspuren, Glanz- und Schattenflächen erzeugen keine AO`.

- [ ] **Step 4: `zeichne()` und Composer in `js/szene.js`**

- Den Composer beim ersten Bedarf anlegen (lazy): `RenderPass`, dann `GTAOPass` (Startwerte `samples:16`, `radius:.25`; `blendIntensity` nach Sicht, Ausgang 1), dann `OutputPass`.
- `zeichne()`: `aoAktiv()` ? `composer.render()` : `renderer.render(scene,camera)`.
- `groesse()`: Kamera-Seitenverhältnis, `renderer.setSize` und, falls der Composer existiert, `composer.setPixelRatio(renderer.getPixelRatio())` und `composer.setSize(innerWidth,innerHeight)`.
- `setGfx` ruft am Ende `groesse()` auf.

- [ ] **Step 5: `js/app.js`**

- Renderzeile 689 → `zeichne()`, resize-Zeile 696 → `addEventListener('resize',groesse)`.
- Häkchen `#ao` („Umgebungsverdeckung (nur bei Grafik „hoch“)“) genau wie `#gloss`, gespeichert als `look.ao` und beim Start in `applyLook` angewendet.
- `watchFps`: Bei `fps<27`, „automatisch“ und `gfxQ==='hoch'&&aoAktiv()` zuerst `look.aoAus=true` (speichern, `applyGfx()`). Sonst das bisherige Herunterschalten.
- Setzt der Nutzer `#gfx` auf „automatisch“, wird auch `look.aoAus` gelöscht (wie `look.ga`).

- [ ] **Step 6: Tests, Browser-Tests, Bilder**

Run: wie Task 2 Step 6, Bilder nach `bilder-3`, zusätzlich `node --experimental-websocket tests/offline.mjs | tail -1`.

Expected:
- alle Tests bestanden
- Start- und Offline-Test bestanden
- `paar-hoch.png` mit sichtbarer, weicher Verdeckung (Achseln, zwischen den Körpern, Wandecken), gleiche Farben wie `bilder-2/paar-hoch.png`
- `paar-mittel.png` unverändert gegenüber `bilder-2`
- `geist.png` ohne dunklen Schemen der durchsichtigen Dame
- `spiegel.png` ohne schwarze Flecken

- [ ] **Step 7: Videoclip prüfen**

Neue Prüfung in `tests/start.mjs`:

```js
await pruef('Videoclip-Bild bei Grafik hoch mit Umgebungsverdeckung ist nicht schwarz', `(()=>{ … $('gfx').value='hoch'; $('gfx').dispatchEvent(new Event('change')); zeichne();
  const c=document.createElement('canvas'); c.width=64; c.height=40; const g=c.getContext('2d'); g.drawImage(renderer.domElement,0,0,64,40);
  const d=g.getImageData(0,0,64,40).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]+d[i+1]+d[i+2]; return {ok:s/(d.length/4)>30,info:'mittlere Helligkeit '+Math.round(s/(d.length/4))}; })()`);
```

Das ist derselbe Zugriff wie in `js/clip.js:21`, direkt nach dem Zeichnen.

Run: `NUR=Videoclip node --experimental-websocket tests/start.mjs`
Expected: `✔`.

- [ ] **Step 8: Commit**

```bash
git add lib/*.js js/szene.js js/app.js tanzsimulator.html tests/test.js tests/start.mjs
git commit -m "Umgebungsverdeckung (GTAO) bei Grafik hoch, eigenes Häkchen, Automatik schaltet zuerst nur sie ab"
```

---

### Task 4: Weiche Kontaktschatten

**Files:**
- Modify: `js/szene.js` (neuer Block nach dem Parkett, `buildRoom`, `setGfx`, `zeichne`), `js/szene.js` `class Dancer` (Layer), `js/app.js` (`extra`-Tänzer bekommen den Layer automatisch über den Konstruktor), `tests/start.mjs`

**Interfaces:**
- Produces:
  - `const KONTAKT_LAYER=2`
  - `kontaktSchatten()` (rendert in das Render-Ziel, wird in `zeichne()` vor dem Hauptbild aufgerufen, wenn `gfxQ!=='niedrig'`)
  - `kontaktFlaeche` (Mesh an `world`, `y=.006`, `renderOrder` zwischen `gloss` und den Fußspuren)

- [ ] **Step 1: Failing Prüfung in `tests/start.mjs`**

```js
await pruef('Kontaktschatten: dunkler Fleck unter dem Paar bei „mittel“, keiner bei „niedrig“', `(()=>{ … für q of ['mittel','niedrig']: gfx setzen, zeichne(),
  prüfe kontaktFlaeche.visible und lies das Render-Ziel mit renderer.readRenderTargetPixels in der Mitte unter herr.P aus;
  ok = mittel: sichtbar && Alpha>0.2 · niedrig: !visible })()`);
```

Den genauen Auslesecode schreibt der Builder. Die Umrechnung von `herr.P` in Texturkoordinaten erfolgt über die Raumgröße `ROOM.w`/`ROOM.d`.

- [ ] **Step 2: Laufen lassen**

Run: `NUR=Kontaktschatten node --experimental-websocket tests/start.mjs`
Expected: `✖` (ReferenceError `kontaktFlaeche`).

- [ ] **Step 3: Umsetzen** nach dem three.js-Beispiel `webgl_shadow_contact` (r160)

- `OrthographicCamera` über `ROOM.w×ROOM.d`, unter dem Boden nach oben blickend, `far` 1,8 m (Körperhöhe)
- Render-Ziel 512², `MeshDepthMaterial` mit Abfall der Deckkraft nach oben (Shader-Anpassung wie im Beispiel)
- zwei Weichzeichner-Durchgänge horizontal und vertikal (`HorizontalBlurShader`/`VerticalBlurShader` aus r160 inline übernehmen oder als `lib/BlurShaders.js` verpacken)
- Die Kamera sieht nur `KONTAKT_LAYER`. Im `Dancer`-Konstruktor setzt `add()` zusätzlich `m.layers.enable(KONTAKT_LAYER)` (auch Gliedmaßen und Hände).
- `buildRoom` skaliert Kamera und Fläche.
- Bei „hoch“ `sun.shadow.radius` erhöhen (Startwert 8) und die Deckkraft des Kontaktschattens so wählen, dass die Füße nicht doppelt schwarz werden (Startwert 0,55).
- Im Durchsichtig-Modus werfen durchsichtige Tänzer keinen Kontaktschatten: `setGhost` entfernt den Layer bzw. fügt ihn wieder hinzu.

- [ ] **Step 4: Prüfung, Tests, Bilder**

Run: Kontaktschatten-Prüfung, dann alles wie Task 3 Step 6, Bilder nach `bilder-4`.

Expected:
- `✔`
- alles bestanden
- `nah-fuesse.png` mit weichem, auslaufendem Schatten an den Füßen
- `paar-niedrig.png` unverändert gegenüber `bilder-3`
- `spiegel.png` mit dem Schatten an der richtigen Stelle

- [ ] **Step 5: Commit**

```bash
git add js/szene.js tests/start.mjs
git commit -m "Weiche Kontaktschatten unter den Tänzern (Grafik hoch und mittel)"
```

---

### Task 5: Fließende Gelenke und plastischerer Rumpf

**Files:**
- Modify: `js/szene.js` `limb`, `SHAPE`, `class Dancer` (Konstruktor: Gelenkkugeln, Schulter, Rumpf; `update`/`arms`: Schulter ausrichten)
- Test: `tests/start.mjs`

**Interfaces:**
- Consumes: nichts aus früheren Tasks außer `add()` mit Layer.
- Produces: `this.j.kn*`, `el*`, `so*` bleiben als `Object3D` mit Position. Kein Code außerhalb von `js/szene.js` liest sie (am 2026-12-13 per `grep` geprüft).

- [ ] **Step 1: Failing Prüfung in `tests/start.mjs`**

```js
await pruef('Figuren: keine sichtbaren Gelenkkugeln, Dreiecke je Tänzer unter 60 000', `(()=>{ const kugeln=['knL','knR','elL','elR'].filter(n=>herr.j[n].isMesh&&herr.j[n].visible).length;
  let tri=0; for(const m of herr.meshes){ const g=m.geometry; tri+=(g.index?g.index.count:g.attributes.position.count)/3; }
  return {ok:kugeln===0&&tri<60000, info:kugeln+' Kugeln, '+Math.round(tri)+' Dreiecke'}; })()`);
```

- [ ] **Step 2: Laufen lassen**

Run: `NUR=Gelenkkugeln node --experimental-websocket tests/start.mjs`
Expected: `✖` mit 4 Kugeln.

- [ ] **Step 3: Umsetzen**

- **`limb`:** Das Profil schließt an beiden Enden halbkugelig (zusätzliche Lathe-Punkte, Radius zum Ende hin gegen 0). Die Länge wird so bemessen, dass Ober- und Unterschenkel bzw. -arm am Gelenk um etwa einen Radius überlappen. Knie und Ellbogen werden zu unsichtbaren `Object3D` (Name und Position bleiben).
- **Schulter:** Ein Ellipsoid (Deltamuskel), das in `update`/`arms` zwischen Schulterpunkt und Ellbogenrichtung ausgerichtet wird, so dass es in Rumpf und Oberarm übergeht.
- **Rumpf:** Herr-Jackett und Dame-Oberteil bekommen nach dem Lathe eine Vertex-Verformung: vorne flacher, hinten Schulterblätter angedeutet, Taille seitlich schmaler. Eine Hilfsfunktion `formRumpf(geo,fem)`.
- Alle neuen Meshes über `add()` (Ghost, Sichtbarkeit, Layer, Farbe). Das Material richtet sich wie bisher nach Kleidung bzw. Haut.

- [ ] **Step 4: Prüfung, Tests, Bilder**

Run: Prüfung, dann alles wie Task 3 Step 6, Bilder nach `bilder-5`.

Expected:
- `✔`
- alles bestanden
- In `paar-hoch.png`, `spiegel.png` und `geist.png` keine Lücken oder Knicke an Knie, Ellbogen und Schulter, auch bei gebeugtem Knie. Sonst `beat` in `bild.mjs` auf eine Stelle mit Kniebeuge stellen und erneut ansehen.

- [ ] **Step 5: Commit**

```bash
git add js/szene.js tests/start.mjs
git commit -m "Tänzer: fließende Gelenke statt Kugeln, Deltamuskel, plastischerer Rumpf"
```

---

### Task 6: Haut, Gesicht und Haare

**Files:**
- Modify: `js/szene.js` `class Dancer` (Material `skin`, Kopfbau in `kopfAlt(...)` auslagern, neues `kopfNeu(...)`, Haare)
- Test: `tests/start.mjs`

**Interfaces:**
- Produces:
  - `Dancer.prototype.kopfAlt(skin,hair,white,eye,fem,k)` enthält den bisherigen Kopfbau unverändert.
  - `kopfNeu(…)` mit gleicher Signatur wird im Konstruktor aufgerufen. `kopfAlt` bleibt ungenutzt im Code, bis der Nutzer abnimmt.

- [ ] **Step 1: Failing Prüfung in `tests/start.mjs`**

```js
await pruef('Neuer Kopf: kein Comic-Mund (Torus) und kein Kegel als Nase am Kopf', `(()=>{ const g=[]; herr.headG.traverse(o=>{ if(o.isMesh) g.push(o.geometry.type); });
  return {ok:!g.includes('TorusGeometry')&&!g.includes('ConeGeometry')&&typeof Dancer.prototype.kopfAlt==='function', info:g.join(',')}; })()`);
```

- [ ] **Step 2: Laufen lassen**

Run: `NUR="Neuer Kopf" node --experimental-websocket tests/start.mjs`
Expected: `✖`.

- [ ] **Step 3: Umsetzen**

- **Haut:** `MeshPhysicalMaterial`, Farbe wie bisher. `roughness` etwa 0,62, `sheen` etwa 0,35 mit warmer, heller `sheenColor` und `sheenRoughness` etwa 0,8, `envMapIntensity` aus `envStaerke`. Leichte Rötung über Vertex-Farben an Ohren, Lippenpartie und Händen (`vertexColors:true` nur dort, wo nötig, oder ein zweites Hautmaterial für diese Teile).
- **Kopf:** eine Kugel mit Vertex-Verformung:
  - Kiefer schmaler
  - Wangenknochen leicht betont
  - Hinterkopf voller
  - Augenhöhlen flach eingedrückt
- **Nase:** gestrecktes, verformtes Ellipsoid mit Nasenspitze statt Kegel.
- **Mund:** Ober- und Unterlippe als flache Ellipsoide, geschlossener, entspannter Mund, ohne Zahn.
- **Augen:** in den Augenhöhlen, mit Oberlid (halbe Kugelschale in Hautfarbe).
- **Augenbrauen:** dünne, gebogene Formen, zum Beispiel `TubeGeometry` entlang einer kurzen Kurve.
- **Leitlinie:** schlicht und ruhig, lieber stilisiert als fast echt.
- **Haare:**
  - Herr: kurzer Schnitt als verformte Kappe mit Scheitelandeutung und Nacken.
  - Dame: Ansatz an Stirn und Schläfen, Dutt mit etwas Volumen.
  - Kleinteile ohne Schatten wie bisher (Radius < 0,03).

- [ ] **Step 4: Prüfung, Tests, Bilder**

Run: Prüfung, dann alles wie Task 3 Step 6, Bilder nach `bilder-6`.

Expected:
- `✔`
- alles bestanden
- `nah-gesicht.png`: ruhiges Gesicht ohne Comic-Lächeln, keine Durchstoßungen (Augen, Lider, Haare), Haut im Gegenlicht weich
- Herr und Dame klar unterscheidbar

- [ ] **Step 5: Commit**

```bash
git add js/szene.js tests/start.mjs
git commit -m "Tänzer: weichere Haut, ruhigeres Gesicht, vollere Haare (alter Kopf bleibt bis zur Abnahme im Code)"
```

---

### Task 7: Version, Doku, Lizenz

**Files:**
- Modify: `tanzsimulator.html` (alle `?v=`), `README.md` (Lizenzabschnitt: HDRI CC0 Poly Haven, three.js-Bausteine MIT), `CHANGELOG.md` (Eintrag 2026-12-13 „Grafik realistischer“), `docs/entwickler.md` (`lib/`-Bausteine und ihre Verpackung, `tests/hdri.js`, `tests/bild.mjs`, Browser-Tests mit `node --experimental-websocket` unter Node 20)

- [ ] **Step 1: Neue `?v=`-Nummer überall in `tanzsimulator.html` setzen**

Prüfen, ob `pruefliste.html` eine eigene `?v=`-Nummer führt. Wenn ja, dieselbe Nummer setzen.

- [ ] **Step 2: Doku schreiben** (Inhalte wie in **Files**)

- [ ] **Step 3: Gesamtlauf**

Run:

```bash
node tests/test.js 2>&1 | tail -2
node --experimental-websocket tests/start.mjs | tail -1
node --experimental-websocket tests/offline.mjs | tail -1
node --experimental-websocket tests/bild.mjs /tmp/claude-1000/s/678294280953/scratchpad/bilder-nachher
```

Expected:
- `… Tests bestanden, 0 fehlgeschlagen`
- `Starttest bestanden`
- `Offline-Test bestanden`
- 9 Bilder

- [ ] **Step 4: Commit**

```bash
git add tanzsimulator.html pruefliste.html README.md CHANGELOG.md docs/entwickler.md
git commit -m "Grafik realistischer: Versionsnummer, Doku, Lizenzangaben"
```

`git add pruefliste.html` nur, wenn Step 1 sie geändert hat.

---

## Nach dem Plan (nicht Teil der Tasks)

- Der Nutzer sieht sich die Grafik im Browser an. Nimmt er das neue Gesicht ab, wird `kopfAlt` in einem eigenen Commit entfernt; sonst wird abgestimmt.
- Hochladen nur nach Rückfrage.
