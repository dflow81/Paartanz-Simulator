/* ================= Tanzfläche von oben =================
   Zeichnet die Wege aller Paare in der aktuellen Runde und markiert enge Begegnungen (Paarmitten näher als 90 cm, begegnungen() in
   js/figurdaten.js). Ein Klick auf eine Markierung – oder in der Liste – springt zu diesem Moment. Hilft, Folgen zu vergleichen und die
   Raumlenkung zu prüfen. */
const RAUM_FARBEN=['#4b8bff','#3fae6a','#e2a21c','#8a4fd0','#1fa3a3'];
let raumDaten=null;
function raumWege(){
  if(!tl) return null; const schritt=.5, wege=[], paare=[{tl,off:0}].concat(extra.filter(p=>p.on&&p.tl).map(p=>({tl:p.tl,off:p.off||0,next:p.next})));
  for(const q of paare){ const w=[];
    for(let t=0;t<tl.total;t+=schritt){ const lt=t+q.off, x=lt<q.tl.total||!q.next?q.tl:q.next, bt=x===q.tl?Math.min(lt,q.tl.total-1e-3):lt-q.tl.total;
      const e=evalPair(x,Math.max(0,bt)), h=e.H.feet, d=e.D.feet; w.push({t,p:[(h.L.p[0]+h.R.p[0]+d.L.p[0]+d.R.p[0])/4,(h.L.p[1]+h.R.p[1]+d.L.p[1]+d.R.p[1])/4]}); }
    wege.push(w); }
  return {wege,beg:begegnungen(wege)};
}
function raumZeigen(){
  raumDaten=raumWege(); if(!raumDaten) return;
  const c=$('raumBild'), g=c.getContext('2d'), W=c.width, H=c.height, rand=14, sk=Math.min((W-2*rand)/ROOM.w,(H-2*rand)/ROOM.d);
  const px=p=>[W/2+p[0]*sk,H/2+p[1]*sk]; raumDaten.px=px;
  g.fillStyle='#16181f'; g.fillRect(0,0,W,H); g.fillStyle='#5a4128'; g.fillRect(W/2-ROOM.w/2*sk,H/2-ROOM.d/2*sk,ROOM.w*sk,ROOM.d*sk);
  g.strokeStyle='#8a6a48'; g.lineWidth=1; g.strokeRect(W/2-ROOM.w/2*sk,H/2-ROOM.d/2*sk,ROOM.w*sk,ROOM.d*sk);
  raumDaten.wege.forEach((w,i)=>{ g.strokeStyle=RAUM_FARBEN[i%RAUM_FARBEN.length]; g.lineWidth=2; g.beginPath(); w.forEach((q,k)=>{ const [x,y]=px(q.p); k?g.lineTo(x,y):g.moveTo(x,y); }); g.stroke();
    const [x,y]=px(w[0].p); g.fillStyle=g.strokeStyle; g.beginPath(); g.arc(x,y,4,0,7); g.fill(); });
  for(const b of raumDaten.beg){ const [x,y]=px(b.p); g.strokeStyle='#ff5a4a'; g.lineWidth=2.5; g.beginPath(); g.arc(x,y,9,0,7); g.stroke(); }
  const n=raumDaten.wege.length;
  $('raumText').innerHTML=(n<2?'Mit mehreren Paaren (Einstellung „Paare“) werden enge Begegnungen markiert.'
    :raumDaten.beg.length?`<b>${raumDaten.beg.length} enge ${raumDaten.beg.length===1?'Begegnung':'Begegnungen'}</b> (Paarmitten näher als ${Math.round(BEGEGNUNG_ABSTAND*100)} cm) – antippen springt dorthin:`
    :'✔ Keine engen Begegnungen in dieser Runde.')
    +raumDaten.beg.map((b,i)=>`<button class="sec" data-b="${i}">Schlag ${Math.round(b.t*2)/2}: Paar ${b.a+1} und ${b.b+1}, ${Math.round(b.d*100)} cm</button>`).join('')
    +`<div class="einfo">Punkt = Start. Farben: ${raumDaten.wege.map((w,i)=>`<span style="color:${RAUM_FARBEN[i%RAUM_FARBEN.length]}">Paar ${i+1}</span>`).join(', ')}.</div>`;
  $('raumText').querySelectorAll('button[data-b]').forEach(b=>b.onclick=()=>raumSpringe(raumDaten.beg[+b.dataset.b]));
  $('raum').hidden=false;
}
function raumSpringe(b){ $('raum').hidden=true; setPlaying(false); jumpTo(Math.max(0,b.t-1)); stepTarget=b.t+.5; }   // kurz davor beginnen, bis zur engsten Stelle tanzen
$('raumBild').onclick=e=>{ if(!raumDaten) return; const c=$('raumBild'), r=c.getBoundingClientRect(), x=(e.clientX-r.left)*c.width/r.width, y=(e.clientY-r.top)*c.height/r.height;
  const b=raumDaten.beg.find(b=>{ const [bx,by]=raumDaten.px(b.p); return Math.hypot(bx-x,by-y)<14; }); if(b) raumSpringe(b); };
$('raumBtn').onclick=raumZeigen;
$('raumZu').onclick=()=>$('raum').hidden=true;
$('raum').addEventListener('click',e=>{ if(e.target===$('raum')) $('raum').hidden=true; });
$('raum').addEventListener('keydown',e=>{ if(e.key==='Escape') $('raum').hidden=true; });

/* ---------- Schrittgröße (SCHRITT_GROESSE in js/engine.js, platzBedarf in js/figurdaten.js) ---------- */
$('schrittGr').innerHTML=SCHRITT_STUFEN.map(x=>`<option value="${x.f}"${x.f===1?' selected':''}>${esc(x.name)}${x.f!==1?' · '+Math.round(x.f*100)+' %':''}</option>`).join('');
$('schrittGr').onchange=()=>{ SCHRITT_GROESSE=+$('schrittGr').value||1; $('schrittInfo').innerHTML=''; if(src){ const b=beat; setSource(src); jumpTo(Math.min(b,tl?tl.total-1e-3:0)); } };
const mZahl=x=>x.toFixed(1).replace('.',',');
function schrittVergleich(){
  if(!src||!tl) return; const alt=SCHRITT_GROESSE, figs=src.figs?{...allFigs(),...src.figs}:undefined, z=[];
  try{ for(const x of SCHRITT_STUFEN){ SCHRITT_GROESSE=x.f; const b=flatten(src,figs); z.push({x,p:platzBedarf(simulate(b,{H:startH(),noSteer:true}))}); } }
  finally{ SCHRITT_GROESSE=alt; }
  const n=z.find(e=>e.x.f===1).p;
  $('schrittInfo').innerHTML=`<table><tr><th>Schritte</th><th>Weg</th><th>Fläche</th><th>Abstand Herr–Dame</th></tr>`
    +z.map(e=>`<tr class="${e.x.f===alt?'on':''}"><td>${esc(e.x.name.replace(/\s*\(.*\)/,''))}</td><td>${mZahl(e.p.weg)} m${e.x.f!==1?` <small>(${e.p.weg>=n.weg?'+':''}${Math.round(100*(e.p.weg/n.weg-1))} %)</small>`:''}</td><td>${mZahl(e.p.breite)} × ${mZahl(e.p.tiefe)} m</td><td>${Math.round(e.p.abstand*100)} cm <small>(max. ${Math.round(e.p.abstandMax*100)})</small></td></tr>`).join('')
    +`</table><small>Ohne Lenkung an der Wand gerechnet: so viel Platz bräuchte die Folge auf einer freien Fläche.</small>`;
}
$('schrittVgl').onclick=schrittVergleich;
