# Fundament, Prüfliste und Prüfstatus – Umsetzungsplan (Plan A)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repo aufräumen, MIT-Lizenz, eine druckbare Prüfliste der 9 Kerntänze (Einsteiger und Bronze) für den Tanzlehrer und ein Prüfstatus je Figur, der Änderungen an geprüften Figuren per Test meldet.

**Architecture:** Reine Logik (Kerntänze, Auswahl der Prüffiguren, Prüfwert) kommt nach `js/figurdaten.js`, damit die Node-Tests sie laden. Der Druck-Schrittplan wird aus `js/app.js` in eine eigene Browser-Datei `js/schrittplan.js` gezogen. Die bestehende Druckfunktion und die neue Seite `pruefliste.html` nutzen sie gemeinsam. Geprüfte Figuren stehen in einer neuen Datendatei `figuren/geprueft.js`.

**Tech Stack:** Klassische Browser-Skripte mit globalen Namen (kein Modul, kein Build), Node 20 für `tests/test.js` (lädt die Skripte per `vm` über `tests/lade.js`), git.

**Spec:** `docs/superpowers/specs/2026-12-11-ausrichtung.md`

**Folgepläne (nicht Teil dieses Plans):** Plan B: Umfang verkleinern (Weitere Tänze, Erweitert, Spotify/Ballsaal entfernen) sowie GitHub Actions und `CONTRIBUTING.md`. Plan C: `app.js` aufteilen. Sie werden erst nach Abschluss von Plan A geschrieben.

## Global Constraints

- Start per `file://` muss weiter funktionieren: keine ES-Module, kein Bundler.
- Bestehende Figuren- und Folgen-IDs, gespeicherte Profile (`tanzsim_v2`), Exporte und geteilte Links bleiben gültig.
- Jede Änderung an ausgelieferten Dateien: `?v=`-Nummer in `tanzsimulator.html` überall gleich hochsetzen (Format `JJMMTTHHMM`, z. B. `2612111500`). Der Test „dieselbe ?v=-Nummer“ prüft das.
- Neue Skripte, die die Seite lädt, müssen in `tanzsimulator.html` stehen. `tests/test.js` prüft, dass sie existieren und sich übersetzen lassen.
- Texte in der App und in der Doku auf Deutsch, im Stil der vorhandenen Texte (kurze Sätze, keine Anglizismen, wo ein deutsches Wort passt).
- `docs/claude-code-prompt.md` und `Vorstellung/` werden nie committet.
- Commit-Nachrichten auf Deutsch, Abschluss mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Der Rechner ist schwach (Celeron N4000): `node tests/test.js` dauert etwa 2 Minuten. Browser-Tests (`tests/start.mjs`) brauchen Node 22 und Chromium, beides ist lokal nicht vorhanden. Sie laufen erst mit Plan B in GitHub Actions.
- Kerntänze, exakt diese Schreibweise: `'Discofox','Langsamer Walzer','Wiener Walzer','Foxtrott','Cha-Cha-Cha','Rumba','Jive','Tango','Slowfox'`.
- Kennzeichen in der App, exakt: `✓ vom Tanzlehrer geprüft`.

## Review Focus

1. **Doppelte globale Namen:** `esc`, `figSteps`, `cm` aus `app.js` in eine andere Datei zu verschieben und dort erneut mit `const` zu deklarieren, bricht die ganze Seite (`SyntaxError: redeclaration`). Erwartet: Jeder Name ist genau einmal deklariert. Test in Task 3.
2. **Prüfliste ohne Pop-up-Erlaubnis oder per `file://`:** Die Seite muss direkt geöffnet funktionieren, ohne Server und ohne Pop-up. Erwartet: `pruefliste.html` rendert direkt in sich selbst. Kontrolle in Task 4, Schritt „im Browser öffnen“.
3. **Figur geändert, nachdem sie geprüft wurde:** Erwartet: Der Test schlägt mit Figur-ID und Hinweis fehl, die App zeigt dann kein ✓. Tests in Task 5.
4. **Eintrag in `GEPRUEFT` mit unbekannter ID** (Tippfehler, Figur umbenannt): Erwartet: Der Test schlägt fehl, statt den Eintrag zu ignorieren. Test in Task 5.
5. **Raumbegrenzung beim Druck:** Der Druck tanzt jede Figur ohne Raumbegrenzung (`ROOM.w=ROOM.d=400`) und muss `ROOM` und `lastSteer` danach wiederherstellen, auch bei einem Fehler. Sonst tanzt die laufende Wiedergabe in einem riesigen Raum. Test in Task 3.

---

### Task 1: Repo aufräumen und Stufen-Änderung festhalten

**Files:**
- Modify: `.gitignore`
- Modify (generiert): `docs/*.md`, `docs/technik/*.md`
- Commit: die bereits geänderten `figuren/info.js`, `CHANGELOG.md`, `tanzsimulator.html` (feste Stufen vom 2026-12-05)

**Interfaces:** keine

- [ ] **Step 1: `.gitignore` ergänzen** um die Zeilen `Vorstellung/` und `docs/claude-code-prompt.md` (unter einem Kommentar `# lokal, nicht versioniert`).
- [ ] **Step 2: Prüfen**
  Run: `git status --short`
  Expected: `Vorstellung/` und `docs/claude-code-prompt.md` tauchen nicht mehr auf, nur `.gitignore`, `CHANGELOG.md`, `figuren/info.js`, `tanzsimulator.html` und `docs/superpowers/`.
- [ ] **Step 3: Kataloge neu erzeugen**
  Run: `node tests/doku.js`
  Expected: listet die geschriebenen `docs/…`-Dateien. Danach `grep -c '| [0-9]\* |' docs/figurenkatalog.md` gibt `0` aus (keine geschätzten Stufen mehr).
- [ ] **Step 4: Tests**
  Run: `node tests/test.js`
  Expected: `141 Tests bestanden, 0 fehlgeschlagen`
- [ ] **Step 5: Hinweiszeile im CHANGELOG entfernen.** Die Zeile „**Hinweis:** Die Kataloge unter `docs/` sind noch nicht neu erzeugt …“ im Eintrag „2026-12-05 (2)“ streichen.
- [ ] **Step 6: Commit**
  ```bash
  git add .gitignore CHANGELOG.md figuren/info.js tanzsimulator.html docs/
  git commit -m "Feste Kursstufen für alle 205 bisher geschätzten Figuren, Kataloge neu erzeugt, Vorstellung/ ignoriert

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```
- [ ] **Step 7: git-Objekte packen**
  Run: `git gc && git count-objects -vH`
  Expected: `size-pack` deutlich unter 140 MiB, `count` (lose Objekte) nahe 0.

---

### Task 2: MIT-Lizenz und Prüfung der übernommenen Texte

**Files:**
- Create: `LICENSE`
- Modify: `README.md` (neuer Abschnitt `## Lizenz` vor `## Hinweis`)
- Modify bei Fund: `figuren/*.js` (nur Beschreibungstexte)

**Interfaces:** keine

- [ ] **Step 1: `LICENSE` anlegen.** Standard-MIT-Text, Zeile `Copyright (c) 2026 dflow81` (GitHub-Name aus `git remote -v`, kein Klarname, keine E-Mail).
- [ ] **Step 2: README-Abschnitt `## Lizenz`:** Code unter MIT (siehe `LICENSE`). three.js unter eigener MIT-Lizenz (`lib/LICENSE-three.txt`). Figurendaten: Schrittfolgen sind eigene Umsetzungen. Bei Figuren mit Quelle steht der Link in der App und im Katalog. Beschreibungen sind eigene Texte.
- [ ] **Step 3: Englische Textstellen suchen, die aus Quellen kopiert sein könnten**
  Run: `grep -nP "'[^']*\b(the|and|with|of|to)\b[^']*\b(the|and|with|of|to)\b[^']{20,}'" figuren/*.js | grep -v "^figuren/aliase.js" | cut -c1-200`
  Expected: eine Liste (möglicherweise leer). Jeder Treffer, der ein ganzer englischer Satz aus einer Beschreibung ist (keine Figurennamen wie „Natural Turn“), wird in eigenen Worten auf Deutsch neu formuliert, mit gleicher Aussage.
- [ ] **Step 4: Stichprobe Quellen.** Für die 3 längsten Beschreibungen mit Quelle in `figuren/quellen.js` die Quellseite öffnen (Link in `QUELLEN`) und prüfen, ob der deutsche Text eine Satz-für-Satz-Übersetzung ist. Falls ja: umformulieren. Ergebnis (geprüfte IDs, Befund) in die Commit-Nachricht.
- [ ] **Step 5: Tests**
  Run: `node tests/test.js`
  Expected: `141 Tests bestanden, 0 fehlgeschlagen`
- [ ] **Step 6: `?v=` hochsetzen**, falls in Step 3/4 eine Figurendatei geändert wurde.
- [ ] **Step 7: Commit**
  ```bash
  git add LICENSE README.md figuren/ tanzsimulator.html
  git commit -m "MIT-Lizenz, Lizenzabschnitt im README, übernommene Texte geprüft

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```

---

### Task 3: Kerntänze, Prüffiguren und gemeinsamer Schrittplan

**Files:**
- Modify: `js/figurdaten.js` (neu: `KERNTAENZE`, `prueflisteFiguren`)
- Create: `js/schrittplan.js` (aus `js/app.js` verschoben: `planImage`, `figSteps`, `cm`; neu: `schrittplanAbschnitt`, `SCHRITTPLAN_CSS`, `SCHRITTPLAN_LEGENDE`)
- Modify: `js/basis.js` (`esc` hierher verschoben)
- Modify: `js/app.js:149` (`esc` löschen), `js/app.js:401-402` (`figSteps`, `cm` löschen), `js/app.js:428-462` (Druck nutzt `schrittplanAbschnitt`)
- Modify: `tanzsimulator.html` (`<script src="js/schrittplan.js?v=…">` direkt vor `js/app.js`)
- Test: `tests/test.js`

**Interfaces:**
- Produces:
  - `KERNTAENZE: string[]`, genau die 9 Namen aus den Global Constraints, in dieser Reihenfolge.
  - `prueflisteFiguren(tanz: string, bisStufe=2): string[]` gibt Figuren-IDs des Tanzes zurück mit `figMeta(F,id).stufe<=bisStufe`, ohne Aliasse (`m.alias`). Sortierung: Grundschritte (`m.art==='gs'`) zuerst, dann nach `stufe`, dann `schwer`, dann Name.
  - `esc(s: any): string` (HTML-Escape, unverändert aus `app.js`).
  - `schrittplanAbschnitt(id: string, extra?: string): string` liefert HTML eines `<section>` mit `<h2>` (Figurtitel), `<img>` (Diagramm von `planImage`) und Schritttabelle (Nr., Zählzeit, Herr, Dame), genau wie bisher im Druck. `extra` wird nach der Tabelle eingefügt. Tanzt die Figur mit `ROOM.w=ROOM.d=400` und stellt `ROOM` und `lastSteer` im `finally` wieder her.
  - `SCHRITTPLAN_CSS: string` (die bisherigen Druck-Styles), `SCHRITTPLAN_LEGENDE: string` (der bisherige Legendentext „Blau = Herr, Rot = Dame …“ als `<p class="leg">`).

- [ ] **Step 1: Failing tests in `tests/test.js`** (neuer Block `/* ---------- Kerntänze und Prüfliste ---------- */` nach den Metadaten-Tests):
  ```js
  test('Kerntänze: genau die 9 festgelegten Tänze, alle vorhanden',()=>R(`JSON.stringify(KERNTAENZE)`)===JSON.stringify(['Discofox','Langsamer Walzer','Wiener Walzer','Foxtrott','Cha-Cha-Cha','Rumba','Jive','Tango','Slowfox'])&&R(`KERNTAENZE.every(d=>DANCES.includes(d))`)||'falsche Liste');
  test('Prüfliste: nur Figuren des Tanzes bis Bronze, ohne Aliasse, Grundschritte zuerst',()=>liste(R(`KERNTAENZE.flatMap(d=>{ const l=prueflisteFiguren(d), b=[]; if(!l.length) b.push(d+': leer');
    l.forEach((k,i)=>{ const m=figMeta(BUILTIN[k],k); if(m.tanz!==d||m.stufe>2||m.alias) b.push(k); if(i&&m.art==='gs'&&figMeta(BUILTIN[l[i-1]],l[i-1]).art!=='gs') b.push(k+' Grundschritt nicht vorn'); }); return b; })`)));
  test('Prüfliste: Umfang 80–160 Figuren für eine Sitzung',()=>{ const n=R(`KERNTAENZE.reduce((a,d)=>a+prueflisteFiguren(d).length,0)`); return n>=80&&n<=160||n+' Figuren'; });
  test('jeder globale Name ist in den Seitenskripten nur einmal deklariert',()=>{ const seen={}, bad=[];
    for(const f of skripte().filter(f=>f.startsWith('js/'))) for(const m of fs.readFileSync(path.join(ROOT,f),'utf8').matchAll(/^(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm)){ if(seen[m[1]]&&seen[m[1]]!==f) bad.push(m[1]+': '+seen[m[1]]+' und '+f); seen[m[1]]=f; }
    return liste(bad); });
  test('Schrittplan stellt Raum und Lenkung wieder her',()=>/finally\s*\{[^}]*ROOM\.w=[^}]*lastSteer=/.test(fs.readFileSync(path.join(ROOT,'js/schrittplan.js'),'utf8'))||'kein finally mit ROOM und lastSteer');
  ```
- [ ] **Step 2: Ausführen**
  Run: `node tests/test.js 2>&1 | tail -8`
  Expected: FAIL bei „Kerntänze“ (`KERNTAENZE is not defined`), „Prüfliste“ und „Schrittplan“ (Datei fehlt). Der Test „nur einmal deklariert“ besteht schon jetzt. Zeigt er Treffer, die vorher schon bestanden, die Regex auf Zeilenanfang ohne Einrückung belassen und die Treffer auflisten, bevor weitergemacht wird.
- [ ] **Step 3: `KERNTAENZE` und `prueflisteFiguren` in `js/figurdaten.js`** nach `figMeta` einfügen, mit Kommentarzeile, die auf die Spec verweist.
- [ ] **Step 4: `esc` nach `js/basis.js` verschieben** (Zeile aus `app.js:149` löschen, in `basis.js` nach `figTitle` einfügen).
- [ ] **Step 5: `js/schrittplan.js` anlegen.** Kopfkommentar: wofür die Datei da ist, dass sie im Browser läuft (Canvas) und von `app.js` und `pruefliste.html` genutzt wird. `figSteps`, `cm`, `planImage` aus `app.js` hierher verschieben (dort löschen). `schrittplanAbschnitt`, `SCHRITTPLAN_CSS`, `SCHRITTPLAN_LEGENDE` aus dem Rumpf von `$('printBtn').onclick` herauslösen.
- [ ] **Step 6: `$('printBtn').onclick` in `app.js` umbauen**, sodass er nur noch Überschrift, Figurenliste, `schrittplanAbschnitt(it.fig)` je unbekannter Figur, `SCHRITTPLAN_CSS` und `SCHRITTPLAN_LEGENDE` zusammensetzt und das Fenster öffnet. Das Aussehen bleibt gleich.
- [ ] **Step 7: Script-Tag** `js/schrittplan.js` in `tanzsimulator.html` direkt vor `js/app.js` einfügen, alle `?v=` hochsetzen.
- [ ] **Step 8: Tests**
  Run: `node tests/test.js 2>&1 | tail -3`
  Expected: `146 Tests bestanden, 0 fehlgeschlagen`
- [ ] **Step 9: Druck im Browser kontrollieren.** `tanzsimulator.html` in Firefox per `file://` öffnen, eine Folge wählen, „Schrittplan drucken“ klicken. Erwartet: Fenster mit Diagrammen und Tabellen wie vorher, keine Fehler in der Konsole (F12). Lokal ohne Fenster geht das mit dem Firefox-Screenshot-Verfahren (Testseite im Scratchpad, die `schrittplanAbschnitt('b_w_box')` in `document.body` schreibt).
- [ ] **Step 10: Commit**
  ```bash
  git add js/ tests/test.js tanzsimulator.html
  git commit -m "Kerntänze und Auswahl der Prüffiguren; Schrittplan aus app.js in js/schrittplan.js ausgelagert

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```

---

### Task 4: Prüfliste zum Ausdrucken

**Files:**
- Create: `pruefliste.html` (eigenständige Seite im Hauptordner)
- Create: `js/pruefliste.js`
- Modify: `README.md` (Abschnitt „Fachliche Prüfung“: wofür die Liste da ist, wie man sie öffnet und druckt)
- Test: `tests/test.js`

**Interfaces:**
- Consumes: `KERNTAENZE`, `prueflisteFiguren`, `schrittplanAbschnitt`, `SCHRITTPLAN_CSS`, `SCHRITTPLAN_LEGENDE`, `esc` (Task 3); `figurSignatur` (Task 5, siehe unten. Task 4 zeigt den Prüfcode erst, sobald Task 5 fertig ist; bis dahin wird die Zeile weggelassen).
- Produces: `prueflisteHTML(taenze: string[], bisStufe=2): string` in `js/pruefliste.js`.

Aufbau der Seite:
- Lädt dieselben Skripte wie `lade.js` (`js/basis.js`, alle `figuren/*.js` in der Reihenfolge aus `tanzsimulator.html`, `js/speicher.js`, `js/engine.js`, `js/figurdaten.js`, `js/technik.js`), dann `js/schrittplan.js`, `js/pruefliste.js`. Keine three.js.
- URL-Parameter `?tanz=Rumba` beschränkt auf einen Tanz, ohne Parameter alle 9. Oben gibt es eine Auswahlleiste (Links je Kerntanz und „alle“) und einen Knopf „Drucken“. Beide sind im Druck ausgeblendet.
- Kopf: „Prüfliste – <Tanz>“, Stand (Datum der Erzeugung), Anzahl Figuren. Ein kurzer Text an den Tanzlehrer: was geprüft werden soll (Schritte, Zählung, Stufe), dass die Diagramme von oben sind und der Herr am Anfang nach oben schaut.
- Je Figur: `schrittplanAbschnitt(id, extra)`. Im `<h2>` stehen zusätzlich der erste internationale Name aus `ALIASE[id]` (falls vorhanden) und „Stufe: Einsteiger/Bronze“. `extra` enthält die Kästchen `☐ stimmt  ☐ stimmt nicht` und drei leere Zeilen „Anmerkung:“.
- Jeder Tanz beginnt auf einer neuen Druckseite (`page-break-before`).

- [ ] **Step 1: Failing test**
  ```js
  test('Prüfliste-Seite lädt alle nötigen Skripte in der Reihenfolge der Hauptseite',()=>{ const h=fs.readFileSync(path.join(ROOT,'pruefliste.html'),'utf8'), s=[...h.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
    const soll=skripte().filter(f=>/^(js\/basis|figuren\/|js\/speicher|js\/engine|js\/figurdaten|js\/technik)/.test(f)).concat(['js/schrittplan.js','js/pruefliste.js']);
    return JSON.stringify(s)===JSON.stringify(soll)||'Abweichung: '+soll.filter((f,i)=>s[i]!==f).slice(0,3).join(', '); });
  test('js/pruefliste.js lässt sich übersetzen',()=>{ new vm.Script(fs.readFileSync(path.join(ROOT,'js/pruefliste.js'),'utf8')); return true; });
  ```
- [ ] **Step 2: Ausführen.** Run: `node tests/test.js 2>&1 | tail -5`. Expected: beide FAIL (Datei fehlt).
- [ ] **Step 3: `js/pruefliste.js` mit `prueflisteHTML` und `pruefliste.html` anlegen** wie oben beschrieben. Die Seite ruft am Ende `document.getElementById('inhalt').innerHTML=prueflisteHTML(…)` auf.
- [ ] **Step 4: Tests.** Run: `node tests/test.js 2>&1 | tail -3`. Expected: `148 Tests bestanden, 0 fehlgeschlagen`
- [ ] **Step 5: Im Browser kontrollieren.** `pruefliste.html?tanz=Discofox` per `file://` öffnen bzw. per Firefox-Screenshot (`firefox --headless --no-remote --profile <Scratchpad-Profil> --screenshot <Scratchpad>/pl.png "file://…/pruefliste.html?tanz=Discofox"`). Erwartet: Kopf, erster Eintrag „Grundschritt“ mit Diagramm, Tabelle und Kästchen. Danach das Testprofil löschen.
- [ ] **Step 6: Umfang notieren.** Anzahl Figuren je Tanz aus der Seite (oder per `node -e` über `lade.js`) in den README-Abschnitt schreiben.
- [ ] **Step 7: Commit**
  ```bash
  git add pruefliste.html js/pruefliste.js tests/test.js README.md
  git commit -m "Prüfliste der Kerntänze (Einsteiger und Bronze) zum Ausdrucken für den Tanzlehrer

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```

---

### Task 5: Prüfstatus `GEPRUEFT` mit Prüfcode

**Files:**
- Create: `figuren/geprueft.js`
- Modify: `js/figurdaten.js` (`figurSignatur`, `figMeta` setzt `m.geprueft`)
- Modify: `tests/doku.js:14` (nutzt `figurSignatur` statt eigener `sig`-Berechnung, für die Dubletten-Gruppierung)
- Modify: `js/app.js:421-422` (Karte „Zur Figur“) und `js/profi.js:27-28` (Tanzlehrer-Ansicht): Kennzeichen
- Modify: `js/pruefliste.js` (Prüfcode je Figur anzeigen)
- Modify: `tanzsimulator.html` (`figuren/geprueft.js` direkt nach `figuren/info.js`), `pruefliste.html` (dito)
- Create: `tests/geprueft.js` (Hilfsskript: Einträge erzeugen)
- Modify: `docs/entwickler.md` (Abschnitt „Fachliche Prüfung“), `CHANGELOG.md`
- Test: `tests/test.js`

**Interfaces:**
- Consumes: `prueflisteFiguren`, `prueflisteHTML` (Tasks 3, 4)
- Produces:
  - `figurSignatur(F): string` gibt 8 Hex-Zeichen zurück, FNV-1a (32 bit) über `JSON.stringify([F.steps.map(s=>[s.f,s.dir,s.len,s.d,+s.turn||0,s.hold||'zu']),F.dame?F.dame.map(s=>[s.f,s.dir,s.len,s.d,+s.turn||0]):0])`. Das ist dieselbe Struktur wie bisher `sig` in `tests/doku.js`.
  - `GEPRUEFT: {[id:string]:{datum:string, von:string, code:string, anmerkung?:string}}` in `figuren/geprueft.js`, anfangs leer (`const GEPRUEFT={};` mit Kopfkommentar und einem auskommentierten Beispiel).
  - `figMeta(F,id).geprueft: false | {datum, von, anmerkung}` ist nur dann gesetzt, wenn `GEPRUEFT[id].code===figurSignatur(F)`.
  - `node tests/geprueft.js <id> [<id> …] [--datum=JJJJ-MM-TT] [--anmerkung="…"]` gibt fertige Zeilen zum Einfügen in `figuren/geprueft.js` aus, mit `von:'Tanzlehrer'`, aktuellem Code und heutigem Datum als Vorgabe. Unbekannte ID gibt eine Fehlermeldung und Exit-Code 1.

- [ ] **Step 1: Failing tests**
  ```js
  test('Prüfcode: 8 Hex-Zeichen, gleich für gleiche Schritte, anders bei geänderter Länge',()=>R(`(()=>{ const F=BUILTIN.b_w_box, a=figurSignatur(F), b=figurSignatur(structuredClone(F)), G=structuredClone(F); G.steps[0].len+=5;
    return /^[0-9a-f]{8}$/.test(a)&&a===b&&figurSignatur(G)!==a; })()`)||'Prüfcode falsch');
  test('geprüfte Figuren: jede ID existiert und wurde seit der Prüfung nicht geändert',()=>liste(R(`Object.entries(GEPRUEFT).flatMap(([k,e])=>!BUILTIN[k]?[k+': unbekannte Figur']:e.code!==figurSignatur(BUILTIN[k])?[k+': Schritte seit der Prüfung am '+e.datum+' geändert – neu prüfen lassen oder Änderung zurücknehmen']:[])`)));
  test('figMeta: geprüft nur bei passendem Code',()=>R(`(()=>{ const k='b_w_box', F=BUILTIN[k], alt=GEPRUEFT[k];
    try{ GEPRUEFT[k]={datum:'2027-01-01',von:'Tanzlehrer',code:figurSignatur(F)}; const ja=!!figMeta(F,k).geprueft;
         GEPRUEFT[k].code='00000000'; const nein=!figMeta(F,k).geprueft; return ja&&nein; } finally{ if(alt) GEPRUEFT[k]=alt; else delete GEPRUEFT[k]; } })()`)||'Kennzeichen falsch');
  test('Kennzeichen-Text in Figurenkarte und Tanzlehrer-Ansicht',()=>['js/app.js','js/profi.js'].every(f=>fs.readFileSync(path.join(ROOT,f),'utf8').includes('✓ vom Tanzlehrer geprüft'))||'Text fehlt');
  ```
- [ ] **Step 2: Ausführen.** Run: `node tests/test.js 2>&1 | tail -6`. Expected: die 4 neuen Tests FAIL (`figurSignatur is not defined`, `GEPRUEFT is not defined`, Text fehlt).
- [ ] **Step 3: `figurSignatur` in `js/figurdaten.js`, `figuren/geprueft.js` anlegen, Script-Tags ergänzen** (beide HTML-Seiten, `?v=` hochsetzen). Die Reihenfolge in `pruefliste.html` folgt automatisch dem Test aus Task 4.
- [ ] **Step 4: `figMeta` setzt `m.geprueft`.**
- [ ] **Step 5: Anzeige.** In der Karte „Zur Figur“ und der Tanzlehrer-Ansicht steht, wenn `m.geprueft` gesetzt ist, `✓ vom Tanzlehrer geprüft (<datum>)` vor der Quellenzeile, dazu die Anmerkung, falls vorhanden. Optisch wie die vorhandene `beleg`-Zeile, mit eigener Klasse `geprueft` (grüner Text, in `tanzsimulator.css`).
- [ ] **Step 6: `tests/doku.js` auf `figurSignatur` umstellen; `js/pruefliste.js` zeigt „Prüfcode: <code>“ klein unter jeder Figur.**
- [ ] **Step 7: `tests/geprueft.js` schreiben** (nutzt `ladeAlles`/`lauf` aus `tests/lade.js`).
  Run: `node tests/geprueft.js b_w_box b_d_gs --anmerkung="Test"`
  Expected: zwei Zeilen der Form `  b_w_box:{datum:'2026-12-11',von:'Tanzlehrer',code:'…',anmerkung:'Test'},`
  Run: `node tests/geprueft.js b_gibtsnicht; echo $?`
  Expected: Fehlermeldung, `1`
- [ ] **Step 8: Tests.** Run: `node tests/test.js 2>&1 | tail -3`. Expected: `152 Tests bestanden, 0 fehlgeschlagen`
- [ ] **Step 9: Kataloge neu erzeugen.** Run: `node tests/doku.js && git diff --stat docs/`. Expected: Dubletten-Abschnitt in `docs/analyse.md` unverändert (gleiche 6 Paare).
- [ ] **Step 10: Doku.** Abschnitt „Fachliche Prüfung“ in `docs/entwickler.md`: Ablauf Prüfliste → Sitzung → `node tests/geprueft.js …` → Zeilen einfügen → Test. Was tun, wenn der Test „geändert“ meldet. CHANGELOG-Eintrag „2026-12-11: Prüfliste und Prüfstatus“ mit Lizenz und Aufräumen aus Task 1–2.
- [ ] **Step 11: Commit**
  ```bash
  git add figuren/geprueft.js js/ tests/ tanzsimulator.html tanzsimulator.css pruefliste.html docs/ CHANGELOG.md
  git commit -m "Prüfstatus je Figur mit Prüfcode: Test meldet Änderungen an geprüften Figuren, Kennzeichen in der App

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```
- [ ] **Step 12: Push nur nach Rückfrage beim Nutzer** (`git push`). Danach prüfen, ob GitHub Pages `pruefliste.html` ausliefert.
