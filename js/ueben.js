/* ================= Üben: Abschnitt in Schleife und Rhythmus mittippen =================
   Abschnitt üben: Im Bereich „🔁 Üben“ Anfang und Ende beim gerade getanzten Schritt setzen (z. B. die letzten zwei Schritte einer Figur
   und die ersten drei der nächsten). Der Abschnitt läuft in Schleife (globale `schleife` in js/app.js, wie im Anschluss-Trainer);
   mit dem Tempo-Trainer beginnt er bei 60 % und wird jede Runde 10 % schneller.
   Rhythmus mittippen: Zu jedem Schritt der gewählten Rolle die Leertaste oder „Tipp“ drücken. Angezeigt wird, ob der Tipp zu früh oder
   zu spät kam, und je Zählzeit der Durchschnitt (rhythmusTreffer, rhythmusAuswertung in js/figurdaten.js). */

/* ---------- Abschnitt üben ---------- */
const abs={a:null,b:null,ra:null,rb:null,s:null};
function absStelle(){ if(!tl) return null; const i=tl.H.findIndex(s=>s.start+s.d>beat+1e-6); return tl.H[i<0?tl.H.length-1:i]; }
function absName(r){ const nr=tl.H.filter(x=>x.item===r.item&&x.rep===r.rep&&x.start<=r.start+1e-6).length;
  return `Figur ${r.item+1} „${r.name.replace(/\s*\(.*?\)/g,'')}“, Schritt ${nr}`; }
function absZeigen(){
  const an=abs.a!==null&&abs.b!==null&&schleife&&schleife===abs.s;
  $('absAus').hidden=abs.a===null&&abs.b===null;
  $('absInfo').innerHTML=an?`🔁 Läuft in Schleife: ${esc(absName(abs.ra))} bis ${esc(absName(abs.rb))} (${String(Math.round((abs.b-abs.a)*2)/2).replace('.',',')} Schläge)`
    :abs.a!==null?`Anfang: ${esc(absName(abs.ra))} – jetzt zum letzten Schritt gehen (⏭ oder anklicken) und „Ende: hier“ drücken.`
    :abs.b!==null?`Ende: ${esc(absName(abs.rb))} – jetzt den Anfang setzen.`:'';
}
function absAus(){ if(schleife&&schleife===abs.s) schleife=null; Object.assign(abs,{a:null,b:null,ra:null,rb:null,s:null}); absZeigen(); }
const absSchleife=()=>abs.s=schleife={a:abs.a,b:abs.b,runde:()=>{ if($('trainer').checked&&+speedEl.value<100){ speedEl.value=Math.min(100,+speedEl.value+10); updBpm(); } }};
function absStarten(){
  if(abs.a===null||abs.b===null) return absZeigen();
  if(abs.b<=abs.a+1e-6){ const [a,ra]=[abs.a,abs.ra]; abs.a=abs.rb.start; abs.ra=abs.rb; abs.b=a+ra.d; abs.rb=ra; }   // Ende vor dem Anfang: tauschen
  if(typeof ans!=='undefined'&&ans) anschlussEnde(false);
  $('loopFig').checked=false; if($('trainer').checked){ speedEl.value=60; updBpm(); }
  absSchleife(); jumpTo(abs.a); setPlaying(true); absZeigen();
}
/* Übungsmodi (Führungsquiz, Figuren-Quiz, Fehler-Lupe, Anschluss-Trainer, Führung in Zeitlupe) laden eine eigene Folge oder Schleife.
   Beim Start merken sie sich mit uebGrund() die eigentliche Folge und den markierten Abschnitt – auch wenn gerade ein anderer Modus
   läuft (dann dessen gemerkte Folge, nicht die Übungsfolge). Beim Schließen stellt absWieder() den Abschnitt wieder her. */
function absMerken(){ return abs.a!==null&&abs.b!==null&&schleife&&schleife===abs.s?{a:abs.a,b:abs.b,ra:abs.ra,rb:abs.rb}:null; }
function absWieder(m){ if(!m||!tl||m.b>tl.total+1e-6) return; Object.assign(abs,m); $('loopFig').checked=false; absSchleife(); jumpTo(abs.a); absZeigen(); }
function uebGrund(){
  for(const m of [typeof fuq!=='undefined'&&fuq,typeof fq!=='undefined'&&fq,typeof lupe!=='undefined'&&lupe,typeof ans!=='undefined'&&ans]) if(m&&m.quelle) return {quelle:m.quelle,abs:m.abs||null};
  return {quelle:src,abs:absMerken()};
}
$('absA').onclick=()=>{ const r=absStelle(); if(!r) return; abs.a=r.start; abs.ra=r; absStarten(); };
$('absB').onclick=()=>{ const r=absStelle(); if(!r) return; abs.b=r.start+r.d; abs.rb=r; absStarten(); };
$('absAus').onclick=absAus;
setInterval(()=>{ if(abs.s&&schleife!==abs.s) absAus(); },400);   // andere Folge gewählt oder Anschluss-Trainer gestartet: Abschnitt verworfen

/* ---------- Rhythmus mittippen ---------- */
let rh=null;
const rhRolle=()=>look.role==='D'?'D':'H';
function rhStart(){
  if(!tl) return;
  if(typeof fq!=='undefined'&&fq) fquizEnde(false);
  rh={rolle:rhRolle(),treffer:[],verpasst:0,letzter:null,gesehen:new Set()};
  $('rhythmus').hidden=false; document.body.classList.add('rhythmusAn');
  $('rhTitel').textContent=`🥁 Rhythmus mittippen · ${rh.rolle==='H'?'Herr':'Dame'}`;
  rhZeigen(); if(!playing) setPlaying(true); $('rhTipp').focus();
}
function rhEnde(){ rh=null; $('rhythmus').hidden=true; document.body.classList.remove('rhythmusAn'); }
/* Aktueller Schlag zum Zeitpunkt des Tipps (zwischen zwei Bildern weitergerechnet) */
const rhSchlag=()=>playing?beat+(performance.now()-taktZeit)/1000*baseBpm()/60*spd():beat;
function rhTipp(){
  if(!rh||!tl) return; const bps=baseBpm()/60*spd(), b=rhSchlag(), t=rhythmusTreffer(tl[rh.rolle],b,tl.total);
  if(!t){ rh.letzter={text:'Kein Schritt in der Nähe – tippe, wenn ein Fuß aufsetzt.',urteil:'daneben'}; rhZeigen(); return; }
  const ms=Math.round(t.abw/bps*1000), u=rhythmusUrteil(ms);
  rh.treffer.push(t); rh.letzter={text:u==='genau'?`✔ Genau auf „${t.c}“`:`„${t.c}“: ${Math.abs(ms)} ms zu ${u}`,urteil:u}; rhZeigen();
}
function rhZeigen(){
  if(!rh) return; const bps=baseBpm()/60*spd(), a=rhythmusAuswertung(rh.treffer,bps), genau=rh.treffer.filter(t=>Math.abs(t.abw/bps*1000)<=RHYTHMUS_GENAU).length;
  $('rhText').innerHTML=(rh.letzter?`<div class="rhLetzter ${rh.letzter.urteil}">${esc(rh.letzter.text)}</div>`:'<div>Tippe bei jedem Schritt auf <b>Tipp</b> oder die <b>Leertaste</b> – genau dann, wenn der Fuß aufsetzt.</div>')
    +(rh.treffer.length?`<div class="rhStand">${genau} von ${rh.treffer.length} Tipps genau (± ${RHYTHMUS_GENAU} ms)</div><table class="rhTab"><tr><th>Zählzeit</th><th>Tipps</th><th>im Mittel</th></tr>`
      +a.map(x=>`<tr><td>${esc(x.c)}</td><td>${x.n}</td><td class="${x.urteil}">${x.urteil==='genau'?'genau':Math.abs(x.mittel)+' ms zu '+x.urteil}<span class="rhBalken"><i style="left:${50+Math.max(-48,Math.min(48,x.mittel/5))}%"></i></span></td></tr>`).join('')+'</table>':'');
}
$('rhBtn').onclick=()=>rh?rhEnde():rhStart();
$('rhZu').onclick=rhEnde;
$('rhTipp').onpointerdown=e=>{ e.preventDefault(); rhTipp(); };
$('rhNeu').onclick=()=>{ if(rh){ rh.treffer=[]; rh.letzter=null; rhZeigen(); } };
addEventListener('keydown',e=>{ if(!rh||e.repeat||e.key!==' ') return;
  const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA')) return;
  e.preventDefault(); e.stopPropagation(); rhTipp(); },true);
for(const id of ['source','danceSel']) $(id).addEventListener('change',()=>{ if(rh){ rh.treffer=[]; rh.letzter=null; rhZeigen(); } });
