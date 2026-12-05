/* ================= Quiz „Welche Figur ist das?“ =================
   Das Paar tanzt eine Figur des gewählten Tanzes in Schleife, ohne Namen (Ablauf, Figurname, Erklärung und Auswahlliste sind verdeckt).
   Drei Namen stehen zur Wahl. Danach: richtig oder falsch, die Figur kurz erklärt, und weiter mit der nächsten.
   So lernt man, Figuren beim Zuschauen zu erkennen – auf der Tanzfläche oder in einem Video. Auswahl: quizRunde() in js/figurdaten.js. */
let fq=null;
const fqKurz=n=>n.replace(/\s*\(.*?\)/g,'').trim();
function fquizTanz(){
  if(curDance()!==ALL) return curDance();
  const F=src&&src.items[0]&&allFigs()[src.items[0].fig]; return F&&quizRunde(F.dance)?F.dance:'Discofox';
}
function fquizStart(tanz=fquizTanz()){
  if(!quizRunde(tanz)) return false; const grund=uebGrund();
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false); if(fq) fquizEnde(false); if(typeof lupe!=='undefined'&&lupe) lupeEnde(false); if(typeof fuq!=='undefined'&&fuq) fuqEnde(false);
  fq={tanz,n:0,ok:0,runde:null,quelle:grund.quelle,abs:grund.abs,saved:{loop:$('loopFig').checked,countIn:$('countIn').checked}};
  $('loopFig').checked=true; $('countIn').checked=false;
  document.body.classList.add('fquiz'); $('fquiz').hidden=false;
  fquizRunde(); return true;
}
function fquizRunde(){
  const r=quizRunde(fq.tanz,{ausser:fq.runde&&fq.runde.fig}); if(!r){ fquizEnde(true); return; }
  fq.runde=r; const F=allFigs()[r.fig]; document.body.classList.add('fquizVerdeckt');   // Namen verdecken bis zur Antwort
  setSource({name:'❓ Welche Figur ist das?',bpm:F.bpm||100,items:[{fig:r.fig,rep:1}],einmal:true}); setPlaying(true);
  $('fqTitel').textContent=`❓ Welche Figur ist das? · ${fq.tanz}`;
  $('fqText').innerHTML='Schau dem Paar zu. Welche Figur tanzt es?'+(fq.n?`<div class="fqStand">${fq.ok} von ${fq.n} richtig</div>`:'');
  $('fqKnoepfe').innerHTML=r.optionen.map((id,i)=>`<button class="fqOpt" data-i="${i}">${esc(fqKurz(allFigs()[id].name))}</button>`).join('');
  $('fqKnoepfe').querySelectorAll('button').forEach(b=>b.onclick=()=>fquizAntwort(r.optionen[+b.dataset.i]));
}
function fquizAntwort(id){
  const r=fq.runde, figs=allFigs(), F=figs[r.fig], ok=id===r.fig; fq.n++; if(ok) fq.ok++;
  const m=figMeta(F,r.fig);
  $('fqText').innerHTML=(ok?`<b class="fqJa">✔ Richtig: ${esc(fqKurz(F.name))}</b>`:`<b class="fqNein">✖ Das war „${esc(fqKurz(F.name))}“</b>, nicht „${esc(fqKurz(figs[id].name))}“.`)+
    `<div class="fqInfo">${esc(F.name)} · ${esc(STUFEN[m.stufe]||'')} · Haltung: ${esc(HOLDS[m.haltStart][0])}${m.haltEnde!==m.haltStart?' → '+esc(HOLDS[m.haltEnde][0]):''}${m.drehung?' · '+esc(drehText(m.drehung)):''}</div>`+
    `<div class="fqStand">${fq.ok} von ${fq.n} richtig</div>`;
  $('fqKnoepfe').innerHTML=`<button id="fqWeiter">Nächste Figur ▶</button><button id="fqLernen" class="sec" title="Diese Figur im Lernmodus üben">🎓 Lernen</button>`;
  $('fqWeiter').onclick=fquizRunde; $('fqWeiter').focus();
  $('fqLernen').onclick=()=>{ const k='fig:'+r.fig; fquizEnde(false); if(quelleStarten(k)) lernStart({quelle:k,role:look.role||'H',stage:0,item:0}); };
  document.body.classList.remove('fquizVerdeckt');
}
/* zurueck: die vorher gespielte Folge wieder laden */
function fquizEnde(zurueck){
  if(!fq) return; const q=fq; fq=null;
  $('fquiz').hidden=true; document.body.classList.remove('fquiz','fquizVerdeckt');
  $('loopFig').checked=q.saved.loop; $('countIn').checked=q.saved.countIn;
  if(zurueck&&q.quelle){ setSource(q.quelle); setPlaying(false); absWieder(q.abs); }
}
$('fqZu').onclick=()=>fquizEnde(true);
$('fquizBtn').onclick=()=>fquizStart();
/* Andere Folge, anderer Tanz, Lernmodus: Quiz beenden */
for(const id of ['source','danceSel','randBtn']) $(id).addEventListener(id==='randBtn'?'click':'change',()=>fquizEnde(false),true);
$('learnBtn').addEventListener('click',()=>fquizEnde(false),true);
