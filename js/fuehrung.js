/* ================= Führung in Zeitlupe =================
   Die aktuelle Figur (mit dem letzten Schritt davor) läuft langsam in Schleife. Drei Spuren zeigen, wann der Herr führt (Hand heben,
   Haltung wechseln), wann die Dame ihr Gewicht verlagert und wann sie dreht; ein Zeiger läuft mit, darunter steht, was gerade passiert.
   Daten: fuehrungDaten() in js/figurdaten.js. */
let fue=null;
const FUE_TEMPO=40;
function fuehrungStart(){
  if(!tl||curItem<0) return false;
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false); if(typeof lupe!=='undefined'&&lupe) lupeEnde(false); if(typeof fuq!=='undefined'&&fuq) fuqEnde(false);
  const r=itemRange(curItem); if(!r) return false;
  const vor=tl.H.filter(x=>x.start<r[0]-1e-6).at(-1), a=vor?vor.start:r[0], b=r[1];
  fue={a,b,item:curItem,abs:absMerken(),saved:{speed:speedEl.value,loop:$('loopFig').checked}};
  $('loopFig').checked=false; speedEl.value=FUE_TEMPO; updBpm();
  fue.s=schleife={a,b,runde:null}; jumpTo(a); setPlaying(true);
  const d=fuehrungDaten(tl.H,tl.D,a,b), pr=x=>(100*(Math.min(b,Math.max(a,x))-a)/(b-a)).toFixed(2)+'%', w=(x,y)=>`left:${pr(x)};width:calc(${pr(y)} - ${pr(x)})`;
  fue.d=d;
  const F=allFigs()[src.items[curItem].fig];
  $('fueTitel').textContent='🎯 Führung in Zeitlupe · '+(F?F.name.replace(/\s*\(.*?\)/g,''):'');
  const spur=(name,cls,l,txt)=>`<div class="fuReihe"><i>${name}</i><div>${l.map(x=>`<span class="${cls}" style="${w(x.a,x.b)}" title="${esc(txt(x))}">${esc(txt(x))}</span>`).join('')||'<em>–</em>'}</div></div>`;
  $('fueSpuren').innerHTML=spur('Herr','fuH',d.herr,x=>x.text)+spur('Gewicht','fuG',d.gewicht,x=>'auf '+(x.fuss==='L'?'links':'rechts'))+spur('Drehung','fuD',d.drehung,x=>Math.abs(x.grad)+'° '+(x.grad>0?'links':'rechts'))
    +`<div class="fuZeiger" id="fueZeiger"></div>`;
  $('fuehrung').hidden=false; document.body.classList.add('fuehrungAn'); fuehrungStand(); return true;
}
function fuehrungStand(){
  if(!fue) return; if(schleife!==fue.s){ fuehrungEnde(false); return; }
  const t=beat, x=(100*(Math.min(fue.b,Math.max(fue.a,t))-fue.a)/(fue.b-fue.a)).toFixed(2)+'%'; $('fueZeiger').style.left=`calc(56px + (100% - 56px) * ${parseFloat(x)/100})`;
  const in_=l=>l.filter(e=>t>=e.a&&t<e.b), j=[...in_(fue.d.herr).map(e=>e.text),...in_(fue.d.gewicht).map(e=>'Dame verlagert das Gewicht auf '+(e.fuss==='L'?'links':'rechts')),
    ...in_(fue.d.drehung).map(e=>'Dame dreht '+(e.grad>0?'links':'rechts'))];
  $('fueJetzt').textContent=j.length?'Jetzt: '+j.join(' · '):'Jetzt: –';
}
function fuehrungEnde(zurueck=true){
  if(!fue) return; const f=fue; fue=null; if(schleife===f.s) schleife=null;
  $('fuehrung').hidden=true; document.body.classList.remove('fuehrungAn');
  speedEl.value=f.saved.speed; updBpm(); $('loopFig').checked=f.saved.loop; if(zurueck){ setPlaying(false); absWieder(f.abs); }
}
setInterval(fuehrungStand,100);
$('fueBtn').onclick=()=>{ if(!fuehrungStart()) flash($('fueBtn'),'Erst eine Figur abspielen'); };
$('fueZu').onclick=()=>fuehrungEnde(true);
