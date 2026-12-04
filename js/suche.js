/* ================= Suche =================
   Suchfeld unter „Was soll getanzt werden?“: findet Figuren und Folgen auch unter anderen Namen („Natural Turn“, „Fan“, „Cuddle“)
   und mit Tippfehlern (figurSuche in js/figurdaten.js, Zweitnamen in figuren/aliase.js). Ein Tanz als Treffer stellt den Tanzfilter um.
   Pfeiltasten wählen, Enter spielt, Esc schließt. Leeres Suchfeld: die zuletzt gewählten Treffer (localStorage „tanzsim_suche“). */
let sucheTreffer=[], sucheAktiv=0, sucheTimer=0, sucheVeraltet=false;   // veraltet: getippt, Liste noch nicht neu berechnet
const SUCHE_KEY='tanzsim_suche', SUCHE_MAX=6;
const sucheGueltig=t=>t&&typeof t.key==='string'&&(t.art==='tanz'?Object.values(allFigs()).some(F=>F.dance===t.name):!!sourceFromKey(t.key));
function sucheZuletzt(){ let l=[]; try{ l=JSON.parse(localStorage.getItem(SUCHE_KEY))||[]; }catch(e){} return Array.isArray(l)?l.filter(sucheGueltig).slice(0,SUCHE_MAX):[]; }
function sucheMerken(t){ const l=[{art:t.art,key:t.key,name:t.name,tanz:t.tanz,stufe:t.stufe||0},...sucheZuletzt().filter(x=>x.key!==t.key)].slice(0,SUCHE_MAX);
  try{ localStorage.setItem(SUCHE_KEY,JSON.stringify(l)); }catch(e){} }
const sucheZeile=(t,i)=>`<button type="button" role="option" data-i="${i}" class="${i===0?'on':''}">${t.art==='tanz'?'💃 ':''}${esc(t.name)}<small>${t.art==='tanz'?'Tanz – alle Figuren und Folgen zeigen':esc(t.tanz)+(t.art==='seq'?' · Folge':t.stufe?' · '+esc(STUFEN[t.stufe]||''):'')}${t.auch?' · auch „'+esc(t.auch)+'“':''}</small></button>`;
function sucheZeigen(){
  const q=$('suche').value.trim(), box=$('sucheListe'); sucheVeraltet=false;
  if(!q){ sucheTreffer=sucheZuletzt(); sucheAktiv=0;
    if(!sucheTreffer.length||document.activeElement!==$('suche')){ box.hidden=true; return; }
    box.innerHTML='<div class="leer">Zuletzt gewählt</div>'+sucheTreffer.map(sucheZeile).join(''); }
  else{ sucheTreffer=figurSuche(q,{max:10}); sucheAktiv=0;
    box.innerHTML=sucheTreffer.length?sucheTreffer.map(sucheZeile).join('')
      :`<div class="leer">Nichts gefunden. Versuche eine andere Schreibweise oder den englischen Namen.</div>`; }
  box.querySelectorAll('button').forEach(b=>b.onmousedown=e=>{ e.preventDefault(); sucheWaehlen(+b.dataset.i); });
  box.hidden=false;
}
function sucheWaehlen(i){
  const t=sucheTreffer[i]; if(!t) return;
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false);
  sucheMerken(t);
  if(t.art==='tanz'){ const d=$('danceSel'); d.value=t.name; if(d.value===t.name) d.dispatchEvent(new Event('change')); }   // wie eine Wahl im Tanzfilter
  else if(quelleStarten(t.key)) setPlaying(true);
  $('suche').value=''; $('sucheListe').hidden=true; sucheTreffer=[]; $('suche').blur();
}
$('suche').addEventListener('input',()=>{ clearTimeout(sucheTimer); sucheVeraltet=true; sucheTimer=setTimeout(sucheZeigen,120); });
$('suche').addEventListener('keydown',e=>{
  const b=$('sucheListe').querySelectorAll('button');
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ if(!b.length) return; e.preventDefault(); sucheAktiv=(sucheAktiv+(e.key==='ArrowDown'?1:b.length-1))%b.length;
    b.forEach((x,i)=>x.classList.toggle('on',i===sucheAktiv)); b[sucheAktiv].scrollIntoView({block:'nearest'}); }
  else if(e.key==='Enter'){ e.preventDefault(); clearTimeout(sucheTimer); if(sucheVeraltet||!sucheTreffer.length) sucheZeigen(); sucheWaehlen(sucheAktiv); }
  else if(e.key==='Escape'){ $('suche').value=''; $('sucheListe').hidden=true; }
  e.stopPropagation();   // Tastenkürzel der Wiedergabe (Leertaste usw.) nicht auslösen
});
$('suche').addEventListener('blur',()=>setTimeout(()=>{ if(document.activeElement!==$('suche')) $('sucheListe').hidden=true; },150));
$('suche').addEventListener('focus',()=>{ sucheZeigen();
  if(innerWidth<=700) setTimeout(()=>$('suche').scrollIntoView({block:'start'}),60); });   // Handy: Suchfeld oben im Menü, Platz für die Treffer
