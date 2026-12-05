/* ================= Anschluss-Trainer =================
   Hilft an der Stelle, an der man beim freien Tanzen hängen bleibt: Die Figur klappt, aber welche passt danach, und wie fühlt
   sich der Übergang an? Aufruf über „⇄“ im Ablauf (Übergang von der vorigen zur angeklickten Figur).
   1. Zeigen:  die erste Figur wird getanzt, am Ende hält der Simulator an.
   2. Wählen:  drei Anschlüsse zum Antippen (anschlussWahl in js/figurdaten.js). Im Discofox passen alle drei (der aus der Folge,
               möglichst einer ohne und einer mit Haltungswechsel); in Tänzen, in denen ein Anschluss am Fuß (Walzer) oder an der Haltung
               (Fächer, Seitenposition) scheitern kann, passen zwei und einer nicht – eine falsche Wahl wird erklärt und gesperrt, dann noch einmal wählen.
               Danach die Erklärung über freien Fuß und Haltung.
   3. Üben:    die letzten Schritte der ersten und die ersten Schritte der gewählten Figur in Schleife, ab 60 % Tempo,
               jede Runde etwas schneller bis zum vollen Tempo.
   Beim Beenden kehrt die Wiedergabe zur ursprünglichen Folge zurück, an den Anfang der zweiten Figur. */
let ans=null;
const ANS_SCHRITTE=3, ANS_TEMPO=60;
const ansFig=id=>allFigs()[id];
function anschlussStart(i){
  if(!src||!tl||i<1||!src.items[i]||!src.items[i-1]) return false;
  const w=anschlussWahl(src.items[i-1].fig,src.items[i].fig); if(!w) return false;
  if(typeof fq!=='undefined'&&fq) fquizEnde(false);
  if(typeof lupe!=='undefined'&&lupe) lupeEnde(false); if(typeof fuq!=='undefined'&&fuq) fuqEnde(false);
  if(typeof lernEnd==='function') lernEnd(); if(typeof proEnd==='function'&&typeof pro!=='undefined'&&pro) proEnd();
  ans={w,phase:'zeigen',wahl:null,quelle:src,abs:absMerken(),item:i,spielte:playing,
    saved:{loop:$('loopFig').checked,trainer:$('trainer').checked,countIn:$('countIn').checked,speed:speedEl.value}};
  $('loopFig').checked=false; $('trainer').checked=false; $('countIn').checked=false;
  document.body.classList.add('anschluss'); $('anschluss').hidden=false;
  ansZeigen(); return true;
}
/* Einen Übergang A → B direkt im Trainer öffnen (Wiederholungsplan, Übungsaufgabe per Link); stellt bei Bedarf den Tanzfilter um */
function anschlussFuer(a,b,titel){
  const f=allFigs(); if(!f[a]||!f[b]) return false;
  if(!inDance(f[a].dance)){ $('danceSel').value=f[a].dance; if($('danceSel').value!==f[a].dance) $('danceSel').value=ALL; user.dance=curDance(); saveStore(); applyDance(false); }
  setSource({name:`${titel}: ${f[a].name} → ${f[b].name}`,bpm:f[a].bpm||120,items:[{fig:a,rep:1},{fig:b,rep:1}],einmal:true});
  return anschlussStart(1);
}
/* Folge aus den zwei Figuren des Übergangs spielen */
function ansQuelle(idB){ setSource({name:`Übergang: ${ans.w.nameA} → ${ansFig(idB).name}`,bpm:ans.quelle.bpm,items:[{fig:ans.w.A,rep:1},{fig:idB,rep:1}],einmal:true}); }   // einmal: nur der Übergang zählt, kein Hinweis zum Neubeginn
function ansZeigen(){
  ans.phase='zeigen'; ans.versucht=new Set(); ans.fehler=0; ansQuelle(ans.w.B); speedEl.value=80; updBpm();
  const r=itemRange(0); jumpTo(r[0]); setPlaying(false); stepTarget=r[1];   // bis zum Ende der ersten Figur, dann anhalten
  ansBox(`<b>1. Schau dir „${esc(ans.w.nameA)}“ an.</b><br>Am Ende hält der Simulator an – dann wählst du, wie es weitergeht.`,
    `<button id="ansSkip" class="sec">Gleich wählen ⏭</button>`);
  $('ansSkip').onclick=()=>{ stepTarget=null; jumpTo(itemRange(0)[1]); ansFrage(); };
}
function ansFrage(){
  ans.phase='frage'; stepTarget=null; setPlaying(false);
  const frage=ans.w.frage?`Zwei davon passen, einer nicht. Welcher Anschluss passt? Achte auf ${ans.w.frageArt==='haltung'?'die Haltung am Ende der Figur':'den freien Fuß'}.`:'Tippe einen Anschluss an. Achte auf den freien Fuß und die Haltung.';
  ansBox(`<b>2. Wie geht es nach „${esc(ans.w.nameA)}“ weiter?</b><br>${frage}`,
    ans.w.optionen.map((o,k)=>`<button class="ansOpt${ans.versucht&&ans.versucht.has(k)?' aus':''}" data-k="${k}"${ans.versucht&&ans.versucht.has(k)?' disabled':''}>${esc(o.name)}${o.ausFolge?' <small>(aus deiner Folge)</small>':''}</button>`).join(''));
  document.querySelectorAll('#anschluss .ansOpt').forEach(b=>b.onclick=()=>ansErklaeren(+b.dataset.k));
}
function ansErklaeren(k){
  const w=ans.w, o=w.optionen[k];
  if(o.falsch){   // falsche Wahl: Grund nennen, noch einmal wählen lassen
    (ans.versucht||(ans.versucht=new Set())).add(k); ans.fehler=(ans.fehler||0)+1;
    ansBox(`<div class="ansNicht"><b>✖ „${esc(o.name)}“ passt hier nicht.</b> ${esc(o.text.replace(/^passt nicht: /,''))}</div>${esc(w.lage)}<br><small>${esc(w.regel)}</small>`,
      `<button id="ansNochmal">◀ Noch einmal wählen</button>`);
    $('ansNochmal').onclick=ansFrage; return;
  }
  ans.phase='erklaert'; ans.wahl=o;
  const li=w.optionen.map(x=>`<li class="${x===o?'gew':''}${x.falsch?' falsch':''}">${x.falsch?'✖ ':''}<b>${esc(x.name)}</b>${x.ausFolge?' (aus deiner Folge)':''}: ${esc(x.text)}</li>`).join('');
  const nicht=w.nicht&&!w.frage?`<div class="ansNicht">✖ Nicht möglich wäre zum Beispiel „${esc(w.nicht.name)}“: ${esc(w.nicht.grund)}.</div>`:'';
  const tanz=w.alleFuss?`<div class="ansHinweis">In diesem Tanz endet jede Figur so, dass der Fuß passt – entscheidend ist die Haltung.</div>`:'';
  const kopf=w.frage?(ans.fehler?'✔ Jetzt passt es.':'✔ Richtig!'):'✔ Alle drei passen.';
  ansBox(`<b>${kopf}</b> ${esc(w.lage)}<br><small>${esc(w.regel)} Hier gibt es ${w.anzahl} mögliche Anschlüsse.</small><ul>${li}</ul>${nicht}${tanz}`,
    `<button id="ansUeben">▶ Übergang zu „${esc(ans.wahl.name)}“ üben</button><button id="ansAndere" class="sec">◀ Andere Wahl</button>`);
  $('ansUeben').onclick=ansUeben; $('ansAndere').onclick=ansFrage;
}
/* Bereich: die letzten Schritte der ersten und die ersten Schritte der zweiten Figur (ohne Pausen) */
function ansBereich(){
  const a=tl.H.filter(s=>s.item===0&&s.kind!=='halt'), b=tl.H.filter(s=>s.item===1&&s.kind!=='halt');
  if(!a.length||!b.length) return [0,tl.total];
  const s0=a[Math.max(0,a.length-ANS_SCHRITTE)], s1=b[Math.min(ANS_SCHRITTE,b.length)-1];
  return [s0.start,s1.start+s1.d];
}
function ansUeben(){
  ans.phase='ueben'; ansQuelle(ans.wahl.id); const [a,b]=ansBereich(); ans.runde=1;
  speedEl.value=ANS_TEMPO; updBpm();
  schleife={a,b,runde:()=>{ ans.runde++; if(+speedEl.value<100){ speedEl.value=Math.min(100,+speedEl.value+10); updBpm(); } ansUebenText(); }};
  jumpTo(a); clearPrints(); setPlaying(true); ansUebenText();
}
function ansUebenText(){
  if(!ans||ans.phase!=='ueben') return;
  ansBox(`<b>3. Übergang üben:</b> letzte Schritte von „${esc(ans.w.nameA)}“ → erste Schritte von „${esc(ans.wahl.name)}“.<br>Runde ${ans.runde} · ${speedEl.value} % Tempo${+speedEl.value<100?' – jede Runde etwas schneller':' – volles Tempo'}.<br><small>${esc(ans.wahl.text)}</small>`,
    `<button id="ansLangsam" class="sec">− Tempo</button><button id="ansPause" class="sec">${playing?'⏸ Pause':'▶ Weiter'}</button><button id="ansAndere2" class="sec">Anderer Anschluss</button><button id="ansFertig">✔ Fertig</button>`);
  $('ansLangsam').onclick=()=>{ speedEl.value=Math.max(20,+speedEl.value-10); updBpm(); ansUebenText(); };
  $('ansPause').onclick=()=>{ setPlaying(!playing); ansUebenText(); };
  $('ansAndere2').onclick=()=>{ schleife=null; ansFrage(); };
  $('ansFertig').onclick=()=>{ if(typeof wdhUebergangFertig==='function') wdhUebergangFertig(ans.w.A,ans.wahl.id,!ans.fehler); anschlussEnde(true); };   // geübt: in den Wiederholungsplan
}
function ansBox(text,knoepfe){
  $('ansTitel').textContent=`⇄ Anschluss: ${ans.w.nameA} → ${ans.wahl?ans.wahl.name:'?'}`;
  $('ansText').innerHTML=text; $('ansKnoepfe').innerHTML=knoepfe;
}
/* zurueck=true: zur ursprünglichen Folge zurückkehren (an den Anfang der zweiten Figur); false: der Nutzer hat etwas anderes gewählt */
function anschlussEnde(zurueck){
  if(!ans) return; const a=ans; ans=null; schleife=null; stepTarget=null;
  $('anschluss').hidden=true; document.body.classList.remove('anschluss');
  $('loopFig').checked=a.saved.loop; $('trainer').checked=a.saved.trainer; $('countIn').checked=a.saved.countIn; speedEl.value=a.saved.speed; updBpm();
  if(zurueck){ setSource(a.quelle); const r=itemRange(a.item); if(r) jumpTo(r[0]); setPlaying(false); absWieder(a.abs); }
}
$('ansZu').onclick=()=>anschlussEnde(true);
/* Anderer Tanz oder andere Folge gewählt, Lernmodus gestartet: Trainer beenden, ohne die alte Folge zurückzuholen */
for(const id of ['source','danceSel','randBtn']) $(id).addEventListener(id==='randBtn'?'click':'change',()=>anschlussEnde(false),true);
$('learnBtn').addEventListener('click',()=>anschlussEnde(false),true);
/* Phase 1: nach dem Ende der ersten Figur zur Wahl wechseln */
setInterval(()=>{ if(ans&&ans.phase==='zeigen'&&stepTarget===null) ansFrage(); },150);
