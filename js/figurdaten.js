/* ================= Figuren-Metadaten, Kursstufen, Übergangsprüfung und Folgen-Generator =================
   Die Figuren bleiben, wie sie sind: tanz(...) mit ihren Schritten. Alles, was sich aus den Schritten ablesen lässt –
   Start- und Endfuß von Herr und Dame, Haltung am Anfang und Ende, Drehung, Schläge, Rhythmus –, wird hier berechnet.
   So kann es nie von den Schritten abweichen. Was sich nicht ablesen lässt (Kursstufe, Figurentyp, Beschreibung),
   steht in figuren/info.js. Fehlt dort ein Eintrag, wird die Stufe aus dem Schwierigkeitsgrad geschätzt und als
   „geschätzt“ gekennzeichnet. Wird nach engine.js geladen; braucht kein Fenster (läuft auch in den Tests unter Node). */

/* Kursstufen: angelehnt an den Aufbau üblicher Tanzschulkurse (Welttanzprogramm, Bronze, Silber, Gold).
   Das ist eine Orientierung, keine offizielle Zuordnung eines Verbands. */
const STUFEN=['','Einsteiger (WTP 1)','Bronze','Silber','Gold','Goldstar','Turnier','Freies Tanzen'];
const STUFE_MAX=STUFEN.length-1;
const ARTEN={gs:'Grundschritt',dreh:'Drehung',solo:'Solo- und Unterarmdrehung',pos:'Platz- und Positionswechsel',
  prom:'Promenade und offene Figuren',verb:'Verbindung und Wechsel',eff:'Effekt und Variation'};
const OHNE_GEWICHT=new Set(['tap','tapSeit','tapRueck','kick','halt']);
const fussName=f=>f==='L'?'links':f==='R'?'rechts':'–';

/* Start und Ende einer Schrittreihe. start = erster Fuß, der sich bewegt; frei = beginnt mit „Platz“ (Gewicht verlagern,
   geht mit beiden Füßen); ende = Fuß, auf dem zuletzt das Gewicht landet. Ein Tap oder Kick braucht wie ein Schritt den freien Fuß. */
function fussVon(steps){
  const a=steps.find(s=>s.dir!=='halt'), w=steps.filter(s=>!OHNE_GEWICHT.has(s.dir));
  return {start:a?a.f:null, frei:!!a&&a.dir==='platz', ende:w.length?w.at(-1).f:null};
}
const hatDame=F=>Array.isArray(F.dame)&&F.dame.length>0;
const haltOf=s=>HOLDS[s.hold]?s.hold:'zu';
const taktOf=d=>taktVon(d);   // eine Taktquelle für Engine, Metadaten und Prüfung (TANZ_DATEN in engine.js)

/* Schwierigkeit 1–5: Anzahl der Schritte, Drehung, eigene Schritte der Dame, Haltungswechsel, Synkopen, Solodrehungen */
function schwierigkeit(F){
  const st=F.steps, own=hatDame(F), dr=x=>x.reduce((a,s)=>a+Math.abs(+s.turn||0),0);
  const holds=st.map(haltOf), wechsel=holds.filter((h,i)=>i&&h!==holds[i-1]).length;
  const solo=Math.max(0,...st.map(s=>Math.abs(+s.turn||0)),...(own?F.dame.map(s=>Math.abs(+s.turn||0)):[0]));
  let p=Math.min(1.2,st.length/10)+Math.min(1.3,(dr(st)+(own?dr(F.dame):0))/400)+(own?.5:0)+Math.min(.9,wechsel*.3)
    +(st.some(s=>(+s.d||1)<1)?.35:0)+(solo>=135?.5:0)+(solo>=300?.4:0);
  return clamp(Math.round(p*1.6+.3),1,5);
}
const GS_NAME=/Grundschritt|Basic|Gehschritte|Seitschritt|am Platz|Karree|Time Step|Sur Place|Wiegeschritt|Walks?\b/i;
function schaetzArt(F,meta){
  const n=F.name;
  if(/Platzwechsel|Körbchen|Schatten|Fächer|Wick|Hockey|Alemana|Brezel|Tunnel|Schal|Hammerlock|Wrap|Schulterfass|Handwechsel|Opening|Hip Twist|Towel|Windmill|Stop and Go|Goes/i.test(n)) return 'pos';
  if(hatDame(F)&&F.dame.some(s=>Math.abs(+s.turn||0)>=135)||/solo|Damendrehung|Unterarm|Spin/i.test(n)) return 'solo';
  if(GS_NAME.test(n)) return 'gs';
  if(/drehung|Kreisel|Volta|Rolle|Telemark|Impetus|Fleckerl|Turn|Top\b|Kehre/i.test(n)) return 'dreh';
  if(/Promenade|Fallaway|New Yorker|Hand to Hand|offen|Botafogo/i.test(n)||meta.halten.some(h=>h==='prom'||h==='offen')) return 'prom';
  if(/Wechsel|Chassé|Link|Lock|Kreuz|Corté|Corte/i.test(n)) return 'verb';
  return 'eff';
}
function schaetzStufe(F,art,schwer){
  if(art==='gs'&&schwer<=3) return 1;
  return schwer<=2?2:schwer===3?3:4;
}
const drehText=t=>{ if(!t) return ''; const a=Math.abs(t), q={45:'⅛',90:'¼',135:'⅜',180:'½',270:'¾',360:'ganze'}[a]; return (q?q+' ':a+'° ')+(t>0?'Linksdrehung':'Rechtsdrehung'); };
function autoText(F,m){
  const a=F.steps.find(s=>s.dir!=='halt'), n=F.steps.filter(s=>s.dir!=='halt').length;
  return `Herr beginnt ${fussName(a&&a.f)} ${DIRS[a&&a.dir]||''}; ${n} Schritte in ${m.schlaege} Schlägen`+(m.drehung?', '+drehText(m.drehung):'')
    +(m.haltStart!==m.haltEnde?`; von „${HOLDS[m.haltStart][0]}“ nach „${HOLDS[m.haltEnde][0]}“`:`; Haltung „${HOLDS[m.haltStart][0]}“`)
    +(hatDame(F)?'. Die Dame tanzt eigene Schritte.':'.');
}

/* Alle Angaben zu einer Figur. id ist der Schlüssel (für die Angaben aus figuren/info.js). */
function figMeta(F,id){
  const st=F.steps||[], own=hatDame(F), h=fussVon(st);
  const d=own?fussVon(F.dame):{start:h.start&&O(h.start),frei:h.frei,ende:h.ende&&O(h.ende)};
  const halten=st.map(haltOf), schlaege=st.reduce((a,s)=>a+Math.max(.25,+s.d||1),0);
  const m={id,tanz:F.dance||'Sonstige',name:F.name,eigen:!F.builtin,herr:h,dame:d,dameEigen:own,halten,
    haltStart:halten[0]||'zu',haltEnde:halten.at(-1)||'zu',schlaege,takte:+(schlaege/taktOf(F.dance)).toFixed(2),
    drehung:st.reduce((a,s)=>a+(+s.turn||0),0),rhythmus:st.filter(s=>s.dir!=='halt').map(s=>s.c).join(' ')};
  const inf=(typeof INFO!=='undefined'&&id&&INFO[id])||[];
  m.schwer=schwierigkeit(F);
  m.art=ARTEN[inf[1]]?inf[1]:schaetzArt(F,m);
  m.stufe=inf[0]||schaetzStufe(F,m.art,m.schwer);
  m.stufeFest=!!inf[0];
  m.text=inf[2]||autoText(F,m);
  const al=typeof ALIAS!=='undefined'&&id&&ALIAS[id];
  m.vereinfacht=inf[3]==='v'||!!(al&&al[2]==='v'); m.schematisch=inf[3]==='s';
  if(al) m.alias={ziel:al[0],text:al[1]};
  if(typeof QUELLEN!=='undefined'&&id&&QUELLEN[id]){ m.quelle=QUELLEN[id]; m.quelleName=quelleName(m.quelle); }
  m.beleg=belegStatus(id);
  const gp=typeof GEPRUEFT!=='undefined'&&id&&GEPRUEFT[id];
  m.geprueft=gp&&gp.code===figurSignatur(F)?{datum:gp.datum,von:gp.von,anmerkung:gp.anmerkung||''}:false;
  if(typeof RHYTHMUS_VARIANTE!=='undefined'&&id&&RHYTHMUS_VARIANTE[id]) m.rhythmusVariante=RHYTHMUS_VARIANTE[id];
  return m;
}
/* Prüfcode einer Figur: 8 Hex-Zeichen (FNV-1a, 32 bit) über das, was die Prüfliste zeigt: die getanzten Schritte von Herr und Dame
   (Fuß, Richtung, Länge, Drehung, Zählzeit, Führungshinweis) und die Haltung je Schritt. Die Dame-Schritte kommen aus der Engine,
   also auch bei gegengleich getanzten Figuren. Ändert sich etwas davon, ändert sich der Code. */
function figurSignatur(F){
  const ls=lastSteer; let t;
  try{ const figs={__pruef:F}, tl=simulate(flatten({items:[{fig:'__pruef',rep:1}]},figs),{H:startH(),noSteer:true,figs});
    const zeilen=w=>tl[w].filter(s=>s.kind!=='halt').map(s=>[s.f,s.dir,s.len,+s.turn||0,String(s.c??''),s.tip||'']);
    t=JSON.stringify([zeilen('H'),zeilen('D'),F.steps.map(s=>s.hold||'zu')]); } finally { lastSteer=ls; }
  let h=0x811c9dc5; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; }
  return h.toString(16).padStart(8,'0');
}
/* Kerntänze: die Tänze, die ein Tanzlehrer fachlich prüft (docs/superpowers/specs/2026-12-11-ausrichtung.md) */
const KERNTAENZE=['Discofox','Langsamer Walzer','Wiener Walzer','Foxtrott','Cha-Cha-Cha','Rumba','Jive','Tango','Slowfox'];
/* Figuren eines Tanzes für die Prüfliste: bis zur Stufe bisStufe, ohne Aliasse; Grundschritte zuerst, dann nach Stufe, Schwierigkeit und Name */
function prueflisteFiguren(tanz,bisStufe=2){
  return Object.entries(BUILTIN).filter(([k,F])=>F.dance===tanz).map(([k,F])=>[k,figMeta(F,k)]).filter(([k,m])=>m.stufe<=bisStufe&&!m.alias)
    .sort(([,a],[,b])=>(b.art==='gs')-(a.art==='gs')||a.stufe-b.stufe||a.schwer-b.schwer||a.name.localeCompare(b.name,'de')).map(([k])=>k);
}
/* Name einer Quelle aus ihrer Adresse (für Figurenkarte und Technikansicht) */
const QUELLEN_NAMEN=[[/djurredeboer\.nl|ballroomguide/,'BallroomGuide (Djurre de Boer)'],[/couple-linedance-potsdam\.com/,'Couple-Linedance Potsdam (Tanzbeschreibung von Bernhard & Bianca)'],[/dancecentral\.info/,'Dance Central']];
function quelleName(url){ const u=String(url||''); for(const [re,n] of QUELLEN_NAMEN) if(re.test(u)) return n; const h=u.split('/')[2]; return h?h.replace(/^www\./,''):'Quelle'; }
/* Wie gut sind die Technikangaben einer Figur belegt?
   technik: Fußarbeit und Sway stehen in TECHNIK_DATEN (aus der Quelle übernommen), der Rest ist abgeleitet
   quelle:  nur die Schrittfolge ist mit einer Quelle verknüpft; Fußarbeit und alle Technikangaben sind aus den Simulationsdaten abgeleitet
   abgeleitet: keine Quelle, alles aus den Simulationsdaten abgeleitet */
const TECHNIK_BELEGT=['Fußarbeit (Ferse, Spitze, Ballen)','Sway'], TECHNIK_ABGELEITET=['Heben und Senken','CBM','CBMP','Ausrichtung im Raum'];
function belegStatus(id){
  const url=typeof QUELLEN!=='undefined'&&id&&QUELLEN[id], td=url&&typeof TECHNIK_DATEN!=='undefined'&&TECHNIK_DATEN[id];
  if(td) return {art:'technik',url,name:quelleName(url),belegt:TECHNIK_BELEGT.slice(),abgeleitet:TECHNIK_ABGELEITET.slice(),
    text:'Belegt: Schrittfolge, '+TECHNIK_BELEGT.join(' und ')+' nach der Quelle. Abgeleitet aus den Simulationsdaten: '+TECHNIK_ABGELEITET.join(', ')+'.'};
  if(url) return {art:'quelle',url,name:quelleName(url),belegt:[],abgeleitet:TECHNIK_BELEGT.concat(TECHNIK_ABGELEITET),
    text:'Die Schrittfolge folgt der Quelle. Fußarbeit und alle übrigen Technikangaben sind dort nicht übernommen – sie sind aus den Simulationsdaten abgeleitet.'};
  return {art:'abgeleitet',url:'',name:'',belegt:[],abgeleitet:TECHNIK_BELEGT.concat(TECHNIK_ABGELEITET),
    text:'Keine Quelle hinterlegt: Schrittfolge und alle Technikangaben sind aus den Simulationsdaten abgeleitet.'};
}
/* Grundhaltung eines Tanzes = Haltung, in der seine erste Figur (der Grundschritt) beginnt */
function grundHaltung(dance){
  const e=Object.entries(BUILTIN).find(([k,F])=>F.dance===dance);
  return e?haltOf(e[1].steps[0]):'zu';
}

/* ---------- Übergangsprüfung ----------
   Eine Figur B darf auf A folgen, wenn
   – beide zum selben Tanz gehören,
   – Herr und Dame B mit dem Fuß beginnen, der am Ende von A frei ist (oder B mit „Platz“ beginnt),
   – die Haltung passt. Feste Regeln (fachlich eindeutig):
       · In den Fächer und aus dem Fächer geht es nur mit Figuren, die genau dort enden bzw. beginnen.
       · Endet eine Figur in einer Seitenposition (Körbchen, Schatten), muss die nächste dort beginnen.
       · In den fünf Standardtänzen muss auf eine Figur, die in der Promenade endet, eine Figur folgen,
         die in der Promenade beginnt (z. B. Chassé aus der Promenade, Weave aus der Promenade).
     Alle anderen Haltungswechsel sind erlaubt und werden als Hinweis gemeldet. Beginnt eine Standardfigur in der
     Promenade, ohne dass die vorige dort endet, gilt der Wechsel als „vereinfacht“: Die Figur öffnet selbst in die
     Promenade, nach Technikbuch käme vorher eine Figur, die in der Promenade endet (z. B. Link).
   Die Richtung im Raum ist kein Hindernis: Alle Figuren sind relativ zur Blickrichtung beschrieben, und die
   Engine lenkt das Paar beim Tanzen so, dass es auf der Fläche bleibt. Ob das gelingt, prüft folgePruefen(). */
const HALT_ART={zu:'eng',prom:'eng',offen:'hand',LR:'hand',RL:'hand',hoch:'hand',kreuz:'hand',frei:'hand',korb:'seite',schatten:'seite',faecher:'faecher',hochB:'hand',hammer:'hand',schal:'hand',brezel:'hand',schulter:'eng',sweet:'seite',sweetL:'seite',hochR:'hand'};
function uebergang(A,B){
  const g=[]; let ok=true, wechsel=false, vereinfacht=false;
  if(A.tanz!==B.tanz){ ok=false; g.push('anderer Tanz ('+A.tanz+' / '+B.tanz+')'); }
  const fuss=(wer,e,b)=>{ if(e&&b.start&&!b.frei&&b.start===e){ ok=false; g.push(`${wer} beginnt ${fussName(b.start)}, steht aber am Ende von „${A.name}“ auf diesem Fuß`); } };
  fuss('Herr',A.herr.ende,B.herr); fuss('Dame',A.dame.ende,B.dame);
  const a=A.haltEnde, b=B.haltStart;
  if(a!==b){
    if(HALT_ART[a]==='faecher'){ ok=false; g.push('aus dem Fächer geht es nur mit einer Figur weiter, die im Fächer beginnt (Hockeystick, Alemana …)'); }
    else if(HALT_ART[b]==='faecher'){ ok=false; g.push('in den Fächer führt nur eine Fächer-Figur'); }
    else if(HALT_ART[a]==='seite'){ ok=false; g.push(`„${A.name}“ endet in der Seitenposition „${HOLDS[a][0]}“ – die nächste Figur muss dort beginnen`); }
    else if(a==='prom'&&istStandard(A.tanz)){ ok=false; g.push(`„${A.name}“ endet in der Promenade – im Standardtanz folgt eine Figur, die in der Promenade beginnt`); }
    else { wechsel=true; vereinfacht=b==='prom'&&istStandard(B.tanz);
      g.push('Haltungswechsel: '+HOLDS[a][0]+' → '+HOLDS[b][0]+(vereinfacht?' (vereinfacht: die Figur öffnet selbst in die Promenade)':'')); }
  }
  return {ok,wechsel,vereinfacht,gruende:g};
}
/* Mögliche Anschlussfiguren (gleiche Haltung zuerst) */
function anschluesse(id,figs=allFigs(),mf=(k,F)=>figMeta(F,k)){
  const A=mf(id,figs[id]), out=[];
  for(const [k,F] of Object.entries(figs)) if((F.dance||'Sonstige')===A.tanz&&F.steps&&F.steps.length){ const u=uebergang(A,mf(k,F)); if(u.ok) out.push([k,u.wechsel]); }
  return out.sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
}
/* ---------- Anschluss-Trainer ----------
   Zu einem Übergang A → B aus einer Folge: drei mögliche Anschlüsse zur Wahl – B (aus der Folge), möglichst einer ohne und einer mit
   Haltungswechsel, bevorzugt aus der Stufe der beiden Figuren. Dazu die Erklärung über den freien Fuß und die Haltung am Ende von A,
   je Anschluss, wie er beginnt (und wie der Haltungswechsel geführt wird), und – falls es im Tanz eine gibt – ein Beispiel für eine
   Figur, die hier NICHT passt, mit Grund. Gibt null zurück, wenn A → B selbst nicht passt.
   Scheitern im Tanz Anschlüsse am Fuß (Walzer, Latein), ist die Wahl eine echte Frage: B, ein weiterer passender Anschluss und ein
   falscher (Option mit falsch:true, frage:true). Im Discofox passt der Fuß immer, dort sind alle drei Optionen richtig. */
const freierFuss=e=>e==='L'?'R':e==='R'?'L':null;
function anschlussWahl(idA,idB,figs=allFigs(),zufall=Math.random){
  if(!figs[idA]||!figs[idB]) return null;
  const A=figMeta(figs[idA],idA), B=figMeta(figs[idB],idB), u=uebergang(A,B); if(!u.ok) return null;
  const stufe=Math.max(2,A.stufe,B.stufe), kurz=n=>n.replace(/\s*\(.*?\)\s*$/,''), gesehen=new Set([kurz(B.name)]);
  const passt=[], nicht=[];
  for(const [k,F] of Object.entries(figs)){ if(k===idB||(F.dance||'Sonstige')!==A.tanz||!F.steps||!F.steps.length) continue;
    const m=figMeta(F,k), v=uebergang(A,m), r=(m.stufe<=stufe?0:10)+m.stufe+zufall();
    (v.ok?passt:nicht).push({k,m,v,r}); }
  passt.sort((x,y)=>x.r-y.r); nicht.sort((x,y)=>x.r-y.r);
  const wahl=[], nimm=f=>{ const x=passt.find(c=>f(c)&&!gesehen.has(kurz(c.m.name))); if(x){ wahl.push(x); gesehen.add(kurz(x.m.name)); } };
  // Scheitert im Tanz ein Anschluss am Fuß (z. B. Walzer), wird einer davon zur Falschantwort: zwei passende und ein falscher Anschluss
  const amFuss=c=>c.v.gruende.some(g=>/beginnt (links|rechts)/.test(g)), stufeOk=c=>c.m.stufe<=stufe&&!gesehen.has(kurz(c.m.name));
  // sonst (Latein, Discofox) ein Anschluss, der an der Haltung scheitert (Fächer, Seitenposition, Promenade)
  const anHaltung=c=>!amFuss(c)&&c.v.gruende.some(g=>/Fächer|Seitenposition|Promenade/.test(g));
  const falsch=nicht.find(c=>amFuss(c)&&stufeOk(c))||nicht.find(c=>anHaltung(c)&&stufeOk(c));
  if(falsch) gesehen.add(kurz(falsch.m.name));
  nimm(c=>!c.v.wechsel&&c.k!==idA); if(!falsch) nimm(c=>c.v.wechsel);
  while(wahl.length<(falsch?1:2)&&passt.some(c=>!gesehen.has(kurz(c.m.name)))) nimm(()=>true);
  const fussText=(wer,e)=>e?`${wer} steht auf ${fussName(e)} (frei: ${fussName(freierFuss(e))})`:`${wer} kann mit beiden Füßen beginnen`;
  const beschreibe=(id,m,v)=>{ const wie=(x,wer)=>x.frei?`${wer} beginnt mit einer Gewichtsverlagerung`:`${wer} beginnt ${fussName(x.start)}`;
    const halt=v.wechsel?`Haltungswechsel „${HOLDS[A.haltEnde][0]}“ → „${HOLDS[m.haltStart][0]}“: ${(typeof HOLD_TIP!=='undefined'&&HOLD_TIP[m.haltStart])||'neu fassen'}`+(v.vereinfacht?' (vereinfacht)':'')
      :`bleibt in der Haltung „${HOLDS[m.haltStart][0]}“ – kein Haltungswechsel`;
    return {id,name:figs[id].name,stufe:m.stufe,direkt:!v.wechsel,ausFolge:id===idB,text:`${wie(m.herr,'Herr')}, ${wie(m.dame,'Dame')}; ${halt}.`}; };
  const optionen=[beschreibe(idB,B,u),...wahl.map(c=>beschreibe(c.k,c.m,c.v))];
  if(falsch) optionen.push({id:falsch.k,name:figs[falsch.k].name,stufe:falsch.m.stufe,falsch:true,ausFolge:false,
    text:`passt nicht: ${falsch.v.gruende.join('; ')}.`});
  for(let i=optionen.length-1;i>0;i--){ const j=Math.floor(zufall()*(i+1)); [optionen[i],optionen[j]]=[optionen[j],optionen[i]]; }   // Reihenfolge mischen
  const n=falsch||nicht.find(c=>c.m.stufe<=stufe)||nicht[0];
  return {A:idA,B:idB,nameA:figs[idA].name,nameB:figs[idB].name,optionen,
    lage:`Am Ende von „${figs[idA].name}“: ${fussText('der Herr',A.herr.ende)}; ${fussText('die Dame',A.dame.ende)}. Haltung: „${HOLDS[A.haltEnde][0]}“.`,
    regel:'Möglich ist jede Figur, die mit dem freien Fuß beginnt (oder mit einer Gewichtsverlagerung) und deren Haltung sich von hier aus führen lässt.',
    frageArt:falsch?(amFuss(falsch)?'fuss':'haltung'):null,
    nicht:n?{id:n.k,name:figs[n.k].name,grund:n.v.gruende.join('; ')}:null,
    alleFuss:!nicht.some(c=>c.v.gruende.some(g=>/beginnt (links|rechts)/.test(g))),
    frage:!!falsch, anzahl:passt.length+1};
}
/* ---------- Wiederholungsplan ----------
   Gelernte Figuren (je Rolle) und geübte Übergänge kommen nach festen Abständen wieder zum Üben: 1, 3, 7, 14, 30, 60 Tage.
   Neu eingetragen: morgen. Klappt die Wiederholung, rückt der Eintrag eine Stufe weiter (längerer Abstand); klappt sie nicht
   (Lernstufe zurück, falscher Anschluss gewählt), beginnt er wieder bei einem Tag. Die Daten stehen in localStorage („tanzsim_wdh“).
   Eintrag: {art:'fig'|'ueb', fig | a,b, role, box, faellig, zuletzt, n}. Schlüssel: wdhSchluessel(). */
const WDH_TAGE=[1,3,7,14,30,60];
const wdhTag=(t,tage=0)=>{ const d=new Date(t); d.setHours(0,0,0,0); d.setDate(d.getDate()+tage); return d.getTime(); };
const wdhSchluessel=e=>e.art==='fig'?`f|${e.fig}|${e.role}`:`u|${e.a}|${e.b}`;
/* Ergebnis eintragen; ok=false setzt den Abstand zurück. Gibt den neuen Eintrag zurück.
   Vor dem Termin noch einmal geübt: Abstand bleibt (ein Fehler setzt ihn trotzdem zurück). */
function wdhEintragen(plan,daten,ok=true,jetzt=Date.now()){
  const key=wdhSchluessel(daten), alt=plan[key];
  if(alt&&ok&&alt.faellig>jetzt) return plan[key]={...alt,zuletzt:jetzt,n:alt.n+1};
  const box=!alt?0:ok?Math.min(WDH_TAGE.length-1,alt.box+1):0;
  return plan[key]={...daten,box,faellig:wdhTag(jetzt,WDH_TAGE[box]),zuletzt:jetzt,n:(alt?alt.n:0)+1};
}
/* Nur gültige Einträge behalten, deren Figuren es noch gibt */
function wdhPruefen(plan,figs=allFigs()){
  const out={}; if(!plan||typeof plan!=='object') return out;
  for(const e of Object.values(plan)){
    if(!e||typeof e!=='object'||!Number.isInteger(e.box)||e.box<0||e.box>=WDH_TAGE.length||!Number.isFinite(e.faellig)) continue;
    if(e.art==='fig'?!(figs[e.fig]&&(e.role==='H'||e.role==='D')):!(e.art==='ueb'&&figs[e.a]&&figs[e.b])) continue;
    out[wdhSchluessel(e)]=e; }
  return out;
}
/* Zwei Pläne zusammenführen (Import einer Sicherung): je Übung gilt der zuletzt geübte Stand */
function wdhZusammen(alt,neu){ const out={...alt}; for(const [k,e] of Object.entries(neu||{})) if(!out[k]||(e.zuletzt||0)>(out[k].zuletzt||0)) out[k]=e; return out; }
/* Fortschritt je Tanz: welche Figuren der Kursfolgen (k_…) schon gelernt sind. Eine Figur gilt als gelernt, sobald sie im Plan steht
   (eine Rolle reicht), als sicher ab einem Abstand von 14 Tagen (Stufe 3). Gibt nur Tänze zurück, in denen schon etwas geübt wurde:
   [{tanz, figuren:[{id,name,box}] (box -1 = noch offen), gelernt, sicher, gesamt, uebergaenge, faellig}] */
const WDH_SICHER=3;
function wdhFortschritt(plan,figs=allFigs(),seqs=DEFAULT_SEQS,jetzt=Date.now()){
  const t={}, tanz=d=>t[d]||(t[d]={tanz:d,figuren:new Map(),uebergaenge:0,faellig:0});
  for(const e of Object.values(plan)){ const F=figs[e.art==='fig'?e.fig:e.a]; if(!F) continue; const x=tanz(F.dance||'Sonstige');
    if(e.faellig<=jetzt) x.faellig++;
    if(e.art==='ueb'){ x.uebergaenge++; continue; }
    const alt=x.figuren.get(e.fig); x.figuren.set(e.fig,{id:e.fig,name:F.name,box:Math.max(alt?alt.box:-1,e.box)}); }
  return Object.values(t).map(x=>{ const kurs=[];
    for(const [k,q] of Object.entries(seqs)) if(/^k_/.test(k)) for(const it of q.items){ const F=figs[it.fig]; if(F&&F.dance===x.tanz&&!kurs.includes(it.fig)) kurs.push(it.fig); }
    const liste=kurs.map(id=>x.figuren.get(id)||{id,name:figs[id].name,box:-1}).concat([...x.figuren.values()].filter(f=>!kurs.includes(f.id)));
    const gelernt=liste.filter(f=>f.box>=0).length;
    return {tanz:x.tanz,figuren:liste,gelernt,sicher:liste.filter(f=>f.box>=WDH_SICHER).length,gesamt:liste.length,uebergaenge:x.uebergaenge,faellig:x.faellig}; })
    .sort((a,b)=>b.gelernt-a.gelernt||a.tanz.localeCompare(b.tanz));
}
/* Fällige Einträge, die ältesten zuerst */
const wdhFaellig=(plan,jetzt=Date.now())=>Object.values(plan).filter(e=>e.faellig<=jetzt).sort((x,y)=>x.faellig-y.faellig);
/* Nächster Termin nach heute (oder null) */
const wdhNaechster=(plan,jetzt=Date.now())=>{ const t=Object.values(plan).map(e=>e.faellig).filter(f=>f>jetzt); return t.length?Math.min(...t):null; };

/* ---------- Schrittgröße: Platzbedarf einer Folge ----------
   SCHRITT_STUFEN: die Auswahl (Faktor auf alle Schrittlängen, SCHRITT_GROESSE in js/engine.js).
   platzBedarf(tl) → {weg (m, Weg der Paarmitte), breite, tiefe (m, Rechteck um alle Fußpositionen), abstand, abstandMax (m, Abstand der Körpermitten)}. */
const SCHRITT_STUFEN=[{f:.7,name:'kurz (volle Tanzfläche)'},{f:1,name:'normal'},{f:1.3,name:'lang (viel Platz)'}];
function platzBedarf(tl,schritt=.25){
  let weg=0, alt=null, x0=Infinity, x1=-Infinity, z0=Infinity, z1=-Infinity, ab=0, abMax=0, n=0;
  for(let t=0;t<=tl.total+1e-9;t+=schritt){ const h=evalRaw(tl.H,t), d=evalRaw(tl.D,t);
    for(const p of [h.feet.L.p,h.feet.R.p,d.feet.L.p,d.feet.R.p]){ x0=Math.min(x0,p[0]); x1=Math.max(x1,p[0]); z0=Math.min(z0,p[1]); z1=Math.max(z1,p[1]); }
    const m=[(h.sup[0]+d.sup[0])/2,(h.sup[1]+d.sup[1])/2], a=Math.hypot(h.sup[0]-d.sup[0],h.sup[1]-d.sup[1]);
    if(alt) weg+=Math.hypot(m[0]-alt[0],m[1]-alt[1]); alt=m; ab+=a; abMax=Math.max(abMax,a); n++; }
  return {weg,breite:x1-x0,tiefe:z1-z0,abstand:ab/n,abstandMax:abMax};
}

/* ---------- Liedteile: Tanzfolge auf ein Lied abstimmen ----------
   Ein Liedteil {name, t (Sekunden in der Musik), item (Figur der Folge, die dort beginnt, oder null), fig (deren Id zur Kontrolle)}.
   liedEinrasten: Zeitpunkt auf den nächsten Schlag der Musik legen (Raster mOff + k·60/bpm).
   liedSprung: wohin Musik und Tanz springen, um `takte` Takte vor dem Liedteil einzuzählen; der Tanz beginnt die Figur genau auf dem Teil.
   liedKreuzung: welcher Liedteil zwischen zwei Abspielzeiten erreicht wurde (nur bei normalem Weiterlaufen, nicht nach einem Sprung). */
const LIED_NAMEN=['Intro','Strophe','Refrain','Strophe','Refrain','Bridge','Refrain','Schluss'];
/* liedEinrasten: auf den nächsten Schlag legen – ist eine „1“ bekannt (eins: Zeit einer Takt-Eins in Sekunden), auf den nächsten
   Taktanfang. So landet ein Liedteil auch bei Liedern mit Auftakt nicht mitten im Takt. */
const liedEinrasten=(t,mOff,bpm,eins=null,takt=4)=>!(bpm>0)?t:eins!==null&&eins!==undefined?Math.max(0,eins+Math.round((t-eins)*bpm/60/takt)*takt*60/bpm)
  :Math.max(0,mOff+Math.round((t-mOff)*bpm/60)*60/bpm);
/* Einzählen vor einem Liedteil: Welche Zahl gehört zum Schlag bi (0 = erster Schlag des Vorlaufs)? Gezählt wird rückwärts vom Teil
   aus, damit die „1“ auf einen Taktanfang fällt – auch wenn der Vorlauf am Liedanfang kürzer als zwei Takte ist. */
const liedZahl=(vorlauf,bi,takt)=>{ const r=Math.round(vorlauf-bi); return ((takt-r%takt)%takt)+1; };
function liedSprung(teil,itemStart,meter,db,takte=2){
  const vor=takte*meter, sek=vor*60/db, musik=Math.max(0,teil.t-sek), echt=(teil.t-musik)*db/60;   // am Liedanfang ist weniger Vorlauf möglich
  return {musik,beat:itemStart===null?null:itemStart-echt,vorlauf:echt};
}
function liedKreuzung(teile,vorher,jetzt){
  if(!(jetzt>vorher)||jetzt-vorher>1) return null;
  return teile.filter(x=>x.t>vorher&&x.t<=jetzt).at(-1)||null;
}

/* ---------- Tanzfläche von oben: enge Begegnungen ----------
   wege: je Paar [{t, p:[x,z]}] zu denselben Zeiten. Eine Begegnung: zwei Paarmitten näher als `abstand` (Meter); zusammenhängende
   Zeitpunkte zählen als eine Begegnung, gemeldet wird der engste Moment {t, a, b, d, p}. */
const BEGEGNUNG_ABSTAND=.9;
function begegnungen(wege,abstand=BEGEGNUNG_ABSTAND){
  const out=[];
  for(let a=0;a<wege.length;a++) for(let b=a+1;b<wege.length;b++){ let lauf=null;
    const n=Math.min(wege[a].length,wege[b].length);
    for(let k=0;k<=n;k++){ const pa=k<n&&wege[a][k], pb=k<n&&wege[b][k], d=k<n?Math.hypot(pa.p[0]-pb.p[0],pa.p[1]-pb.p[1]):Infinity;
      if(d<abstand){ if(!lauf||d<lauf.d) lauf={t:pa.t,a,b,d,p:[(pa.p[0]+pb.p[0])/2,(pa.p[1]+pb.p[1])/2],offen:true}; else lauf.offen=true; }
      else if(lauf){ delete lauf.offen; out.push(lauf); lauf=null; } } }
  return out.sort((x,y)=>x.t-y.t);
}

/* ---------- Führung in Zeitlupe ----------
   Für den Bereich [a, b) der Zeitleiste: wann der Herr führt (Hand heben, Haltung wechseln, Armführung), wann die Dame ihr Gewicht
   verlagert und wann sie dreht. Gibt {herr:[{a,b,text}], gewicht:[{a,b,fuss}], drehung:[{a,b,grad}]} zurück (Zeiten in Schlägen). */
function fuehrungDaten(H,D,a,b){
  const drin=r=>r.start>=a-1e-6&&r.start<b-1e-6, herr=[], gewicht=[], drehung=[];
  for(const r of H.filter(drin)){
    const vz=typeof vorlaufZiel==='function'&&vorlaufZiel(H,D,H.indexOf(r));   // Discofox: die Hand geht schon vor der Figur hoch
    if(r.holdPrev&&r.hold!==r.holdPrev) herr.push({a:vz?r.start-VORLAUF:r.start,b:r.start+.6*r.d,text:vz?'Herr hebt die Hand – schon vor dem ersten Schritt':/^hoch/.test(r.hold)?'Herr hebt die Hand':/^hoch/.test(r.holdPrev)?'Herr senkt die Hand':`Herr führt in „${HOLDS[r.hold]?HOLDS[r.hold][0]:r.hold}“`});
    if(r.arm&&ARM_TIP[r.arm]) herr.push({a:r.start,b:r.start+r.d,text:ARM_TIP[r.arm]}); }
  for(const r of D.filter(drin)){
    if(r.weight&&(r.kind==='step'||r.kind==='platz')) gewicht.push({a:r.start+.25*r.fe*r.d,b:r.start+Math.min(1,r.fe+.3)*r.d,fuss:r.f});
    const g=Math.round((r.hA-r.hB)/RAD); if(Math.abs(g)>=20) drehung.push({a:r.start,b:r.start+r.d,grad:g}); }
  return {herr,gewicht,drehung};
}

/* ---------- Führungsquiz: die Führung lesen (aus Sicht der Dame) ----------
   Das Paar tanzt den Discofox-Grundschritt; kurz nachdem der Herr die nächste Figur vorbereitet, hält die Wiedergabe an.
   Drei Möglichkeiten, woran man sie erkennt (zeichen) und was danach passiert (aufloesung). FQ_STOP: Schläge vor dem Anfang der
   nächsten Figur, an denen angehalten wird – die Hand ist schon halb oben (Vorlauf, fuehrVorlauf in js/engine.js), die Dame hat noch
   nicht gedreht und der Herr noch keinen Schritt der neuen Figur gemacht. Erkennen muss man es also allein an der Führung.
   fuehrungsQuizRunde(zufall) → {start, ziel, optionen:[…]} – die Optionen immer in derselben Reihenfolge. */
const FQ_STOP=-.45;
const FUEHRUNGS_QUIZ={start:'b_d_gs',optionen:[
  {id:'b_d_gs',name:'Nächster Grundschritt',zeichen:'Die Hand bleibt unten in Hüfthöhe, der Herr tanzt einfach weiter.',
    aufloesung:'Keine Führung zu einer Figur: Die Hände bleiben unten, ihr tanzt einfach den nächsten Grundschritt.'},
  {id:'b_d_solo',name:'Damendrehung (Damensolo rechts)',zeichen:'Der Herr hebt seine linke Hand gerade nach oben, vor dir über deinen Kopf – sie zieht nicht zur Seite.',
    aufloesung:'Die Hand geht hoch und kreist über deinem Kopf im Uhrzeigersinn: Du drehst rechts herum am Platz, der Herr bleibt stehen.'},
  {id:'b_d_pw',name:'Platzwechsel',zeichen:'Der Herr hebt die Hand und zieht sie schon zu seiner linken Seite – er zeigt dir den Weg an ihm vorbei.',
    aufloesung:'Die Hand geht hoch, der Herr gibt den Weg frei: Du gehst an ihm vorbei auf seine Seite und drehst dabei links herum.'}]};
function fuehrungsQuizRunde(zufall=Math.random){
  const wahl=FUEHRUNGS_QUIZ.optionen, ziel=wahl[Math.min(wahl.length-1,Math.floor(zufall()*wahl.length))].id;
  return {start:FUEHRUNGS_QUIZ.start,ziel,optionen:FUEHRUNGS_QUIZ.optionen};
}

/* ---------- Zählleiste im Figuren-Editor: Herr und Dame auf einer Zeitachse ----------
   spurDaten(tl) → {total, H:[…], D:[…], konflikte:[…]}; je Schritt {i, start, d, f, dir, turn (Grad, Drehung des Körpers), c, warten}.
   Konflikt: Einer dreht (ab 45°) noch, während der andere schon den nächsten Schritt setzt – in einer Figur mit eigenen
   Damenschritten meist ein Eingabefehler (Zählzeiten oder Schlaglängen passen nicht zueinander). */
function spurDaten(tl){
  const rolle=rs=>rs.map((r,i)=>({i,start:r.start,d:r.d,f:r.f,dir:r.dir,c:String(r.c??'').trim(),turn:Math.round((r.hA-r.hB)/RAD),warten:r.kind==='halt'&&!r.c}));
  const H=rolle(tl.H), D=rolle(tl.D), konflikte=[];
  for(const [wer,A,ander,B] of [['Herr',H,'Dame',D],['Dame',D,'Herr',H]]) for(const a of A){ if(Math.abs(a.turn)<45) continue;
    const b=B.find(x=>!x.warten&&x.start>a.start+.05&&x.start<a.start+a.d-.05);
    if(b) konflikte.push({wer,i:a.i,ander,j:b.i,start:b.start,text:`${wer} dreht in Schritt ${a.i+1} noch (${Math.abs(a.turn)}°), während ${ander==='Dame'?'die Dame':'der Herr'} schon Schritt ${b.i+1} setzt`}); }
  return {total:tl.total,H,D,konflikte};
}

/* ---------- Fehler-Lupe: typische Fehler sichtbar machen ----------
   Je Figur die Fehler, die sich zeigen lassen (aus den Hinweisen der Tanzlehrer-Ansicht). fehlerFigur(F,id,fehlerId) baut eine Kopie
   der Figur mit dem Fehler: Fehler im Schrittbild (zu groß, gehetzt, zu früh gedreht) ändern die Schritte; Fehler in der Technik
   (Heben und Senken, Fußaufsatz) setzt lupeAnwenden() nach der Simulation in die Zeitleiste (Aufruf in simBlock über F.lupe).
   Jeder Eintrag: {id, titel, achte (worauf man schauen soll), richtig (wie es richtig ist)}. */
const LUPE_FEHLER=[
  {id:'senken',titel:'Auf der „3“ zu früh abgesenkt',achte:'Achte auf die Höhe des Paares: Mit dem Fehler sinkt es schon zu Beginn der „3“ ab.',richtig:'Richtig: oben bleiben und erst am Ende der „3“ absenken – so entsteht der Schwung für den nächsten Takt.',
    gilt:(F,sty)=>{ const h=x=>RISE[String(x&&x.c||'').trim()]??.5; return sty.std&&sty.rise&&F.steps.some((x,i)=>i>0&&h(x)===0&&h(F.steps[i-1])>.3); }},   // nur, wo vor der „3“ gehoben wurde
  {id:'flach',titel:'Kein Heben und Senken',achte:'Achte auf die Höhe: Mit dem Fehler bleibt das Paar die ganze Zeit gleich hoch.',richtig:'Richtig: am Ende von „1“ heben, auf „2“ oben, am Ende von „3“ senken.',
    gilt:(F,sty)=>sty.std&&sty.rise},
  {id:'zehen',titel:'Vorwärts über die Spitze statt über die Ferse',achte:'Achte auf die Füße bei den Vorwärtsschritten: Mit dem Fehler setzt zuerst die Spitze auf.',richtig:'Richtig: Vorwärtsschritte setzen mit der Ferse an und rollen dann über den Fuß.',
    gilt:(F,sty)=>sty.std&&F.steps.some(x=>/^(vor|vorAussen)$/.test(x.dir))},
  {id:'ferse',titel:'Mit der Ferse zuerst (im Lateintanz)',achte:'Achte auf die Füße: Mit dem Fehler setzt die Ferse zuerst auf, der Schritt wird schwer.',richtig:'Richtig: erst den Ballen aufsetzen, dann die Ferse absenken und das Knie strecken.',
    gilt:(F,sty)=>sty===STYLES.latin&&F.steps.some(x=>/^(vor|vorAussen|diagVor)$/.test(x.dir))},
  {id:'gross',titel:'Schritte zu groß',achte:'Achte auf die Schrittlänge: Mit dem Fehler werden die Schritte weit – das Gleichgewicht geht verloren, das Paar rutscht auseinander.',richtig:'Richtig: Schritte passend zum Partner und zur Musik, unter dem Körper.',
    gilt:F=>F.steps.filter(x=>(+x.len||0)>=15).length>=2},
  {id:'gehetzt',titel:'Gehetzt statt im Takt',achte:'Achte auf den Takt: Mit dem Fehler sind die Schritte zu schnell, am Ende wird gewartet.',richtig:'Richtig: jeden Schritt über seine ganze Zählzeit tanzen.',
    gilt:F=>F.steps.filter(x=>x.dir!=='halt').length>=3&&!F.dame},
  {id:'drehung',titel:'Zu früh zu weit gedreht',achte:'Achte auf die Drehung: Mit dem Fehler dreht das Paar gleich beim ersten Schritt fast ganz herum.',richtig:'Richtig: die Drehung über die Schritte verteilen, wie die Figur sie vorgibt.',
    gilt:F=>!F.dame&&Math.abs(F.steps.reduce((a,x)=>a+(+x.turn||0),0))>=90&&F.steps.filter(x=>+x.turn).length>=2}
];
function lupeFehler(F){ if(!F||!F.steps||!F.steps.length) return []; const sty=styleOf(F.dance); return LUPE_FEHLER.filter(f=>f.gilt(F,sty)); }
function fehlerFigur(F,id,fid){
  const f=LUPE_FEHLER.find(x=>x.id===fid); if(!f) return null;
  const G={...structuredClone(F),name:F.name+' – mit Fehler',techId:id,lupe:fid};
  if(fid==='gross'){ const gr=x=>({...x,len:Math.round((+x.len||0)*1.8)}); G.steps=G.steps.map(gr); if(G.dame) G.dame=G.dame.map(gr); }
  if(fid==='gehetzt'){ const st=G.steps, n=st.length, summe=st.reduce((a,x)=>a+(+x.d||1),0);
    G.steps=st.map(x=>({...x,d:Math.max(.25,(+x.d||1)*.7)})); const rest=summe-G.steps.reduce((a,x)=>a+x.d,0);
    if(rest>.01) G.steps.push({...st[n-1],dir:'halt',len:0,turn:0,d:rest,c:'',arm:undefined,tip:''}); }
  if(fid==='drehung'){ const tot=G.steps.reduce((a,x)=>a+(+x.turn||0),0), i=G.steps.findIndex(x=>+x.turn);
    G.steps=G.steps.map((x,k)=>({...x,turn:k===i?tot:0})); }
  return G;
}
/* Technik-Fehler in der Zeitleiste einer Figur (hs: Herr, ds: Dame) */
function lupeAnwenden(fid,hs,ds){
  for(const r of hs.concat(ds)){
    if(fid==='senken'&&r.rise&&r.late){ r.late=false; r.frueh=true; }
    else if(fid==='flach'&&r.rise){ r.rise=[.35,.35]; r.late=false; }
    else if(fid==='zehen'&&r.kind==='step'&&/^(vor|vorAussen)$/.test(r.dir)&&r.pit[1]<0) r.pit[1]=.35;
    else if(fid==='ferse'&&r.kind==='step'&&/^(vor|vorAussen|diagVor)$/.test(r.dir)) r.pit[1]=-.45;
  }
}

/* ---------- Rhythmus mittippen ----------
   schritte: Zeitleiste eines Tänzers (Einträge mit start, c, kind); getippt wird auf das Aufsetzen jedes Schritts mit Gewicht oder Tipp.
   rhythmusTreffer(schritte, schlag, gesamt) → {i, c, abw} – der nächste Schritt (auch der erste der nächsten Runde nach `gesamt`)
   und die Abweichung in Schlägen (negativ = zu früh); null, wenn kein Schritt näher als einen halben Schlag liegt.
   rhythmusAuswertung(treffer, bps) → je Zählzeit {c, n, mittel (ms), streuung (ms), urteil}; urteil 'genau' bis 60 ms, sonst 'früh'/'spät'. */
const RHYTHMUS_GENAU=60;
const rhythmusSchritte=schritte=>schritte.filter(r=>r.kind==='step'||r.kind==='platz'||r.kind==='tap'||r.kind==='kick');
function rhythmusTreffer(schritte,schlag,gesamt){
  const st=rhythmusSchritte(schritte); if(!st.length) return null;
  let best=null;
  const pruefe=(r,start,i)=>{ const abw=schlag-start; if(Math.abs(abw)<=.5&&(!best||Math.abs(abw)<Math.abs(best.abw))) best={i,c:String(r.c??'').trim()||String(i+1),abw}; };
  st.forEach((r,i)=>pruefe(r,r.start,i)); if(gesamt) pruefe(st[0],gesamt,0);
  return best;
}
const rhythmusUrteil=ms=>Math.abs(ms)<=RHYTHMUS_GENAU?'genau':ms<0?'früh':'spät';
function rhythmusAuswertung(treffer,bps){
  const g=new Map(); for(const t of treffer){ const k=t.c; if(!g.has(k)) g.set(k,[]); g.get(k).push(t.abw/bps*1000); }
  return [...g].map(([c,ms])=>{ const m=ms.reduce((a,b)=>a+b,0)/ms.length, sd=Math.sqrt(ms.reduce((a,b)=>a+(b-m)**2,0)/ms.length);
    return {c,n:ms.length,mittel:Math.round(m),streuung:Math.round(sd),urteil:rhythmusUrteil(m)}; });
}

/* ---------- Quiz „Welche Figur ist das?“ ----------
   Eine Runde: eine Figur des Tanzes und drei Namen zur Wahl (die richtige und zwei andere). Gewählt wird aus den Figuren der
   eingebauten Folgen (bekannte Kursfiguren); gibt es davon zu wenige, aus allen Figuren bis Silber. Figuren mit gleichem Schrittbild
   wie die gesuchte und Namen, die sich nur im Zusatz in Klammern unterscheiden, kommen nicht als Falschantwort.
   Gibt {fig, optionen:[id,id,id]} zurück oder null, wenn der Tanz zu wenige Figuren hat. */
function quizRunde(tanz,{figs=allFigs(),seqs=DEFAULT_SEQS,zufall=Math.random,ausser=null}={}){
  const kurz=n=>n.replace(/\s*\(.*?\)/g,'').trim(), bild=F=>JSON.stringify(F.steps.map(x=>[x.f,x.dir,+x.turn||0]));
  const ok=id=>figs[id]&&figs[id].dance===tanz&&figs[id].steps&&figs[id].steps.length;
  const namen=new Set(), pool=[], dazu=id=>{ if(!ok(id)||namen.has(kurz(figs[id].name))) return; namen.add(kurz(figs[id].name)); pool.push(id); };
  for(const q of Object.values(seqs)) for(const it of q.items||[]) dazu(it.fig);
  if(pool.length<4) for(const id of Object.keys(figs)) if(ok(id)&&figMeta(figs[id],id).stufe<=3) dazu(id);
  if(pool.length<3) return null;
  const mische=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(zufall()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const wahl=mische(pool.filter(id=>id!==ausser)), fig=wahl[0], b=bild(figs[fig]);
  const andere=wahl.slice(1).filter(id=>bild(figs[id])!==b).slice(0,2); if(andere.length<2) return null;
  return {fig,optionen:mische([fig,...andere])};
}

/* ---------- Suche nach Figuren und Folgen ----------
   Findet Figuren auch unter anderen Namen (ALIASE, SYNONYME, TANZ_ALIASE in figuren/aliase.js), ohne Rücksicht auf Groß-/Kleinschreibung,
   Umlaute („ae“ = „ä“) und Akzente, Wortanfänge und Wortteile („drehung“ findet „Rechtsdrehung“) und mit einem Tippfehler je Wort ab
   4 Buchstaben („ploka“ findet „Polka“). Jedes Suchwort muss passen. Gewichtung: Figurenname vor Zweitname vor Tanz vor Beschreibung.
   Auch Tänze sind Treffer (art:'tanz').
   Gibt [{art:'fig'|'seq'|'tanz', key, id, name, tanz, stufe, auch}] zurück; auch = der Zweitname, über den die Figur gefunden wurde. */
const suchNorm=s=>String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`´]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
/* Abstand nach Damerau (Vertauschen zweier Nachbarn zählt als ein Fehler), nur bis 2 genau */
function tippAbstand(a,b){
  if(Math.abs(a.length-b.length)>1) return 2;
  const d=[]; for(let i=0;i<=a.length;i++){ d[i]=[i]; } for(let j=0;j<=b.length;j++) d[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1); }
  return d[a.length][b.length];
}
/* Wie gut passt ein Suchwort zu einem Wort? 4 gleich, 3 Wortanfang, 2 Wortteil, 1 ein Tippfehler, 0 nicht */
function wortTreffer(t,w,tipp=true){
  if(w===t) return 4; if(w.startsWith(t)) return 3;
  if(t.length>=4&&w.includes(t)) return 2;
  if(tipp&&t.length>=4&&(tippAbstand(t,w)<=1||(w.length>t.length&&tippAbstand(t,w.slice(0,t.length))<=1))) return 1;
  return 0;
}
let suchIndex=null, suchIndexStand='';
function suchIndexBauen(figs,seqs){
  let n=0; for(const k in figs) n+=k.length+((figs[k]&&figs[k].name)||'').length; for(const k in seqs) n+=k.length+((seqs[k]&&seqs[k].name)||'').length;
  const stand=Object.keys(figs).length+'|'+Object.keys(seqs).length+'|'+n;   // neu bauen, wenn eigene Figuren oder Folgen dazukommen oder umbenannt werden
  if(suchIndex&&suchIndexStand===stand) return suchIndex;
  const syn=(typeof SYNONYME!=='undefined'?SYNONYME:[]).map(g=>g.map(suchNorm));
  const tanzAl=d=>(typeof TANZ_ALIASE!=='undefined'&&TANZ_ALIASE[d])||[];
  const woerter=s=>suchNorm(s).split(' ').filter(Boolean);
  const mitSyn=text=>{ const n=' '+suchNorm(text)+' ', dazu=[]; for(const g of syn) if(g.some(x=>n.includes(' '+x+' '))) dazu.push(...g); return dazu.join(' '); };
  const eintraege=[];
  for(const [k,F] of Object.entries(figs)){ if(!F||!F.name) continue;
    const al=(typeof ALIASE!=='undefined'&&ALIASE[k])||[], m=F.steps&&F.steps.length?figMeta(F,k):null;
    eintraege.push({art:'fig',key:'fig:'+k,id:k,name:F.name,tanz:F.dance||'Sonstige',stufe:m?m.stufe:0,aliase:al,
      felder:[[woerter(F.name),4],[woerter(al.join(' ')),3],[woerter(mitSyn(F.name+' '+al.join(' '))),2],[woerter((F.dance||'')+' '+tanzAl(F.dance).join(' ')),2],[woerter(m?m.text:''),1]]}); }
  for(const [k,q] of Object.entries(seqs)){ if(!q||!q.name||!q.items||!q.items.length) continue;
    const F=figs[q.items[0].fig], d=F?F.dance:'';
    eintraege.push({art:'seq',key:'seq:'+k,id:k,name:q.name,tanz:d,stufe:0,aliase:[],
      felder:[[woerter(q.name),4],[woerter(mitSyn(q.name)),2],[woerter(d+' '+tanzAl(d).join(' ')+' folge kursfolge'),2]]}); }
  for(const d of new Set(Object.values(figs).map(F=>F&&F.dance).filter(Boolean)))   // Tänze: stellt den Tanzfilter um
    eintraege.push({art:'tanz',key:'tanz:'+d,id:d,name:d,tanz:d,stufe:0,aliase:tanzAl(d),felder:[[woerter(d),4],[woerter(tanzAl(d).join(' ')),3],[woerter('tanz'),1]]});
  const wortschatz=new Set(); for(const e of eintraege) for(const [ws] of e.felder) for(const w of ws) wortschatz.add(w);
  suchIndex={eintraege,wortschatz:[...wortschatz]}; suchIndexStand=stand; return suchIndex;
}
function figurSuche(q,{figs=allFigs(),seqs=(typeof user!=='undefined'&&user.seqs)||{},max=12}={}){
  const t=suchNorm(q).split(' ').filter(Boolean); if(!t.length) return [];
  const out=[], ix=suchIndexBauen(figs,seqs);
  // je Suchwort einmal über den Wortschatz: Treffer merken; Tippfehler nur zulassen, wenn das Wort sonst nichts findet (schnell auch auf schwachen Rechnern)
  const treffer=t.map(x=>{ const m=new Map(); for(const w of ix.wortschatz){ const g=wortTreffer(x,w,false); if(g) m.set(w,g); }
    if(!m.size) for(const w of ix.wortschatz){ const g=wortTreffer(x,w,true); if(g) m.set(w,g); } return m; });
  for(const e of ix.eintraege){
    let summe=0, auchAl=false;
    for(const tm of treffer){ let best=0;
      for(const [ws,g] of e.felder){ for(const w of ws){ const m=tm.get(w); if(m&&m*g>best){ best=m*g; if(g===3) auchAl=true; } } }
      if(!best){ summe=-1; break; } summe+=best; }
    if(summe<0) continue;
    const nameN=suchNorm(e.name), ganz=suchNorm(q);
    const phrase=x=>x===ganz?50:x.startsWith(ganz)?20:(' '+x+' ').includes(' '+ganz+' ')?12:0;   // ganze Suche als Name oder Zweitname
    summe+=Math.max(phrase(nameN),...e.aliase.map(a=>phrase(suchNorm(a))));
    const al=auchAl?e.aliase.find(a=>t.every(x=>suchNorm(a).split(' ').some(w=>wortTreffer(x,w))))||e.aliase.find(a=>t.some(x=>suchNorm(a).split(' ').some(w=>wortTreffer(x,w)))):null;
    out.push({art:e.art,key:e.key,id:e.id,name:e.name,tanz:e.tanz,stufe:e.stufe,auch:al&&!t.every(x=>nameN.split(' ').some(w=>wortTreffer(x,w)))?al:null,wert:summe});
  }
  return out.sort((a,b)=>b.wert-a.wert||(b.art==='tanz')-(a.art==='tanz')||(a.art==='seq')-(b.art==='seq')||(a.stufe||9)-(b.stufe||9)||a.name.length-b.name.length).slice(0,max);
}

/* Schleife: Passt die erste Figur wieder an die letzte? (Beim Abspielen beginnt die Folge von vorn.) */
function schleifePruefen(items,figs=allFigs()){
  if(!items.length) return {ok:false,gruende:['Die Folge ist leer']};
  const a=items.at(-1), b=items[0], A=figs[a.fig], B=figs[b.fig];
  if(!A||!B) return {ok:false,gruende:['Figur fehlt']};
  return uebergang(figMeta(A,a.fig),figMeta(B,b.fig));
}

/* Prüft eine ganze Folge: jeden Übergang, die Kursstufe, Wiederholungen und – durch Simulation – Fußarbeit und Raum.
   opt = {tanz, bisStufe, wdh, schnell, schleife}. schleife: auch den Übergang von der letzten zur ersten Figur prüfen.
   Gibt {fehler:[], warnungen:[], hinweise:[]} zurück; fehler leer = gültig. */
function folgePruefen(items,opt={},figs=allFigs()){
  const fehler=[],warnungen=[],hinweise=[];
  if(!Array.isArray(items)||!items.length) return {fehler:['Die Folge ist leer – mindestens eine Figur eintragen'],warnungen,hinweise};
  const M=items.map(it=>figs[it.fig]?figMeta(figs[it.fig],it.fig):null);
  items.forEach((it,i)=>{ if(!M[i]) fehler.push(`Figur ${i+1} („${it.fig}“) gibt es nicht`); });
  if(fehler.length) return {fehler,warnungen,hinweise};
  const tanz=opt.tanz||M[0].tanz;
  const meld=(txt,u)=>{ if(!u.ok) fehler.push(txt+u.gruende.join('; ')); else if(u.wechsel) hinweise.push(txt+u.gruende.join('; ')); };
  M.forEach((m,i)=>{
    if(m.tanz!==tanz) fehler.push(`„${m.name}“ gehört zu ${m.tanz}, nicht zu ${tanz}`);
    if(opt.bisStufe&&m.stufe>opt.bisStufe) warnungen.push(`„${m.name}“ ist ${STUFEN[m.stufe]}, also über der gewählten Stufe`);
    if(m.eigen) hinweise.push(`„${m.name}“ ist eine eigene Figur – Kursstufe und Haltung sind nur geschätzt`);
    if((items[i].rep||1)>1) meld(`${i+1}. „${m.name}“ × ${items[i].rep} (Wiederholung): `,uebergang(m,m));
    if(i+1<M.length) meld(`${i+1}. „${m.name}“ → „${M[i+1].name}“: `,uebergang(m,M[i+1]));
    if(i+1<M.length&&items[i+1].fig===items[i].fig&&!opt.wdh) warnungen.push(`„${m.name}“ steht zweimal hintereinander – besser „× 2“ eintragen`);
  });
  if(opt.schleife&&M.length) meld(`Schleife: „${M.at(-1).name}“ → „${M[0].name}“: `,uebergang(M.at(-1),M[0]));
  // Simulation mit derselben Figurenbibliothek: gleiche Prüfung, die beim Abspielen das ⚠ zeigt, und Raum
  try{
    const tl=simulate(flatten({items},figs),{H:startH(),noSteer:!!opt.schnell}); let out=0;   // schnell: ohne Raumlenkung und ohne Raumprüfung
    if(tl.H.concat(tl.D).some(r=>r.warn)) fehler.push('Beim Durchtanzen wird ein Schritt mit dem belasteten Fuß verlangt');
    if(!opt.schnell) for(let t=0;t<tl.total;t+=1){ const a=evalRaw(tl.H,t),b=evalRaw(tl.D,t); out=Math.max(out,outside([(a.sup[0]+b.sup[0])/2,(a.sup[1]+b.sup[1])/2])); }
    if(out>.3) warnungen.push(`Die Folge führt bis ${out.toFixed(1)} m über den Rand der Tanzfläche hinaus`);
  }catch(e){ fehler.push('Die Folge konnte nicht simuliert werden: '+e.message); }
  return {fehler,warnungen,hinweise};
}

/* ---------- Folgen-Generator ----------
   o = {tanz, bisStufe (1–7), laenge (Anzahl Figuren), start (Figur), ende (Figur), zurueck (in der Grundhaltung enden),
        wdh (gleiche Figur direkt hintereinander erlaubt), schleife (letzte Figur passt wieder zur ersten, Standard: ja),
        technik (Promenaden sauber verbinden), richtung (Folge kommt entlang der Tanzrichtung voran), zufall (Funktion 0..1), figs}
   Alle Vorgaben gelten gemeinsam: Start- und Endfigur müssen innerhalb der Höchststufe liegen, die Endfigur muss in der
   Grundhaltung enden, wenn „zurueck“ gewählt ist, und auch erzwungene Figuren halten die Wiederholungsregel ein.
   Reiht nur zulässige Übergänge aneinander (Rücksprung bei Sackgassen). Besteht ein Entwurf die abschließende Prüfung nicht,
   werden bis zu fünf weitere Entwürfe versucht; sonst wird der Konflikt gemeldet. */
function folgeErzeugen(o){
  const figs=o.figs||allFigs(), rnd0=o.zufall||Math.random, L=Math.max(1,o.laenge||8), bis=o.bisStufe||STUFE_MAX, schleife=o.schleife!==false;
  const raus=(f,w=[])=>({items:[],fehler:[].concat(f),warnungen:w,hinweise:[]});
  const M={}; for(const [k,F] of Object.entries(figs)) if((F.dance||'Sonstige')===o.tanz&&F.steps&&F.steps.length) M[k]=figMeta(F,k);
  const pool=Object.keys(M).filter(k=>M[k].stufe<=bis);
  const grund=grundHaltung(o.tanz), nm=k=>`„${M[k].name}“`;
  for(const [k,w] of [[o.start,'Startfigur'],[o.ende,'Endfigur']]) if(k){
    if(!M[k]) return raus(`Die ${w} gehört nicht zu ${o.tanz}`);
    if(M[k].stufe>bis) return raus(`Die ${w} ${nm(k)} ist ${STUFEN[M[k].stufe]} und liegt über der gewählten Höchststufe ${STUFEN[bis]}`); }
  if(o.ende&&o.zurueck&&M[o.ende].haltEnde!==grund) return raus(`Die Endfigur ${nm(o.ende)} endet in der Haltung „${HOLDS[M[o.ende].haltEnde][0]}“, die Grundhaltung ist „${HOLDS[grund][0]}“ – beides zugleich geht nicht. Andere Endfigur wählen oder „zurück in die Grundhaltung“ abwählen.`);
  if(o.start&&o.ende&&L===1&&o.start!==o.ende) return raus('Bei einer Figur können Start- und Endfigur nicht verschieden sein');
  if(!pool.length) return raus('Für '+o.tanz+' gibt es keine Figuren bis zur Stufe '+STUFEN[bis]);
  const darf=(prev,k)=>!prev||(uebergang(M[prev],M[k]).ok&&(o.wdh||k!==prev));
  function entwurf(rnd){
    const used={}; let schritte=0;
    // Kandidaten nach Gewicht mischen: gleiche Haltung ×3, selten benutzte Figuren bevorzugt, Abwechslung, Figuren der gewählten Stufe etwas bevorzugt
    const mische=(prev,list)=>list.map(k=>{ if(!darf(prev,k)) return null; const u=prev?uebergang(M[prev],M[k]):{wechsel:M[k].haltStart!==grund}, m=M[k];
        const tech=o.technik&&prev&&istStandard(o.tanz)&&m.haltStart==='prom'&&M[prev].haltEnde!=='prom'?.15:1;   // Technik: Promenade nur aus der Promenade
        const w=tech*(u.wechsel?1.5:3)/(1+2*(used[k]||0))*(prev&&m.art==='gs'&&M[prev].art==='gs'?.3:1)*(m.art!=='gs'&&m.stufe>=Math.min(bis,4)-1?1.6:1);
        return [k,w*(.25+rnd())]; }).filter(Boolean).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    const fertig=seq=>{ const z=seq.at(-1); return (!o.ende||z===o.ende)&&(!o.zurueck||M[z].haltEnde===grund)&&(!schleife||uebergang(M[z],M[seq[0]]).ok); };
    function dfs(seq){
      if(++schritte>4000) return null;
      const n=seq.length;
      if(n>=L&&fertig(seq)) return seq;
      if(n>=L+3) return null;   // höchstens drei Figuren mehr, um Endfigur, Grundhaltung oder Schleife zu erreichen
      let c=n===0&&o.start?[o.start]:mische(seq.at(-1),pool);
      if(n===0&&!o.start&&schleife) c=c.filter(k=>pool.some(p=>(o.wdh||p!==k)&&uebergang(M[p],M[k]).ok));   // Schleife: nur Startfiguren, zu denen auch eine Figur hinführt
      if(o.ende&&n>=L-1&&darf(seq.at(-1),o.ende)) c=[o.ende,...c.filter(k=>k!==o.ende)];   // erzwungen, aber nur wenn erlaubt
      else if(o.ende&&!(n===0&&o.start)) c=c.filter(k=>k!==o.ende);   // die Endfigur nicht vorzeitig verbrauchen (die Startfigur bleibt)
      for(const k of c.slice(0,12)){ used[k]=(used[k]||0)+1; const r=dfs([...seq,k]); if(r) return r; used[k]--; }
      return null;
    }
    return dfs([]);
  }
  /* Tanzrichtung: In den fortschreitenden Tänzen werden mehrere Entwürfe verglichen; genommen wird der, der am meisten vorankommt */
  const wandGen=o.wand!==false&&typeof WAND!=='undefined'&&WAND.an&&FORTSCHREITEND.has(o.tanz);   // an der Wand: Entwürfe nach dem Umlauf in Tanzrichtung vergleichen
  const umlauf=q=>{ const ls=lastSteer; try{ lastSteer=0; const it=q.map(fig=>({fig,rep:1})), t=simulate(flatten({items:it.concat(it)},figs),{H:startWand(0,figs[q[0]]),figs}); let ang=0,pa=null;
      for(let b=0;b<t.total;b+=.5){ const a=evalRaw(t.H,b),d=evalRaw(t.D,b), w=Math.atan2((a.sup[1]+d.sup[1])/2,(a.sup[0]+d.sup[0])/2); if(pa!==null){ let dw=w-pa; if(dw>Math.PI) dw-=2*Math.PI; if(dw<-Math.PI) dw+=2*Math.PI; ang+=dw; } pa=w; }
      return -ang/t.total; }catch(e){ return -9; } finally{ lastSteer=ls; } };
  const vorankommen=q=>{ if(wandGen) return umlauf(q); try{ const t=simulate(flatten({items:q.map(fig=>({fig,rep:1}))},figs),{H:startH(),noSteer:true}), H=t.end.H; return (H.sup[1]-startH().sup[1])/t.total; }catch(e){ return -9; } };
  let letzte=null;
  for(let versuch=0;versuch<6;versuch++){
    const rnd=versuch?(()=>{ const r=rnd0(); return (r+versuch*.618)%1; }):rnd0;   // jeder weitere Versuch mischt anders
    let seq=entwurf(rnd);
    if(!seq) break;
    if((o.richtung&&styleOf(o.tanz).std)||wandGen){ let best=vorankommen(seq); for(let i=0;i<(wandGen?2:4);i++){ const q=entwurf(()=>(rnd()+i*.37)%1); if(q){ const v=vorankommen(q); if(v>best){ best=v; seq=q; } } } }
    const items=seq.map(fig=>({fig,rep:1})), p=folgePruefen(items,{tanz:o.tanz,bisStufe:bis,wdh:o.wdh,schleife},figs);
    const warnungen=seq.length>L?[`${seq.length-L} Figur(en) mehr als gewünscht, damit ${o.ende?'die Endfigur, ':''}${o.zurueck?'die Grundhaltung, ':''}${schleife?'der Anschluss an den Anfang ':''}erreicht wird`.replace(/, (erreicht)/,' $1')]:[];
    if(!p.fehler.length) return {items,fehler:[],warnungen:warnungen.concat(p.warnungen),hinweise:p.hinweise};
    letzte=p;
  }
  return raus(letzte?['Kein Entwurf hat die Prüfung bestanden:',...letzte.fehler]:['Es ließ sich keine gültige Folge finden – andere Start-/Endfigur, höhere Stufe oder ohne „zurück in die Grundhaltung“ versuchen']);
}
/* Fertige Folge für eine Medaillenstufe: Länge und Regeln passen zur Stufe (Bronze 6, Silber 8, Gold 10, Goldstar 12 Figuren) */
const STUFEN_FOLGE={2:6,3:8,4:10,5:12};
const folgeFuerStufe=(tanz,stufe,zufall)=>folgeErzeugen({tanz,bisStufe:stufe,laenge:STUFEN_FOLGE[stufe]||8,zurueck:true,technik:true,richtung:true,zufall});

/* ---------- Import und geteilte Links prüfen ----------
   Übernimmt nur gültige eigene Figuren und Folgen. Ungültige Schritte, unbekannte Figuren in Folgen, zu große oder
   kaputte Daten werden verworfen und gemeldet; vorgegebene Figuren (BUILTIN) können nicht überschrieben werden.
   Ergebnis: {figures, seqs, fehler:[], warnungen:[]} */
const IMPORT_MAX={figuren:500,folgen:500,schritte:64,eintraege:200};
const sauberKey=k=>/^[\w-]{1,40}$/.test(k)?k:null;
function schrittePruefen(st,wo,fehler){
  if(!Array.isArray(st)||!st.length||st.length>IMPORT_MAX.schritte){ fehler.push(`${wo}: keine oder zu viele Schritte`); return null; }
  const out=[];
  for(let i=0;i<st.length;i++){ const s=st[i]||{}, p=`${wo}, Schritt ${i+1}`;
    if(s.f!=='L'&&s.f!=='R'){ fehler.push(p+': Fuß fehlt'); return null; }
    if(!DIRS[s.dir]){ fehler.push(p+': unbekannte Richtung „'+String(s.dir).slice(0,20)+'“'); return null; }
    const d=+s.d, len=+s.len||0, turn=+s.turn||0;
    if(!(d>0&&d<=8)){ fehler.push(p+': Dauer ungültig'); return null; }
    if(!(len>=0&&len<=100)||!Number.isFinite(turn)||Math.abs(turn)>1080){ fehler.push(p+': Länge oder Drehung ungültig'); return null; }
    if(s.hold!==undefined&&!HOLDS[s.hold]){ fehler.push(p+': unbekannte Haltung'); return null; }
    const n={f:s.f,dir:s.dir,len,d,c:String(s.c??'').slice(0,6),turn};
    if(s.hold!==undefined) n.hold=s.hold; if(typeof s.tip==='string') n.tip=s.tip.slice(0,200); if(s.df==='ferse'||s.df==='seit') n.df=s.df; if(DIRS[s.dd]&&s.dd!=='halt') n.dd=s.dd; if(ARME[s.arm]) n.arm=s.arm;
    out.push(n); }
  return out;
}
function importPruefen(d,bekannt=BUILTIN){
  const fehler=[],warnungen=[],figures={},seqs={};
  if(!d||typeof d!=='object') return {figures,seqs,fehler:['Keine gültigen Daten'],warnungen};
  const fe=Object.entries(d.figures||{}), se=Object.entries(d.seqs||{});
  if(fe.length>IMPORT_MAX.figuren||se.length>IMPORT_MAX.folgen) return {figures,seqs,fehler:['Zu viele Einträge'],warnungen};
  for(const [k0,F] of fe){ const k=sauberKey(k0), wo=`Figur „${String(F&&F.name||k0).slice(0,40)}“`;
    if(!k){ fehler.push(wo+': ungültiger Schlüssel'); continue; }
    if(bekannt[k]){ warnungen.push(wo+': vorgegebene Figur, wird nicht überschrieben'); continue; }
    if(!F||typeof F.name!=='string'||!F.name.trim()){ fehler.push(wo+': Name fehlt'); continue; }
    const steps=schrittePruefen(F.steps,wo,fehler); if(!steps) continue;
    const n={name:F.name.slice(0,80),dance:typeof F.dance==='string'&&F.dance.trim()?F.dance.slice(0,40):'Sonstige',bpm:Math.min(260,Math.max(30,+F.bpm||100)),steps};
    if(F.dame!==undefined&&F.dame!==null&&!(Array.isArray(F.dame)&&!F.dame.length)){ const dame=schrittePruefen(F.dame,wo+' (Dame)',fehler); if(!dame) continue;
      const lang=x=>x.reduce((a,s)=>a+s.d,0); if(Math.abs(lang(dame)-lang(steps))>1e-6){ fehler.push(wo+': Herr und Dame unterschiedlich lang'); continue; } n.dame=dame; }
    const q=gewichtsFehlerKurz(n); if(q) warnungen.push(wo+': '+q);
    figures[k]=n; }
  for(const [k0,S0] of se){ const k=sauberKey(k0), wo=`Folge „${String(S0&&S0.name||k0).slice(0,40)}“`;
    if(!k||!S0||!Array.isArray(S0.items)){ fehler.push(wo+': ungültig'); continue; }
    const items=[]; for(const it of S0.items.slice(0,IMPORT_MAX.eintraege)){ const fig=String(it&&it.fig||'');
      if(bekannt[fig]||figures[fig]||(typeof user!=='undefined'&&user.figures[fig])) items.push({fig,rep:Math.min(32,Math.max(1,Math.round(+it.rep||1)))});
      else warnungen.push(wo+': unbekannte Figur „'+fig.slice(0,40)+'“ weggelassen'); }
    if(!items.length){ fehler.push(wo+': keine gültige Figur'); continue; }
    seqs[k]={name:String(S0.name||'Ohne Namen').slice(0,80),bpm:Math.min(260,Math.max(30,+S0.bpm||100)),items,...(S0.auto?{auto:true}:{})}; }
  return {figures,seqs,fehler,warnungen};
}
/* Fußfehler einer Figur in einem Satz (Import: nur Warnung – der Editor zeigt ⚠ an derselben Stelle) */
function gewichtsFehlerKurz(F){ let g=null; for(const s of F.steps){ if(s.dir==='halt') continue; if(OHNE_GEWICHT.has(s.dir)) continue; if(s.dir!=='platz'&&g===s.f) return 'zweimal hintereinander derselbe Fuß'; g=s.f; } return ''; }
