/* ================= Lernmodus =================
   Die aktuelle Figur in fünf Stufen: erst nur die eigenen Schritte einzeln, dann allein in Zeitlupe, dann zu zweit bis zum vollen Tempo. */
const LERN=[
  {t:'Schritt für Schritt',x:'Du siehst nur deine eigenen Schritte. Drücke „Nächster Schritt“ und tanze jeden Schritt nach.',solo:true,step:true,sp:60},
  {t:'Allein in Zeitlupe',x:'Deine Schritte im Zusammenhang, ganz langsam. Die Figur wiederholt sich, tanze mit.',solo:true,sp:40},
  {t:'Zu zweit, langsam',x:'Jetzt mit Partner. Achte auf die Tanzhaltung und die Hinweise oben rechts.',sp:60},
  {t:'Fast im Tempo',x:'Dieselbe Figur, schon flüssiger.',sp:80},
  {t:'Im Tempo',x:'Volles Tempo. Klappt es mehrmals hintereinander, sitzt die Figur.',sp:100}];
let lern=null;
function lernShow(){
  const L=LERN[lern.stage], n=src?src.items.length:1, F=allFigs()[src.items[lern.item].fig];
  $('learnTitle').textContent='🎓 '+(F?figTitle(F):'Figur')+(n>1?` (Figur ${lern.item+1} von ${n})`:'');
  $('learnDots').innerHTML=LERN.map((s,i)=>`<span class="${i===lern.stage?'on':i<lern.stage?'done':''}">${i+1}</span>`).join('');
  $('learnText').innerHTML=`<b>Stufe ${lern.stage+1} von ${LERN.length}: ${L.t}</b> (${L.sp} % Tempo)<span class="lx"><br>${L.x}</span>`;
  $('learnH').classList.toggle('on',lern.role==='H'); $('learnD').classList.toggle('on',lern.role==='D');
  $('learnNextStep').hidden=!L.step; $('learnStep').hidden=!L.step; $('learnBack').disabled=lern.stage===0;
  $('learnNext').textContent=lern.stage<LERN.length-1?'Stufe weiter ▶':n>1?'Nächste Figur ▶':'✔ Fertig';
}
function lernApply(){
  const L=LERN[lern.stage], r=lern.role;
  lern.item=Math.min(lern.item,src.items.length-1);
  $('trainer').checked=false; $('loopFig').checked=true; $('countIn').checked=false; slow.clear(); document.querySelectorAll('#seqlist .turtle.on').forEach(e=>e.classList.remove('on'));
  $('show').value=L.solo?r:'HD'; $('show').onchange();
  $('prints').value='diagramm'; $('printWho').value=L.solo?r:'HD'; $('prints').onchange();
  speedEl.value=L.sp; updBpm();
  const rg=itemRange(lern.item); if(rg){ jumpTo(rg[0]); clearPrints(); curItem=lern.item; }
  setPlaying(!L.step); lernShow(); lernStandSpeichern();
}
/* o: {role, stage, item, quelle} – zum Beispiel aus dem gespeicherten Lernstand („Weiterüben“) oder aus dem Einstieg */
function lernStart(o={}){
  if(!tl||!src) return;
  if(lern) lernEnd();
  const k=o.quelle||$('source').value, q=k&&sourceFromKey(k);   // Schlüssel der Folge merken, wenn sie wirklich die gerade gespielte ist
  lern={role:o.role||look.role||'H',stage:Math.min(LERN.length-1,Math.max(0,o.stage|0)),item:o.item!==undefined?o.item:Math.max(0,curItem),
    quelle:q&&JSON.stringify(q.items)===JSON.stringify(src.items)?k:null,
    saved:{loop:$('loopFig').checked,trainer:$('trainer').checked,countIn:$('countIn').checked,show:$('show').value,speed:speedEl.value,prints:$('prints').value,who:$('printWho').value}};
  $('learn').hidden=false; document.body.classList.add('lernt'); $('learnBtn').textContent='🎓 Lernmodus beenden'; lernApply(); weiterZeigen();
}
function lernEnd(){
  if(!lern) return; const s=lern.saved; lern=null; $('learn').hidden=true; document.body.classList.remove('lernt'); $('learnBtn').textContent='🎓 Diese Figur lernen'; weiterZeigen();
  $('loopFig').checked=s.loop; $('trainer').checked=s.trainer; $('countIn').checked=s.countIn; $('show').value=s.show; $('show').onchange();
  $('prints').value=s.prints; $('printWho').value=s.who; $('prints').onchange(); speedEl.value=s.speed; updBpm();
}
$('learnBtn').onclick=()=>lern?lernEnd():lernStart();
$('learnEnd').onclick=lernEnd;
$('learnBack').onclick=()=>{ if(lern&&lern.stage>0){ lern.stage--; lern.zurueck=true; lernApply(); } };   // zurück: im Wiederholungsplan „noch nicht sicher“
$('learnNext').onclick=()=>{ if(!lern) return;
  if(lern.stage===LERN.length-1){ if(typeof wdhFigurFertig==='function') wdhFigurFertig(src.items[lern.item].fig,lern.role,!lern.zurueck); lern.zurueck=false; }   // Figur fertig: in den Wiederholungsplan
  if(lern.stage<LERN.length-1){ lern.stage++; lernApply(); }
  else if(src.items.length>1){ lern.item=(lern.item+1)%src.items.length; lern.stage=0; lernApply(); }
  else { lernStandSpeichern(true); lernEnd(); } };
$('learnNextStep').onclick=()=>$('stepbtn').onclick();
for(const r of 'HD') $('learn'+r).onclick=()=>{ if(!lern) return; lern.role=look.role=r; saveLook(); lernApply(); };
/* Anderer Tanz oder andere Folge gewählt: Lernmodus beenden */
for(const id of ['source','danceSel','randBtn']) $(id).addEventListener(id==='randBtn'?'click':'change',()=>lernEnd(),true);
/* In Stufe 1 den aktuellen Schritt groß anzeigen */
setInterval(()=>{ if(!lern||!LERN[lern.stage].step) return;
  $('learnStep').textContent=$('count').textContent+' · '+$(lern.role==='H'?'stepname':'damename').textContent; },150);

/* ================= Einstieg und Lernstand =================
   Einsteiger wählen Tanz und Rolle und stehen sofort am ersten Schritt (Stufe 1). Der Lernstand (Folge, Figur, Rolle, Stufe) wird
   im Browser gespeichert; „Weiterüben“ führt nach dem Neuladen genau dorthin zurück. Ungültige oder nicht mehr vorhandene Einträge
   werden verworfen, ohne den Start zu stören. */
const LERN_KEY='tanzsim_lernen';
const EINSTIEG=[{tanz:'Discofox',quelle:'seq:k_disco1'},{tanz:'Langsamer Walzer',quelle:'seq:k_walzer1'},
  // unter „Weitere Tänze“: jeweils die erste Kursfolge
  {tanz:'Cha-Cha-Cha',quelle:'seq:k_chacha1',mehr:1},{tanz:'Rumba',quelle:'seq:k_rumba1',mehr:1},{tanz:'Jive',quelle:'seq:k_jive1',mehr:1},
  {tanz:'Wiener Walzer',quelle:'seq:k_wwalzer1',mehr:1},{tanz:'Tango',quelle:'seq:k_tango1',mehr:1},{tanz:'Samba',quelle:'seq:k_samba_e',mehr:1},
  {tanz:'Salsa',quelle:'seq:k_salsa_e',mehr:1},{tanz:'Paso Doble',quelle:'seq:k_paso_e',mehr:1}];
/* Gespeicherten Lernstand lesen und prüfen; null, wenn keiner da ist oder er nicht mehr passt */
function lernStandLesen(){
  let s=null; try{ s=JSON.parse(localStorage.getItem(LERN_KEY)); }catch(e){ s=null; }
  if(!s||typeof s!=='object'||typeof s.quelle!=='string'||!/^(seq|fig):/.test(s.quelle)||(s.role!=='H'&&s.role!=='D')) return null;
  if(!Number.isInteger(s.stage)||s.stage<0||s.stage>=LERN.length||!Number.isInteger(s.item)||s.item<0) return null;
  const q=sourceFromKey(s.quelle); if(!q||!q.items||s.item>=q.items.length||!allFigs()[q.items[s.item].fig]) return null;
  return {...s,q};
}
function lernStandSpeichern(fertig){
  if(!lern||!lern.quelle) return;
  const it=src&&src.items[lern.item], F=it&&allFigs()[it.fig];
  try{ localStorage.setItem(LERN_KEY,JSON.stringify({v:1,quelle:lern.quelle,item:lern.item,stage:lern.stage,role:lern.role,fertig:!!fertig,figur:F?F.name:'',tanz:F?F.dance:'',zeit:Date.now()})); }catch(e){}
}
const lernStandText=s=>{ const F=allFigs()[s.q.items[s.item].fig];
  return `${F?F.dance+' – '+F.name:s.q.name} · ${s.role==='H'?'Herr':'Dame'} · ${s.fertig?'fertig geübt – noch einmal':'Stufe '+(s.stage+1)+' von '+LERN.length}`; };
/* Eine Folge oder Figur per Schlüssel spielen; der Tanzfilter wird bei Bedarf auf ihren Tanz gestellt */
function quelleStarten(key){
  const q=sourceFromKey(key); if(!q) return false;
  if(typeof fq!=='undefined'&&fq) fquizEnde(false);
  if(typeof lupe!=='undefined'&&lupe) lupeEnde(false); if(typeof fuq!=='undefined'&&fuq) fuqEnde(false);
  const F=allFigs()[q.items[0].fig];
  if(F&&!inDance(F.dance)){ $('danceSel').value=F.dance; if($('danceSel').value!==F.dance) $('danceSel').value=ALL; user.dance=curDance(); saveStore(); applyDance(false); }
  fillSource(key); setSource(q); remember(key); return true;
}
function weiterUeben(){
  const s=lernStandLesen(); if(!s){ weiterZeigen(); return false; }
  einstiegZu(); if(!quelleStarten(s.quelle)) return false;
  lernStart({quelle:s.quelle,role:s.role,stage:s.fertig?0:s.stage,item:s.fertig?0:s.item}); return true;
}
function einstiegLernen(tanz,role){
  const e=EINSTIEG.find(x=>x.tanz===tanz); if(!e) return;
  einstiegZu(); look.role=role; saveLook();
  if(quelleStarten(e.quelle)) lernStart({quelle:e.quelle,role,stage:0,item:0});
}
function weiterZeigen(){
  const s=lernStandLesen(), b=$('weiterBtn');
  b.hidden=!s||!!lern; if(s) { b.textContent='▶ Weiterüben'; b.title=lernStandText(s); }
  if(typeof wdhZeigen==='function') wdhZeigen();
  $('einstiegWeiter').innerHTML=s?`<button id="einstiegWeiterBtn">▶ Weiterüben: ${esc(lernStandText(s))}</button>`:'';
  if(s) $('einstiegWeiterBtn').onclick=weiterUeben;
}
function einstiegAuf(){
  if(lern) lernEnd();
  const figs=allFigs();
  const rollen=e=>['H','D'].map(r=>`<button data-tanz="${esc(e.tanz)}" data-role="${r}">${e.mehr?'':'Ich tanze '}${r==='H'?'Herr':'Dame'}</button>`).join('');
  const da=EINSTIEG.filter(e=>sourceFromKey(e.quelle));
  $('einstiegTaenze').innerHTML=da.filter(e=>!e.mehr).map(e=>{ const q=sourceFromKey(e.quelle);
    const namen=[...new Set(q.items.map(i=>figs[i.fig]&&figs[i.fig].name.replace(/\s*\(.*?\)/g,'')).filter(Boolean))].slice(0,4).join(', ');
    return `<div class="etanz"><b>${esc(e.tanz)}</b><small>${esc(namen)} …</small><div class="row">${rollen(e)}</div></div>`; }).join('')
    +(da.some(e=>e.mehr)?`<details class="emehr"><summary>Weitere Tänze (${da.filter(e=>e.mehr).length})</summary>`+da.filter(e=>e.mehr).map(e=>`<div class="emz"><b>${esc(e.tanz)}</b>${rollen(e)}</div>`).join('')+'</details>':'');
  $('einstiegTaenze').querySelectorAll('button').forEach(b=>b.onclick=()=>einstiegLernen(b.dataset.tanz,b.dataset.role));
  weiterZeigen(); fortschrittZeigen(); $('einstieg').hidden=false;
  const f=$('einstieg').querySelector('#einstiegWeiterBtn, #einstiegTaenze button'); if(f) f.focus();
}
/* Fortschritt je Tanz (aus dem Wiederholungsplan): gelernte und sichere Figuren der Kursfolgen. Eine Figur antippen = sie lernen. */
function fortschrittZeigen(){
  const box=$('einstiegFortschritt'); if(typeof wdhLesen!=='function'){ box.innerHTML=''; return; }
  const f=wdhFortschritt(wdhLesen()); if(!f.length){ box.innerHTML=''; return; }
  const kurz=n=>n.replace(/\s*\(.*?\)/g,'');
  box.innerHTML=`<details class="efort"><summary>📊 Dein Fortschritt</summary><small>✔ sicher (kommt erst in zwei Wochen oder später wieder) · ◐ gelernt · ○ noch offen. Antippen zum Üben.</small>`+
    f.map((t,i)=>`<details class="eft"${i?'':' open'}><summary><b>${esc(t.tanz)}</b> <span class="ebar"><i style="width:${Math.round(100*t.gelernt/Math.max(1,t.gesamt))}%"></i><i class="s" style="width:${Math.round(100*t.sicher/Math.max(1,t.gesamt))}%"></i></span> ${t.gelernt} von ${t.gesamt}</summary>`+
      `<small>${t.sicher} sicher${t.uebergaenge?` · ${t.uebergaenge} Übergänge geübt`:''}${t.faellig?` · ${t.faellig} heute fällig`:''}</small><div class="efig">`+
      t.figuren.map(x=>`<button data-fig="${esc(x.id)}" data-box="${x.box}" class="${x.box>=WDH_SICHER?'sicher':x.box>=0?'gelernt':'offen'}" title="${esc(x.name)}">${x.box>=WDH_SICHER?'✔':x.box>=0?'◐':'○'} ${esc(kurz(x.name))}</button>`).join('')+'</div></details>').join('')+'</details>';
  box.querySelectorAll('button[data-fig]').forEach(b=>b.onclick=()=>{ const k='fig:'+b.dataset.fig; einstiegZu();
    if(quelleStarten(k)) lernStart({quelle:k,role:look.role||'H',stage:+b.dataset.box>=0?2:0,item:0}); });   // schon gelernt: ab „Zu zweit, langsam“
}
function einstiegZu(){ $('einstieg').hidden=true; if(!look.einstieg){ look.einstieg=1; saveLook(); } }
$('einstiegBtn').onclick=einstiegAuf; $('weiterBtn').onclick=weiterUeben;
$('einstiegZu').onclick=$('einstiegNur').onclick=einstiegZu;
$('einstieg').addEventListener('keydown',e=>{ if(e.key==='Escape') einstiegZu(); });
$('einstieg').addEventListener('click',e=>{ if(e.target===$('einstieg')) einstiegZu(); });
{ // Start: ungültigen Lernstand still entfernen; neue Besucher (noch keine Einstellungen gespeichert, kein geteilter Link) sehen den Einstieg
  let roh=null; try{ roh=localStorage.getItem(LERN_KEY); }catch(e){}
  if(roh&&!lernStandLesen()){ try{ localStorage.removeItem(LERN_KEY); }catch(e){} }
  weiterZeigen();
  let neu=false; try{ neu=!localStorage.getItem('tanzsim_look')&&!roh; }catch(e){}
  if(neu&&!look.einstieg&&!sharedKey&&!location.hash) einstiegAuf();
}

/* ================= Als App installierbar, läuft danach auch ohne Internet ================= */
if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))) navigator.serviceWorker.register('sw.js').catch(()=>{});   // localhost: für tests/offline.mjs
if(navigator.serviceWorker) navigator.serviceWorker.ready.then(r=>setTimeout(()=>r.active&&r.active.postMessage('aufraeumen'),8000)).catch(()=>{});
