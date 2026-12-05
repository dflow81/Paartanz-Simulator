/* ================= Fehler-Lupe =================
   Zeigt dieselbe Figur zweimal hintereinander in Schleife: erst mit einem typischen Fehler, dann sauber. Die Box sagt, welche Fassung
   gerade läuft und worauf man achten soll. Fehlerkatalog und Fehler-Figur: LUPE_FEHLER, fehlerFigur(), lupeAnwenden() in js/figurdaten.js.
   Aufruf: „🔍 Fehler-Lupe“ in der Tanzlehrer-Ansicht und unter „🔁 Üben“, jeweils für die gerade getanzte Figur. */
let lupe=null;
function lupeStart(id,F,fid){
  const liste=lupeFehler(F); if(!liste.length) return false;
  const f=liste.find(x=>x.id===fid)||liste[0], grund=lupe?null:uebGrund();
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false); if(typeof fq!=='undefined'&&fq) fquizEnde(false); if(typeof rh!=='undefined'&&rh) rhEnde(); if(typeof fuq!=='undefined'&&fuq) fuqEnde(false);
  if(!lupe) lupe={quelle:grund.quelle,abs:grund.abs,id,F,saved:{loop:$('loopFig').checked,countIn:$('countIn').checked}};
  lupe.f=f; $('loopFig').checked=false; $('countIn').checked=false;
  setSource({name:`🔍 ${F.name.replace(/\s*\(.*?\)/g,'')}: ${f.titel}`,bpm:F.bpm||100,items:[{fig:'_lupe',rep:1},{fig:id,rep:1}],figs:{_lupe:fehlerFigur(F,id,f.id)},einmal:true});
  jumpTo(0); setPlaying(true);
  $('lupeTitel').textContent='🔍 Fehler-Lupe · '+F.name.replace(/\s*\(.*?\)/g,'');
  $('lupeWahl').innerHTML=liste.map(x=>`<button class="${x===f?'on':''}" data-f="${x.id}">${esc(x.titel)}</button>`).join('');
  $('lupeWahl').querySelectorAll('button').forEach(b=>b.onclick=()=>lupeStart(id,F,b.dataset.f));
  $('lupe').hidden=false; document.body.classList.add('lupeAn'); lupeStand(); return true;
}
function lupeStand(){
  if(!lupe) return; const fehler=curItem<=0;
  $('lupeJetzt').className=fehler?'falsch':'richtig';
  $('lupeJetzt').textContent=fehler?'✖ Jetzt: mit Fehler – '+lupe.f.titel:'✔ Jetzt: richtig getanzt';
  $('lupeText').textContent=fehler?lupe.f.achte:lupe.f.richtig;
}
function lupeEnde(zurueck){
  if(!lupe) return; const l=lupe; lupe=null;
  $('lupe').hidden=true; document.body.classList.remove('lupeAn');
  $('loopFig').checked=l.saved.loop; $('countIn').checked=l.saved.countIn;
  if(zurueck&&l.quelle){ setSource(l.quelle); setPlaying(false); absWieder(l.abs); }
}
function lupeFuerAktuelle(){ const a=aktFigur(); if(!a||a.id==='_lupe') return false;
  if(!lupeStart(a.id,a.F)){ flash($('lupeBtn'),'Für diese Figur gibt es keinen darstellbaren Fehler'); return false; } return true; }
setInterval(lupeStand,200);
$('lupeZu').onclick=()=>lupeEnde(true);
$('lupeBtn').onclick=lupeFuerAktuelle;
$('lehrerLupe').onclick=()=>{ $('lehrer').hidden=true; lupeFuerAktuelle(); };
for(const id of ['source','danceSel','randBtn']) $(id).addEventListener(id==='randBtn'?'click':'change',()=>lupeEnde(false),true);
$('learnBtn').addEventListener('click',()=>lupeEnde(false),true);
