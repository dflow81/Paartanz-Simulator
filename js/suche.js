/* ================= Suche =================
   Suchfeld unter „Was soll getanzt werden?“: findet Figuren und Folgen auch unter anderen Namen („Natural Turn“, „Fan“, „Cuddle“)
   und mit Tippfehlern (figurSuche in js/figurdaten.js, Zweitnamen in figuren/aliase.js). Pfeiltasten wählen, Enter spielt, Esc schließt. */
let sucheTreffer=[], sucheAktiv=0, sucheTimer=0;
function sucheZeigen(){
  const q=$('suche').value.trim(), box=$('sucheListe');
  if(!q){ box.hidden=true; sucheTreffer=[]; return; }
  sucheTreffer=figurSuche(q,{max:10}); sucheAktiv=0;
  box.innerHTML=sucheTreffer.length?sucheTreffer.map((t,i)=>`<button type="button" role="option" data-i="${i}" class="${i===0?'on':''}">${esc(t.name)}<small>${esc(t.tanz)}${t.art==='seq'?' · Folge':t.stufe?' · '+esc(STUFEN[t.stufe]||''):''}${t.auch?' · auch „'+esc(t.auch)+'“':''}</small></button>`).join('')
    :`<div class="leer">Nichts gefunden. Versuche eine andere Schreibweise oder den englischen Namen.</div>`;
  box.querySelectorAll('button').forEach(b=>b.onmousedown=e=>{ e.preventDefault(); sucheWaehlen(+b.dataset.i); });
  box.hidden=false;
}
function sucheWaehlen(i){
  const t=sucheTreffer[i]; if(!t) return;
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false);
  if(quelleStarten(t.key)) setPlaying(true);
  $('suche').value=''; $('sucheListe').hidden=true; sucheTreffer=[]; $('suche').blur();
}
$('suche').addEventListener('input',()=>{ clearTimeout(sucheTimer); sucheTimer=setTimeout(sucheZeigen,120); });
$('suche').addEventListener('keydown',e=>{
  const b=$('sucheListe').querySelectorAll('button');
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ if(!b.length) return; e.preventDefault(); sucheAktiv=(sucheAktiv+(e.key==='ArrowDown'?1:b.length-1))%b.length;
    b.forEach((x,i)=>x.classList.toggle('on',i===sucheAktiv)); b[sucheAktiv].scrollIntoView({block:'nearest'}); }
  else if(e.key==='Enter'){ e.preventDefault(); clearTimeout(sucheTimer); if(!sucheTreffer.length) sucheZeigen(); sucheWaehlen(sucheAktiv); }
  else if(e.key==='Escape'){ $('suche').value=''; $('sucheListe').hidden=true; }
  e.stopPropagation();   // Tastenkürzel der Wiedergabe (Leertaste usw.) nicht auslösen
});
$('suche').addEventListener('blur',()=>setTimeout(()=>{ $('sucheListe').hidden=true; },150));
$('suche').addEventListener('focus',()=>{ if($('suche').value.trim()) sucheZeigen();
  if(innerWidth<=700) setTimeout(()=>$('suche').scrollIntoView({block:'start'}),60); });   // Handy: Suchfeld oben im Menü, Platz für die Treffer
