/* Paartanz-Simulator ohne Internet.
   Jede Fassung der Seite (erkennbar an der ?v=-Nummer ihrer Skripte) wird als Ganzes gespeichert: die Seite selbst und alle Dateien,
   die sie einbindet (Skripte, CSS, Bibliotheken, Icons, Manifest). So ist die App danach vollständig offline nutzbar.

   Ablauf bei einem Update (Seite mit Internet geladen, neue ?v=-Nummer):
   1. Die Seite wird ganz normal aus dem Netz angezeigt.
   2. Im Hintergrund lädt der Service Worker die neue Fassung in einen eigenen Zwischenspeicher („tanzsim-laden-<v>“).
   3. Nur wenn das HTML und ALLE Dateien vollständig angekommen sind, wird daraus die aktive Offline-Fassung („tanzsim-v<v>“);
      erst danach werden ältere Fassungen gelöscht.
   4. Bricht ein Download ab oder fehlt eine Datei, wird der Zwischenspeicher verworfen. Die letzte vollständige Fassung bleibt aktiv,
      und ein Offline-Neustart startet mit ihr. Beim nächsten Laden mit Internet wird es erneut versucht.
   Ohne Internet wird immer die aktive, vollständige Fassung ausgeliefert – nie ein HTML, dessen Dateien fehlen.
   Der Stand steht im Speicher „tanzsim-meta“ (Eintrag „stand“) und wird von tests/offline.mjs geprüft. */
const ALT='tanzsim-1';                      // Speicher früherer Versionen dieses Service Workers (wird nach dem ersten vollständigen Update gelöscht)
const META='tanzsim-meta', PRE='tanzsim-v', LADEN='tanzsim-laden-';
const SEITE='tanzsimulator.html', FEST=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
/* Alle Dateien, die eine Fassung der Seite einbindet (auch von den Tests genutzt) */
const dateienAus=html=>[...new Set([...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|png|webmanifest)(?:\?v=\d+)?)"/g)].map(m=>m[1]))];
/* Kennung einer Fassung: die höchste ?v=-Nummer im HTML (alle Dateien tragen dieselbe), sonst ein Prüfwert über das HTML */
const fassungVon=html=>{ const v=[...html.matchAll(/\?v=(\d+)/g)].map(m=>+m[1]); if(v.length) return String(Math.max(...v));
  let h=0; for(let i=0;i<html.length;i++) h=(h*31+html.charCodeAt(i))>>>0; return 'h'+h.toString(36); };

async function standLesen(){ try{ const r=await (await caches.open(META)).match('stand'); return r?await r.json():{}; }catch(e){ return {}; } }
async function standSchreiben(s){ await (await caches.open(META)).put('stand',new Response(JSON.stringify(s),{headers:{'Content-Type':'application/json'}})); }

const laufend=new Map();   // Fassung → laufender Ladevorgang (nicht doppelt laden)
/* Neue Fassung vollständig laden und erst dann aktivieren. html: Text der Seite, wie sie aus dem Netz kam */
function fassungLaden(html){
  const v=fassungVon(html);
  if(laufend.has(v)) return laufend.get(v);
  const p=(async()=>{
    const stand=await standLesen();
    if(stand.aktiv===v&&await caches.has(PRE+v)) return true;   // schon vollständig vorhanden
    const name=LADEN+v; await caches.delete(name); const c=await caches.open(name);
    try{
      await c.put(SEITE,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
      for(const u of [...dateienAus(html),...FEST]){   // nacheinander: schont schwache Rechner und langsame Leitungen
        const r=await fetch(u,{cache:'no-cache'});
        if(!r.ok) throw new Error(u+': '+r.status);
        await c.put(u,r);                                  // liest den ganzen Inhalt; ein abgebrochener Download wirft hier einen Fehler
      }
    }catch(e){
      await caches.delete(name);
      await standSchreiben({...stand,letzterVersuch:v,ok:false,fehler:String(e&&e.message||e),zeit:Date.now()});
      return false;
    }
    // vollständig: in den endgültigen Speicher umziehen, aktiv setzen, danach alles Ältere löschen
    const ziel=await caches.open(PRE+v);
    for(const k of await c.keys()) await ziel.put(k,await c.match(k));
    await caches.delete(name);
    await standSchreiben({aktiv:v,letzterVersuch:v,ok:true,fehler:'',zeit:Date.now()});
    await aufraeumen();
    return true;
  })().finally(()=>laufend.delete(v));
  laufend.set(v,p); return p;
}
/* Alles löschen, was nicht zur aktiven Fassung gehört (unvollständige Zwischenspeicher, ältere Fassungen, den alten Speicher) */
async function aufraeumen(){ const {aktiv}=await standLesen(); if(!aktiv) return;
  for(const n of await caches.keys()) if(n!==META&&n!==PRE+aktiv&&!laufend.has(n.slice(LADEN.length))&&(n.startsWith(PRE)||n.startsWith(LADEN)||n===ALT)) await caches.delete(n); }
/* Speicher der aktiven Fassung, sonst (noch kein vollständiges Update) der alte Speicher */
async function aktiverSpeicher(){ const {aktiv}=await standLesen(); if(aktiv&&await caches.has(PRE+aktiv)) return caches.open(PRE+aktiv); return await caches.has(ALT)?caches.open(ALT):null; }
async function ausSpeicher(req,seite){ const c=await aktiverSpeicher(); if(!c) return undefined;
  return (await c.match(req))||(seite?(await c.match(req,{ignoreSearch:true}))||(await c.match(SEITE)):undefined); }

self.addEventListener('install',e=>{ self.skipWaiting();
  e.waitUntil((async()=>{ try{ const r=await fetch(SEITE,{cache:'no-store'}); if(r.ok) await fassungLaden(await r.text()); }catch(e){} })()); });
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin) return;
  if(req.mode==='navigate'||/\.html$|\/$/.test(url.pathname)){
    // Seite: mit Internet frisch aus dem Netz (und im Hintergrund als neue Fassung vollständig speichern), ohne Internet die aktive Fassung
    e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      if(res.ok&&/tanzsimulator\.html$/.test(url.pathname)) e.waitUntil(res.clone().text().then(fassungLaden).catch(()=>{}));
      return res;
    }).catch(async()=>(await ausSpeicher(req,true))||Response.error()));
    return;
  }
  // übrige Dateien: zuerst die aktive Fassung, dann jeder vollständige Speicher, sonst aus dem Netz
  e.respondWith((async()=>(await ausSpeicher(req,false))||(await caches.match(req))||fetch(req))());
});
self.addEventListener('message',e=>{ if(e.data==='aufraeumen') e.waitUntil(aufraeumen()); });
