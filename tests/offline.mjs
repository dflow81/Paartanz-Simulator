/* Offline-Update-Test im echten Browser mit Service Worker (sw.js).
   Ein kleiner Webserver liefert die App unter http://127.0.0.1 aus (dort darf ein Service Worker laufen) und kann
   – die ?v=-Nummer der Seite umschreiben (alte und neue Fassung),
   – den Download einer Datei mittendrin abbrechen (unterbrochenes Update),
   – ganz offline gehen (jede Verbindung wird sofort getrennt).
   Ablauf:
   1. Alte Fassung vollständig laden → sie wird die aktive Offline-Fassung.
   2. Neue Fassung laden, dabei bricht der Download von js/engine.js ab → die neue Fassung darf NICHT aktiv werden.
   3. Offline neu starten → die App startet mit der alten, vollständigen Fassung, ohne Skriptfehler.
   4. Neue Fassung ohne Fehler laden → wird aktiv, die alte Fassung wird gelöscht.
   5. Offline neu starten → die App startet mit der neuen Fassung, ohne Skriptfehler.
   Aufruf:  node tests/offline.mjs      (braucht Node ab 22 und Chromium; das Testprofil wird danach gelöscht) */
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import {fileURLToPath} from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), PORT=9341, WEB=9342, BASIS=`http://127.0.0.1:${WEB}/`;
const exe=['chromium','chromium-browser','google-chrome'].find(e=>{ try{ return !!fs.statSync('/usr/bin/'+e); }catch(_){ return false; } });
if(!exe){ console.log('Chromium nicht gefunden – Offline-Test übersprungen'); process.exit(0); }

/* ---------- Webserver ---------- */
const server={ver:'1000',abbruch:null,offline:false};
const TYP={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
const web=http.createServer((req,res)=>{
  if(server.offline){ req.socket.destroy(); return; }
  const p=decodeURIComponent(new URL(req.url,BASIS).pathname).replace(/^\/+/,'')||'index.html', datei=path.join(ROOT,p);
  if(!datei.startsWith(ROOT)||!fs.existsSync(datei)||fs.statSync(datei).isDirectory()){ res.writeHead(404); res.end(); return; }
  let body=fs.readFileSync(datei);
  if(p==='tanzsimulator.html') body=Buffer.from(body.toString('utf8').replace(/\?v=\d+/g,'?v='+server.ver));
  res.writeHead(200,{'Content-Type':TYP[path.extname(p)]||'application/octet-stream','Content-Length':body.length,'Cache-Control':'no-store'});
  if(server.abbruch&&p===server.abbruch){ res.write(body.subarray(0,body.length>>1)); setTimeout(()=>req.socket.destroy(),20); return; }   // Download bricht mittendrin ab
  res.end(body);
});
await new Promise(r=>web.listen(WEB,'127.0.0.1',r));

const profil=fs.mkdtempSync(path.join(os.tmpdir(),'tanzsim-offline-'));
const ch=spawn(exe,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+profil,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=900,600','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const pend=new Map(); let ws, id=0, ok=true, fehler=[];
const pruef=(name,g,info)=>{ if(!g) ok=false; console.log((g?'✔ ':'✖ ')+name+(info?' – '+info:'')); };
try{
  let tgt; for(let i=0;i<50&&!tgt;i++){ await sleep(300); try{ tgt=(await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t=>t.type==='page'); }catch(e){} }
  ws=new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){ pend.get(m.id)(m.result||m); pend.delete(m.id); }
    if(m.method==='Runtime.exceptionThrown') fehler.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,200)); };
  const send=(method,params={})=>new Promise(r=>{ pend.set(++id,r); ws.send(JSON.stringify({id,method,params})); });
  const ev=async x=>{ try{ return (await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,timeout:20000})).result?.value; }catch(e){ return undefined; } };
  await send('Runtime.enable'); await send('Page.enable');
  const stand=()=>ev(`caches.open('tanzsim-meta').then(c=>c.match('stand')).then(r=>r?r.json():{}).catch(()=>({}))`);
  const speicher=()=>ev(`caches.keys()`);
  const warte=async(bed,ms=90000)=>{ const t0=Date.now(); while(Date.now()-t0<ms){ const r=await bed(); if(r) return r; await sleep(1000); } return null; };
  const geladen=()=>warte(async()=>(await ev(`document.querySelectorAll('#source option').length`))>100,60000);
  const fassungDerSeite=()=>ev(`(document.querySelector('script[src*="engine.js"]')||{}).src||''`);
  const laden=async()=>{ fehler=[]; await send('Page.navigate',{url:BASIS+'tanzsimulator.html'}); await sleep(1500); };

  // 1. alte Fassung vollständig
  await laden(); await geladen();
  const s1=await warte(async()=>{ const s=await stand(); return s&&s.aktiv==='1000'&&s; });
  pruef('Alte Fassung (v=1000) wird vollständig gespeichert und aktiv',!!s1,JSON.stringify(s1)+' · '+JSON.stringify(await speicher()));

  // 2. neue Fassung, Download von js/engine.js bricht ab
  server.ver='2000'; server.abbruch='js/engine.js'; await laden();
  const s2=await warte(async()=>{ const s=await stand(); return s&&s.letzterVersuch==='2000'&&s; });
  const k2=await speicher()||[];
  pruef('Unterbrochenes Update (v=2000, engine.js bricht ab) wird nicht aktiv, alte Fassung bleibt vollständig',!!s2&&s2.aktiv==='1000'&&s2.ok===false&&k2.includes('tanzsim-v1000')&&!k2.some(n=>/2000/.test(n)),JSON.stringify(s2)+' · '+JSON.stringify(k2));

  // 3. offline neu starten
  server.offline=true; await laden(); const g3=await geladen(); const f3=await fassungDerSeite(); await sleep(2000);
  pruef('Offline-Neustart nach fehlgeschlagenem Update startet die alte Fassung ohne Skriptfehler',!!g3&&/v=1000/.test(f3)&&!fehler.length,(g3?'App geladen':'App nicht geladen')+', '+f3.replace(BASIS,'')+(fehler.length?' · Fehler: '+fehler[0]:''));

  // 4. erfolgreiches Update
  server.offline=false; server.abbruch=null; await laden(); await geladen();
  const s4=await warte(async()=>{ const s=await stand(); return s&&s.aktiv==='2000'&&s; });
  const k4=await warte(async()=>{ const k=await speicher(); return k&&!k.includes('tanzsim-v1000')&&k; },30000);
  pruef('Vollständiges Update (v=2000) wird aktiv, die alte Fassung danach gelöscht',!!s4&&!!k4&&k4.includes('tanzsim-v2000'),JSON.stringify(s4)+' · '+JSON.stringify(k4||await speicher()));

  // 5. offline mit der neuen Fassung
  server.offline=true; await laden(); const g5=await geladen(); const f5=await fassungDerSeite(); await sleep(2000);
  pruef('Offline-Neustart nach erfolgreichem Update startet die neue Fassung ohne Skriptfehler',!!g5&&/v=2000/.test(f5)&&!fehler.length,(g5?'App geladen':'App nicht geladen')+', '+f5.replace(BASIS,'')+(fehler.length?' · Fehler: '+fehler[0]:''));
}catch(e){ ok=false; console.log('✖ Offline-Test abgebrochen: '+e.message); }
finally{ try{ ws&&ws.close(); }catch(e){} ch.kill(); web.close(); await sleep(800); fs.rmSync(profil,{recursive:true,force:true}); }
console.log(ok?'Offline-Test bestanden':'Offline-Test fehlgeschlagen');
process.exit(ok?0:1);
