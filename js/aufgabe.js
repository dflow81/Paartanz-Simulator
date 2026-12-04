/* ================= Übungsaufgaben per Link =================
   Lehrer oder Tanzpartner schicken einen Link mit einer bestimmten Übung:
   – Lernmodus: Figur oder Folge, ab welcher Figur und Stufe, auf Wunsch für eine Rolle (🔗 in der Lernleiste)
   – Übergang: zwei Figuren im Anschluss-Trainer (🔗 in der Trainer-Box)
   Dazu ein kurzer Hinweis in eigenen Worten. Wer den Link öffnet, sieht die Aufgabe und startet sie mit einem Klick.
   Linkformat: …tanzsimulator.html#aufgabe=<Base64 von JSON>
     {v:1, t:'lern', k:'seq:k_disco1'|'fig:b_w_box' (eingebaut) oder e:{n,b,i,f} (eigene Folge/Figuren, wie „#folge=“), i, s, r, h}
     {v:1, t:'ueb', a, b, f:{eigene Figuren}, h}
   Eigene Figuren reisen im Link mit und werden wie ein Import geprüft. */
const AUFGABE_HINWEIS_MAX=300;
/* ---------- Link erzeugen ---------- */
function aufgabeLink(d){ return SHARE_BASE+'#aufgabe='+b64e(JSON.stringify({v:1,...d})); }
const eigeneFiguren=ids=>{ const f={}; for(const k of ids) if(user.figures[k]) f[k]=user.figures[k]; return f; };
/* Die gerade im Lernmodus geübte Quelle: als Schlüssel, wenn sie eingebaut und unverändert ist, sonst eingebettet */
function aufgabeQuelle(){
  const k=lern&&lern.quelle, [t,id]=(k||'').split(':');
  if(t==='fig'&&BUILTIN[id]) return {k};
  if(t==='seq'&&DEFAULT_SEQS[id]&&user.seqs[id]&&JSON.stringify(user.seqs[id].items)===JSON.stringify(DEFAULT_SEQS[id].items)) return {k};
  if(src.items.length===1&&BUILTIN[src.items[0].fig]&&(src.items[0].rep||1)===1) return {k:'fig:'+src.items[0].fig};
  return {e:{n:src.name,b:src.bpm,i:src.items.map(it=>[it.fig,it.rep||1]),f:eigeneFiguren(src.items.map(it=>it.fig))}};
}
async function aufgabeTeilen(daten,knopf){
  const h=prompt('Hinweis zur Aufgabe (optional), z. B. „Achte auf den Rückschritt“:','');
  if(h===null) return;   // abgebrochen
  const url=aufgabeLink({...daten,...(h.trim()?{h:h.trim().slice(0,AUFGABE_HINWEIS_MAX)}:{})});
  aufgabeTeilen.zuletzt=url; linkZeigen(url,'Übungsaufgabe teilen',knopf);
}
/* ---------- Teilen-Fenster: Link kopieren, als QR-Code zeigen und speichern, auf dem Handy direkt teilen ----------
   Für Übungsaufgaben und Tanzfolgen. Der QR-Code entsteht im Browser (js/qr.js), ohne fremden Dienst. */
async function linkZeigen(url,titel,knopf){
  let kopiert=false; try{ await navigator.clipboard.writeText(url); kopiert=true; if(knopf) flash(knopf,'✔'); }catch(e){}
  const svg=typeof qrSvg==='function'?qrSvg(url,3):null;
  $('linkTitel').textContent='🔗 '+titel;
  $('linkText').innerHTML=(kopiert?'<div class="einfo">✔ Der Link ist kopiert – füge ihn in eine Nachricht oder E-Mail ein.</div>':'<div class="einfo">Kopiere den Link und schicke ihn weiter.</div>')
    +(svg?`<div class="qrbild">${svg}</div><div class="einfo">Oder den QR-Code mit dem Handy scannen – zum Beispiel vom Bildschirm oder ausgedruckt im Kurs.</div>`
      :'<div class="einfo">Für einen QR-Code ist dieser Link zu lang (zu viele eigene Figuren darin).</div>')
    +`<input id="linkFeld" readonly value="${esc(url)}">`;
  $('linkKnoepfe').innerHTML=`<button id="linkKopieren">📋 Kopieren</button>`+(navigator.share?'<button id="linkTeilenApp">📤 Teilen …</button>':'')
    +(svg?'<button id="linkQr" class="sec">⬇ QR-Code als Bild</button>':'')+'<button id="linkOk" class="sec">Schließen</button>';
  $('linkFeld').onfocus=()=>$('linkFeld').select();
  $('linkKopieren').onclick=async()=>{ try{ await navigator.clipboard.writeText(url); flash($('linkKopieren'),'✔ Kopiert'); }catch(e){ $('linkFeld').focus(); document.execCommand&&document.execCommand('copy'); } };
  if(navigator.share) $('linkTeilenApp').onclick=()=>navigator.share({title:'Paartanz-Simulator: '+titel,url}).catch(()=>{});
  if(svg) $('linkQr').onclick=()=>qrBildSpeichern(url);
  $('linkOk').onclick=linkZu;
  $('linkBox').hidden=false; $('linkKopieren').focus();
}
const linkZu=()=>{ $('linkBox').hidden=true; };
/* QR-Code als PNG herunterladen (10 Pixel je Modul, weißer Rand) */
function qrBildSpeichern(url){
  const m=qrMatrix(url); if(!m) return; const px=10, g=(m.length+8)*px, c=document.createElement('canvas'); c.width=c.height=g;
  const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,g,g); x.fillStyle='#000';
  m.forEach((z,r)=>z.forEach((d,s)=>{ if(d) x.fillRect((s+4)*px,(r+4)*px,px,px); }));
  const a=document.createElement('a'); a.href=c.toDataURL('image/png'); a.download='tanzsimulator-qr.png'; a.click();
}
$('linkZu').onclick=linkZu;
$('linkBox').addEventListener('keydown',e=>{ if(e.key==='Escape') linkZu(); });
$('linkBox').addEventListener('click',e=>{ if(e.target===$('linkBox')) linkZu(); });
$('learnTeilen').onclick=()=>{ if(!lern) return; aufgabeTeilen({t:'lern',...aufgabeQuelle(),i:lern.item,s:lern.stage,r:lern.role},$('learnTeilen')); };
$('ansTeilen').onclick=()=>{ if(!ans) return; const b=ans.wahl?ans.wahl.id:ans.w.B; aufgabeTeilen({t:'ueb',a:ans.w.A,b,f:eigeneFiguren([ans.w.A,b])},$('ansTeilen')); };

/* ---------- Link öffnen ---------- */
/* Liest und prüft eine Aufgabe aus dem Linktext. Gibt {t, quelle, item, stage, role, a, b, hinweis, titel} zurück oder {fehler}. */
function aufgabeLesen(code){
  let d; try{ d=JSON.parse(b64d(code)); }catch(e){ return {fehler:'Der Link ist beschädigt und konnte nicht gelesen werden.'}; }
  if(!d||typeof d!=='object'||(d.t!=='lern'&&d.t!=='ueb')) return {fehler:'Der Link enthält keine Übungsaufgabe.'};
  const hinweis=typeof d.h==='string'?d.h.slice(0,AUFGABE_HINWEIS_MAX):'', role=d.r==='H'||d.r==='D'?d.r:null, figs=()=>allFigs();
  if(d.t==='ueb'){
    if(d.f&&typeof d.f==='object'){ const p=importPruefen({figures:Object.fromEntries(Object.entries(d.f).filter(([k])=>!user.figures[k]&&!BUILTIN[k])),seqs:{}}); Object.assign(user.figures,p.figures); if(Object.keys(p.figures).length) saveStore(); }
    const F=figs(); if(typeof d.a!=='string'||typeof d.b!=='string'||!F[d.a]||!F[d.b]) return {fehler:'Eine Figur der Aufgabe gibt es hier nicht.'};
    if(!anschlussWahl(d.a,d.b)) return {fehler:`„${F[d.a].name}“ → „${F[d.b].name}“ passt nicht zusammen.`};
    return {t:'ueb',a:d.a,b:d.b,hinweis,titel:`Übergang üben: „${F[d.a].name}“ → „${F[d.b].name}“ (${F[d.a].dance})`};
  }
  let k=typeof d.k==='string'&&/^(seq|fig):[\w-]+$/.test(d.k)?d.k:null;
  if(!k&&d.e){ const key=folgeAusLink(d.e,code); if(!key) return {fehler:'Die Folge der Aufgabe ist ungültig: '+folgeAusLink.fehler}; k='seq:'+key; }
  const q=k&&sourceFromKey(k); if(!q||!q.items||!q.items.length) return {fehler:'Die Folge oder Figur der Aufgabe gibt es hier nicht.'};
  const item=Number.isInteger(d.i)&&d.i>=0&&d.i<q.items.length?d.i:0, stage=Number.isInteger(d.s)&&d.s>=0&&d.s<LERN.length?d.s:0;
  const F=figs()[q.items[item].fig];
  return {t:'lern',quelle:k,item,stage,role,hinweis,
    titel:`Lernmodus: ${F?F.dance+' – '+F.name:q.name}${q.items.length>1?` (Figur ${item+1} von ${q.items.length} aus „${q.name}“)`:''}, ab Stufe ${stage+1} „${LERN[stage].t}“`};
}
function aufgabeStarten(a,role){
  $('aufgabe').hidden=true;
  if(typeof lern!=='undefined'&&lern) lernEnd(); if(typeof ans!=='undefined'&&ans) anschlussEnde(false);
  if(a.t==='ueb'){ anschlussFuer(a.a,a.b,'Aufgabe'); return; }
  if(role){ look.role=role; saveLook(); }
  if(quelleStarten(a.quelle)) lernStart({quelle:a.quelle,role:role||look.role||'H',stage:a.stage,item:a.item});
}
function aufgabeZeigen(a){
  const box=$('aufgabeText'), kn=$('aufgabeKnoepfe');
  if(a.fehler){ box.innerHTML=`<div class="ansNicht">✖ ${esc(a.fehler)}</div>`; kn.innerHTML=`<button id="aufgabeOk" class="sec">Schließen</button>`; $('aufgabeOk').onclick=()=>$('aufgabe').hidden=true; }
  else{
    box.innerHTML=(a.hinweis?`<blockquote class="ahinweis">${esc(a.hinweis)}</blockquote>`:'')+`<div>${esc(a.titel)}</div>`+(a.role?`<div class="einfo">Für die Rolle: ${a.role==='H'?'Herr':'Dame'}</div>`:'');
    kn.innerHTML=a.t==='lern'&&!a.role?['H','D'].map(r=>`<button data-r="${r}">Ich tanze ${r==='H'?'Herr':'Dame'}</button>`).join(''):`<button id="aufgabeLos">▶ Aufgabe starten</button>`;
    kn.querySelectorAll('button').forEach(b=>b.onclick=()=>aufgabeStarten(a,b.dataset.r||a.role));
  }
  $('aufgabe').hidden=false; const f=kn.querySelector('button'); if(f) f.focus();
}
$('aufgabeZu').onclick=()=>$('aufgabe').hidden=true;
$('aufgabe').addEventListener('keydown',e=>{ if(e.key==='Escape') $('aufgabe').hidden=true; });
$('aufgabe').addEventListener('click',e=>{ if(e.target===$('aufgabe')) $('aufgabe').hidden=true; });
function aufgabeAusAdresse(){
  const m=location.hash.match(/^#aufgabe=([\w-]+)/); if(!m) return false;
  history.replaceState(null,'',location.pathname+location.search);
  aufgabeZeigen(aufgabeLesen(m[1])); return true;
}
aufgabeAusAdresse();
addEventListener('hashchange',aufgabeAusAdresse);   // Link in einem schon offenen Tab
