/* Tests für Figuren, Übergangsprüfung und Folgen-Generator.  Aufruf:  node tests/test.js
   Braucht nur Node (ab Version 18), keine weiteren Pakete. Lädt die Dateien in derselben Reihenfolge wie die Seite. */
const fs=require('fs'), path=require('path'), vm=require('vm');
const {ROOT,skripte,ladeAlles,lauf,ladeThree}=require('./lade.js');
let ok=0, fail=0; const fehler=[];
const test=(name,fn)=>{ const t0=Date.now(); try{ const r=fn(); if(r===true||r===undefined){ ok++; } else { fail++; fehler.push(name+': '+r); } } catch(e){ fail++; fehler.push(name+': '+e.message); } if(process.env.ZEIT) console.log((Date.now()-t0+' ms').padStart(9),name); };
const liste=(arr,max=8)=>arr.length?arr.slice(0,max).join(' | ')+(arr.length>max?` … (${arr.length})`:''):true;

/* ---------- 11. „Bauen“: Es gibt keinen Build-Schritt. Geprüft wird, dass jede eingebundene Datei existiert und fehlerfrei übersetzt wird ---------- */
test('alle Skripte der Seite existieren und lassen sich übersetzen',()=>{ const bad=[];
  for(const f of skripte()){ const p=path.join(ROOT,f); if(!fs.existsSync(p)){ bad.push(f+' fehlt'); continue; }
    try{ new vm.Script(fs.readFileSync(p,'utf8'),{filename:f}); }catch(e){ bad.push(f+': '+e.message); } }
  return liste(bad); });
test('alle Skripte und das CSS tragen dieselbe ?v=-Nummer',()=>{ const html=fs.readFileSync(path.join(ROOT,'tanzsimulator.html'),'utf8');
  const v=new Set([...html.matchAll(/\?v=(\d+)/g)].map(m=>m[1])); return v.size===1||'verschiedene Nummern: '+[...v].join(', '); });

const c=ladeAlles();
const R=code=>lauf(c,code);

/* ---------- 1–3, 9, 12: Figuren laden, gültige Schritte, Start- und Endfuß ---------- */
test('mindestens 450 Figuren in 38 Tänzen geladen',()=>R(`Object.keys(BUILTIN).length>=450&&DANCES.length===38`)||R(`Object.keys(BUILTIN).length+' Figuren, '+DANCES.length+' Tänze'`));
test('jeder Schritt hat gültigen Fuß, Richtung, Länge, Dauer, Drehung, Haltung und Zählzeit',()=>liste(R(`(()=>{ const bad=[];
  for(const [k,F] of Object.entries(BUILTIN)) for(const [w,st] of [['H',F.steps],['D',F.dame||[]]]) st.forEach((s,i)=>{
    const p=k+'/'+w+(i+1);
    if(s.f!=='L'&&s.f!=='R') bad.push(p+' Fuß '+s.f);
    if(!DIRS[s.dir]) bad.push(p+' Richtung '+s.dir);
    if(!(+s.d>0)) bad.push(p+' Dauer '+s.d);
    if(!(+s.len>=0&&+s.len<=100)) bad.push(p+' Länge '+s.len);
    if(!Number.isFinite(+s.turn||0)) bad.push(p+' Drehung '+s.turn);
    if(s.hold!==undefined&&!HOLDS[s.hold]) bad.push(p+' Haltung '+s.hold);
    if(s.c===undefined) bad.push(p+' ohne Zählzeit'); });
  return bad; })()`)));
test('jede Figur hat Name, Tanz, Tempo und Schritte; eigene Damen-Schritte dauern gleich lang',()=>liste(R(`Object.entries(BUILTIN).flatMap(([k,F])=>{ const b=[];
  if(!F.name||!F.dance||!(F.bpm>0)||!F.steps.length) b.push(k+' unvollständig');
  if(F.dame){ const a=F.steps.reduce((s,x)=>s+x.d,0), d=F.dame.reduce((s,x)=>s+x.d,0); if(Math.abs(a-d)>1e-6) b.push(k+' Herr '+a+' / Dame '+d+' Schläge'); }
  return b; })`)));
test('Start- und Endfuß von Herr und Dame sind für jede Figur bestimmt',()=>liste(R(`Object.entries(BUILTIN).filter(([k,F])=>{ const m=figMeta(F,k); return !m.herr.start||!m.herr.ende||!m.dame.start||!m.dame.ende; }).map(([k])=>k)`)));
test('Dame gegengleich: beginnt und endet auf dem anderen Fuß als der Herr',()=>liste(R(`Object.entries(BUILTIN).filter(([k,F])=>!F.dame).filter(([k,F])=>{ const m=figMeta(F,k); return m.dame.start===m.herr.start||m.dame.ende===m.herr.ende; }).map(([k])=>k)`)));
test('jede Figur läuft ohne Fehler durch die Engine',()=>liste(R(`Object.keys(BUILTIN).filter(k=>{ try{ const t=simulate(flatten({items:[{fig:k,rep:1}]}),{H:startH(),noSteer:true}); return !(t.total>0); }catch(e){ return true; } })`)));
test('in keiner Figur wird mit dem belasteten Fuß geschritten (einmal getanzt)',()=>liste(R(`Object.keys(BUILTIN).filter(k=>(t=>t.H.concat(t.D).some(r=>r.warn))(simulate(flatten({items:[{fig:k,rep:1}]}),{H:startH(),noSteer:true})))`)));

/* ---------- Metadaten und Kursstufen ---------- */
test('Kursstufe 1–7, Typ und Schwierigkeit 1–5 für jede Figur',()=>liste(R(`Object.entries(BUILTIN).filter(([k,F])=>{ const m=figMeta(F,k); return !(m.stufe>=1&&m.stufe<=7)||!ARTEN[m.art]||!(m.schwer>=1&&m.schwer<=5)||!m.text; }).map(([k])=>k)`)));
test('Einträge in figuren/info.js gehören zu vorhandenen Figuren und haben gültige Werte',()=>liste(R(`Object.entries(INFO).filter(([k,v])=>!BUILTIN[k]||!(v[0]>=1&&v[0]<=7)||(v[1]&&!ARTEN[v[1]])).map(([k])=>k)`)));
test('neue Kursfiguren haben eine festgelegte Stufe und Beschreibung',()=>liste(R(`['b_d_pwr','b_d_hegoes','b_d_tunnel','b_d_hammer','b_d_schal','b_d_brezel','b_d_zu','b_w_impetus','b_w_kchasse','b_t_rechts','b_t_fuenf','b_t_aussen',
  'b_c_hip','b_c_open','b_r_hip','b_r_open','b_j_pwrl','b_j_amspin','b_j_stopgo','b_sa_pbota','b_sa_swalk'].filter(k=>{ const F=BUILTIN[k]; if(!F) return true; const m=figMeta(F,k); return !m.stufeFest||!INFO[k][2]; })`)));
/* ---------- Kerntänze und Prüfliste ---------- */
test('Kerntänze: genau die 9 festgelegten Tänze, alle vorhanden',()=>R(`JSON.stringify(KERNTAENZE)`)===JSON.stringify(['Discofox','Langsamer Walzer','Wiener Walzer','Foxtrott','Cha-Cha-Cha','Rumba','Jive','Tango','Slowfox'])&&R(`KERNTAENZE.every(d=>DANCES.includes(d))`)||'falsche Liste');
test('Prüfliste: nur Figuren des Tanzes bis Bronze, ohne Aliasse, Grundschritte zuerst',()=>liste(R(`KERNTAENZE.flatMap(d=>{ const l=prueflisteFiguren(d), b=[]; if(!l.length) b.push(d+': leer');
  l.forEach((k,i)=>{ const m=figMeta(BUILTIN[k],k); if(m.tanz!==d||m.stufe>2||m.alias) b.push(k); if(i&&m.art==='gs'&&figMeta(BUILTIN[l[i-1]],l[i-1]).art!=='gs') b.push(k+' Grundschritt nicht vorn'); }); return b; })`)));
test('Prüfliste: Umfang 80–160 Figuren für eine Sitzung',()=>{ const n=R(`KERNTAENZE.reduce((a,d)=>a+prueflisteFiguren(d).length,0)`); return n>=80&&n<=160||n+' Figuren'; });
test('jeder globale Name ist in den Seitenskripten nur einmal deklariert',()=>{ const seen={}, bad=[];
  for(const f of skripte().filter(f=>f.startsWith('js/'))) for(const m of fs.readFileSync(path.join(ROOT,f),'utf8').matchAll(/^(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm)){ if(seen[m[1]]&&seen[m[1]]!==f) bad.push(m[1]+': '+seen[m[1]]+' und '+f); seen[m[1]]=f; }
  return liste(bad); });
test('Schrittplan stellt Raum und Lenkung wieder her',()=>/finally\s*\{[^}]*ROOM\.w=[^}]*lastSteer=/.test(fs.readFileSync(path.join(ROOT,'js/schrittplan.js'),'utf8'))||'kein finally mit ROOM und lastSteer');
test('Prüfliste-Seite lädt alle nötigen Skripte in der Reihenfolge der Hauptseite',()=>{ const h=fs.readFileSync(path.join(ROOT,'pruefliste.html'),'utf8'), s=[...h.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
  const soll=skripte().filter(f=>/^(js\/basis|figuren\/|js\/speicher|js\/engine|js\/figurdaten|js\/technik)/.test(f)).concat(['js/schrittplan.js','js/pruefliste.js']);
  return JSON.stringify(s)===JSON.stringify(soll)||'Abweichung: '+soll.filter((f,i)=>s[i]!==f).slice(0,3).join(', '); });
test('js/pruefliste.js lässt sich übersetzen',()=>{ new vm.Script(fs.readFileSync(path.join(ROOT,'js/pruefliste.js'),'utf8')); return true; });
test('Prüfcode: 8 Hex-Zeichen, gleich für gleiche Schritte, anders bei geänderter Länge',()=>R(`(()=>{ const F=BUILTIN.b_w_box, a=figurSignatur(F), b=figurSignatur(structuredClone(F)), G=structuredClone(F); G.steps[0].len+=5;
  return /^[0-9a-f]{8}$/.test(a)&&a===b&&figurSignatur(G)!==a; })()`)||'Prüfcode falsch');
test('Prüfcode ändert sich mit der Zählzeit',()=>R(`(()=>{ const F=BUILTIN.b_w_box, G=structuredClone(F); G.steps[0].c='1&'; return figurSignatur(G)!==figurSignatur(F); })()`)||'Zählzeit nicht im Prüfcode');
test('Prüfcode ändert sich mit den berechneten Schritten der Dame (Richtung df am Herrenschritt)',()=>R(`(()=>{ const F=BUILTIN.b_w_box, G=structuredClone(F); G.steps[0].df='seit'; return !G.dame&&figurSignatur(G)!==figurSignatur(F); })()`)||'Dame-Schritte nicht im Prüfcode');
test('geprüfte Figuren: jede ID existiert und wurde seit der Prüfung nicht geändert',()=>liste(R(`Object.entries(GEPRUEFT).flatMap(([k,e])=>!BUILTIN[k]?[k+': unbekannte Figur']:e.code!==figurSignatur(BUILTIN[k])?[k+': Schritte seit der Prüfung am '+e.datum+' geändert – neu prüfen lassen oder Änderung zurücknehmen']:[])`)));
test('figMeta: geprüft nur bei passendem Code',()=>R(`(()=>{ const k='b_w_box', F=BUILTIN[k], alt=GEPRUEFT[k];
  try{ GEPRUEFT[k]={datum:'2027-01-01',von:'Tanzlehrer',code:figurSignatur(F)}; const ja=!!figMeta(F,k).geprueft;
       GEPRUEFT[k].code='00000000'; const nein=!figMeta(F,k).geprueft; return ja&&nein; } finally{ if(alt) GEPRUEFT[k]=alt; else delete GEPRUEFT[k]; } })()`)||'Kennzeichen falsch');
test('Kennzeichen-Text in Figurenkarte und Tanzlehrer-Ansicht',()=>['js/app.js','js/profi.js'].every(f=>fs.readFileSync(path.join(ROOT,f),'utf8').includes('✓ vom Tanzlehrer geprüft'))||'Text fehlt');
test('Speichern meldet Erfolg und verständlichen Grund bei vollem oder gesperrtem Browserspeicher',()=>{ const r=R(`(()=>{ const o=localStorage.setItem, e=(n,c)=>{ const x=new Error('x'); x.name=n; if(c) x.code=c; return x; }, out=[];
  out.push(saveStore()===true&&speicherFehler==='');
  localStorage.setItem=()=>{ throw e('QuotaExceededError',22); }; out.push(saveStore()===false&&/voll/.test(speicherFehler));
  localStorage.setItem=()=>{ throw e('SecurityError',18); }; out.push(saveStore()===false&&/erlaubt/.test(speicherFehler));
  localStorage.setItem=o; out.push(saveStore()===true&&speicherFehler===''); return out.join(); })()`); return r==='true,true,true,true'||r; });
test('Herkunft der Technik: Quellenname stimmt, belegt / nur Quellenlink / abgeleitet werden unterschieden',()=>{ const r=R(`(()=>{ const a=figMeta(BUILTIN.b_sf_bweave,'b_sf_bweave'), b=figMeta(BUILTIN.b_am_ganz,'b_am_ganz'), c=figMeta(BUILTIN.b_d_gs,'b_d_gs');
  return [a.beleg.art==='technik'&&/BallroomGuide/.test(a.quelleName)&&a.beleg.belegt.length===2, b.beleg.art==='quelle'&&/Couple-Linedance Potsdam/.test(b.quelleName)&&!/Ballroom/.test(b.quelleName)&&/nicht übernommen/.test(b.beleg.text),
    c.beleg.art==='abgeleitet'&&!c.quelle, Object.keys(QUELLEN).every(k=>!/^[a-z0-9.-]+$/.test(quelleName(QUELLEN[k]))||quelleName(QUELLEN[k]).length>3),
    Object.keys(TECHNIK_DATEN).every(k=>belegStatus(k).art==='technik'), Object.keys(QUELLEN).filter(k=>!TECHNIK_DATEN[k]).every(k=>belegStatus(k).art==='quelle')].join(); })()`);
  return r==='true,true,true,true,true,true'||r; });
test('Anschluss-Trainer: für jeden Übergang der Discofox-Einsteigerfolge drei passende Anschlüsse mit Erklärung zu Fuß und Haltung',()=>liste(R(`(()=>{ const bad=[]; let seed=7; const z=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const it=DEFAULT_SEQS.k_disco1.items;
  for(let i=1;i<it.length;i++){ const a=it[i-1].fig, b=it[i].fig, w=anschlussWahl(a,b,undefined,z), p=a+'→'+b; if(!w){ bad.push(p+': keine Wahl'); continue; }
    const A=figMeta(BUILTIN[a],a);
    if(w.optionen.length!==3) bad.push(p+': '+w.optionen.length+' Optionen');
    if(w.optionen.filter(o=>o.ausFolge&&o.id===b).length!==1) bad.push(p+': Figur aus der Folge fehlt');
    if(new Set(w.optionen.map(o=>o.name)).size!==w.optionen.length) bad.push(p+': doppelte Namen');
    for(const o of w.optionen){ if(!uebergang(A,figMeta(BUILTIN[o.id],o.id)).ok) bad.push(p+': '+o.name+' passt nicht'); if(!/beginnt/.test(o.text)||!/Haltung/.test(o.text)) bad.push(p+': Text '+o.text); }
    if(!/frei: (links|rechts)/.test(w.lage)||!/Haltung/.test(w.lage)) bad.push(p+': Lage '+w.lage);
    if(!w.alleFuss) bad.push(p+': im Discofox sollte der Fuß immer passen'); }
  const w=anschlussWahl('b_w_box','b_w_vw',undefined,z); if(!w||!w.nicht||uebergang(figMeta(BUILTIN.b_w_box,'b_w_box'),figMeta(BUILTIN[w.nicht.id],w.nicht.id)).ok||!/beginnt (links|rechts)|Promenade|Fächer|Seitenposition/.test(w.nicht.grund)) bad.push('Walzer: kein gültiges Gegenbeispiel');
  if(anschlussWahl('b_w_box','b_w_rw')!==null) bad.push('unpassender Übergang liefert eine Wahl');
  return bad; })()`)));
test('Suche: Zweitnamen, Umlaute, Tippfehler, mehrere Wörter, Folgen; alle Zweitnamen gehören zu vorhandenen Figuren',()=>{ const r=R(`(()=>{ const erst=(q,f)=>{ const t=figurSuche(q,{seqs:DEFAULT_SEQS}); return t.length&&f(t[0])?'':q+' → '+(t[0]?t[0].name+' ('+t[0].tanz+')':'nichts'); };
  const bad=[erst('natural turn',t=>/Rechtsdrehung/.test(t.name)&&t.auch==='Natural Turn'), erst('Hockey Stick',t=>t.id==='b_c_hockey'||t.id==='b_r_hockey'),
    erst('change of places',t=>/Platzwechsel/.test(t.name)), erst('Koerbchen',t=>t.id==='b_d_korb'), erst('korbchen',t=>/Körbchen/.test(t.name)), erst('ploka',t=>/Polka/.test(t.name+t.tanz)),
    erst('cuddle',t=>t.id==='b_d_korb'), erst('walzer closed change',t=>/Wechsel/.test(t.name)&&t.tanz==='Langsamer Walzer'), erst('Tango Argentino Ocho',t=>/Ocho/.test(t.name)),
    erst('Annemarie',t=>/Annemarie/.test(t.name)), erst('Kursfolge Discofox Einsteiger',t=>t.art==='seq'&&t.key==='seq:k_disco1'), erst('Vacilala',t=>t.id==='b_s_vacilala')].filter(Boolean);
  if(figurSuche('').length||figurSuche('   ').length) bad.push('leere Suche liefert Treffer');
  if(figurSuche('xyzqwv',{seqs:DEFAULT_SEQS}).length) bad.push('Unsinn liefert Treffer');
  bad.push(...Object.keys(ALIASE).filter(k=>!BUILTIN[k]).map(k=>'Zweitname für fehlende Figur '+k));
  bad.push(...Object.keys(TANZ_ALIASE).filter(d=>!Object.values(BUILTIN).some(F=>F.dance===d)).map(d=>'Tanz fehlt '+d));
  return bad.join(' | '); })()`); return !r||r; });
test('Wiederholungsplan: neu morgen, bei Erfolg 3, 7, 14 … Tage, Fehler zurück auf einen Tag, früheres Üben verlängert nicht, Ungültiges fliegt raus',()=>{ const r=R(`(()=>{ const T=864e5, t0=new Date(2026,11,4,15,0).getTime(), p={}, f={art:'fig',fig:'b_w_box',role:'D'}, k=wdhSchluessel(f), out=[];
  const tage=e=>Math.round((e.faellig-wdhTag(t0))/T);
  out.push(tage(wdhEintragen(p,f,true,t0))===1);                                   // neu: morgen
  out.push(wdhFaellig(p,t0).length===0&&wdhFaellig(p,t0+T).length===1);
  out.push(wdhEintragen(p,f,true,t0+2*3600e3).faellig===p[k].faellig&&p[k].box===0);   // am selben Tag noch einmal: bleibt morgen
  let t=wdhTag(t0,1)+9*3600e3; const e1=wdhEintragen(p,f,true,t); out.push(e1.box===1&&Math.round((e1.faellig-wdhTag(t))/T)===3);
  t=e1.faellig+3600e3; const e2=wdhEintragen(p,f,true,t); out.push(e2.box===2&&Math.round((e2.faellig-wdhTag(t))/T)===7);
  t=e2.faellig+3600e3; const e3=wdhEintragen(p,f,false,t); out.push(e3.box===0&&Math.round((e3.faellig-wdhTag(t))/T)===1&&e3.n===5);
  const u={art:'ueb',a:'b_w_box',b:'b_w_vw'}; wdhEintragen(p,u,true,t0); out.push(Object.keys(p).length===2&&wdhSchluessel(u)==='u|b_w_box|b_w_vw');
  const roh=JSON.parse(JSON.stringify(p)); roh.x={art:'fig',fig:'gibtsnicht',role:'H',box:0,faellig:1}; roh.y={art:'fig',fig:'b_w_box',role:'X',box:0,faellig:1}; roh.z={art:'ueb',a:'b_w_box',b:'b_w_vw',box:99,faellig:1};
  out.push(Object.keys(wdhPruefen(roh)).length===2&&Object.keys(wdhPruefen(null)).length===0&&Object.keys(wdhPruefen('kaputt')).length===0);
  out.push(wdhNaechster(p,t0)===Math.min(...Object.values(p).map(e=>e.faellig)));
  return out.join(); })()`); return !/false/.test(r)||r; });
test('Anschluss-Trainer im Langsamen Walzer: je Übergang der Einsteigerfolge zwei passende und ein am Fuß scheiternder Anschluss',()=>liste(R(`(()=>{ const bad=[]; let seed=11; const z=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const it=DEFAULT_SEQS.k_walzer1.items;
  for(let i=1;i<it.length;i++){ const a=it[i-1].fig, b=it[i].fig, w=anschlussWahl(a,b,undefined,z), p=a+'→'+b; if(!w){ bad.push(p+': keine Wahl'); continue; }
    const A=figMeta(BUILTIN[a],a), f=w.optionen.filter(o=>o.falsch);
    if(!w.frage||w.optionen.length!==3||f.length!==1) bad.push(p+': keine echte Frage ('+w.optionen.length+' Optionen, '+f.length+' falsch)');
    if(w.optionen.filter(o=>o.ausFolge&&o.id===b).length!==1) bad.push(p+': Figur aus der Folge fehlt');
    if(new Set(w.optionen.map(o=>o.name)).size!==3) bad.push(p+': doppelte Namen');
    for(const o of w.optionen){ const u=uebergang(A,figMeta(BUILTIN[o.id],o.id)); if(u.ok===!!o.falsch) bad.push(p+': '+o.name+(o.falsch?' passt doch':' passt nicht'));
      if(o.falsch&&!/beginnt (links|rechts)/.test(o.text)) bad.push(p+': Grund fehlt '+o.text); if(figMeta(BUILTIN[o.id],o.id).tanz!=='Langsamer Walzer') bad.push(p+': anderer Tanz '+o.name); } }
  return bad; })()`)));
test('Grundschritt jedes Tanzes der Schwerpunkte ist Einsteiger-Stufe',()=>liste(R(`['b_d_gs','b_w_box','b_t_gs','b_c_gs','b_r_box','b_j_gs','b_sa_gs'].filter(k=>figMeta(BUILTIN[k],k).stufe!==1)`)));

/* ---------- 4–5: Übergänge ---------- */
const U=(a,b)=>R(`uebergang(figMeta(BUILTIN.${a},'${a}'),figMeta(BUILTIN.${b},'${b}'))`);
test('gültig: Walzer Grundschritt → Vorwärts-Wechsel mit links',()=>U('b_w_box','b_w_vw').ok||'abgelehnt');
test('gültig: Rechtsdrehung → Rückwärts-Wechsel mit rechts',()=>U('b_w_nat','b_w_rw').ok||'abgelehnt');
test('gültig: Fächer → Hockeystick (Fächer zu Fächer)',()=>U('b_c_fan','b_c_hockey').ok||'abgelehnt');
test('gültig mit Haltungswechsel: Discofox Platzwechsel → Grundschritt (eine Hand → geschlossen)',()=>{ const u=U('b_d_pw','b_d_gs'); return u.ok&&u.wechsel||JSON.stringify(u); });
test('ungültig: Vorwärts-Wechsel mit links → Grundschritt (gleicher Fuß)',()=>!U('b_w_vw','b_w_box').ok||'nicht erkannt');
test('ungültig: Rechtsdrehung → Außenseitlicher Wechsel (beide auf dem linken Fuß)',()=>{ const u=U('b_w_nat','b_w_aussen'); return !u.ok||'nicht erkannt'; });
test('ungültig: Grundschritt → Hockeystick (nur aus dem Fächer)',()=>!U('b_c_gs','b_c_hockey').ok||'nicht erkannt');
test('ungültig: Fächer → Grundschritt (aus dem Fächer nur mit Fächer-Figur)',()=>!U('b_c_fan','b_c_gs').ok||'nicht erkannt');
test('ungültig: Figuren verschiedener Tänze',()=>!U('b_w_box','b_d_gs').ok||'nicht erkannt');
test('Übergangsprüfung stimmt mit der Simulation überein (Fußfehler)',()=>liste(R(`(()=>{ const ks=['b_w_box','b_w_vw','b_w_nat','b_w_rev','b_w_rw','b_d_gs','b_d_solo','b_d_pw','b_c_gs','b_c_fan','b_c_hockey','b_j_gs','b_j_pwrl','b_t_gs','b_t_fuenf'], bad=[];
  for(const a of ks) for(const b of ks){ if(BUILTIN[a].dance!==BUILTIN[b].dance) continue;
    const u=uebergang(figMeta(BUILTIN[a],a),figMeta(BUILTIN[b],b)), fussFehler=u.gruende.some(g=>/Fuß/.test(g));
    const sim=simulate(flatten({items:[{fig:a},{fig:b}]}),{H:startH(),noSteer:true}).H.concat(simulate(flatten({items:[{fig:a},{fig:b}]}),{H:startH(),noSteer:true}).D).some(r=>r.warn);
    if(fussFehler!==sim) bad.push(a+'→'+b+' Prüfung '+fussFehler+' / Simulation '+sim); }
  return bad; })()`)));
test('folgePruefen meldet einen Fehler bei falschem Fuß',()=>R(`folgePruefen([{fig:'b_w_vw'},{fig:'b_w_box'}]).fehler.length>0`)||'kein Fehler gemeldet');

/* ---------- Beispiel- und Kursfolgen bleiben gültig (12: Kompatibilität) ---------- */
test('alle Beispiel- und Kursfolgen: nur ein Tanz, gültige Übergänge, auch beim Wiederholen',()=>liste(R(`Object.entries(DEFAULT_SEQS).flatMap(([k,s])=>{ const p=folgePruefen(s.items.concat(s.items.slice(0,1)),{wdh:true,schnell:true}); return p.fehler.map(f=>k+': '+f); })`)));
test('Kursfolgen enthalten keine Figur über ihrer Stufe',()=>liste(R(`(()=>{ const st={Einsteiger:1,Bronze:2,Silber:3,Gold:4}; return Object.entries(DEFAULT_SEQS).filter(([k])=>/^k_/.test(k)).flatMap(([k,s])=>{ const n=st[s.name.split('– ').pop()]; return s.items.filter(i=>figMeta(BUILTIN[i.fig],i.fig).stufe>n).map(i=>k+': '+i.fig); }); })()`)));
test('gespeicherte Folgen im alten Format (ohne neue Felder) laufen weiter',()=>R(`(()=>{ const alt={name:'alt',bpm:120,items:[{fig:'b_d_gs',rep:2},{fig:'b_d_solo',rep:1}]}; return simulate(flatten(alt),{H:startH(),noSteer:true}).total===15; })()`)||'falsche Länge');

/* ---------- 6–8: Folgen-Generator ---------- */
const TAENZE=['Discofox','Langsamer Walzer','Tango','Cha-Cha-Cha','Rumba','Jive','Samba','Wiener Walzer','Salsa','Foxtrott'];
test('Generator: jede Folge besteht nur aus Figuren des Tanzes, ohne Fußfehler, ohne direkte Wiederholung',()=>liste(R(`(()=>{ let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; const bad=[];
  for(const d of ${JSON.stringify(TAENZE)}) for(let n=0;n<4;n++){ const r=folgeErzeugen({tanz:d,laenge:6,bisStufe:7,zurueck:true,zufall:rnd});
    if(r.fehler.length){ bad.push(d+': '+r.fehler[0]); continue; }
    if(r.items.some(i=>BUILTIN[i.fig].dance!==d)) bad.push(d+': fremde Figur');
    if(r.items.some((i,j)=>j&&i.fig===r.items[j-1].fig)) bad.push(d+': direkte Wiederholung');
    const t=simulate(flatten({items:r.items}),{H:startH(),noSteer:true}); if(t.H.concat(t.D).some(x=>x.warn)) bad.push(d+': Fußfehler in '+r.items.map(i=>i.fig).join(','));
    for(let j=1;j<r.items.length;j++){ const u=uebergang(figMeta(BUILTIN[r.items[j-1].fig],r.items[j-1].fig),figMeta(BUILTIN[r.items[j].fig],r.items[j].fig)); if(!u.ok) bad.push(d+': '+u.gruende.join(';')); } }
  return bad; })()`)));
test('Generator: respektiert die Kursstufe',()=>liste(R(`(()=>{ const bad=[]; for(const d of ${JSON.stringify(TAENZE)}) for(const b of [1,2,3]){ const r=folgeErzeugen({tanz:d,laenge:6,bisStufe:b});
  if(r.fehler.length){ if(b>1) bad.push(d+' bis '+b+': '+r.fehler[0]); continue; }
  r.items.forEach(i=>{ const s=figMeta(BUILTIN[i.fig],i.fig).stufe; if(s>b) bad.push(d+' bis '+b+': '+i.fig+' ist Stufe '+s); }); } return bad; })()`)));
test('Generator: endet in der Grundhaltung, wenn gewünscht',()=>liste(R(`(()=>{ const bad=[]; for(const d of ${JSON.stringify(TAENZE)}){ const r=folgeErzeugen({tanz:d,laenge:6,zurueck:true});
  if(r.fehler.length){ bad.push(d+': '+r.fehler[0]); continue; } const l=r.items.at(-1).fig; if(figMeta(BUILTIN[l],l).haltEnde!==grundHaltung(d)) bad.push(d+': endet in '+figMeta(BUILTIN[l],l).haltEnde); } return bad; })()`)));
test('Generator: Start- und Endfigur werden eingehalten',()=>{ const r=R(`folgeErzeugen({tanz:'Discofox',laenge:6,start:'b_d_solo',ende:'b_d_korb'})`); return !r.fehler.length&&r.items[0].fig==='b_d_solo'&&r.items.at(-1).fig==='b_d_korb'||JSON.stringify(r).slice(0,200); });
test('Generator: Länge wird eingehalten (höchstens drei Figuren mehr für die Rückkehr)',()=>{ const r=R(`[4,8,12].map(n=>[n,folgeErzeugen({tanz:'Cha-Cha-Cha',laenge:n}).items.length])`); return r.every(([n,l])=>l>=n&&l<=n+3)||JSON.stringify(r); });
test('Generator: meldet unmögliche Wünsche als Fehler statt einer ungültigen Folge',()=>{ const r=R(`folgeErzeugen({tanz:'Discofox',start:'b_w_box'})`); return r.fehler.length>0&&!r.items.length||'kein Fehler'; });

/* ---------- Abgleichliste, Technik, Lehrer, Qualität ---------- */
test('Abgleichliste verweist nur auf vorhandene Figuren',()=>liste(R(`Object.values(SYLLABUS).flatMap(s=>Object.values(s).flat()).filter(e=>e.includes('=')&&!BUILTIN['b_'+e.split('=')[1]])`)));
test('Abgleichliste: Figur gehört zum genannten Tanz',()=>liste(R(`Object.entries(SYLLABUS).flatMap(([d,s])=>Object.values(s).flat().filter(e=>e.includes('=')&&BUILTIN['b_'+e.split('=')[1]].dance!==d))`)));
test('die gewünschten Figuren sind vorhanden',()=>liste(R(`['sf_oimp','sf_ffinish','sf_cfeder','sf_hfeder','sf_tumble','sf_bounce','sf_nweave','q_fishtail','q_v6','q_6run','q_rrturn','q_tipple','w_telemark','w_otelemark','w_wing','w_contra','w_hcorte','t_fallaway','t_vier','t_fuenf','t_drag','w_oversway','w_throw','w_lunge','w_chair'].filter(k=>!BUILTIN['b_'+k])`)));
test('Technikdaten für jeden Schritt jeder Figur vollständig',()=>liste(R(`Object.entries(BUILTIN).flatMap(([k,F])=>{ const t=technikVon(F.steps,styleOf(F.dance)); return t.length===F.steps.length&&t.every(x=>/^[LR]$/.test(x.belastet)&&x.frei!==x.belastet&&x.technik&&x.rise&&x.sway&&typeof x.cbm==='boolean'&&typeof x.cbmp==='boolean')?[]:[k]; })`)));
test('Technik: Rechtsdrehung im Walzer beginnt mit Ferse-Spitze und CBM',()=>{ const t=R(`technikVon(BUILTIN.b_w_nat.steps,styleOf('Langsamer Walzer'))[0]`); return t.technik==='HT'&&t.cbm&&t.belastet==='R'&&t.frei==='L'||JSON.stringify(t); });
test('Technik: Tap verlagert kein Gewicht',()=>{ const t=R(`technikVon(BUILTIN.b_d_gs.steps,styleOf('Discofox'))[2]`); return t.belastet==='R'&&t.frei==='L'||JSON.stringify(t); });
test('Ausrichtung: an der unteren Seite nach +x = Tanzrichtung, nach +z = Wand',()=>{ const r=R(`[ausrichtung([0,2.5],Math.PI/2).kurz,ausrichtung([0,2.5],0).kurz,ausrichtung([0,2.5],Math.PI).kurz,ausrichtung([0,2.5],Math.PI/4).kurz]`); return r.join()==='LOD,W,C,DW'||r.join(); });
test('Ausrichtung: Ecke wird erkannt',()=>R(`ausrichtung([3.5,2.5],0).ecke&&!ausrichtung([0,2.5],0).ecke`)||'nicht erkannt');
test('Tanzlehrer-Texte für jede Figur vorhanden',()=>liste(R(`Object.entries(BUILTIN).filter(([k,F])=>{ const d=lehrerDaten(F,k); return !d.beschreibung||!d.technik.length||!d.fehler.length||!d.herr.length||!d.dame.length; }).map(([k])=>k)`)));
test('Qualitätsprüfung: Bibliothek ohne Fehler',()=>liste(R(`qualitaetAlle().liste.filter(x=>x.q.some(q=>q.art==='fehler')).map(x=>x.id)`)));
test('Qualitätsprüfung erkennt zweimal denselben Fuß',()=>R(`qualitaetFigur({name:'x',dance:'Tango',steps:[S('L','vor',30,1,'1'),S('L','vor',30,1,'2')]},'x').some(q=>q.art==='fehler'&&/Gewichtswechsel/.test(q.text))`)||'nicht erkannt');
test('Qualitätsprüfung erkennt falschen Takt',()=>R(`qualitaetFigur({name:'x',dance:'Langsamer Walzer',steps:[S('L','vor',30,1,'1'),S('R','vor',30,1,'2')]},'x').some(q=>/Phrase von 3/.test(q.text))`)||'nicht erkannt');
test('Qualitätsprüfung erkennt ungleich lange Herr-/Damenschritte',()=>R(`qualitaetFigur({name:'x',dance:'Tango',steps:[S('L','vor',30,2,'S')],dame:[S('R','rueck',30,1,'Q')]},'x').some(q=>/gleiche Länge/.test(q.text))`)||'nicht erkannt');
test('Medaillenfolgen: gültig und innerhalb der Stufe',()=>liste(R(`(()=>{ let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, bad=[];
  for(const d of ['Slowfox','Quickstep','Tango','Langsamer Walzer','Cha-Cha-Cha','Rumba','Salsa','Discofox']) for(const st of [2,3,4,5]){ const r=folgeFuerStufe(d,st,rnd); if(r.fehler.length){ bad.push(d+' '+st+': '+r.fehler[0]); continue; }
    r.items.forEach(i=>{ if(figMeta(BUILTIN[i.fig],i.fig).stufe>st) bad.push(d+' '+st+': '+i.fig); }); if(r.items.length<STUFEN_FOLGE[st]) bad.push(d+' '+st+': zu kurz'); }
  return bad; })()`)));

/* ---------- Regressionstests: Folgenprüfung und Generator ---------- */
test('Generator: Endfigur und „zurück in die Grundhaltung“ gelten gemeinsam (Discofox, Körbchen endet in L–R)',()=>{ const r=R(`folgeErzeugen({tanz:'Discofox',laenge:6,start:'b_d_solo',ende:'b_d_korb',zurueck:true,zufall:()=>0.5})`);
  return !r.items.length&&r.fehler.length&&/Grundhaltung/.test(r.fehler[0])||JSON.stringify(r).slice(0,200); });
test('Generator: ohne „zurück“ endet die Folge mit der Endfigur und beginnt mit der Startfigur',()=>{ const r=R(`folgeErzeugen({tanz:'Discofox',laenge:6,start:'b_d_solo',ende:'b_d_korb',zurueck:false,zufall:()=>0.5})`);
  return !r.fehler.length&&r.items[0].fig==='b_d_solo'&&r.items.at(-1).fig==='b_d_korb'||JSON.stringify(r).slice(0,200); });
test('Generator: erzwungene Endfigur hält die Wiederholungsregel ein (Tango, Pool nur Grundschritt)',()=>{ const r=R(`folgeErzeugen({tanz:'Tango',laenge:2,start:'b_t_gs',ende:'b_t_gs',wdh:false,figs:{b_t_gs:BUILTIN.b_t_gs},zufall:()=>0.5})`);
  return !r.items.length&&r.fehler.length>0||JSON.stringify(r.items); });
test('Generator: mit erlaubter Wiederholung entsteht die Folge',()=>{ const r=R(`folgeErzeugen({tanz:'Tango',laenge:2,start:'b_t_gs',ende:'b_t_gs',wdh:true,figs:{b_t_gs:BUILTIN.b_t_gs},zufall:()=>0.5})`);
  return !r.fehler.length&&r.items.length===2||JSON.stringify(r).slice(0,200); });
test('Generator: Start- oder Endfigur über der Höchststufe wird abgelehnt',()=>{ const r=R(`[folgeErzeugen({tanz:'Discofox',laenge:4,bisStufe:2,start:'b_d_brezel'}),folgeErzeugen({tanz:'Discofox',laenge:4,bisStufe:2,ende:'b_d_brezel'})]`);
  return r.every(x=>!x.items.length&&/Höchststufe/.test(x.fehler[0]))||JSON.stringify(r).slice(0,200); });
test('Generator: erzeugte Folgen lassen sich als Schleife tanzen',()=>liste(R(`(()=>{ let seed=5; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, bad=[];
  for(const d of ['Discofox','Langsamer Walzer','Cha-Cha-Cha','Slowfox','Salsa']) for(let i=0;i<3;i++){ const r=folgeErzeugen({tanz:d,laenge:6,zurueck:true,zufall:rnd}); if(r.fehler.length){ bad.push(d+': '+r.fehler[0]); continue; } const s=schleifePruefen(r.items); if(!s.ok) bad.push(d+': '+s.gruende.join(';')); }
  return bad; })()`)));
test('folgePruefen([]) meldet eine leere Folge',()=>{ const r=R(`folgePruefen([])`); return r.fehler.length===1&&/leer/.test(r.fehler[0])||JSON.stringify(r); });
test('folgePruefen nutzt die übergebene Figurenbibliothek auch für die Simulation',()=>{ const r=R(`folgePruefen([{fig:'x_test',rep:1}],{},{...BUILTIN,x_test:{name:'Test',dance:'Tango',bpm:120,steps:[S('L','vor',30,2,'S'),S('R','vor',30,2,'S')]}})`); return !r.fehler.length||r.fehler.join(' | '); });
test('folgePruefen: fehlgeschlagene Simulation ist ein Fehler, kein grünes Ergebnis',()=>{ const r=R(`(()=>{ const alt=simulate; simulate=()=>{ throw new Error('Testfehler'); }; try{ return folgePruefen([{fig:'b_t_gs',rep:1}]); } finally{ simulate=alt; } })()`); return r.fehler.some(f=>/simuliert/.test(f))||JSON.stringify(r); });
test('Schleifenprüfung: gültige Schleife und bewusst ungültiger Anschluss',()=>{ const r=R(`[schleifePruefen([{fig:'b_w_box'},{fig:'b_w_vw'},{fig:'b_w_nat'},{fig:'b_w_rw'},{fig:'b_w_rev'}]).ok, schleifePruefen([{fig:'b_w_vw'},{fig:'b_w_nat'}]).ok, folgePruefen([{fig:'b_w_vw'},{fig:'b_w_nat'}],{schleife:true,schnell:true}).fehler.some(f=>/Schleife/.test(f))]`); return r.join()==='true,false,true'||r.join(); });
test('Schleifenprüfung erkennt einen falschen Fuß nur der Dame',()=>{ const r=R(`(()=>{ const figs={...BUILTIN,x_d:{name:'Damenfehler',dance:'Discofox',bpm:120,steps:[S('L','platz',0,1,'1'),S('R','platz',0,1,'2'),S('L','tap',0,1,'3')],dame:[S('R','vor',15,1,'1'),S('L','vor',15,1,'2'),S('R','vor',15,1,'3')]}};
  return schleifePruefen([{fig:'x_d'}],figs); })()`); return !r.ok&&r.gruende.some(g=>/^Dame/.test(g))&&!r.gruende.some(g=>/^Herr/.test(g))||JSON.stringify(r); });
test('Wiederholung (rep > 1) wird weiterhin geprüft',()=>R(`folgePruefen([{fig:'b_w_vw',rep:2}],{schnell:true}).fehler.some(f=>/Wiederholung/.test(f))`)||'nicht erkannt');
test('Haltung: Promenade im Standardtanz muss in der Promenade weitergehen',()=>{ const r=R(`[uebergang(figMeta(BUILTIN.b_w_wisch,'b_w_wisch'),figMeta(BUILTIN.b_w_rev,'b_w_rev')).ok, uebergang(figMeta(BUILTIN.b_w_wisch,'b_w_wisch'),figMeta(BUILTIN.b_w_chasse,'b_w_chasse')).ok]`); return r.join()==='false,true'||r.join(); });
test('Haltung: Wechsel in die Promenade im Standard ist erlaubt, aber als vereinfacht markiert',()=>{ const u=R(`uebergang(figMeta(BUILTIN.b_t_wiege,'b_t_wiege'),figMeta(BUILTIN.b_t_prom,'b_t_prom'))`); return u.ok&&u.vereinfacht||JSON.stringify(u); });
test('Haltung: aus einer Seitenposition nur in dieselbe Position',()=>{ const u=R(`(()=>{ const A={...figMeta(BUILTIN.b_d_gs,'b_d_gs'),haltEnde:'korb'}; return [uebergang(A,figMeta(BUILTIN.b_d_gs,'b_d_gs')).ok,uebergang(A,figMeta(BUILTIN.b_d_korb,'b_d_korb')).ok]; })()`); return u.join()==='false,true'||u.join(); });

/* ---------- Stil, Takt, Daten ---------- */
test('Stil: Tango Argentino und Tangowalzer werden richtig eingeordnet',()=>{ const r=R(`[styleOf('Tango Argentino')===STYLES.argentino, styleOf('Tangowalzer')===STYLES.tango, taktVon('Tangowalzer'), taktVon('Tango Argentino'), styleOf('Mein Tango Argentino')===STYLES.argentino, styleOf('Disco-Samba')===STYLES.bounce, phraseVon('Disco-Samba'), phraseVon('Discofox')]`); return r.join()==='true,true,3,4,true,true,2,3'||r.join(); });
test('eine Taktquelle: Engine-Meter und Metadaten stimmen überein',()=>liste(R(`DANCES.filter(d=>{ const k=Object.keys(BUILTIN).find(k=>BUILTIN[k].dance===d); return simulate(flatten({items:[{fig:k}]}),{H:startH(),noSteer:true}).H[0].meter!==taktOf(d); })`)));
test('Qualitätsprüfung: keine Warnungen mehr in der Bibliothek',()=>liste(R(`qualitaetAlle().liste.map(x=>x.id+': '+x.q.map(q=>q.text).join('; '))`)));
test('Tipple-Chassé hat 8 Schläge',()=>R(`figMeta(BUILTIN.b_q_tipple,'b_q_tipple').schlaege`)===8||'falsch');
test('Aliasse haben wirklich dieselben Schritte',()=>liste(R(`Object.entries(ALIAS).filter(([a,[b]])=>JSON.stringify(BUILTIN[a].steps)!==JSON.stringify(BUILTIN[b].steps)).map(([a])=>a)`)));
test('Abgleichliste: jede Figur nur einmal zugeordnet',()=>liste(R(`(()=>{ const n={}; for(const s of Object.values(SYLLABUS)) for(const l of Object.values(s)) for(const e of l){ const id=e.split('=')[1]; if(id) n[id]=(n[id]||0)+1; } return Object.entries(n).filter(([k,v])=>v>1).map(([k])=>k); })()`)));
test('Figuren mit Quelle: Quelle und Fußarbeit für jeden Schritt beider Rollen',()=>liste(R(`Object.keys(QUELLEN).filter(k=>!BUILTIN[k]||!/^http/.test(QUELLEN[k])||(TECHNIK_DATEN[k]&&(TECHNIK_DATEN[k].H.fuss.length!==BUILTIN[k].steps.length||TECHNIK_DATEN[k].D.fuss.length!==BUILTIN[k].steps.length)))`)));

/* ---------- Neue feste Kursfolgen ---------- */
test('neue Kursfolgen: Stufe, Übergänge, Wiederholung, Schleife und Laufweg',()=>liste(R(`['k_slowfox1','k_slowfox2','k_quick1','k_quick2','k_salsa1','k_salsa2','k_chacha3','k_chacha4','k_rumba3','k_rumba4','k_tango4','k_walzer4','k_jive4','k_samba3','k_quick3','k_slowfox3','k_salsa3','k_paso1','k_paso2','k_paso3','k_wwalzer1','k_wwalzer2','k_samba_e','k_paso_e','k_salsa_e'].flatMap(k=>{ const s=DEFAULT_SEQS[k]; if(!s) return [k+' fehlt']; const st={Einsteiger:1,Bronze:2,Silber:3,Gold:4}[s.name.split('– ').pop()], p=folgePruefen(s.items,{schleife:true,bisStufe:st});
  return p.fehler.concat(p.warnungen).map(x=>k+': '+x); })`)));
test('Double Reverse Spin zweimal hintereinander: Partner mindestens 20 cm auseinander',()=>{ const mn=R(`(()=>{ const t=simulate(flatten({items:[{fig:'b_w_dbl',rep:2}]}),{H:startH()}); let mn=9; for(let b=0;b<t.total;b+=.05){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); mn=Math.min(mn,Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])); } return mn; })()`); return mn>=.2||'nur '+mn.toFixed(2)+' m'; });
test('Abstand ≥ 18 cm in früher kritischen Figurenpaaren (X→Y→X→Y)',()=>liste(R(`[['b_pd_twist','b_pd_platz'],['b_pd_spanish','b_pd_platz'],['b_j_stopgo','b_j_gs'],['b_f_promdreh','b_f_rueck'],['b_d_lasso','b_d_gs'],['b_c_towel','b_c_gs'],['b_c_closedhip','b_c_alemana'],['b_r_curl','b_r_alemana'],['b_pd_sixteen','b_pd_dreh'],['b_pd_fregolina','b_pd_dreh']].flatMap(([x,y])=>{ lastSteer=0;
  const t=simulate(flatten({items:[x,y,x,y].map(f=>({fig:f,rep:1}))}),{H:startH()}); let mn=9; for(let b=0;b<t.total;b+=.1){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); mn=Math.min(mn,Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])); } return mn<.18?[x+'→'+y+': '+mn.toFixed(2)+' m']:[]; })`)));
test('Raumlenkung: Dame mit eigenen Schritten bleibt vor dem Herrn (Spanish Lines nach Grand Circle)',()=>{ const mn=R(`(()=>{ lastSteer=0; const ids=['b_pd_marsch','b_pd_appel','b_pd_sep','b_pd_lapasse','b_pd_banderillas','b_pd_twist','b_pd_platz','b_pd_ecart','b_pd_gcircle','b_pd_spanish','b_pd_platz']; const t=simulate(flatten({items:ids.concat(ids).map(f=>({fig:f,rep:1}))}),{H:startH()}); let mn=9; for(let b=0;b<t.total;b+=.1){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); mn=Math.min(mn,Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])); } return mn; })()`); return mn>=.18||'nur '+mn.toFixed(2)+' m'; });
test('Quellengeprüfte Figuren: Quelle eingetragen, nicht mehr schematisch, ohne Fehler',()=>liste(R(`QUELLE_GEPRUEFT.length>=15?QUELLE_GEPRUEFT.flatMap(k=>{ const m=figMeta(BUILTIN[k],k), q=qualitaetFigur(BUILTIN[k],k).filter(x=>x.art==='fehler');
  return [...(QUELLEN[k]?[]:[k+' ohne Quelle']),...(m.schematisch?[k+' noch schematisch']:[]),...q.map(x=>k+': '+x.text)]; }):['nur '+QUELLE_GEPRUEFT.length+' Figuren']`)));
test('Quellengeprüfte Figuren: mit bis zu drei Anschlüssen mindestens 18 cm Abstand',()=>liste(R(`(()=>{ const ids=Object.keys(BUILTIN), M={}; for(const k of ids) M[k]=figMeta(BUILTIN[k],k); const bad=[];
  for(const x of QUELLE_GEPRUEFT){ const ys=ids.filter(y=>M[y].tanz===M[x].tanz&&uebergang(M[x],M[y]).ok&&uebergang(M[y],M[x]).ok).sort((a,b)=>M[a].stufe-M[b].stufe).slice(0,3);
    for(const y of ys){ lastSteer=0; const t=simulate(flatten({items:[x,y,x,y].map(f=>({fig:f,rep:1}))}),{H:startH()}); let mn=9; for(let b=0;b<t.total;b+=.1){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); mn=Math.min(mn,Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])); } if(mn<.18) bad.push(x+'→'+y+': '+mn.toFixed(2)); } }
  return bad; })()`)));
test('Generator: Startfigur, zu der keine Figur hinführt (Corta Jaca), blockiert die Schleifensuche nicht',()=>{ const f=R(`(()=>{ let f=0; for(let i=0;i<25;i++) if(folgeErzeugen({tanz:'Samba',laenge:6,bisStufe:2}).fehler.length) f++; return f; })()`); return f===0||f+' von 25 Versuchen ohne Folge'; });
test('fast jede Figur kommt in einer festen Folge vor (Übungsfolgen u_…)',()=>{ const r=R(`(()=>{ const used=new Set(Object.values(DEFAULT_SEQS).flatMap(s=>s.items.map(i=>i.fig))); return Object.keys(BUILTIN).filter(k=>!used.has(k)); })()`); return r.length<=3||'ohne Folge: '+r.join(', '); });
test('Körbchen mit Drehung: Herr geht vorwärts, Dame rückwärts (Feld dd), Import behält dd',()=>{ const r=R(`(()=>{ const t=simulate(flatten({items:[{fig:'b_d_korbdreh',rep:1}]}),{H:startH()}); const d=t.D.filter(s=>s.start>=3&&s.start<9&&s.weight).map(s=>s.dir), h=t.H.filter(s=>s.start>=3&&s.start<9&&s.weight).map(s=>s.dir);
  const f=[]; const st=schrittePruefen([{f:'L',dir:'vor',len:20,d:1,c:'1',dd:'rueck'}],'Test',f); return d.every(x=>x==='rueck')&&h.every(x=>x==='vor')&&st&&st[0].dd==='rueck'?true:JSON.stringify({d,h,st}); })()`); return r; });
test('An der Wand entlang: Folgen laufen gegen den Uhrzeigersinn, bleiben auf der Fläche, Partner ≥ 18 cm',()=>liste(R(`(()=>{ const bad=[]; WAND.an=true; WAND.start='W';
  for(const k of ['k_slowfox1','k_quick1','k_walzer2','k_tango2','s_foxtrott4']){ lastSteer=0; const s=DEFAULT_SEQS[k], t=simulate(flatten({items:[].concat(s.items,s.items,s.items)}),{H:startWand(0)}); let ang=0,pa=null,wmin=9,mn=9;
    for(let b=0;b<t.total;b+=.25){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b), p=[(a.sup[0]+d.sup[0])/2,(a.sup[1]+d.sup[1])/2], w=Math.atan2(p[1],p[0]);
      if(pa!==null){ let dw=w-pa; if(dw>Math.PI) dw-=2*Math.PI; if(dw<-Math.PI) dw+=2*Math.PI; ang+=dw; } pa=w; wmin=Math.min(wmin,wandAbst(p)); mn=Math.min(mn,Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])); }
    if(ang>-1.5) bad.push(k+': nur '+Math.round(-ang*57.3)+'° in Tanzrichtung'); if(wmin<.6) bad.push(k+': '+wmin.toFixed(2)+' m an der Wand'); if(mn<.18) bad.push(k+': Partner '+mn.toFixed(2)+' m'); }
  WAND.an=false; return bad; })()`)));
test('An der Wand entlang: Start an der langen Seite, Herr mit Blick zur Wand (Wand rechts in Tanzrichtung)',()=>{ const r=R(`(()=>{ WAND.start='W'; const H=startWand(0), fw=[Math.sin(H.h),Math.cos(H.h)]; return H.sup[1]>0&&Math.abs(fw[1]-1)<1e-6&&lodVon(H.sup)[0]===1; })()`); return r===true||'Startstellung falsch'; });
test('Annemarie-Polka: 16 Zählzeiten, beide gleiche Füße, Dame bleibt nah (20–60 cm), im Kreis in Tanzrichtung',()=>liste(R(`(()=>{ const bad=[], F=BUILTIN.b_am_ganz, m=figMeta(F,'b_am_ganz');
  if(m.schlaege!==16) bad.push('Schläge '+m.schlaege); if(F.steps.some((s,i)=>F.dame[i].f!==s.f)) bad.push('Füße nicht gleich');
  for(const an of [false,true]){ WAND.an=an; lastSteer=0; const t=simulate(flatten({items:[{fig:'b_am_ganz',rep:8}]}),{H:an?startWand(0,F):startH()}); let mn=9,mx=0,ang=0,pa=null;
    for(let b=0;b<t.total;b+=.25){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b), x=Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1]); mn=Math.min(mn,x); mx=Math.max(mx,x); const p=[(a.sup[0]+d.sup[0])/2,(a.sup[1]+d.sup[1])/2], w=Math.atan2(p[1],p[0]); if(pa!==null){ let dw=w-pa; if(dw>Math.PI) dw-=2*Math.PI; if(dw<-Math.PI) dw+=2*Math.PI; ang+=dw; } pa=w; }
    if(mn<.18||mx>.7) bad.push((an?'Wand':'Mitte')+': Abstand '+mn.toFixed(2)+'–'+mx.toFixed(2)); if(an&&ang>-1.5) bad.push('nur '+Math.round(-ang*57.3)+'° in Tanzrichtung'); }
  WAND.an=false; return bad; })()`)));
test('Country-Paartänze (Potsdam): Quelle, Zählzeiten, Abstand 22 cm bis 2,3 m, Kreistänze an der Wand in Tanzrichtung',()=>liste(R(`(()=>{ const bad=[];
  for(const [k,n] of [['b_ss_ganz',24],['b_bd_ganz',32],['b_pa_ganz',32],['b_cc_ganz',20],['b_sh_ganz',48],['b_cw_ganz',48]]){ const kreis=FORTSCHREITEND.has(BUILTIN[k].dance); const F=BUILTIN[k], m=figMeta(F,k); if(m.schlaege!==n) bad.push(k+' Schläge '+m.schlaege); if(!QUELLEN[k]) bad.push(k+' ohne Quelle');
    for(const an of [false,true]){ WAND.an=an; lastSteer=0; const t=simulate(flatten({items:[{fig:k,rep:4}]}),{H:an?startWand(0,F):startH()}); let mn=9,mx=0,ang=0,pa=null;
      if(t.H.concat(t.D).some(x=>x.warn)) bad.push(k+' Fußfehler');
      for(let b=0;b<t.total;b+=.25){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b), x=Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1]); mn=Math.min(mn,x); mx=Math.max(mx,x); const p=[(a.sup[0]+d.sup[0])/2,(a.sup[1]+d.sup[1])/2], w=Math.atan2(p[1],p[0]); if(pa!==null){ let dw=w-pa; if(dw>Math.PI) dw-=2*Math.PI; if(dw<-Math.PI) dw+=2*Math.PI; ang+=dw; } pa=w; }
      if(mn<.22||mx>2.3) bad.push(k+(an?' Wand':' Mitte')+': Abstand '+mn.toFixed(2)+'–'+mx.toFixed(2)); if(an&&kreis&&ang>-1.5) bad.push(k+': nur '+Math.round(-ang*57.3)+'° in Tanzrichtung'); } }
  WAND.an=false; return bad; })()`)));
test('Eckfiguren: an der Wand werden an Ecken passende Figuren eingeschoben (Fuß und Haltung stimmen)',()=>liste(R(`(()=>{ const bad=[]; WAND.an=true; WAND.ecke=true; WAND.start='W';
  for(const k of ['k_quick1','k_tango2','s_foxtrott4']){ lastSteer=0; const s=DEFAULT_SEQS[k], t=simulate(flatten({items:[].concat(s.items,s.items,s.items)}),{H:startWand(0,BUILTIN[s.items[0].fig])});
    const n=new Set(t.H.filter(x=>/Ecke:/.test(x.fig||'')).map(x=>x.blockStart)).size; if(!n) bad.push(k+': keine Eckfigur'); if(t.H.concat(t.D).some(x=>x.warn)) bad.push(k+': Fußfehler'); }
  WAND.an=false; return bad; })()`)));
test('Generator an der Wand: liefert eine gültige Folge, die in Tanzrichtung vorankommt',()=>{ const r=R(`(()=>{ WAND.an=true; let seed=3; const g=folgeErzeugen({tanz:'Quickstep',laenge:6,bisStufe:3,zufall:()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }}); WAND.an=false;
  if(g.fehler.length) return g.fehler[0]; WAND.an=true; lastSteer=0; const t=simulate(flatten({items:g.items.concat(g.items)}),{H:startWand(0,BUILTIN[g.items[0].fig])}); WAND.an=false; let ang=0,pa=null;
  for(let b=0;b<t.total;b+=.5){ const a=evalRaw(t.H,b), w=Math.atan2(a.sup[1],a.sup[0]); if(pa!==null){ let dw=w-pa; if(dw>Math.PI) dw-=2*Math.PI; if(dw<-Math.PI) dw+=2*Math.PI; ang+=dw; } pa=w; } return ang<-1?true:'nur '+Math.round(-ang*57.3)+'°'; })()`); return r; });
test('Ballsaal: drei Paare an der Wand, gleichmäßig verteilt, weichen einander aus (selten unter 1 m)',()=>{ const r=R(`(()=>{ WAND.an=true; const s=DEFAULT_SEQS.k_tango2, bl=flatten({items:s.items.concat(s.items)}), F=bl[0].F, tls=[];
  for(let i=0;i<3;i++){ lastSteer=0; tls.push(simulate(bl,{H:startWand(i,F,3),andere:tls.slice()})); } WAND.an=false;
  const T=Math.min(...tls.map(t=>t.total)); let unter=0,n=0; for(let b=0;b<T;b+=.5){ const c=tls.map(t=>{ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); return [(a.sup[0]+d.sup[0])/2,(a.sup[1]+d.sup[1])/2]; });
    for(let i=0;i<3;i++) for(let j=i+1;j<3;j++){ if(Math.hypot(c[i][0]-c[j][0],c[i][1]-c[j][1])<1) unter++; n++; } } return unter/n; })()`); return r<.03||'zu oft unter 1 m: '+(100*r).toFixed(1)+' %'; });
test('Salsa-Kursfolgen bleiben im kubanischen Stil',()=>liste(R(`['k_salsa1','k_salsa2','k_salsa3'].flatMap(k=>DEFAULT_SEQS[k].items.filter(i=>!['b_s_rueckb','b_s_dile','b_s_ench','b_s_vacilala','b_s_sombrero','b_s_kreuzgs','b_s_setenta','b_s_kentucky','b_s_adios','b_s_tumba','b_s_montana'].includes(i.fig)).map(i=>k+': '+i.fig))`)));
test('bestehendes Profil mit eigener Folge bekommt die neuen Vorlagen dazu',()=>{ const alt={figures:{},seqs:{s_eigen:{name:'Meine',bpm:100,items:[{fig:'b_d_gs',rep:1}]},s_walzer:{name:'geändert',bpm:90,items:[{fig:'b_w_box',rep:3}]}},seen:['s_walzer','s_eigen']};
  const c2=ladeAlles(alt), r=lauf(c2,`[!!user.seqs.s_eigen, user.seqs.s_walzer.name, !!user.seqs.k_slowfox1, !!user.seqs.k_salsa2, user.seen.includes('k_quick1')]`); return r.join()==='true,geändert,true,true,true'||r.join(); });

/* ---------- Offline-Speicher (sw.js) ---------- */
test('Offline: der Service Worker findet alle Dateien der Seite',()=>{ const c3={self:{addEventListener(){}},caches:{},fetch:()=>{}}; vm.createContext(c3); vm.runInContext(fs.readFileSync(path.join(ROOT,'sw.js'),'utf8')+';this.D=dateienAus;',c3);
  const html=fs.readFileSync(path.join(ROOT,'tanzsimulator.html'),'utf8'), l=c3.D(html), fehlt=skripte().filter(f=>!l.some(u=>u.startsWith(f+'?')||u===f));
  return !fehlt.length&&l.some(u=>/tanzsimulator\.css/.test(u))&&l.some(u=>/icon-192/.test(u))||'fehlt: '+fehlt.join(', '); });

/* ---------- Import und geteilte Links ---------- */
test('Import: gültige Figur und Folge werden übernommen',()=>{ const r=R(`importPruefen({figures:{u_test:{name:'Meine',dance:'Tango',bpm:120,steps:[S('L','vor',30,2,'S'),S('R','vor',30,2,'S')]}},seqs:{s_test:{name:'F',bpm:120,items:[{fig:'u_test',rep:2},{fig:'b_t_gs',rep:1}]}}})`);
  return Object.keys(r.figures).length===1&&r.seqs.s_test.items.length===2&&!r.fehler.length||JSON.stringify(r).slice(0,300); });
test('Import: kaputte Schritte, unbekannte Figuren und vorgegebene IDs werden abgewiesen',()=>{ const r=R(`importPruefen({figures:{u_a:{name:'A',steps:[{f:'X',dir:'vor',len:30,d:1,c:'1'}]},u_b:{name:'B',steps:[{f:'L',dir:'fliegen',len:30,d:1,c:'1'}]},b_w_box:{name:'Überschreiben',steps:[S('L','vor',30,1,'1')]},'<bad>':{name:'X',steps:[]},u_c:{name:'C',steps:[S('L','vor',30,1,'1')],dame:[S('R','rueck',30,2,'1')]}},seqs:{s_x:{name:'X',items:[{fig:'gibtsnicht'}]},s_y:{name:'Y',items:[{fig:'b_w_box'},{fig:'gibtsnicht'}]}}})`);
  return !Object.keys(r.figures).length&&!r.seqs.s_x&&r.seqs.s_y.items.length===1&&r.fehler.length>=5&&r.warnungen.length>=2||JSON.stringify(r).slice(0,400); });
test('Import: Werte werden begrenzt (Wiederholungen, Tempo, Textlänge)',()=>{ const r=R(`importPruefen({figures:{},seqs:{s_z:{name:'x'.repeat(500),bpm:9999,items:[{fig:'b_w_box',rep:999}]}}})`); return r.seqs.s_z.name.length===80&&r.seqs.s_z.bpm===260&&r.seqs.s_z.items[0].rep===32||JSON.stringify(r).slice(0,200); });

/* ---------- Abstand, Schrittweite, Haltungen ---------- */
test('Right Side Pass: keine Riesenschritte mehr (unter 0,6 m)',()=>{ const m=R(`(()=>{ const t=simulate(flatten({items:[{fig:'b_wc_passR',rep:2}]}),{H:startH(),noSteer:true}); let mx=0; for(const r of t.H.concat(t.D)) if(r.kind==='step') mx=Math.max(mx,Math.hypot(r.to[0]-r.other[0],r.to[1]-r.other[1])); return mx; })()`); return m<.6||m.toFixed(2); });
test('Abstandsausgleich: in keiner Beispiel- oder Kursfolge kommen sich die Partner näher als 18 cm',()=>liste(R(`Object.entries(DEFAULT_SEQS).filter(([k,s])=>{ lastSteer=0; const t=simulate(flatten({items:s.items.concat(s.items)}),{H:startH()}); for(let b=0;b<t.total;b+=.1){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); if(Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])<.18) return true; } return false; }).map(([k])=>k)`)));
test('Lehrplan-Ergänzung: 73 Figuren vorhanden',()=>R(`LEHRPLAN_NEU.length===73&&LEHRPLAN_NEU.every(k=>BUILTIN[k])`)||R(`LEHRPLAN_NEU.length`));
test('Lehrplan-Ergänzung: jede neue Figur ohne Zusammenstoß (Abstand mindestens 20 cm)',()=>liste(R(`LEHRPLAN_NEU.filter(k=>{ const m=figMeta(BUILTIN[k],k), t=simulate(flatten({items:[{fig:k,rep:uebergang(m,m).ok?2:1}]}),{H:startH()}); for(let b=0;b<t.total;b+=.1){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b); if(Math.hypot(a.sup[0]-d.sup[0],a.sup[1]-d.sup[1])<.2) return true; } return false; })`)));
test('Abgleichliste: jede Figur ohne offenen Grund ist umgesetzt',()=>liste(R(`Object.entries(SYLLABUS).flatMap(([d,s])=>Object.values(s).flat().filter(e=>!e.includes('=')&&!OFFEN_GRUND[d+'|'+e]).map(e=>d+': '+e))`)));
test('Armführung: jedes „arm“-Feld ist gültig, New Yorker und Hockeystick haben ihre Armaktion',()=>{ const r=R(`[Object.entries(BUILTIN).flatMap(([k,F])=>F.steps.filter(s=>s.arm&&!ARME[s.arm]).map(()=>k)), BUILTIN.b_c_ny.steps[0].arm, BUILTIN.b_c_hockey.steps[0].arm]`); return r[0].length===0&&r[1]==='aus'&&r[2]==='zug'||JSON.stringify(r); });
test('Armführung: Zeitleiste trägt die Armaktion und blendet einen Hinweis ein',()=>{ const r=R(`(()=>{ const t=simulate(flatten({items:[{fig:'b_c_closedhip',rep:1}]}),{H:startH()}); return [t.H[5].arm,t.H[5].tip]; })()`); return r[0]==='zug'&&/heran/.test(r[1])||JSON.stringify(r); });
test('Import: gültige Armaktion bleibt, unbekannte wird verworfen',()=>{ const r=R(`importPruefen({figures:{u_a:{name:'A',dance:'Tango',bpm:120,steps:[{f:'L',dir:'vor',len:30,d:2,c:'S',turn:0,arm:'aus'},{f:'R',dir:'vor',len:30,d:2,c:'S',turn:0,arm:'boese'}]}},seqs:{}}).figures.u_a.steps.map(s=>s.arm||'-')`); return r.join()==='aus,-'||r.join(); });
test('neue Haltungen haben Namen, Hinweis und Geometrie',()=>liste(R(`['hochB','hammer','schal','brezel','schulter'].filter(h=>!HOLDS[h]||!HOLD_TIP[h]||!holdGeo(h,STYLES.social))`)));
test('Abgleichliste: offene Gründe gehören zu offenen Einträgen',()=>liste(R(`Object.keys(OFFEN_GRUND).filter(k=>{ const [d,n]=k.split('|'); return !SYLLABUS[d]||!Object.values(SYLLABUS[d]).flat().includes(n); })`)));

/* ---------- Technik je Figur vollständig ---------- */
test('jede Figur: alle Technikfelder für jeden Schritt beider Rollen, mit Ausrichtung',()=>liste(R(`Object.entries(BUILTIN).filter(([k,F])=>{ const t=technikFigur(F,k);
  return !t.H.length||!t.D.length||t.H.concat(t.D).some(x=>!/^[LR]$/.test(x.belastet)||!/^[LR]$/.test(x.frei)||!x.technik||typeof x.heel!=='boolean'||typeof x.toe!=='boolean'||typeof x.ball!=='boolean'||typeof x.flat!=='boolean'||!x.heben||!x.senken||typeof x.cbm!=='boolean'||typeof x.cbmp!=='boolean'||!x.ausrichtung||!x.sway); }).map(([k])=>k)`)));
test('Heben und Senken: Walzer-Grundschritt (am Ende von 1, hebt auf 2, senkt am Ende von 3)',()=>{ const t=R(`technikVon(BUILTIN.b_w_box.steps,styleOf('Langsamer Walzer')).slice(0,3).map(x=>x.heben+'/'+x.senken)`); return t.join()==='am Ende/–,hebt/–,oben/am Ende'||t.join(); });
test('Heben und Senken: Slowfox-Federschritt (S hebt am Ende, Q oben, letztes Q senkt)',()=>{ const t=R(`technikVon(BUILTIN.b_sf_feder.steps,styleOf('Slowfox')).map(x=>x.heben+'/'+x.senken)`); return t.join()==='am Ende/–,oben/–,oben/am Ende'||t.join(); });
test('Ausrichtung im Katalog: Walzer-Grundschritt beginnt in Tanzrichtung',()=>R(`technikFigur(BUILTIN.b_w_box,'b_w_box').H[0].ausrichtung`)==='LOD'||'falsch');

/* ---------- Anschluss-Trainer in Latein, Sicherung, Fortschritt, Quiz, Suche nach Tänzen, QR-Code ---------- */
test('Anschluss-Trainer im Cha-Cha und in der Rumba: echte Frage, die falsche Antwort scheitert an der Haltung',()=>{ const bad=[];
  for(const [a,b] of [['b_c_gs','b_c_ny'],['b_r_fan','b_r_hockey'],['b_c_fan','b_c_hockey']]){ const w=R(`anschlussWahl('${a}','${b}')`); if(!w){ bad.push(a+' → '+b+': keine Wahl'); continue; }
    const f=w.optionen.filter(o=>o.falsch);
    if(!w.frage||w.frageArt!=='haltung'||w.optionen.length!==3||f.length!==1) bad.push(a+' → '+b+': keine Haltungsfrage ('+w.optionen.length+' Optionen, '+f.length+' falsch, '+w.frageArt+')');
    else if(R(`uebergang(figMeta(BUILTIN['${a}'],'${a}'),figMeta(BUILTIN['${f[0].id}'],'${f[0].id}')).ok`)) bad.push(a+': '+f[0].name+' passt doch'); }
  return liste(bad); });
test('Anschluss-Trainer im Walzer fragt weiter nach dem Fuß',()=>R(`anschlussWahl('b_w_box','b_w_vw').frageArt`)==='fuss'||'falsche Art');
test('Wiederholungsplan zusammenführen: je Übung gilt der zuletzt geübte Stand',()=>{ const r=R(`(()=>{ const a={x:{box:1,zuletzt:5},y:{box:2,zuletzt:9}}, b={x:{box:4,zuletzt:7},y:{box:0,zuletzt:3},z:{box:0,zuletzt:1}};
  const m=wdhZusammen(a,b); return [m.x.box,m.y.box,!!m.z,a.x.box].join(','); })()`); return r==='4,2,true,1'||r; });
test('Fortschritt: gelernte und sichere Kursfiguren je Tanz, beide Rollen zählen einmal',()=>{ const r=R(`(()=>{ const p={}, t=Date.UTC(2026,0,10);
  wdhEintragen(p,{art:'fig',fig:'b_d_gs',role:'H'},true,t); wdhEintragen(p,{art:'fig',fig:'b_d_gs',role:'D'},true,t); p['f|b_d_gs|D'].box=3;
  wdhEintragen(p,{art:'fig',fig:'b_d_solo',role:'H'},true,t); wdhEintragen(p,{art:'ueb',a:'b_d_gs',b:'b_d_solo'},true,t); wdhEintragen(p,{art:'fig',fig:'b_w_box',role:'H'},true,t);
  const f=wdhFortschritt(p,BUILTIN,DEFAULT_SEQS,t), d=f.find(x=>x.tanz==='Discofox'), w=f.find(x=>x.tanz==='Langsamer Walzer');
  return [f.length,f[0].tanz,d.gelernt,d.sicher,d.uebergaenge,d.gesamt>10,d.figuren.find(x=>x.id==='b_d_gs').box,d.figuren.find(x=>x.id==='b_d_korb').box,w.gelernt].join(','); })()`);
  return r==='2,Discofox,2,1,1,true,3,-1,1'||r; });
test('Quiz: drei verschiedene Namen aus demselben Tanz, die gesuchte Figur ist dabei',()=>{ const bad=[];
  for(const d of ['Discofox','Langsamer Walzer','Cha-Cha-Cha','Rumba','Jive','Wiener Walzer','Tango','Samba','Salsa','Paso Doble','Slowfox','Quickstep'])
    for(let i=0;i<20;i++){ const r=R(`(()=>{ const r=quizRunde(${JSON.stringify(d)}); if(!r) return 'keine Runde';
      const k=r.optionen.map(id=>BUILTIN[id].name.replace(/ *[(].*?[)]/g,'').trim());
      return r.optionen.length===3&&r.optionen.includes(r.fig)&&new Set(k).size===3&&r.optionen.every(id=>BUILTIN[id].dance===${JSON.stringify(d)})||k.join('|'); })()`);
      if(r!==true){ bad.push(d+': '+r); break; } }
  return liste(bad); });
test('Quiz: dieselbe Figur kommt nicht zweimal hintereinander',()=>R(`(()=>{ for(let i=0;i<30;i++){ const r=quizRunde('Discofox',{ausser:'b_d_gs'}); if(r.fig==='b_d_gs') return false; } return true; })()`)||'doppelt');
test('Suche findet Tänze: „viennese“ → Wiener Walzer, „chacha“ → Cha-Cha-Cha',()=>{ const a=R(`figurSuche('viennese')[0]`), b=R(`figurSuche('chacha')[0]`);
  return a.art==='tanz'&&a.name==='Wiener Walzer'&&b.art==='tanz'&&b.name==='Cha-Cha-Cha'||JSON.stringify([a,b]); });
test('Einstieg: jede Einstiegsfolge gibt es und sie ist vom gleichen Tanz',()=>{ const src=fs.readFileSync(path.join(ROOT,'js/lernen.js'),'utf8');
  const e=[...src.slice(src.indexOf('const EINSTIEG='),src.indexOf('];',src.indexOf('const EINSTIEG='))).matchAll(/tanz:'([^']+)',quelle:'seq:([\w]+)'/g)];
  const bad=e.filter(([,t,k])=>R(`!DEFAULT_SEQS['${k}']||DEFAULT_SEQS['${k}'].items.some(i=>BUILTIN[i.fig].dance!=='${t}')`)).map(([,t,k])=>t+' '+k);
  return e.length>=10&&!bad.length||(e.length+' Einträge; '+bad.join(', ')); });
{ const q={TextEncoder,Math,String,Array,Infinity}; vm.createContext(q); vm.runInContext(fs.readFileSync(path.join(ROOT,'js/qr.js'),'utf8'),q,{filename:'js/qr.js'});
  const Q=code=>vm.runInContext(code,q);
  test('QR-Code: Größe passt zur Textlänge, zu lange Texte werden abgelehnt',()=>{ const n=Q(`[qrMatrix('Hallo').length,qrMatrix('x'.repeat(2900)).length,qrMatrix('x'.repeat(3000))]`);
    return n[0]===21&&n[1]===177&&n[2]===null||JSON.stringify(n); });
  test('QR-Code: Suchmuster, Taktlinien und beide Kopien der Formatinformation stimmen',()=>{ const bad=[];
    for(const L of [5,60,300,1200]){ const r=Q(`(()=>{ const m=qrMatrix('a'.repeat(${L})), n=m.length, f=[];
      const finder=(x,y)=>{ for(let d=0;d<7;d++) for(let e=0;e<7;e++){ const r=Math.max(Math.abs(d-3),Math.abs(e-3)); if(m[y+e][x+d]!==(r!==2)) return false; } return true; };
      if(!finder(0,0)||!finder(n-7,0)||!finder(0,n-7)) f.push('Suchmuster');
      for(let i=8;i<n-8;i++) if(m[6][i]!==(i%2===0)||m[i][6]!==(i%2===0)) { f.push('Takt'); break; }
      const a=[], b=[]; for(let i=0;i<=5;i++) a.push(m[i][8]); a.push(m[7][8],m[8][8],m[8][7]); for(let i=9;i<15;i++) a.push(m[8][14-i]);
      for(let i=0;i<8;i++) b.push(m[8][n-1-i]); for(let i=8;i<15;i++) b.push(m[n-15+i][8]);
      if(a.join()!==b.join()) f.push('Format'); if(!m[n-8][8]) f.push('dunkles Modul'); return f.join(','); })()`); if(r) bad.push(L+': '+r); }
    return liste(bad); }); }

/* ---------- Bewegung: keine Fußsprünge, Fußarbeit und Sway wie in der Techniktabelle ---------- */
test('kein Fuß springt oder rutscht zwischen zwei Schritten (sichtbare Position, über 1 cm; alle eingebauten Folgen, beide Rollen)',()=>liste(R(`(()=>{ const out=[];
  const z=(p,v,k=1)=>v?add(p,v,k):p, anf=r=>({[r.f]:z(r.from,r.fv),[r.o]:r.oball?add(r.oball,dirv(r.oyaw[0]+r.oturn).fw,-BALL):z(r.other,r.ov)}),
    end=r=>({[r.f]:z(r.to,r.fv,r.fvBleibt?1:0),[r.o]:r.oball?add(r.oball,dirv(r.oyaw[1]+r.oturn).fw,-BALL):z(r.other,r.ov)});
  for(const [k,q] of Object.entries(DEFAULT_SEQS)){ const tl=simulate(flatten(q),{H:startH()});
    for(const [w,rs] of [['Herr',tl.H],['Dame',tl.D]]) for(let i=1;i<rs.length;i++){ const a=end(rs[i-1]), b=anf(rs[i]);
      const f=['L','R'].find(f=>Math.hypot(a[f][0]-b[f][0],a[f][1]-b[f][1])>.01); if(f){ out.push(k+' '+w+' '+f+' bei '+rs[i].name+' ('+Math.round(Math.hypot(a[f][0]-b[f][0],a[f][1]-b[f][1])*100)+' cm)'); break; } } }
  return out; })()`)));
test('Rumba Bronze: Dame geht vom Closed Hip Twist in die Alemana, ohne zu springen',()=>{ const r=R(`(()=>{ const tl=simulate(flatten(DEFAULT_SEQS.k_rumba3),{H:startH()}), i=tl.D.findIndex(r=>/Alemana/.test(r.name)), z=(p,v,k=1)=>v?add(p,v,k):p, a0=tl.D[i-1], a={...a0,to:z(a0.to,a0.fv,a0.fvBleibt?1:0),other:a0.oball?add(a0.oball,dirv(a0.oyaw[1]+a0.oturn).fw,-BALL):z(a0.other,a0.ov)}, b0=tl.D[i], b={...b0,from:z(b0.from,b0.fv),other:b0.oball?add(b0.oball,dirv(b0.oyaw[0]+b0.oturn).fw,-BALL):z(b0.other,b0.ov)};
  return [b.f===a.f?Math.hypot(b.from[0]-a.to[0],b.from[1]-a.to[1]):Math.hypot(b.from[0]-a.other[0],b.from[1]-a.other[1]), b.f===a.f?Math.hypot(b.other[0]-a.other[0],b.other[1]-a.other[1]):Math.hypot(b.other[0]-a.to[0],b.other[1]-a.to[1])]; })()`);
  return r.every(x=>x<.02)||'Sprung: '+r.map(x=>Math.round(x*100)+' cm').join(', '); });
test('Animation setzt den Fuß so auf wie die Techniktabelle (Ferse oder Ballen zuerst, alle belegten Figuren)',()=>liste(R(`(()=>{ const out=[];
  for(const id of Object.keys(TECHNIK_DATEN)){ const F=BUILTIN[id]; if(!F) continue; const t=simulate([{F,id,item:0,rep:1,reps:1}],{H:startH(),noSteer:true}), tf=technikFigur(F,id);
    for(const w of ['H','D']) t[w].forEach((r,i)=>{ const x=tf[w][i]; if(!x||r.kind!=='step') return; const e=x.technik.replace(/[^HTBF]/g,'')[0];
      if((e==='H'&&!(r.pit[1]<0))||((e==='T'||e==='B')&&!(r.pit[1]>0))) out.push(F.name+' '+w+' Schritt '+(i+1)+': Tabelle '+x.technik+', Animation '+(r.pit[1]<0?'Ferse':'Ballen')); }); }
  return out; })()`)));
test('Sway der Animation wie in der Tabelle: Slowfox Basic Weave',()=>{ const r=R(`(()=>{ const t=simulate([{F:BUILTIN.b_sf_bweave,id:'b_sf_bweave',item:0,rep:1,reps:1}],{H:startH(),noSteer:true}); return t.H.map(r=>r.sway).join()+'|'+t.D.map(r=>r.sway).join(); })()`);
  return r==='0,1,1,0,-1,-1|0,-1,-1,0,1,1'||r; });

/* ---------- Rhythmus mittippen ---------- */
test('Rhythmus: nächster Schritt, Abweichung und Vorzeichen; kein Treffer weit weg; erster Schritt der nächsten Runde',()=>{ const r=R(`(()=>{ const st=[{start:0,c:'1',kind:'step'},{start:1,c:'2',kind:'step'},{start:2,c:'3',kind:'halt'},{start:2.5,c:'&',kind:'step'}];
  const a=rhythmusTreffer(st,.9,4), b=rhythmusTreffer(st,2.3,4), e=rhythmusTreffer(st,1.62,4), c=rhythmusTreffer(st,3.9,4), d=rhythmusTreffer(st,2.05,4);
  return [a.c,a.abw.toFixed(2),b.c,c.c,c.abw.toFixed(2),d.c,d.abw.toFixed(2),e].join(); })()`);
  return r==='2,-0.10,&,1,-0.10,&,-0.45,'||r; });
test('Rhythmus-Auswertung: Mittel je Zählzeit in ms und Urteil',()=>{ const r=R(`JSON.stringify(rhythmusAuswertung([{c:'1',abw:-.2},{c:'1',abw:-.1},{c:'2',abw:.02}],2))`);
  return r==='[{"c":"1","n":2,"mittel":-75,"streuung":25,"urteil":"früh"},{"c":"2","n":1,"mittel":10,"streuung":0,"urteil":"genau"}]'||r; });

/* ---------- Fehler-Lupe ---------- */
test('Fehler-Lupe: Langsamer Walzer bietet „zu früh abgesenkt“, Cha-Cha „Ferse zuerst“, Discofox keine Technikfehler des Standards',()=>{ const r=R(`[lupeFehler(BUILTIN.b_w_box).map(f=>f.id).join(),lupeFehler(BUILTIN.b_c_gs).map(f=>f.id).join(),lupeFehler(BUILTIN.b_d_gs).map(f=>f.id).join()].join('|')`);
  return /senken/.test(r.split('|')[0])&&/flach/.test(r.split('|')[0])&&/ferse/.test(r.split('|')[1])&&!/senken|flach|zehen|ferse/.test(r.split('|')[2])||r; });
test('Fehler-Lupe: jeder Fehler lässt sich für jede passende Figur berechnen und ändert die Bewegung',()=>liste(R(`(()=>{ const out=[], n={};
  for(const [id,F] of Object.entries(BUILTIN)){ for(const f of lupeFehler(F)){ if((n[f.id]=(n[f.id]||0)+1)>25) continue;
    try{ const G=fehlerFigur(F,id,f.id), a=simulate([{F:G,id:'_lupe',item:0,rep:1,reps:1}],{H:startH(),noSteer:true}), b=simulate([{F,id,item:0,rep:1,reps:1}],{H:startH(),noSteer:true});
      const sig=t=>JSON.stringify(t.H.concat(t.D).map(r=>[r.to.map(x=>+x.toFixed(3)),+r.hA.toFixed(3),r.start,r.pit[1],r.rise,!!r.frueh]));
      if(Math.abs(a.total-b.total)>1e-6&&f.id!=='gehetzt') out.push(F.name+' '+f.id+': andere Länge'); if(sig(a)===sig(b)) out.push(F.name+' '+f.id+': keine Änderung');
    }catch(e){ out.push(F.name+' '+f.id+': '+e.message); } } }
  return out; })()`)));
test('Fehler-Lupe „zu früh abgesenkt“: auf der 3 ist das Paar zur Hälfte des Schritts schon unten',()=>{ const r=R(`(()=>{ const G=fehlerFigur(BUILTIN.b_w_box,'b_w_box','senken'), a=simulate([{F:G,id:'_lupe',item:0,rep:1,reps:1}],{H:startH(),noSteer:true}), b=simulate([{F:BUILTIN.b_w_box,id:'b_w_box',item:0,rep:1,reps:1}],{H:startH(),noSteer:true});
  const t=a.H.find(r=>r.late===false&&r.frueh).start+.5; return [evalRaw(a.H,t).rise,evalRaw(b.H,t).rise].map(x=>x.toFixed(2)).join(); })()`); const [f,k]=r.split(',').map(Number); return f<.15&&k>.5||r; });

test('Standfuß dreht auf dem Ballen: der Ballen bleibt in jeder Drehung am Boden stehen (alle eingebauten Folgen)',()=>liste(R(`(()=>{ const out=[];
  for(const [k,q] of Object.entries(DEFAULT_SEQS)){ const tl=simulate(flatten(q),{H:startH()});
    for(const rs of [tl.H,tl.D]) for(const r of rs){ if(Math.abs(r.oyaw[1]-r.oyaw[0])<.05) continue; const to=(r.sty.turnout||0)*(r.o==='L'?1:-1);
      const ball=t=>{ const f=evalRaw(rs,r.start+t*r.d*.999).feet[r.o]; return add(f.p,dirv(f.yaw+to).fw,BALL); }, a=ball(0), z=ball(1), m=ball(.5);
      if(Math.max(Math.hypot(z[0]-a[0],z[1]-a[1]),Math.hypot(m[0]-a[0],m[1]-a[1]))>.005){ out.push(k+' '+r.name); break; } } }
  return out; })()`)));

/* ---------- Zählleiste, Führung, Begegnungen ---------- */
test('Zählleiste: Herr dreht noch, während die Dame schon den nächsten Schritt setzt → Warnung; gegengleiche Figur ohne Warnung',()=>{ const r=R(`(()=>{
  const F={name:'x',dance:'Discofox',bpm:120,steps:[S('L','vor',30,2,'1',-180),S('R','schliessen',0,2,'3')],dame:[S('R','rueck',30,1,'1'),S('L','schliessen',0,1,'2'),S('R','platz',0,2,'3')]};
  const a=spurDaten(simulate([{F,item:0,rep:1,reps:1}],{H:startH(),noSteer:true})), b=spurDaten(simulate([{F:BUILTIN.b_w_nat,item:0,rep:1,reps:1}],{H:startH(),noSteer:true}));
  return [a.konflikte.length,a.konflikte[0]&&a.konflikte[0].wer,a.konflikte[0]&&a.konflikte[0].j,b.konflikte.length].join(); })()`); return r==='1,Herr,1,0'||r; });
test('Führung: Discofox-Damensolo nach dem Grundschritt – Herr hebt die Hand vor der Drehung, Dame verlagert und dreht',()=>{ const r=R(`(()=>{
  const t=simulate(flatten({items:[{fig:'b_d_gs',rep:1},{fig:'b_d_solo',rep:1}]}),{H:startH()}), a=t.H.find(x=>x.item===1).start, b=t.total, d=fuehrungDaten(t.H,t.D,a-1,b);
  const hand=d.herr.find(x=>/hebt die Hand/.test(x.text)), dreh=d.drehung[0];
  return [!!hand,!!dreh,hand&&dreh&&hand.a<=dreh.a,d.gewicht.length>=2,dreh&&dreh.grad<0].join(); })()`); return r==='true,true,true,true,true'||r; });
test('Begegnungen: zwei Wege, die sich kreuzen, ergeben genau eine Begegnung am engsten Punkt',()=>{ const r=R(`(()=>{
  const w1=[], w2=[], w3=[]; for(let k=0;k<=20;k++){ const t=k/2; w1.push({t,p:[-2+k*.2,0]}); w2.push({t,p:[2-k*.2,.3]}); w3.push({t,p:[0,3]}); }
  const b=begegnungen([w1,w2,w3]); return [b.length,b[0].a,b[0].b,b[0].t,b[0].d.toFixed(2)].join(); })()`); return r==='1,0,1,5,0.30'||r; });

/* ---------- Führungsquiz, Schwung, Schrittgröße, Liedteile ---------- */
test('Führungsquiz: an der Haltestelle (vor der Figur) ist die Hand bei Damendrehung und Platzwechsel schon halb oben, beim Grundschritt nicht; die Dame hat noch nicht gedreht; nur beim Platzwechsel zieht die Hand zur Seite',()=>{ const r=R(`(()=>{
  const out=[], gew=new Set(); for(let z=0;z<1;z+=.1) gew.add(fuehrungsQuizRunde(()=>z).ziel);
  if(gew.size!==3) out.push('Zufall wählt nicht alle drei: '+[...gew]);
  if(!(FQ_STOP<0)) out.push('Haltestelle nicht vor der Figur');
  for(const o of FUEHRUNGS_QUIZ.optionen){ if(!BUILTIN[o.id]){ out.push(o.id+' fehlt'); continue; }
    const t=simulate(flatten({items:[{fig:FUEHRUNGS_QUIZ.start,rep:1},{fig:o.id,rep:1}]}),{H:startH()}), s1=t.H.find(x=>x.item===1), d0=t.D.filter(x=>x.item===0).at(-1);
    const stop=s1.start+FQ_STOP, v=fuehrVorlauf(t.H,t.D,stop), dreh=Math.abs(evalDancer(t.D,stop).h-d0.hA)/RAD;
    if(o.id==='b_d_gs'){ if(v) out.push('Grundschritt hebt die Hand'); }
    else if(!v||v.nach.indexOf('hoch')!==0||v.w<.4) out.push(o.id+' Hand an der Haltestelle '+(v?v.w.toFixed(2):'unten'));
    if(dreh>5) out.push(o.id+' Dame schon '+Math.round(dreh)+' Grad gedreht');
    if(v&&(Math.abs(v.seite)>.5)!==(o.id==='b_d_pw')) out.push(o.id+' Hand seitlich '+v.seite.toFixed(2));
    const v0=fuehrVorlauf(t.H,t.D,s1.start-.001), v1=fuehrVorlauf(t.H,t.D,s1.start+.001);
    if(v0&&(!v1||Math.abs(v0.w-v1.w)>.02)) out.push(o.id+' Hand springt am Figurbeginn'); }
  return out.join(' | ')||'ok'; })()`); return r==='ok'||r; });
test('Schwung: Walzer Rechtsdrehung → Rückwärts-Wechsel und Vorwärts-Wechsel → Rechtsdrehung – ohne Richtungswechsel gleitet das Paar ohne Stocken über die Figurengrenze',()=>{ const r=R(`(()=>{ const out=[];
  for(const [a,b] of [['b_w_nat','b_w_rw'],['b_w_vw','b_w_nat'],['b_w_rw','b_w_vw']]){
    const t=simulate(flatten({items:[{fig:a,rep:1},{fig:b,rep:1}]}),{H:startH(),noSteer:true}), gb=t.H.find(x=>x.item===1).start;
    const pos=x=>{ const e=evalPair(t,x), p=lerp(e.H.sup,e.D.sup,.5); return e.H.flow?[p[0]+e.H.flow[0],p[1]+e.H.flow[1]]:p; };
    const v=x=>{ const p=pos(x-.05), q=pos(x+.05); return Math.hypot(q[0]-p[0],q[1]-p[1])/.1; };
    let um=0, n=0, mn=9; for(let x=gb-1;x<=gb+1;x+=.1){ if(Math.abs(x-gb)>.3){ um+=v(x); n++; } else mn=Math.min(mn,v(x)); }
    if(mn<.5*um/n) out.push(a+'→'+b+' '+mn.toFixed(2)+' gegen '+(um/n).toFixed(2)); }
  return out.join(' | ')||'ok'; })()`); return r==='ok'||r; });
test('Schrittgröße: kurze Schritte brauchen weniger Weg und Fläche, lange mehr – der Abstand Herr–Dame bleibt fast gleich',()=>{ const r=R(`(()=>{
  const p=f=>{ SCHRITT_GROESSE=f; try{ return platzBedarf(simulate(flatten(DEFAULT_SEQS.s_walzer2),{H:startH(),noSteer:true})); } finally{ SCHRITT_GROESSE=1; } };
  const k=p(.7), n=p(1), l=p(1.3), out=[];
  if(!(k.weg<.9*n.weg&&l.weg>1.1*n.weg)) out.push('Weg '+[k.weg,n.weg,l.weg].map(x=>x.toFixed(1)));
  if(!(k.breite*k.tiefe<n.breite*n.tiefe&&l.breite*l.tiefe>n.breite*n.tiefe)) out.push('Fläche');
  if(Math.abs(k.abstand-n.abstand)>.08||Math.abs(l.abstand-n.abstand)>.08) out.push('Abstand '+[k.abstand,n.abstand,l.abstand].map(x=>x.toFixed(2)));
  if(SCHRITT_GROESSE!==1) out.push('nicht zurückgesetzt');
  return out.join(' | ')||'ok'; })()`); return r==='ok'||r; });
test('Liedteile: auf den Schlag einrasten, zwei Takte vorher einspringen (am Liedanfang kürzer), Teil beim Weiterlaufen erkennen',()=>{ const r=R(`(()=>{
  const a=liedEinrasten(10.13,.5,120), b=liedSprung({t:30},16,4,120), c=liedSprung({t:2},16,4,120), d=liedSprung({t:30},null,3,90);
  const T=[{t:10,name:'Strophe'},{t:20,name:'Refrain'}];
  return [a,b.musik,b.beat,c.musik,c.beat,d.musik.toFixed(2),d.beat,(liedKreuzung(T,19.9,20.05)||{}).name,liedKreuzung(T,5,20.5),liedKreuzung(T,20.05,19.9)].join(); })()`);
  return r==='10,26,8,0,12,26.00,,Refrain,,'||r; });

test('Liedteile mit Takt-„1“: rastet auf den Taktanfang (Auftakt), Einzählen endet mit der 4 direkt vor dem Teil',()=>{ const r=R(`(()=>{
  const a=liedEinrasten(10.4,.5,120,1.5,4), b=liedEinrasten(11.7,.5,120,1.5,4), c=liedEinrasten(10.13,.5,120,null,4);
  const z=[0,1,2,3,4,5,6,7].map(i=>liedZahl(8,i,4)).join(''), k=[0,1,2].map(i=>liedZahl(3,i,4)).join('');
  return [a,b,c,z,k].join(); })()`); return r==='9.5,11.5,10,12341234,234'||r; });
test('Discofox: Die Hand geht vor jeder Figur mit erhobener Hand schon hoch, in anderen Tänzen und ohne Handwechsel nicht',()=>{ const r=R(`(()=>{ const out=[];
  for(const [a,b,soll] of [['b_d_gs','b_d_solol',1],['b_d_gs','b_d_doppel',1],['b_d_gs','b_d_offen',0],['b_d_gs','b_d_gs',0]]){
    const t=simulate(flatten({items:[{fig:a,rep:1},{fig:b,rep:1}]}),{H:startH()}), s1=t.H.find(x=>x.item===1), v=fuehrVorlauf(t.H,t.D,s1.start-.3);
    if(!!v!==!!soll) out.push(a+'→'+b+' '+(v?'hebt':'hebt nicht')); }
  const f=simulate(flatten({items:[{fig:'b_f_gs',rep:1},{fig:'b_f_solo',rep:1}]}),{H:startH()}), s1=f.H.find(x=>x.item===1);
  if(fuehrVorlauf(f.H,f.D,s1.start-.3)) out.push('Foxtrott hebt vorher');
  return out.join(' | ')||'ok'; })()`); return r==='ok'||r; });

test('WebM-Datei: Länge, Bildzeiten, Schlüsselbilder und Sprungtabelle stimmen (auch über 30 s)',()=>{ const r=R(`(()=>{
  const b=[]; for(let i=0;i<1000;i++) b.push({data:new Uint8Array([i%256,1,2]),t:i*40,key:i%50===0});
  const w=webmLesen(webmBauen({breite:640,hoehe:360,codec:'V_VP9',bilder:b,dauer:40000}));
  const zeitOk=w.zeiten.every((t,i)=>t===i*40);
  return [w.codec,w.breite,w.hoehe,w.dauer,w.bloecke,w.keys,w.cues,zeitOk].join(); })()`); return r==='V_VP9,640,360,40000,1000,20,20,true'||r; });

/* ---------- Grafik: verpackte three.js-Bausteine und eingebettetes HDRI ---------- */
test('HDRI: lib/umgebung.js enthält ein RGBE-Bild, das RGBELoader dekodiert',()=>{
  const g=ladeThree(['lib/RGBELoader.js','lib/umgebung.js']), buf=Buffer.from(lauf(g,'UMGEBUNG_HDR'),'base64');
  if(buf.slice(0,10).toString()!=='#?RADIANCE') return 'Kopf: '+JSON.stringify(buf.slice(0,10).toString());
  const r=lauf(g,`(()=>{ const d=new THREE.RGBELoader().parse(Uint8Array.from(atob(UMGEBUNG_HDR),ch=>ch.charCodeAt(0)).buffer); return d.width+'×'+d.height+' '+d.data.length; })()`);
  return /^1024×512 \d+$/.test(r)&&+r.split(' ')[1]>=1024*512*4||r; });
test('lib-Skripte stehen vor js/szene.js und in Abhängigkeitsreihenfolge',()=>{ const s=skripte(), i=f=>s.indexOf(f), bad=[];
  for(const f of ['lib/three.js','lib/RGBELoader.js','lib/umgebung.js']) if(!(i(f)>=0&&i(f)<i('js/szene.js'))) bad.push(f);
  if(!(i('lib/three.js')<i('lib/RGBELoader.js'))) bad.push('RGBELoader vor three.js');
  return liste(bad); });

const GTAO_LIBS=['lib/Pass.js','lib/CopyShader.js','lib/SimplexNoise.js','lib/GTAOShader.js','lib/PoissonDenoiseShader.js','lib/GTAOPass.js'];
test('GTAO-Bausteine laden ohne Fehler, GTAOPass lässt sich erzeugen',()=>{ const g=ladeThree(GTAO_LIBS);
  const t=lauf(g,`typeof THREE.Pass+typeof THREE.FullScreenQuad+typeof THREE.GTAOPass`);
  if(t!=='functionfunctionfunction') return t;
  return lauf(g,`new THREE.GTAOPass(new THREE.Scene(),new THREE.PerspectiveCamera(),64,64).isPass===true`)||'kein Pass'; });
test('GTAOPass blendet durchsichtige Objekte im Normalen-Durchgang aus und stellt sie wieder her',()=>{ const g=ladeThree(GTAO_LIBS);
  return lauf(g,`(()=>{ const s=new THREE.Scene(), m=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({transparent:true,opacity:.1})), f=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()); s.add(m,f);
    const p=new THREE.GTAOPass(s,new THREE.PerspectiveCamera(),8,8); p.overrideVisibility(); const v=[m.visible,f.visible]; p.restoreVisibility(); return v.join()+'/'+[m.visible,f.visible].join(); })()`)==='false,true/true,true'||'Sichtbarkeit falsch'; });
test('GTAOPass zeichnet Normalen mit derselben Seite wie das Bild (Raum von außen, Rock beidseitig) und stellt die Materialien wieder her',()=>{ const g=ladeThree(GTAO_LIBS);
  return lauf(g,`(()=>{ const s=new THREE.Scene(), mk=side=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({side})); s.add(m); return m; };
    const v=mk(THREE.FrontSide), r=mk(THREE.BackSide), d=mk(THREE.DoubleSide), orig=[v,r,d].map(m=>m.material);
    const p=new THREE.GTAOPass(s,new THREE.PerspectiveCamera(),8,8); p.overrideVisibility();
    const im=[v,r,d].map(m=>(m.material.isMeshNormalMaterial?'N':'-')+m.material.side).join();
    p.restoreVisibility(); const zur=[v,r,d].every((m,i)=>m.material===orig[i]);
    return im+'/'+zur; })()`)==='N0,N1,N2/true'||'falsche Seiten oder nicht wiederhergestellt'; });
test('GTAO-Bausteine stehen in Abhängigkeitsreihenfolge vor js/szene.js',()=>{ const s=skripte(), i=f=>s.indexOf(f), bad=[];
  GTAO_LIBS.forEach((f,k)=>{ if(i(f)<0||i(f)>i('js/szene.js')||(k&&i(f)<i(GTAO_LIBS[k-1]))) bad.push(f); }); return liste(bad); });
test('Renderaufruf läuft über zeichne(), Größenänderung über groesse()',()=>{ const app=fs.readFileSync(path.join(ROOT,'js/app.js'),'utf8');
  return /\bzeichne\(\)/.test(app)&&!/renderer\.render\(scene,camera\)/.test(app)&&/addEventListener\('resize',\s*groesse\)/.test(app)||'app.js rendert noch direkt'; });

/* ---------- Ergebnis ---------- */
console.log(`${ok} Tests bestanden, ${fail} fehlgeschlagen`);
for(const f of fehler) console.log('  ✖ '+f);
process.exit(fail?1:0);
