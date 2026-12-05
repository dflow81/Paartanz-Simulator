/* ================= Liedteile: Tanzfolge auf ein Lied abstimmen =================
   Mit eigener Musik (Bereich „🎵 Musik“): beim Hören „📍 Teil hier“ drücken – Intro, Strophe, Refrain … werden auf den nächsten Schlag
   gelegt und je Musikdatei gespeichert (user.lieder). Zu jedem Teil lässt sich wählen, welche Figur der Folge dort beginnt: Läuft die
   Musik über den Teil, springt der Tanz an den Anfang dieser Figur. „▶“ springt zum Teil, zwei Takte vorher, und zählt laut ein.
   Rechnen: LIED_NAMEN, liedEinrasten, liedSprung, liedKreuzung in js/figurdaten.js. */
let liedKey=null, liedVorher=null, liedVz=null;
const liedTeile=()=>liedKey&&user.lieder&&user.lieder[liedKey]?user.lieder[liedKey]:[];
const liedEins=()=>liedKey&&user.liedEins&&user.liedEins[liedKey]!==undefined?user.liedEins[liedKey]:mOne?mOff:null;   // bekannte Takt-„1“ (getippt oder geschätzt)
const liedTakt=()=>tl?tl.H[0].meter:4;
const liedZeit=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function liedSpeichern(teile){ (user.lieder||(user.lieder={}))[liedKey]=teile.sort((a,b)=>a.t-b.t); if(!teile.length) delete user.lieder[liedKey]; saveStore(); liedZeigen(); }
function liedZeigen(){
  $('lied').hidden=!hasMusic(); if(!hasMusic()) return;
  const teile=liedTeile(), items=src?src.items:[], figs=allFigs();
  const opt=t=>`<option value="">Folge läuft weiter</option>`+items.map((it,i)=>`<option value="${i}"${t.item===i&&it.fig===t.fig?' selected':''}>${i+1}. ${esc((figs[it.fig]?figs[it.fig].name:it.fig).replace(/\s*\(.*?\)/g,'').slice(0,34))}</option>`).join('');
  $('liedListe').innerHTML=teile.length?teile.map((t,k)=>`<div class="liedZeile" data-k="${k}"><input class="liedName" value="${esc(t.name)}" list="liedNamen" aria-label="Name des Liedteils"><span class="liedT">${liedZeit(t.t)}</span>`
    +`<select class="liedFig" title="Welche Figur beginnt hier?">${opt(t)}</select><button class="mini liedGo" title="Hierher springen, zwei Takte vorher einzählen">▶</button><button class="mini del liedWeg" title="Liedteil löschen">✕</button></div>`).join('')
    :'<div class="info">Noch keine Liedteile. Musik abspielen und bei jedem neuen Teil (Intro, Strophe, Refrain …) „📍 Teil hier“ drücken.</div>';
  const e=liedEins(); $('liedEinsInfo').textContent=e===null?'Tipp: Mit „Hier ist die 1“ (oben) rasten die Teile auf den Taktanfang – wichtig bei Liedern mit Auftakt.'
    :`Teile rasten auf den Taktanfang (eine „1“ bei ${liedZeit(e)},${String(Math.floor(e%1*10))} s${user.liedEins&&user.liedEins[liedKey]!==undefined?', getippt':', geschätzt'}).`;
  $('liedListe').querySelectorAll('.liedZeile').forEach(z=>{ const k=+z.dataset.k, t=liedTeile()[k];
    z.querySelector('.liedName').onchange=e=>{ t.name=e.target.value.trim()||t.name; liedSpeichern(liedTeile()); };
    z.querySelector('.liedFig').onchange=e=>{ const v=e.target.value; t.item=v===''?null:+v; t.fig=v===''?null:items[+v].fig; liedSpeichern(liedTeile()); };
    z.querySelector('.liedGo').onclick=()=>liedSpringe(t);
    z.querySelector('.liedWeg').onclick=()=>liedSpeichern(liedTeile().filter(x=>x!==t)); });
}
function liedMarkieren(){
  if(!hasMusic()) return; const teile=liedTeile().slice();
  const t=liedEinrasten(Math.max(0,music.currentTime-.12),mOff,mBpm,liedEins(),liedTakt());   // kleine Reaktionszeit abziehen, dann auf den Schlag (mit „1“: Taktanfang) legen
  if(teile.some(x=>Math.abs(x.t-t)<.5)) return flash($('liedMark'),'Hier ist schon ein Liedteil');
  const davor=teile.filter(x=>x.t<t).length; teile.push({name:LIED_NAMEN[Math.min(davor,LIED_NAMEN.length-1)],t,item:null,fig:null});
  liedSpeichern(teile);
}
/* Passt die gewählte Figur noch zur geladenen Folge? */
const liedItem=t=>t.item!==null&&src&&src.items[t.item]&&src.items[t.item].fig===t.fig?t.item:null;
function liedSpringe(t){
  if(!hasMusic()||!tl) return; const db=danceBpm()||src.bpm, m=tl.H[0].meter, i=liedItem(t);
  const z=liedSprung(t,i===null?null:itemRange(i)[0],m,db);
  music.currentTime=z.musik; liedVorher=z.musik;
  if(z.beat!==null){ jumpTo(Math.max(0,z.beat)); beat=z.beat; lastBeatIdx=-99; clearPrints(); }
  liedVz={bis:z.beat===null?beat+z.vorlauf:z.beat+z.vorlauf,start:z.beat===null?beat:z.beat,m,vorlauf:z.vorlauf,letzter:null};
  setPlaying(true); liedZaehlen();
}
/* Laut einzählen, solange der Vorlauf läuft */
function liedZaehlen(){
  if(!liedVz) return; if(!playing||beat>=liedVz.bis-.05){ liedVz=null; return; }
  const bi=Math.floor(beat-liedVz.start+1e-6); if(bi!==liedVz.letzter&&bi>=0){ liedVz.letzter=bi; say(ZAHL[String(liedZahl(liedVz.vorlauf,bi,liedVz.m))]||'',1.5); }
  requestAnimationFrame(liedZaehlen);
}
/* Läuft die Musik über einen Liedteil mit Figur: Tanz an den Anfang dieser Figur */
const liedFrei=()=>!schleife&&!$('loopFig').checked&&!(typeof lern!=='undefined'&&lern)&&!(typeof ans!=='undefined'&&ans)&&!(typeof fq!=='undefined'&&fq)
  &&!(typeof fuq!=='undefined'&&fuq)&&!(typeof lupe!=='undefined'&&lupe)&&!(typeof fue!=='undefined'&&fue);
setInterval(()=>{
  if(!hasMusic()||music.paused||!tl){ liedVorher=null; return; }
  const jetzt=music.currentTime, t=liedVorher===null?null:liedKreuzung(liedTeile(),liedVorher,jetzt); liedVorher=jetzt;
  const i=t&&liedItem(t); if(i===null||i===undefined||!liedFrei()) return;
  const r=itemRange(i), ziel=r[0]+(jetzt-t.t)*(danceBpm()||src.bpm)/60;
  if(Math.abs(beat-ziel)>.25){ jumpTo(ziel); lastBeatIdx=-99; clearPrints(); }
},50);
$('musicFile').addEventListener('change',e=>{ const f=e.target.files[0]; if(f){ liedKey=f.name+'|'+f.size; liedVorher=null; setTimeout(liedZeigen,0); } },true);   // vor app.js, das die Auswahl leert
$('musicOff').addEventListener('click',()=>{ liedKey=null; liedVz=null; setTimeout(liedZeigen,0); });
$('source').addEventListener('change',()=>setTimeout(liedZeigen,0));
$('liedMark').onclick=liedMarkieren;
/* „Hier ist die 1“ (js/app.js) mit Musik: die „1“ für dieses Lied merken und die Liedteile auf den nächsten Taktanfang legen */
$('oneBtn').addEventListener('click',()=>{ if(!hasMusic()||!liedKey) return; (user.liedEins||(user.liedEins={}))[liedKey]=mOff;
  const teile=liedTeile().map(x=>({...x,t:liedEinrasten(x.t,mOff,mBpm,mOff,liedTakt())}));
  if(teile.length) liedSpeichern(teile.filter((x,i)=>!teile.some((y,j)=>j<i&&Math.abs(y.t-x.t)<.5))); else { saveStore(); liedZeigen(); } });
liedZeigen();
