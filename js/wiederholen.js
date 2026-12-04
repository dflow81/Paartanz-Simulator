/* ================= Wiederholungsplan =================
   Was im Lernmodus bis zur letzten Stufe geübt wurde (je Figur und Rolle) und jeder im Anschluss-Trainer geübte Übergang kommt
   nach 1, 3, 7, 14, 30, 60 Tagen wieder (Logik: wdhEintragen usw. in js/figurdaten.js).
   „🔁 Wiederholen“ neben „Tanzen lernen“ zeigt, wie viel heute fällig ist, und öffnet die Liste im Lern-Dialog.
   Eine Figur wiederholen: Lernmodus ab Stufe 3 („Zu zweit, langsam“). Musste man eine Stufe zurück, kommt sie morgen wieder.
   Einen Übergang wiederholen: Anschluss-Trainer; eine falsche Wahl setzt den Abstand zurück. */
const WDH_KEY='tanzsim_wdh';
function wdhLesen(){ let p=null; try{ p=JSON.parse(localStorage.getItem(WDH_KEY)); }catch(e){} return wdhPruefen(p&&p.e); }
function wdhSchreiben(plan){ try{ localStorage.setItem(WDH_KEY,JSON.stringify({v:1,e:plan})); }catch(e){} wdhZeigen(); }
function wdhErgebnis(daten,ok){ const p=wdhLesen(); wdhEintragen(p,daten,ok); wdhSchreiben(p); }
/* Aufrufe aus dem Lernmodus und dem Anschluss-Trainer */
function wdhFigurFertig(fig,role,ok){ if(allFigs()[fig]) wdhErgebnis({art:'fig',fig,role},ok); }
function wdhUebergangFertig(a,b,ok){ const f=allFigs(); if(f[a]&&f[b]) wdhErgebnis({art:'ueb',a,b},ok); }

const wdhName=e=>{ const f=allFigs();
  return e.art==='fig'?`${f[e.fig].dance} – ${f[e.fig].name} · ${e.role==='H'?'Herr':'Dame'}`:`${f[e.a].dance}: ${f[e.a].name} → ${f[e.b].name}`; };
const wdhDatum=t=>{ const tage=Math.round((wdhTag(t)-wdhTag(Date.now()))/864e5);
  return tage===1?'morgen':tage===2?'übermorgen':tage<7?`in ${tage} Tagen`:new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'long'}); };
function wdhZeigen(){
  const p=wdhLesen(), f=wdhFaellig(p), b=$('wdhBtn');
  b.hidden=!f.length||!!lern; b.textContent=`🔁 Wiederholen (${f.length})`;
  b.title=f.length?'Heute fällig: '+f.slice(0,5).map(wdhName).join('; ')+(f.length>5?' …':''):'';
  const n=wdhNaechster(p), box=$('einstiegWdh');
  if(!Object.keys(p).length){ box.innerHTML=''; return; }
  box.innerHTML=`<div class="ewdh"><b>🔁 Wiederholen</b>`+(f.length
    ?`<small>Heute fällig – was du gelernt hast, kommt in wachsenden Abständen wieder.</small>`+f.slice(0,8).map((e,i)=>`<button data-w="${i}">${e.art==='fig'?'🎓':'⇄'} ${esc(wdhName(e))}</button>`).join('')+(f.length>8?`<small>… und ${f.length-8} weitere</small>`:'')
    :`<small>Heute ist nichts fällig.${n?' Nächste Wiederholung '+wdhDatum(n)+'.':''}</small>`)+'</div>';
  box.querySelectorAll('button[data-w]').forEach(x=>x.onclick=()=>wdhStarten(f[+x.dataset.w]));
}
function wdhStarten(e){
  einstiegZu(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false);
  if(e.art==='fig'){ const k='fig:'+e.fig; if(quelleStarten(k)) lernStart({quelle:k,role:e.role,stage:2,item:0}); return; }
  anschlussFuer(e.a,e.b,'Wiederholen');
}
$('wdhBtn').onclick=()=>{ einstiegAuf(); const b=$('einstiegWdh').querySelector('button'); if(b) b.focus(); };
wdhZeigen();
setInterval(()=>{ if(!document.hidden) wdhZeigen(); },60000);   // über Mitternacht: neu Fälliges erscheint ohne Neuladen
