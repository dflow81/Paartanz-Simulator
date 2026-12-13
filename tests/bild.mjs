/* Bildschirmfotos für Grafikvergleiche: öffnet tanzsimulator.html in Chromium ohne Fenster, hält den Discofox-Kurs an einer festen Stelle an
   und speichert je Einstellung ein Bild (Grafikstufe, Ambiente, Nahaufnahmen von Herr und Dame, durchsichtig, gespiegelt).
   Aufruf:  node --experimental-websocket tests/bild.mjs <zielordner>      (Node 20; ab Node 22 ohne die Option)
            NUR="gesicht|fuesse" node --experimental-websocket tests/bild.mjs <zielordner>   nimmt nur passende Bilder auf
   BILD_JS="…" führt vor jeder Aufnahme zusätzlichen Code in der Seite aus (zum Untersuchen, z. B. eine Fläche einfärben).
   Endet mit Code 1, wenn die Seite dabei einen Skriptfehler meldet. */
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), PORT=9343;
const ziel=process.argv[2]; if(!ziel){ console.log('Aufruf: node --experimental-websocket tests/bild.mjs <zielordner>'); process.exit(2); }
fs.mkdirSync(ziel,{recursive:true});
const exe=['chromium','chromium-browser','google-chrome'].find(e=>{ try{ return !!fs.statSync('/usr/bin/'+e); }catch(_){ return false; } });
if(!exe){ console.log('Chromium nicht gefunden'); process.exit(2); }
const profil=fs.mkdtempSync(path.join(os.tmpdir(),'tanzsim-bild-'));
const ch=spawn(exe,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+profil,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1280,800','--hide-scrollbars','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const fehler=[], pend=new Map(); let ws, id=0, ok=true;
/* Notbremse: hängt die Seite (z. B. Skriptfehler beim Laden), nach 6 Minuten abbrechen statt ewig zu warten */
const notbremse=setTimeout(()=>{ console.log('✖ Zeitüberschreitung – die Seite reagiert nicht'); for(const f of fehler) console.log('✖ '+f); try{ ch.kill(); }catch(e){} try{ fs.rmSync(profil,{recursive:true,force:true}); }catch(e){} process.exit(1); },360000);
/* Aufnahmen: Einstellungen und Kamera (k: Abstand vor dem Paar, h: Kamerahöhe, ziel: 'paar' | 'kopf' | 'boden') */
const AUFNAHMEN=[
  {name:'paar-hoch',gfx:'hoch',amb:'schule',k:2.6,h:1.5,ziel:'paar'},
  {name:'paar-mittel',gfx:'mittel',amb:'schule',k:2.6,h:1.5,ziel:'paar'},
  {name:'paar-niedrig',gfx:'niedrig',amb:'schule',k:2.6,h:1.5,ziel:'paar'},
  {name:'paar-ball',gfx:'hoch',amb:'ball',k:2.6,h:1.5,ziel:'paar'},
  {name:'paar-saal',gfx:'hoch',amb:'saal',k:2.6,h:1.5,ziel:'paar'},
  {name:'nah-gesicht',gfx:'hoch',amb:'schule',k:.7,h:0,ziel:'kopf'},
  {name:'nah-dame',gfx:'hoch',amb:'schule',k:.7,h:0,ziel:'kopfD'},
  {name:'nah-fuesse',gfx:'hoch',amb:'schule',k:1.2,h:.4,ziel:'boden',schraeg:.8},
  {name:'geist',gfx:'hoch',amb:'schule',k:2.6,h:1.5,ziel:'paar',show:'H'},
  {name:'spiegel',gfx:'hoch',amb:'schule',k:2.6,h:1.5,ziel:'paar',mirror:true},
];
try{
  let tgt; for(let i=0;i<50&&!tgt;i++){ await sleep(300); try{ tgt=(await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t=>t.type==='page'); }catch(e){} }
  ws=new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){ pend.get(m.id)(m.result||m); pend.delete(m.id); }
    if(m.method==='Runtime.exceptionThrown') fehler.push('Ausnahme: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));
    if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error') fehler.push('Konsole: '+m.params.args.map(a=>a.value||a.description).join(' ').slice(0,300)); };
  const send=(method,params={})=>new Promise(r=>{ pend.set(++id,r); ws.send(JSON.stringify({id,method,params})); });
  const ev=async x=>{ const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,timeout:30000}); if(r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description||r.exceptionDetails.text||'').slice(0,300)); return r.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'file://'+path.join(ROOT,'tanzsimulator.html')});
  for(let i=0;i<60;i++){ await sleep(500); try{ if(await ev(`document.readyState==='complete'&&document.querySelectorAll('#source option').length>0`)) break; }catch(e){} }
  await ev(`(()=>{ const n=document.getElementById('einstiegNur'); if(n&&!document.getElementById('einstieg').hidden) n.click();
    const s=$('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change')); return true; })()`);
  await sleep(800);
  for(const a of AUFNAHMEN){
    if(process.env.NUR&&!new RegExp(process.env.NUR).test(a.name)) continue;
    const info=await ev(`new Promise(res=>{ const setze=(id,v)=>{ const e=$(id); if(e.type==='checkbox') e.checked=v; else e.value=v; e.dispatchEvent(new Event('change')); };
      setze('gfx',${JSON.stringify(a.gfx)}); setze('ambiente',${JSON.stringify(a.amb)}); setze('show',${JSON.stringify(a.show||'HD')}); setze('mirror',${!!a.mirror}); setze('cam','frei');
      document.getElementById('ui').style.display='none';
      setPlaying(false); beat=6.5; ${process.env.BILD_JS||''}
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const mxv=v=>{ if(mirrored) v.x=-v.x; return v; };
        const c=herr.P.clone().add(dame.P).multiplyScalar(.5), fw=herr.fw.clone();
        let pos, tgt;
        if(${JSON.stringify(a.ziel)}==='kopf'){ tgt=herr.headPos.clone().add(new THREE.Vector3(0,.08,0)); pos=tgt.clone().addScaledVector(fw,${a.k}).add(new THREE.Vector3(.15,0,0)); }
        else if(${JSON.stringify(a.ziel)}==='kopfD'){ tgt=dame.headPos.clone().add(new THREE.Vector3(0,.08,0)); pos=tgt.clone().addScaledVector(dame.fw,${a.k}*.6).addScaledVector(dame.left,${a.k}*.75); }   // schräg seitlich, der Herr steht direkt vor ihr
        else if(${JSON.stringify(a.ziel)}==='boden'){ tgt=c.clone().setY(.08); const sw=new THREE.Vector3(fw.z,0,-fw.x); pos=tgt.clone().addScaledVector(sw,${a.k}).addScaledVector(fw,${a.schraeg||0}); pos.y=${a.h}; }
        else { tgt=c.clone().setY(1.0); const sw=new THREE.Vector3(fw.z,0,-fw.x); pos=c.clone().addScaledVector(sw,${a.k}); pos.y=${a.h}; }
        camera.position.copy(mxv(pos)); controls.target.copy(mxv(tgt)); controls.update();
        requestAnimationFrame(()=>requestAnimationFrame(()=>res({gfx:gfxQ,amb:ambiente}))); })); })`);
    await sleep(600);
    const r=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(ziel,a.name+'.png'),Buffer.from(r.data,'base64'));
    console.log('✔ '+a.name+'.png ('+info.gfx+', '+info.amb+')');
  }
}catch(e){ ok=false; console.log('✖ Aufnahme abgebrochen: '+e.message); }
finally{ try{ ws&&ws.close(); }catch(e){} ch.kill(); await sleep(800); fs.rmSync(profil,{recursive:true,force:true,maxRetries:5,retryDelay:300}); }
clearTimeout(notbremse);
for(const f of fehler) console.log('✖ '+f);
process.exit(ok&&!fehler.length?0:1);
