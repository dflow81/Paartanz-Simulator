/* ================= Führungsquiz: die Führung lesen =================
   Aus Sicht der Dame (Kamera hinter der Dame): Das Paar tanzt den Discofox-Grundschritt. Wenn der Herr die nächste Figur
   vorbereitet (die Hand geht vor dem ersten Schritt hoch), hält die Wiedergabe an. An Hand und Körper des Herrn entscheidet man: nächster Grundschritt, Damendrehung oder
   Platzwechsel. Danach läuft die Auflösung in Zeitlupe in Schleife (vom letzten Schritt davor bis zum Ende der Figur).
   Daten: FUEHRUNGS_QUIZ, FQ_STOP, fuehrungsQuizRunde() in js/figurdaten.js. Namen und Schrittansagen sind bis zur Antwort verdeckt
   (wie im Figuren-Quiz, Klasse fquizVerdeckt, dazu fuqVerdeckt für die Schrittansagen). Die Auflösung zeigt die Kamera „folgt dem Paar“. */
let fuq=null;
const FUQ_TEMPO=80, FUQ_ZEITLUPE=40;
function fuqStart(){
  const grund=uebGrund();
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false); if(typeof fq!=='undefined'&&fq) fquizEnde(false);
  if(typeof lupe!=='undefined'&&lupe) lupeEnde(false); if(typeof fue!=='undefined'&&fue) fuehrungEnde(false); if(typeof rh!=='undefined'&&rh) rhEnde();
  const f=allFigs(); if(!FUEHRUNGS_QUIZ.optionen.every(o=>f[o.id])) return false;
  if(!inDance('Discofox')){ $('danceSel').value='Discofox'; if($('danceSel').value!=='Discofox') $('danceSel').value=ALL; user.dance=curDance(); saveStore(); applyDance(false); }
  fuq={n:0,ok:0,quelle:grund.quelle,abs:grund.abs,saved:{loop:$('loopFig').checked,countIn:$('countIn').checked,speed:speedEl.value,cam:$('cam').value}};
  $('loopFig').checked=false; $('countIn').checked=false; $('cam').value='dame';
  document.body.classList.add('fuqAn'); $('fuq').hidden=false; fuqRunde(); return true;
}
function fuqRunde(){
  const r=fuehrungsQuizRunde(); fuq.r=r; fuq.phase='zeigen'; schleife=null;
  document.body.classList.add('fquizVerdeckt','fuqVerdeckt'); $('cam').value='dame';
  setSource({name:'🧩 Führung lesen',bpm:allFigs()[r.start].bpm||120,items:[{fig:r.start,rep:1},{fig:r.ziel,rep:1}],einmal:true});
  fuq.stop=itemRange(1)[0]+FQ_STOP;   // kurz vor der Figur: die Hand geht schon hoch, die Dame dreht noch nicht
  speedEl.value=FUQ_TEMPO; updBpm(); jumpTo(0); setPlaying(false); stepTarget=fuq.stop;
  $('fuqText').innerHTML='Du bist die Dame. Schau auf <b>die Hand und den Körper des Herrn</b>: Wenn er die nächste Figur vorbereitet, hält das Bild an – noch bevor sie beginnt.'
    +(fuq.n?`<div class="fqStand">${fuq.ok} von ${fuq.n} richtig</div>`:'');
  $('fuqKnoepfe').innerHTML=`<button id="fuqSofort" class="sec">Gleich zur Stelle ⏭</button>`;
  $('fuqSofort').onclick=()=>{ jumpTo(fuq.stop-1); stepTarget=fuq.stop; };
}
function fuqFrage(){
  fuq.phase='frage'; setPlaying(false);
  $('fuqText').innerHTML='<b>Was führt der Herr jetzt?</b> Achte darauf, ob die Hand nach oben geht – und ob gerade hoch oder zur Seite.'
    +`<div class="fqStand">Noch einmal ansehen: <a href="#" id="fuqNochmal">die letzten Schläge wiederholen</a></div>`;
  $('fuqKnoepfe').innerHTML=fuq.r.optionen.map((o,i)=>`<button class="fqOpt" data-i="${i}">${esc(o.name)}</button>`).join('');
  $('fuqKnoepfe').querySelectorAll('button').forEach(b=>b.onclick=()=>fuqAntwort(fuq.r.optionen[+b.dataset.i]));
  $('fuqNochmal').onclick=e=>{ e.preventDefault(); fuq.phase='zeigen'; jumpTo(fuq.stop-2); stepTarget=fuq.stop; };
}
function fuqAntwort(o){
  const r=fuq.r, z=r.optionen.find(x=>x.id===r.ziel), ok=o.id===r.ziel; fuq.n++; if(ok) fuq.ok++;
  fuq.phase='aufloesung'; document.body.classList.remove('fquizVerdeckt','fuqVerdeckt'); $('cam').value='folgen';   // Auflösung: beide im Blick
  $('fuqText').innerHTML=(ok?`<b class="fqJa">✔ Richtig: ${esc(z.name)}</b>`:`<b class="fqNein">✖ Es war „${esc(z.name)}“</b>, nicht „${esc(o.name)}“.`)
    +`<div class="fqInfo"><b>Erkennen:</b> ${esc(z.zeichen)}<br><b>Danach:</b> ${esc(z.aufloesung)}</div>`
    +(ok?'':`<div class="fqInfo"><b>Bei „${esc(o.name)}“ hättest du gesehen:</b> ${esc(o.zeichen)}</div>`)
    +`<div class="fqStand">${fuq.ok} von ${fuq.n} richtig · Die Auflösung läuft in Zeitlupe.</div>`;
  $('fuqKnoepfe').innerHTML=`<button id="fuqWeiter">Nächste Führung ▶</button>`;
  $('fuqWeiter').onclick=fuqRunde; $('fuqWeiter').focus();
  const vor=tl.H.filter(x=>x.item===0).at(-1), a=vor?vor.start:0, b=itemRange(1)[1];
  speedEl.value=FUQ_ZEITLUPE; updBpm(); schleife={a,b,runde:null}; fuq.s=schleife; jumpTo(a); setPlaying(true);
}
function fuqEnde(zurueck){
  if(!fuq) return; const q=fuq; fuq=null; if(schleife&&schleife===q.s) schleife=null;
  $('fuq').hidden=true; document.body.classList.remove('fuqAn','fquizVerdeckt','fuqVerdeckt');
  $('loopFig').checked=q.saved.loop; $('countIn').checked=q.saved.countIn; speedEl.value=q.saved.speed; updBpm(); $('cam').value=q.saved.cam;
  if(zurueck&&q.quelle){ setSource(q.quelle); setPlaying(false); absWieder(q.abs); }
}
/* Angekommen an der Stelle: Frage stellen */
setInterval(()=>{ if(fuq&&fuq.phase==='zeigen'&&stepTarget===null&&!playing&&beat>=fuq.stop-1e-3) fuqFrage(); },100);
$('fuqZu').onclick=()=>fuqEnde(true);
$('fuqBtn').onclick=()=>fuqStart();
for(const id of ['source','danceSel','randBtn']) $(id).addEventListener(id==='randBtn'?'click':'change',()=>fuqEnde(false),true);
$('learnBtn').addEventListener('click',()=>fuqEnde(false),true);
