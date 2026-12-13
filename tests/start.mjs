/* Starttest im echten Browser: öffnet tanzsimulator.html in Chromium ohne Fenster, wartet, bis alles geladen ist,
   probiert Filter, Infokarte und Folgen-Generator aus und meldet jeden Skriptfehler.
   Aufruf:  node tests/start.mjs        (braucht Node ab 22 und Chromium; das Testprofil wird danach gelöscht)
            NUR="Folgenwechsel|Speichern" node tests/start.mjs   führt nur die Prüfungen aus, deren Name auf den Ausdruck passt */
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), PORT=9339;
const profil=fs.mkdtempSync(path.join(os.tmpdir(),'tanzsim-test-'));
const exe=['chromium','chromium-browser','google-chrome'].find(e=>{ try{ return !!fs.statSync('/usr/bin/'+e); }catch(_){ return false; } });
if(!exe){ console.log('Chromium nicht gefunden – Starttest übersprungen'); process.exit(0); }
const ch=spawn(exe,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+profil,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=900,600','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const fehler=[], pend=new Map(); let ws, id=0, ok=true;
try{
  let tgt; for(let i=0;i<50&&!tgt;i++){ await sleep(300); try{ tgt=(await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t=>t.type==='page'); }catch(e){} }
  ws=new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){ pend.get(m.id)(m.result||m); pend.delete(m.id); }
    if(m.method==='Runtime.exceptionThrown') fehler.push('Ausnahme: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));
    if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error') fehler.push('Konsole: '+m.params.args.map(a=>a.value||a.description).join(' ').slice(0,300)); };
  const send=(method,params={})=>new Promise(r=>{ pend.set(++id,r); ws.send(JSON.stringify({id,method,params})); });
  const ev=async x=>{ const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,timeout:20000}); if(r.exceptionDetails) console.log('  (Ausnahme im Prüfcode: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text||'').slice(0,200)+')'); return r.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate',{url:'file://'+path.join(ROOT,'tanzsimulator.html')});
  for(let i=0;i<60;i++){ await sleep(500); if(await ev(`document.readyState==='complete'&&document.querySelectorAll('#source option').length>0`)) break; }   // warten, bis die Seite fertig ist
  const pruef=async(name,js,vorher)=>{ if(process.env.NUR&&!new RegExp(process.env.NUR).test(name)) return; if(vorher) await vorher(); const r=await ev(js); const g=r&&r.ok; if(!g) ok=false; console.log((g?'✔ ':'✖ ')+name+(r&&r.info?' – '+r.info:'')); };
  await pruef('Seite geladen, Figurenliste gefüllt',`(()=>{ const n=document.querySelectorAll('#source option').length; return {ok:n>100,info:n+' Einträge'}; })()`);
  /* ---------- Lernablauf für Einsteiger (js/lernen.js) – zuerst, solange das Profil noch neu ist ---------- */
  const neuLaden=async()=>{ await send('Page.reload',{}); await sleep(1500); for(let i=0;i<60;i++){ await sleep(500); if(await ev(`document.readyState==='complete'&&document.querySelectorAll('#source option').length>0`)) break; } await sleep(500); };
  await pruef('Einstieg: neuer Besucher sieht die Auswahl, ein Klick führt zum ersten übungsbereiten Schritt',`(()=>{ const box=document.getElementById('einstieg'), sichtbar=!box.hidden;
    const b=[...box.querySelectorAll('#einstiegTaenze button')].find(x=>x.dataset.tanz==='Discofox'&&x.dataset.role==='D'); const t=performance.now(); if(b) b.click(); const ms=performance.now()-t;
    const ok=sichtbar&&!!b&&box.hidden&&lern&&lern.stage===0&&lern.role==='D'&&lern.item===0&&$('source').value==='seq:k_disco1'&&!playing&&!document.getElementById('learnNextStep').hidden&&document.body.classList.contains('lernt');
    return {ok,info:'Auswahl sichtbar: '+sichtbar+', nach 1 Klick in '+Math.round(ms)+' ms: '+(lern?'Stufe '+(lern.stage+1)+', Rolle '+lern.role+', '+src.name:'kein Lernmodus')}; })()`);
  await pruef('Lernmodus: „Nächster Schritt“ tanzt genau einen Schritt, Stufe weiter wird gespeichert',`new Promise(res=>{ const b0=beat; document.getElementById('learnNextStep').click(); const ziel=stepTarget, t=performance.now();
    const iv=setInterval(()=>{ if(stepTarget!==null&&performance.now()-t<90000) return; clearInterval(iv); const b1=beat, ende=tl.H.find(x=>x.start+x.d>b0+1e-6);   // warten, bis das Schrittziel erreicht ist
      document.getElementById('learnNext').click(); const st=JSON.parse(localStorage.getItem('tanzsim_lernen')||'{}');
      res({ok:ziel!==null&&stepTarget===null&&Math.abs(b1-ziel)<1e-6&&!!ende&&Math.abs(ziel-(ende.start+ende.d))<1e-6&&lern.stage===1&&st.quelle==='seq:k_disco1'&&st.stage===1&&st.role==='D'&&st.item===0,
        info:'Schlag '+b0.toFixed(2)+' → '+b1.toFixed(2)+' (Schrittende '+(ziel===null?'–':ziel.toFixed(2))+', nach '+Math.round(performance.now()-t)+' ms), gespeichert '+JSON.stringify({q:st.quelle,s:st.stage,r:st.role,i:st.item})}); },50); })`);
  await neuLaden();
  await pruef('Weiterüben nach dem Neuladen: richtige Folge, Figur, Rolle und Lernstufe',`(()=>{ const w=document.getElementById('weiterBtn'), sichtbar=!w.hidden, auto=!document.getElementById('einstieg').hidden; w.click();
    return {ok:sichtbar&&!auto&&!!lern&&lern.stage===1&&lern.role==='D'&&lern.item===0&&$('source').value==='seq:k_disco1'&&!document.getElementById('learn').hidden,info:'Knopf „'+w.title+'“, Einstieg erneut offen: '+auto+(lern?', Stufe '+(lern.stage+1)+' Rolle '+lern.role:'')}; })()`);
  await pruef('Handy (390 px): Zählzeit, Schrittdiagramm und „Nächster Schritt“ gleichzeitig sichtbar',`new Promise(res=>{ lern.stage=0; lernApply(); setTimeout(()=>{ try{
    const r=id=>document.getElementById(id).getBoundingClientRect(), W=innerWidth, H=innerHeight, cnt=r('count'), nb=r('learnNextStep'), lb=r('learn'), ui=document.getElementById('ui');
    const imBild=x=>x.width>0&&x.height>0&&x.left>=0&&x.top>=0&&x.right<=W&&x.bottom<=H, frei=(a,b)=>a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right;
    const p=new THREE.Vector3(); let marken=0, sichtbar=0; diagram.children.forEach(m=>{ if(!m.isSprite) return; marken++; m.getWorldPosition(p); p.project(camera);
      const x=(p.x+1)/2*W, y=(1-p.y)/2*H; if(p.z<1&&x>=0&&x<=W&&y>=cnt.bottom&&y<=lb.top) sichtbar++; });
    const ok=W<=400&&imBild(cnt)&&imBild(nb)&&!document.getElementById('learnNextStep').hidden&&frei(cnt,lb)&&getComputedStyle(ui).display==='none'&&marken>0&&sichtbar>=Math.min(2,marken);
    res({ok,info:W+'×'+H+' px: Zählzeit '+Math.round(cnt.top)+'–'+Math.round(cnt.bottom)+', Lernleiste ab '+Math.round(lb.top)+', Knopf „Nächster Schritt“ '+Math.round(nb.top)+'–'+Math.round(nb.bottom)+', Diagrammnummern sichtbar '+sichtbar+' von '+marken}); }catch(e){ res({ok:false,info:'Fehler: '+e.message}); } },2500); })`,
    async()=>{ await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true}); await sleep(1500); });
  await send('Emulation.clearDeviceMetricsOverride'); await sleep(1000);
  await pruef('Tanzwechsel beendet den Lernmodus sauber und stellt die Einstellungen wieder her',`(()=>{ const d=document.getElementById('danceSel'); d.value='Langsamer Walzer'; d.dispatchEvent(new Event('change'));
    const ok=!lern&&document.getElementById('learn').hidden&&!document.body.classList.contains('lernt')&&!document.getElementById('loopFig').checked&&document.getElementById('prints').value!=='diagramm'&&!document.getElementById('weiterBtn').hidden;
    d.value='*'; d.dispatchEvent(new Event('change')); return {ok,info:'Lernmodus aus: '+!lern+', Figur wiederholen: '+document.getElementById('loopFig').checked+', Weiterüben-Knopf da: '+!document.getElementById('weiterBtn').hidden}; })()`);
  await pruef('Lernmodus verlassen per ✕: Ansicht und Tempo zurück, Lernstand bleibt',`(()=>{ const sp=speedEl.value; document.getElementById('weiterBtn').click(); const im=!!lern&&speedEl.value!==sp; document.getElementById('learnEnd').click();
    return {ok:im&&!lern&&speedEl.value===sp&&document.getElementById('show').value==='HD'&&!!localStorage.getItem('tanzsim_lernen'),info:'Tempo '+sp+' → zurück '+speedEl.value}; })()`);
  await ev(`localStorage.setItem('tanzsim_lernen','{"quelle":"seq:gibtsnicht","item":0,"stage":9,"role":"X"}')`); await neuLaden();
  await pruef('Ungültiger Lernstand: normaler Start ohne Fehler, Eintrag wird entfernt',`(()=>({ok:document.getElementById('weiterBtn').hidden&&localStorage.getItem('tanzsim_lernen')===null&&!lern&&document.getElementById('einstieg').hidden,info:'Weiterüben-Knopf versteckt, Eintrag entfernt'}))()`);
  await ev(`localStorage.setItem('tanzsim_lernen','{kaputt')`); await neuLaden();
  await pruef('Beschädigter Lernstand (kein JSON): normaler Start ohne Fehler',`(()=>({ok:document.getElementById('weiterBtn').hidden&&localStorage.getItem('tanzsim_lernen')===null&&document.querySelectorAll('#source option').length>100,info:'Seite geladen'}))()`);
  await pruef('Anschluss-Trainer: „⇄“ im Ablauf – Figur zeigen, drei Anschlüsse antippen, Erklärung, Übergang in Schleife üben, zurück zur Folge',`new Promise(res=>{ const s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change')); setPlaying(false);
    const sp0=speedEl.value, loop0=document.getElementById('loopFig').checked, knopf=document.querySelector('#seqlist [data-ueb="1"]'), r={knoepfe:document.querySelectorAll('#seqlist .ueb').length};
    knopf.click(); r.zeigen=ans&&ans.phase==='zeigen'&&src.items.length===2&&stepTarget!==null&&!document.getElementById('anschluss').hidden;
    document.getElementById('ansSkip').click(); const opt=[...document.querySelectorAll('#anschluss .ansOpt')]; r.optionen=opt.length; r.frage=ans.phase==='frage';
    const andere=opt.find(b=>!/aus deiner Folge/.test(b.textContent)); andere.click(); const t=document.getElementById('ansText').textContent; r.erklaert=/frei: links/.test(t)&&/Haltung/.test(t)&&/Alle drei passen/.test(t);
    document.getElementById('ansUeben').click(); const [a,b]=[schleife.a,schleife.b]; r.ueben=ans.phase==='ueben'&&playing&&speedEl.value==='60'&&a<b&&src.items[1].fig===ans.wahl.id&&src.items[0].fig==='b_d_gs';
    r.bereich=a>=itemRange(0)[0]&&a<itemRange(0)[1]&&b>itemRange(1)[0]&&b<=itemRange(1)[1];
    jumpTo(b-.05); const t0=performance.now();
    const iv=setInterval(()=>{ try{ if(ans&&ans.runde<2&&performance.now()-t0<60000) return; clearInterval(iv);
      r.runde=ans&&ans.runde; r.zurueckAmAnfang=beat>=a-1e-6&&beat<b; r.schneller=speedEl.value==='70';
      document.getElementById('ansFertig').click(); r.ende=!ans&&schleife===null&&src===user.seqs.k_disco1&&speedEl.value===sp0&&document.getElementById('loopFig').checked===loop0&&document.getElementById('anschluss').hidden&&Math.abs(beat-itemRange(1)[0])<1e-6;
      res({ok:r.knoepfe>0&&r.zeigen&&r.optionen===3&&r.frage&&r.erklaert&&r.ueben&&r.bereich&&r.runde>=2&&r.zurueckAmAnfang&&r.schneller&&r.ende,info:JSON.stringify(r)}); }catch(e){ clearInterval(iv); res({ok:false,info:'Fehler: '+e.message+' '+JSON.stringify(r)}); } },50); })`);
  await pruef('Anschluss-Trainer im Walzer: falscher Anschluss wird erklärt und gesperrt, danach passender gewählt',`(()=>{ const s=document.getElementById('source'); s.value='seq:k_walzer1'; s.dispatchEvent(new Event('change')); setPlaying(false);
    const r={}; document.querySelector('#seqlist [data-ueb="1"]').click(); document.getElementById('ansSkip').click();
    r.frage=/einer nicht/.test(document.getElementById('ansText').textContent);
    const k=ans.w.optionen.findIndex(o=>o.falsch); document.querySelector('#anschluss .ansOpt[data-k="'+k+'"]').click();
    r.falschErklaert=/passt hier nicht/.test(document.getElementById('ansText').textContent)&&/steht aber/.test(document.getElementById('ansText').textContent)&&ans.phase==='frage';
    document.getElementById('ansNochmal').click(); const b=document.querySelector('#anschluss .ansOpt[data-k="'+k+'"]'); r.gesperrt=b.disabled&&b.classList.contains('aus');
    const g=ans.w.optionen.findIndex(o=>o.ausFolge); document.querySelector('#anschluss .ansOpt[data-k="'+g+'"]').click();
    const t=document.getElementById('ansText').textContent; r.richtig=/Jetzt passt es/.test(t)&&ans.phase==='erklaert'&&document.querySelectorAll('#ansText li.falsch').length===1;
    document.getElementById('ansZu').click(); r.zu=!ans&&src===user.seqs.k_walzer1;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Anschluss-Trainer: Tanzwechsel beendet ihn sauber',`(()=>{ const s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change')); document.querySelector('#seqlist [data-ueb="2"]').click(); const an=!!ans;
    const d=document.getElementById('danceSel'); d.value='Langsamer Walzer'; d.dispatchEvent(new Event('change')); const ok=an&&!ans&&schleife===null&&document.getElementById('anschluss').hidden&&!document.body.classList.contains('anschluss');
    d.value='*'; d.dispatchEvent(new Event('change')); return {ok,info:'Trainer war an: '+an+', danach aus: '+!ans}; })()`);
  await ev(`localStorage.setItem('tanzsim_wdh',JSON.stringify({v:1,e:{'f|b_w_box|D':{art:'fig',fig:'b_w_box',role:'D',box:1,faellig:Date.now()-864e5,zuletzt:0,n:2},'u|b_d_gs|b_d_solo':{art:'ueb',a:'b_d_gs',b:'b_d_solo',box:0,faellig:Date.now()-1000,zuletzt:0,n:1},'f|gibtsnicht|H':{art:'fig',fig:'gibtsnicht',role:'H',box:0,faellig:1}}}))`); await neuLaden();
  await pruef('Wiederholungsplan: fällige Figur und fälliger Übergang erscheinen, Figur ab Stufe 3 wiederholen, danach in 7 Tagen wieder',`(()=>{ const r={}, b=document.getElementById('wdhBtn');
    r.knopf=!b.hidden&&/\(2\)/.test(b.textContent); b.click(); const liste=[...document.querySelectorAll('#einstiegWdh button')]; r.liste=liste.length===2&&!document.getElementById('einstieg').hidden;
    const w=liste.find(x=>/Walzer/.test(x.textContent)); if(!w) return {ok:false,info:JSON.stringify(r)+' Liste: '+liste.map(x=>x.textContent).join(' | ')+' Speicher: '+localStorage.getItem('tanzsim_wdh')}; w.click(); r.lernt=!!lern&&lern.stage===2&&lern.role==='D'&&src.items[0].fig==='b_w_box'&&document.getElementById('einstieg').hidden&&b.hidden;
    lern.stage=4; lernApply(); document.getElementById('learnNext').click(); const e=JSON.parse(localStorage.getItem('tanzsim_wdh')).e['f|b_w_box|D'];
    r.weiter=!lern&&e.box===2&&Math.round((e.faellig-wdhTag(Date.now()))/864e5)===7&&/\(1\)/.test(b.textContent)&&!b.hidden;
    b.click(); document.querySelector('#einstiegWdh button').click(); r.uebergang=!!ans&&ans.w.A==='b_d_gs'&&ans.w.B==='b_d_solo';
    document.getElementById('ansSkip').click(); const k=ans.w.optionen.findIndex(o=>o.ausFolge); document.querySelector('#anschluss .ansOpt[data-k="'+k+'"]').click();
    document.getElementById('ansUeben').click(); document.getElementById('ansFertig').click(); const u=JSON.parse(localStorage.getItem('tanzsim_wdh')).e['u|b_d_gs|b_d_solo'];
    r.uebergangWeiter=!ans&&u&&u.box===1&&b.hidden; setPlaying(false);
    localStorage.removeItem('tanzsim_wdh'); return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Tempo unabhängig von der Bildrate: bei 10 Bildern pro Sekunde läuft der Tanz im eingestellten Tempo',`new Promise(res=>{ const s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const g0=clock.getDelta.bind(clock); clock.getDelta=()=>{ g0(); return .1; }; jumpTo(2); setPlaying(true); const werte=[];
    const bild=()=>{ werte.push(beat); if(werte.length<4) requestAnimationFrame(bild); else { clock.getDelta=g0; setPlaying(false);
      const bps=baseBpm()/60*spd(), schritt=(werte[3]-werte[1])/2; res({ok:Math.abs(schritt-.1*bps)<.02,info:'je Bild '+schritt.toFixed(3)+' Schläge, erwartet '+(.1*bps).toFixed(3)}); } };
    requestAnimationFrame(bild); })`);
  await pruef('Weitere Paare: jedes Paar beendet seine eigene Runde, auch wenn sie durch Eckfiguren länger ist',`new Promise(res=>{ const r={}, n=document.getElementById('pairsN'), w=document.getElementById('wandOn'), w0=w.checked, n0=n.value;
    w.checked=true; w.onchange(); n.value='3'; n.dispatchEvent(new Event('change')); const s=document.getElementById('source'); s.value='seq:k_quick1'; s.dispatchEvent(new Event('change'));
    const p=extra.filter(x=>x.on).sort((a,b)=>b.tl.total-a.tl.total)[0], lang=p.tl, T=tl.total; r.laenger=lang.total>T+1;
    jumpTo(T-.02); setPlaying(true);
    const warte=(bed,dann,k=0)=>requestAnimationFrame(()=>bed()||k>40?dann():warte(bed,dann,k+1));
    warte(()=>beat<T/2&&taktBasis>=T,()=>{ r.hauptNeu=taktBasis>=T; r.paarBleibt=p.tl===lang&&Math.abs(beat+p.off-(T+beat))<1e-6;
      setPlaying(false); jumpTo(lang.total-T-.02); setPlaying(true);
      warte(()=>p.tl!==lang,()=>{ r.paarNeu=p.tl!==lang&&beat+p.off>=0&&beat+p.off<1; setPlaying(false);
        n.value=n0; n.dispatchEvent(new Event('change')); w.checked=w0; w.onchange(); res({ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}); }); }); })`);
  await pruef('Sway: positive Technik-Neigung („links“) kippt den Oberkörper nach links',`(()=>{ const o=new THREE.Object3D(), cy=.7; o.rotation.set(0,cy,-.06,'YXZ'); o.updateMatrixWorld();
    const oben=new THREE.Vector3(0,1,0).applyMatrix4(new THREE.Matrix4().extractRotation(o.matrixWorld)), left=new THREE.Vector3(Math.cos(cy),0,-Math.sin(cy));
    return {ok:oben.dot(left)>.03,info:'Neigung zur linken Seite: '+oben.dot(left).toFixed(3)}; })()`);
  await pruef('Abschnitt üben: Anfang und Ende setzen, Schleife über die Figurengrenze, Tempo-Trainer, Folgenwechsel hebt sie auf',`new Promise(res=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const t0=document.getElementById('trainer').checked; document.getElementById('trainer').checked=true; setPlaying(false);
    const f2=tl.H.filter(x=>x.item===1), f1=tl.H.filter(x=>x.item===0&&x.rep===2);
    jumpTo(f1.at(-2).start+.1); document.getElementById('absA').click(); jumpTo(f2[1].start+.1); document.getElementById('absB').click();
    r.bereich=!!schleife&&schleife===abs.s&&Math.abs(schleife.a-f1.at(-2).start)<1e-6&&Math.abs(schleife.b-(f2[1].start+f2[1].d))<1e-6&&playing&&+speedEl.value===60;
    r.info=/Schleife/.test(document.getElementById('absInfo').textContent)&&/Figur 1/.test(document.getElementById('absInfo').textContent)&&/Figur 2/.test(document.getElementById('absInfo').textContent);
    beat=schleife.b-.01; requestAnimationFrame(()=>requestAnimationFrame(()=>{ r.zurueck=beat<schleife.b-.5&&beat>=schleife.a-1e-6&&+speedEl.value===70;
      s.value='seq:k_disco2'; s.dispatchEvent(new Event('change')); setTimeout(()=>{ r.aufgehoben=!schleife&&abs.a===null&&document.getElementById('absInfo').textContent==='';
        document.getElementById('trainer').checked=t0; setPlaying(false); res({ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}); },2500); })); })`);
  await pruef('Rhythmus mittippen: genauer, früher und später Tipp werden erkannt, Leertaste tippt, Auswertung je Zählzeit',`(()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change')); setPlaying(false);
    document.getElementById('rhBtn').click(); r.offen=!!rh&&!document.getElementById('rhythmus').hidden; setPlaying(false);
    const st=rhythmusSchritte(tl[rh.rolle]), bps=baseBpm()/60*spd();
    beat=st[2].start; rhTipp(); r.genau=/Genau/.test(document.getElementById('rhText').textContent);
    beat=st[3].start-.2*bps; rhTipp(); r.frueh=/200 ms zu früh/.test(document.getElementById('rhText').textContent);
    beat=st[4].start+.1*bps; document.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true})); r.leertaste=rh.treffer.length===3&&/100 ms zu spät/.test(document.getElementById('rhText').textContent);
    r.tabelle=document.querySelectorAll('#rhText .rhTab tr').length>=2&&/1 von 3 Tipps genau/.test(document.getElementById('rhText').textContent);
    document.getElementById('rhZu').click(); r.zu=!rh&&document.getElementById('rhythmus').hidden;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Fehler-Lupe: Walzer-Grundschritt mit Fehler und richtig im Wechsel, Fehler wählbar, Beenden stellt die Folge wieder her',`(()=>{ const r={}, s=document.getElementById('source'); s.value='fig:b_w_box'; s.dispatchEvent(new Event('change'));
    const vorher=src; setPlaying(false); jumpTo(0); curItem=0; document.getElementById('lupeBtn').click();
    r.start=!!lupe&&!document.getElementById('lupe').hidden&&src.items.length===2&&src.items[0].fig==='_lupe'&&!!src.figs._lupe.lupe&&blocks.length===2;
    r.namen=!document.getElementById('seqlist').textContent.includes('(fehlt)')&&document.getElementById('seqlist').textContent.includes('mit Fehler');
    curItem=0; lupeStand(); r.fehlerText=document.getElementById('lupeJetzt').textContent.includes('mit Fehler'); curItem=1; lupeStand(); r.richtigText=document.getElementById('lupeJetzt').textContent.includes('richtig');
    const b=[...document.querySelectorAll('#lupeWahl button')], fl=b.find(x=>x.dataset.f==='flach'); r.wahl=b.length>=3&&!!fl; fl.click(); r.gewechselt=lupe.f.id==='flach'&&src.figs._lupe.lupe==='flach';
    document.getElementById('lupeZu').click(); r.ende=!lupe&&document.getElementById('lupe').hidden&&src===vorher;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Führung in Zeitlupe: Damensolo im Discofox – Spuren für Hand, Gewicht und Drehung, Zeitlupe, Schleife ab dem Schritt davor',`(()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const sp=speedEl.value, i=src.items.findIndex(x=>x.fig==='b_d_solo'), ra=itemRange(i); setPlaying(false); jumpTo(ra[0]+.5); curItem=i;
    document.getElementById('fueBtn').click(); r.start=!!fue&&!document.getElementById('fuehrung').hidden&&+speedEl.value===40&&schleife===fue.s&&fue.a<ra[0]&&fue.b===ra[1];
    r.spuren=document.querySelectorAll('#fueSpuren .fuH').length>=1&&document.querySelectorAll('#fueSpuren .fuG').length>=2&&document.querySelectorAll('#fueSpuren .fuD').length>=1&&/hebt die Hand/.test(document.getElementById('fueSpuren').textContent);
    beat=fue.d.drehung[0].a+.3; fuehrungStand(); r.jetzt=/Dame dreht/.test(document.getElementById('fueJetzt').textContent);
    document.getElementById('fueZu').click(); r.ende=!fue&&!schleife&&speedEl.value===sp&&document.getElementById('fuehrung').hidden;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Führungsquiz: aus Sicht der Dame, Namen verdeckt, hält an der Führung an, Auflösung in Zeitlupe, danach alles zurück',`(async()=>{ const r={}, cam0=document.getElementById('cam').value, sp=speedEl.value;
    document.getElementById('fuqBtn').click(); r.start=!!fuq&&!document.getElementById('fuq').hidden&&document.getElementById('cam').value==='dame'&&document.body.classList.contains('fquizVerdeckt')&&getComputedStyle(document.getElementById('stepname')).visibility==='hidden'&&src.items.length===2;
    document.getElementById('fuqSofort').click(); for(let i=0;i<60&&fuq.phase!=='frage';i++) await new Promise(x=>setTimeout(x,100));
    r.frage=fuq.phase==='frage'&&!playing&&Math.abs(beat-fuq.stop)<.05&&document.querySelectorAll('#fuqKnoepfe .fqOpt').length===3;
    const ziel=fuq.r.ziel, k=fuq.r.optionen.findIndex(o=>o.id===ziel); document.querySelectorAll('#fuqKnoepfe .fqOpt')[k].click();
    r.aufloesung=fuq.phase==='aufloesung'&&fuq.ok===1&&+speedEl.value===40&&!!schleife&&schleife===fuq.s&&playing&&!document.body.classList.contains('fquizVerdeckt')&&/Richtig/.test(document.getElementById('fuqText').textContent)&&document.getElementById('cam').value==='folgen';
    document.getElementById('fuqWeiter').click(); r.weiter=fuq.phase==='zeigen'&&!schleife&&fuq.n===1;
    document.getElementById('fuqZu').click(); r.ende=!fuq&&document.getElementById('cam').value===cam0&&speedEl.value===sp&&document.getElementById('fuq').hidden;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Modi wechseln: Abschnitt → Führungsquiz → Figuren-Quiz → zurück: Folge, Abschnitt, Kamera und Tempo wieder da, keine Ansage verrät die Lösung',`(async()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const name0=src.name, cam=document.getElementById('cam'), cam0=cam.value, sp0=speedEl.value, sag=document.getElementById('say'), sag0=sag.checked, gesagt=[], say0=say;
    abs.a=3; abs.ra=tl.H.find(x=>x.start>=3); abs.b=9; abs.rb=tl.H.filter(x=>x.start<9).at(-1); absStarten(); setPlaying(false); r.abschnitt=schleife===abs.s;
    sag.checked=true; say=t=>gesagt.push(t);
    document.getElementById('fuqBtn').click(); r.quiz=!!fuq&&cam.value==='dame'&&!(schleife&&schleife===abs.s);
    for(let n=0;n<2;n++){ document.getElementById('fuqSofort').click(); for(let i=0;i<60&&fuq.phase!=='frage';i++) await new Promise(x=>setTimeout(x,100)); if(n===0) document.querySelectorAll('#fuqKnoepfe .fqOpt')[0].click(), document.getElementById('fuqWeiter').click(); }
    r.stumm=!gesagt.some(t=>/Damensolo|Platzwechsel|Grundschritt/.test(t)); say=say0; sag.checked=sag0;
    fquizStart('Discofox'); r.wechsel=!fuq&&!!fq&&fq.quelle.name===name0&&!!fq.abs&&fq.abs.a===3;
    document.getElementById('fqZu').click();
    r.zurueck=!fq&&src.name===name0&&schleife===abs.s&&abs.a===3&&abs.b===9&&cam.value===cam0&&speedEl.value===sp0&&!playing;
    absAus(); return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)+' '+gesagt.join('/')}; })()`);
  await pruef('Schrittgröße: kurz neu berechnet, Vergleich zeigt drei Zeilen, zurück auf normal',`(()=>{ const r={}, g=document.getElementById('schrittGr'), s=document.getElementById('source'); s.value='seq:s_walzer2'; s.dispatchEvent(new Event('change'));
    const w=t=>{ const a=t.H.at(-1).to, b=t.H[0].from; return Math.hypot(a[0]-b[0],a[1]-b[1]); };
    g.value='0.7'; g.dispatchEvent(new Event('change')); r.kurz=SCHRITT_GROESSE===.7&&!!tl;
    document.getElementById('schrittVgl').click(); const z=document.querySelectorAll('#schrittInfo tr').length; r.tabelle=z===4&&!!document.querySelector('#schrittInfo tr.on')&&SCHRITT_GROESSE===.7;
    g.value='1'; g.dispatchEvent(new Event('change')); r.normal=SCHRITT_GROESSE===1&&document.getElementById('schrittInfo').innerHTML==='';
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)+' '+document.querySelector('.schrittInfo')?.textContent}; })()`);
  await pruef('Liedteile: Teil markieren rastet auf den Schlag, Figur zuordnen, Sprung zwei Takte vorher',`(async()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const n=44100*40, b=new ArrayBuffer(44+n*2), v=new DataView(b), w=(o,t)=>{ for(let i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)); };
    w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,44100,true); v.setUint32(28,88200,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,'data'); v.setUint32(40,n*2,true);
    music.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'})); await new Promise(x=>{ music.onloadedmetadata=x; setTimeout(x,3000); });
    mBpm=120; mOff=0; liedKey='prüfung|1'; liedZeigen(); r.sichtbar=!document.getElementById('lied').hidden;
    music.currentTime=10.15; await new Promise(x=>setTimeout(x,200)); document.getElementById('liedMark').click(); const t=liedTeile()[0];
    r.markiert=!!t&&Math.abs(t.t-10)<1e-6&&t.name==='Intro';
    const sel=document.querySelector('#liedListe .liedFig'); sel.value='1'; sel.dispatchEvent(new Event('change')); r.figur=liedTeile()[0].item===1&&liedTeile()[0].fig===src.items[1].fig;
    document.querySelector('#liedListe .liedGo').click(); const db=danceBpm(); r.sprung=Math.abs(music.currentTime-(10-8*60/db))<.05&&Math.abs(beat-(itemRange(1)[0]-8))<.1&&playing;
    setPlaying(false); music.pause(); delete user.lieder[liedKey]; saveStore(); document.getElementById('musicOff').click(); await new Promise(x=>setTimeout(x,50));
    r.weg=document.getElementById('lied').hidden;
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)+' db '+db}; })()`);
  await pruef('Übungsclip kurz: Bild für Bild als WebM, richtige Länge in der Datei, Einstellungen danach zurück',`(async()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    abs.a=0; abs.b=1.5; clipLetzter=null; const lf=document.getElementById('loopFig').checked; document.getElementById('clipBtn').click();
    for(let i=0;i<40&&!clip;i++) await new Promise(x=>setTimeout(x,50)); r.laeuft=!!clip;
    for(let i=0;i<1200&&(clip||!clipLetzter);i++) await new Promise(x=>setTimeout(x,100)); abs.a=abs.b=null;
    r.datei=!!clipLetzter&&/^Tanzsimulator Abschnitt[.]webm$/.test(clipLetzter.name)&&!playing&&festDt===null&&document.getElementById('loopFig').checked===lf;
    if(clipLetzter){ const w=webmLesen(new Uint8Array(await clipLetzter.blob.arrayBuffer())), soll=1.5/(baseBpm()/60*spd())*1000+1000; r.w=w.codec+' '+w.bloecke+' Bilder, '+Math.round(w.dauer)+' ms';
      r.inhalt=/^V_VP[89]$/.test(w.codec)&&w.keys>=1&&w.cues>=1&&Math.abs(w.dauer-soll)<120&&Math.abs(w.bloecke-w.dauer/40)<2; }
    return {ok:r.laeuft&&r.datei&&r.inhalt,info:JSON.stringify(r)}; })()`);
  await pruef('Übungsclip lang: Video hat die erwartete Länge, erstes und letztes Bild zeigen das Paar',`(async()=>{ const r={}, s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    abs.a=0; abs.b=6; const soll=6/(baseBpm()/60*spd())+1; clipLetzter=null; document.getElementById('clipBtn').click(); await new Promise(x=>setTimeout(x,300));
    for(let i=0;i<3000&&(clip||!clipLetzter);i++) await new Promise(x=>setTimeout(x,100)); abs.a=abs.b=null;
    r.datei=!!clipLetzter; if(!clipLetzter) return {ok:false,info:'keine Datei'};
    const v=document.createElement('video'); v.muted=true; v.src=URL.createObjectURL(clipLetzter.blob);
    await new Promise(x=>{ v.onloadedmetadata=x; v.onerror=x; setTimeout(x,5000); });
    r.meta=+v.duration.toFixed(2); if(!isFinite(v.duration)||v.duration<1){ r.ohneLaenge=true; v.currentTime=1e6; await new Promise(x=>{ v.onseeked=x; setTimeout(x,3000); }); }
    const d=v.duration; r.laenge=isFinite(d)&&Math.abs(d-soll)<.15;
    const hell=async t=>{ v.currentTime=t; await new Promise(x=>{ v.onseeked=x; setTimeout(x,3000); }); const c=document.createElement('canvas'); c.width=96; c.height=54; const g=c.getContext('2d'); g.drawImage(v,0,0,96,54);
      const p=g.getImageData(0,0,96,54).data; let m=0; for(let i=0;i<p.length;i+=4) m+=p[i]+p[i+1]+p[i+2]; return m/(p.length/4); };
    await hell(.5); const h0=await hell(.05), h1=await hell(Math.max(0,d-.1)); r.bilder=h0>15&&h1>15;   // erster Sprung nur zum Aufwärmen des Dekoders
    return {ok:r.datei&&r.laenge&&r.bilder,info:JSON.stringify(r)+' Länge '+(+d).toFixed(2)+' s (soll '+soll.toFixed(2)+'), hell '+h0.toFixed(0)+'/'+h1.toFixed(0)+', '+clipLetzter.name}; })()`);
  await pruef('Wege von oben: drei Paare im Quickstep, Wege gezeichnet, Begegnungen anklickbar',`(()=>{ const r={}, n=document.getElementById('pairsN'), n0=n.value; n.value='3'; n.dispatchEvent(new Event('change'));
    const s=document.getElementById('source'); s.value='seq:k_quick1'; s.dispatchEvent(new Event('change')); setPlaying(false);
    document.getElementById('raumBtn').click(); r.offen=!document.getElementById('raum').hidden&&raumDaten.wege.length===3&&raumDaten.wege[0].length>10;
    r.text=/Begegnung|Keine engen/.test(document.getElementById('raumText').textContent);
    const b=document.querySelector('#raumText button[data-b]'); if(b){ const z=raumDaten.beg[0]; b.click(); r.sprung=document.getElementById('raum').hidden&&Math.abs(beat-Math.max(0,z.t-1))<1e-6&&stepTarget===z.t+.5; } else { document.getElementById('raumZu').click(); r.sprung=true; }
    stepTarget=null; n.value=n0; n.dispatchEvent(new Event('change')); return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)+' Begegnungen: '+raumDaten.beg.length}; })()`);
  await pruef('Zählleiste im Figuren-Editor: Herr und Dame unter einer Zeitachse, Warnung bei Drehung während des Partnerschritts',`(()=>{ const r={}; document.querySelector('.tabs button[data-tab=fig]').click();
    figEdit={name:'Test',dance:'Discofox',bpm:120,steps:[S('L','vor',30,2,'1',-180),S('R','schliessen',0,2,'3')],dame:[S('R','rueck',30,1,'1'),S('L','schliessen',0,1,'2'),S('R','platz',0,2,'3')]};
    document.getElementById('figOwn').checked=true; renderFigSteps();
    r.reihen=document.querySelectorAll('#figSpur .zsH .zs').length===2&&document.querySelectorAll('#figSpur .zsD .zs').length===3;
    r.warnung=/dreht in Schritt 1 noch/.test(document.getElementById('figSpur').textContent)&&document.querySelectorAll('#figSpur .zs.konflikt').length===2;
    document.querySelector('#figSpur .zsD .zs[data-i="2"]').click(); r.klick=figWho==='D'; document.getElementById('figOwn').checked=false; setWho('H');
    document.querySelector('.tabs button[data-tab=play]').click(); return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Fortschritt im Einstieg und weitere Tänze: sichere Figur erscheint, Cha-Cha als Dame lernen',`(()=>{ const r={};
    localStorage.setItem('tanzsim_wdh',JSON.stringify({v:1,e:{'f|b_d_gs|H':{art:'fig',fig:'b_d_gs',role:'H',box:3,faellig:Date.now()+9e8,zuletzt:Date.now(),n:4}}}));
    einstiegAuf(); const f=document.getElementById('einstiegFortschritt');
    r.fortschritt=/Dein Fortschritt/.test(f.textContent)&&/Discofox/.test(f.textContent)&&f.querySelectorAll('button.sicher[data-fig="b_d_gs"]').length===1&&f.querySelectorAll('button.offen').length>5;
    const m=[...document.querySelectorAll('#einstiegTaenze .emz')]; r.mehr=m.length===8;
    const cc=m.find(x=>x.textContent.includes('Cha-Cha-Cha')); cc.querySelector('button[data-role="D"]').click();
    r.lernt=!!lern&&lern.role==='D'&&lern.stage===0&&src.name.includes('Cha-Cha-Cha')&&document.getElementById('einstieg').hidden; lernEnd();
    localStorage.removeItem('tanzsim_wdh'); setPlaying(false); const d=document.getElementById('danceSel'); d.value='*'; d.dispatchEvent(new Event('change'));
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Anschluss-Trainer im Cha-Cha: Frage nach der Haltung, kein Hinweis zum Neubeginn',`(()=>{ const r={}; anschlussFuer('b_c_gs','b_c_ny','Test');
    document.getElementById('ansSkip').click(); r.frage=ans.phase==='frage'&&document.getElementById('ansText').textContent.includes('die Haltung');
    r.ohneNeubeginn=!document.querySelector('#seqlist .loopbad'); const k=ans.w.optionen.findIndex(o=>o.falsch); document.querySelector('#anschluss .ansOpt[data-k="'+k+'"]').click();
    r.falsch=document.getElementById('ansText').textContent.includes('Fächer'); anschlussEnde(false); setPlaying(false);
    const d=document.getElementById('danceSel'); d.value='*'; d.dispatchEvent(new Event('change'));
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Quiz „Figur erraten“: Namen verdeckt, richtige Antwort, nächste Figur, Beenden stellt die Folge wieder her',`(()=>{ const r={}, d=document.getElementById('danceSel');
    d.value='Discofox'; d.dispatchEvent(new Event('change')); const vorher=src; document.getElementById('fquizBtn').click();
    const opt=document.querySelectorAll('#fqKnoepfe .fqOpt');
    r.start=!!fq&&!document.getElementById('fquiz').hidden&&opt.length===3&&src.items.length===1&&src.einmal===true&&fq.tanz==='Discofox';
    r.verdeckt=document.body.classList.contains('fquizVerdeckt')&&getComputedStyle(document.getElementById('figname')).visibility==='hidden'&&getComputedStyle(document.getElementById('seqlist')).visibility==='hidden';
    const fig=fq.runde.fig; opt[fq.runde.optionen.indexOf(fig)].click();
    r.richtig=document.getElementById('fqText').textContent.includes('Richtig')&&fq.ok===1&&!document.body.classList.contains('fquizVerdeckt');
    document.getElementById('fqWeiter').click(); r.weiter=fq.runde.fig!==fig&&document.querySelectorAll('#fqKnoepfe .fqOpt').length===3&&document.getElementById('fqText').textContent.includes('1 von 1');
    document.getElementById('fqZu').click(); r.ende=!fq&&document.getElementById('fquiz').hidden&&!document.body.classList.contains('fquiz')&&src===vorher;
    setPlaying(false); d.value='*'; d.dispatchEvent(new Event('change'));
    return {ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}; })()`);
  await pruef('Suche: „natural turn“ findet die Rechtsdrehung, Enter spielt sie, Tippfehler und leere Treffer werden verständlich angezeigt',`new Promise(res=>{ const i=document.getElementById('suche'), l=document.getElementById('sucheListe'), r={};
    const tipp=(t,dann)=>{ i.focus(); i.value=t; i.dispatchEvent(new Event('input')); setTimeout(dann,600); };
    tipp('natural turn',()=>{ const b=l.querySelectorAll('button'); r.liste=!l.hidden&&b.length>0&&/Rechtsdrehung/.test(b[0].textContent)&&/auch „Natural Turn“/.test(b[0].textContent);
      i.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true})); r.pfeil=l.querySelectorAll('button.on').length===1&&l.querySelectorAll('button')[1].classList.contains('on');
      i.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}));
      i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); r.gewaehlt=src.items.length===1&&/Rechtsdrehung/.test(allFigs()[src.items[0].fig].name)&&inDance(allFigs()[src.items[0].fig].dance)&&l.hidden&&i.value===''&&playing;
      tipp('hokey stik',()=>{ r.tipp=/Hockeystick/.test(l.textContent);
        tipp('xyzqwv',()=>{ r.leer=/Nichts gefunden/.test(l.textContent); i.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); r.esc=l.hidden;
          setPlaying(false); const d=document.getElementById('danceSel'); d.value='*'; d.dispatchEvent(new Event('change'));
          res({ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}); }); }); }); })`);
  await pruef('Suche: Tanz als Treffer stellt den Tanzfilter um, leeres Suchfeld zeigt die zuletzt gewählten Treffer',`new Promise(res=>{ const i=document.getElementById('suche'), l=document.getElementById('sucheListe'), r={};
    localStorage.removeItem('tanzsim_suche'); i.focus(); i.value='viennese'; i.dispatchEvent(new Event('input'));
    setTimeout(()=>{ const b=l.querySelector('button'); r.tanz=!!b&&b.textContent.includes('Wiener Walzer')&&b.textContent.includes('Tanz');
      i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); r.filter=document.getElementById('danceSel').value==='Wiener Walzer';
      i.focus(); i.dispatchEvent(new Event('focus')); r.zuletzt=!l.hidden&&l.textContent.includes('Zuletzt gewählt')&&l.textContent.includes('Wiener Walzer');
      i.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); i.blur(); localStorage.removeItem('tanzsim_suche');
      setPlaying(false); const d=document.getElementById('danceSel'); d.value='*'; d.dispatchEvent(new Event('change'));
      res({ok:Object.values(r).every(Boolean),info:JSON.stringify(r)}); },600); })`);
  await pruef('Übungsaufgabe per Link: Lernmodus mit Hinweis und Rollenwahl, Übergang, eigene Folge, beschädigter Link; Teilen erzeugt den passenden Link',`new Promise(async res=>{ const r={}, dlg=document.getElementById('aufgabe'), txt=()=>document.getElementById('aufgabeText').textContent;
    const oeffne=async d=>{ location.hash=typeof d==='string'?d:'#aufgabe='+b64e(JSON.stringify({v:1,...d})); await new Promise(z=>setTimeout(z,400)); };
    try{
      await oeffne({t:'lern',k:'seq:k_walzer1',i:1,s:2,h:'Achte auf <b>den Rückschritt</b>'});
      r.lernDialog=!dlg.hidden&&txt().includes('Achte auf <b>den Rückschritt</b>')&&/Figur 2 von/.test(txt())&&/Stufe 3/.test(txt())&&!location.hash&&document.querySelectorAll('#aufgabeKnoepfe button[data-r]').length===2;
      document.querySelector('#aufgabeKnoepfe button[data-r="D"]').click();
      r.lernStart=dlg.hidden&&!!lern&&lern.stage===2&&lern.item===1&&lern.role==='D'&&document.getElementById('source').value==='seq:k_walzer1';
      let url=null; const p0=window.prompt; window.prompt=(m,d)=>{ if(/^Hinweis/.test(m)) return 'Bitte langsam'; url=d; return null; };
      aufgabeTeilen.zuletzt=null; await new Promise(z=>{ document.getElementById('learnTeilen').click(); setTimeout(z,500); }); window.prompt=p0; url=url||aufgabeTeilen.zuletzt;
      const lb=document.getElementById('linkBox'); r.qr=!lb.hidden&&!!document.querySelector('#linkText svg path')&&document.getElementById('linkFeld').value===url; document.getElementById('linkOk').click(); r.qrZu=lb.hidden;
      const geteilt=url&&aufgabeLesen(url.split('#aufgabe=')[1]); r.teilen=!!geteilt&&geteilt.t==='lern'&&geteilt.quelle==='seq:k_walzer1'&&geteilt.item===1&&geteilt.stage===2&&geteilt.role==='D'&&geteilt.hinweis==='Bitte langsam';
      await oeffne({t:'ueb',a:'b_w_box',b:'b_w_vw'}); r.uebDialog=!dlg.hidden&&/Übergang üben/.test(txt());
      document.getElementById('aufgabeLos').click(); r.uebStart=!lern&&!!ans&&ans.w.A==='b_w_box'&&ans.w.B==='b_w_vw'&&dlg.hidden; anschlussEnde(false);
      await oeffne({t:'lern',e:{n:'Aufgabenfolge',b:96,i:[['b_d_gs',1],['b_d_solo',1]],f:{}},r:'H',i:0,s:0});
      r.eigen=!dlg.hidden&&/Aufgabenfolge/.test(txt())&&!!document.getElementById('aufgabeLos'); document.getElementById('aufgabeLos').click();
      r.eigenStart=!!lern&&lern.role==='H'&&src.name==='Aufgabenfolge'&&src.items.length===2; lernEnd();
      await oeffne('#aufgabe=kaputt!!'); r.kaputt=!dlg.hidden&&/✖/.test(txt()); await oeffne({t:'ueb',a:'b_w_box',b:'b_w_rw'}); r.passtNicht=!dlg.hidden&&/passt nicht/.test(txt());
      document.getElementById('aufgabeZu').click(); r.zu=dlg.hidden;
      for(const k of Object.keys(user.seqs)) if(/^s_link/.test(k)&&user.seqs[k].name==='Aufgabenfolge') delete user.seqs[k]; saveStore();
      setPlaying(false); const d=document.getElementById('danceSel'); d.value='*'; d.dispatchEvent(new Event('change'));
      res({ok:Object.values(r).every(Boolean),info:JSON.stringify(r)});
    }catch(e){ res({ok:false,info:'Fehler: '+e.message+' '+JSON.stringify(r)}); } })`);
  await pruef('Folgenwechsel und Neubeginn während der Einzelschritt-Wiedergabe setzen Ziel, Fußspuren, Markierung und Schrittdiagramm zurück',`new Promise(res=>{ const s=document.getElementById('source'), pr=document.getElementById('prints'), pr0=pr.value;
    s.value='seq:k_slowfox1'; s.dispatchEvent(new Event('change')); pr.value='spur'; jumpTo(0); setPlaying(true);
    setTimeout(()=>{ setPlaying(false); markStep({weight:true,to:[0,0],yaw:[0,0]},'H'); document.getElementById('stepbtn').click(); const zustand=()=>({ziel:stepTarget,spuren:prints.length,diagramm:diagram.children.length,item:curItem});
      const vor=zustand(); document.getElementById('reset').click(); const neu=zustand();   // Neubeginn derselben Folge, Wiedergabe bleibt im Einzelschritt
      document.getElementById('stepbtn').click(); setTimeout(()=>{ s.value='seq:k_disco1'; s.dispatchEvent(new Event('change')); const nach=zustand(); setPlaying(false); pr.value=pr0;
        res({ok:vor.ziel!==null&&vor.spuren>0&&vor.item>=0&&neu.ziel===null&&neu.spuren===0&&neu.item===-1&&nach.ziel===null&&nach.spuren===0&&nach.diagramm===0&&nach.item===-1,
          info:'vorher '+JSON.stringify(vor)+', nach Neubeginn '+JSON.stringify(neu)+', nach Folgenwechsel '+JSON.stringify(nach)}); },400); },1500); })`);
  await pruef('Speichern: „Gespeichert“ nur nach erfolgreichem Schreiben; bei vollem Speicher Meldung, Daten bleiben exportierbar',`(()=>{ const orig=Storage.prototype.setItem, r={};
    const exportiert=()=>JSON.parse(JSON.stringify({figures:user.figures,seqs:user.seqs}));   // dieselben Daten, die „Exportieren“ schreibt
    try{
      Storage.prototype.setItem=function(){ throw new DOMException('Kontingent überschritten','QuotaExceededError'); };
      document.querySelector('.tabs button[data-tab=fig]').click(); figKey=null; figEdit={name:'Speichertest Figur',dance:'Discofox',bpm:120,steps:[S('L','rueck',20,1,'1'),S('R','platz',0,1,'2'),S('L','tap',0,1,'3')]}; renderFigSteps();
      document.getElementById('figSave').click(); const fk=figKey; r.figKnopf=document.getElementById('figSave').textContent; r.figMeldung=!document.getElementById('speicherMeldung').hidden&&/voll/.test(document.getElementById('speicherMeldung').textContent);
      r.figExport=!!exportiert().figures[fk]; document.getElementById('speicherMeldung').querySelector('button').click();
      document.querySelector('.tabs button[data-tab=seq]').click(); seqKey=null; seqEdit={name:'Speichertest Folge',bpm:120,items:[{fig:'b_d_gs',rep:2}]}; renderSeqItems();
      document.getElementById('seqSave').click(); const sk=seqKey; r.seqKnopf=document.getElementById('seqSave').textContent; r.seqMeldung=!document.getElementById('speicherMeldung').hidden; r.seqExport=!!exportiert().seqs[sk];
      r.dauerhaft=!!(JSON.parse(localStorage.getItem(STORE))||{seqs:{}}).seqs[sk];
      Storage.prototype.setItem=orig; document.getElementById('speicherMeldung').hidden=true;
      document.getElementById('seqSave').click(); r.okKnopf=document.getElementById('seqSave').textContent; r.okDauerhaft=!!JSON.parse(localStorage.getItem(STORE)).seqs[sk]; r.okMeldung=!document.getElementById('speicherMeldung').hidden;
      delete user.seqs[sk]; delete user.figures[fk]; saveStore(); fillSource(); fillSeqSel(); fillFigSel();
    } finally { Storage.prototype.setItem=orig; document.querySelector('.tabs button[data-tab=play]').click(); }
    return {ok:/Nicht gespeichert/.test(r.figKnopf)&&r.figMeldung&&r.figExport&&/Nicht gespeichert/.test(r.seqKnopf)&&r.seqMeldung&&r.seqExport&&!r.dauerhaft&&/Gespeichert/.test(r.okKnopf)&&!/Nicht/.test(r.okKnopf)&&r.okDauerhaft&&!r.okMeldung,info:JSON.stringify(r)}; })()`);
  await pruef('Infokarte zur Figur',`(()=>{ const s=document.getElementById('source'); s.value='fig:b_d_brezel'; s.dispatchEvent(new Event('change'));
    return new Promise(r=>setTimeout(()=>{ const t=document.querySelector('#figInfo summary').textContent; r({ok:/Brezel/.test(t)&&/Gold/.test(t),info:t}); },3000)); })()`);
  await pruef('Herkunft der Technik in Figurenkarte und Technikansicht: belegt, nur Quellenlink, abgeleitet',`new Promise(res=>{ const s=document.getElementById('source'), tc=document.getElementById('techOn'), r={};
    const pruefe=(fig,fertig)=>{ s.value='fig:'+fig; s.dispatchEvent(new Event('change')); setPlaying(false); jumpTo(.2); tc.checked=true;
      setTimeout(()=>{ tc.onchange(); const karte=document.querySelector('#figInfo .beleg'), tech=document.querySelector('#techBox .beleg');
        fertig({karte:karte?karte.textContent:'',link:karte&&karte.querySelector('a')?karte.querySelector('a').textContent:'',technik:tech?tech.textContent:'',haken:document.querySelectorAll('#techBox td.q').length}); },1500); };
    pruefe('b_sf_bweave',a=>{ r.belegt=a; pruefe('b_am_ganz',b=>{ r.potsdam=b; pruefe('b_d_gs',c=>{ r.abgeleitet=c; tc.checked=false; tc.onchange();
      const ok=/BallroomGuide/.test(r.belegt.link)&&r.belegt.haken>0&&/belegt/.test(r.belegt.technik)
        &&/Couple-Linedance Potsdam/.test(r.potsdam.link)&&!/Ballroom/.test(r.potsdam.karte)&&r.potsdam.haken===0&&/nicht belegt/.test(r.potsdam.technik)
        &&!r.abgeleitet.link&&/Keine Quelle/.test(r.abgeleitet.karte)&&r.abgeleitet.haken===0&&/Keine Quelle/.test(r.abgeleitet.technik);
      res({ok,info:'Basic Weave: '+r.belegt.link+', '+r.belegt.haken+' Felder ✓ · Annemarie: '+r.potsdam.link+' · Discofox-Grundschritt: '+r.abgeleitet.karte.slice(0,40)}); }); }); }); })`);
  await pruef('Filter Kursstufe',`(()=>{ const s=document.getElementById('stufeSel'), n=()=>document.querySelectorAll('#source optgroup[data-f] option').length, a=n();
    s.value='1'; s.dispatchEvent(new Event('change')); const b=n(); s.value='5'; s.dispatchEvent(new Event('change')); return {ok:b>0&&b<a,info:a+' → '+b+' Figuren'}; })()`);
  await pruef('Folgen-Generator',`(()=>{ document.getElementById('randBtn').click(); const t=document.getElementById('genOut').textContent; return {ok:/✔/.test(t),info:t.slice(0,80)}; })()`);
  await pruef('Technikdaten',`(()=>{ document.getElementById('techOn').checked=true; return new Promise(r=>setTimeout(()=>{ document.getElementById('techOn').onchange(); const n=document.querySelectorAll('#techBox table.tech tr').length; r({ok:n>2,info:n+' Zeilen'}); },4000)); })()`);
  await pruef('Tanzlehrer-Ansicht',`(()=>{ document.getElementById('lehrerBtn').click(); const t=document.getElementById('lehrerInhalt').textContent, v=!document.getElementById('lehrer').hidden; document.getElementById('lehrerZu').click(); return {ok:v&&/Typische Fehler/.test(t)&&/Hinweise für Damen/.test(t)}; })()`);
  await pruef('Profi-Lernmodus: Stopp nach dem Schritt',`(()=>{ document.getElementById('profiBtn').click(); const b0=beat; document.getElementById('proWeiter').click(); return new Promise(r=>setTimeout(()=>{ const t=document.getElementById('proSchritt').textContent, st=!playing, m=mGewicht.visible; const b1=beat; document.getElementById('proZu').click(); r({ok:st&&m&&b1>b0&&t.length>2,info:t+' (Schlag '+b0.toFixed(1)+' → '+b1.toFixed(1)+')'}); },5000)); })()`);
  await pruef('Turniermodus',`(()=>{ const c=document.getElementById('turnierOn'); c.checked=true; c.onchange(); return new Promise(r=>setTimeout(()=>{ const t=document.getElementById('turnierInfo').textContent, n=turnierG.children.length; c.checked=false; c.onchange(); r({ok:/Blick/.test(t)&&n>8,info:t.slice(0,70)}); },900)); })()`);
  await pruef('Figuren-Qualitätsprüfung',`(()=>{ document.getElementById('qualBtn').click(); return new Promise(r=>setTimeout(()=>{ const t=document.getElementById('qualOut').textContent; r({ok:/geprüft/.test(t),info:t.slice(0,70)}); },4000)); })()`);
  await pruef('Goldfolge per Knopf',`(()=>{ document.querySelector('.genSt[data-st="4"]').click(); const t=document.getElementById('genOut').textContent; return {ok:/✔/.test(t),info:t.slice(0,60)}; })()`);
  /* Abspielen neuer Kursfolgen: Wiedergabe läuft, Schleife (Neubeginn) ohne Fehler, Schrittansicht gefüllt */
  /* Rundenwechsel: nicht nach fester Wartezeit prüfen (die Spielzeit hängt an der Bildrate, die erste Vorausberechnung kann auf schwachen
     Rechnern Sekunden dauern), sondern warten, bis der Neubeginn beobachtbar eingetreten ist, und dann den Zustand genau prüfen:
     genau ein Neubeginn (taktBasis = alte Länge), die neue Runde ist eine neue Zeitleiste, die Zählung läuft lückenlos weiter. */
  const spiel=key=>`new Promise(r=>{ const s=document.getElementById('source'); s.value='seq:${key}'; s.dispatchEvent(new Event('change')); speedEl.value=150;
    const alt=tl, t0=tl.total, m=tl.H[0].meter, letzte=taktZaehl(Math.ceil(t0)-1); jumpTo(t0-.3); setPlaying(true); const t=performance.now();
    const iv=setInterval(()=>{ if(taktBasis<t0&&performance.now()-t<30000) return; clearInterval(iv);
      const z={basis:taktBasis,beat:+beat.toFixed(2),neu:tl!==alt,zaehl0:taktZaehl(0),erwartet:letzte%m+1,ms:Math.round(performance.now()-t)};
      setTimeout(()=>{ const ex=document.getElementById('explain').textContent; setPlaying(false);
        r({ok:z.basis===t0&&z.neu&&z.beat>=0&&z.beat<tl.total&&z.zaehl0===z.erwartet&&!!document.querySelector('#seqlist .cur')&&ex.length>20&&!document.querySelector('#seqlist .loopbad'),
          info:'Durchlauf '+t0+' Schläge, Neubeginn nach '+z.ms+' ms bei Schlag '+z.beat+', Zählung '+letzte+' → '+z.zaehl0+(z.zaehl0===z.erwartet?'':' (erwartet '+z.erwartet+')')}); },800); },50); })`;
  await pruef('Kursfolge Slowfox Bronze abspielen und neu beginnen',spiel('k_slowfox1'));
  await pruef('Kursfolge Salsa Bronze abspielen und neu beginnen',spiel('k_salsa1'));
  /* Armführung: Figuren mit Linie, Zug und kreisender Hand abspielen – die Hände müssen sich bewegen, ohne Skriptfehler */
  const arme=fig=>`(()=>{ const s=document.getElementById('source'); s.value='fig:${fig}'; s.dispatchEvent(new Event('change')); speedEl.value=150; setPlaying(true); beat=0;
    const p0=herr.j.haL.position.clone(); return new Promise(r=>setTimeout(()=>{ const d=herr.j.haL.position.distanceTo(p0); r({ok:d>.01&&isFinite(d),info:'linke Hand des Herrn bewegt sich '+d.toFixed(2)+' m'}); },4000)); })()`;
  await pruef('Armführung: New Yorker (Linie)',arme('b_c_ny'));
  await pruef('Armführung: Rope Spinning (Hand kreist über dem Kopf)',arme('b_c_rope'));
  await pruef('Einwickeln: ins Körbchen führt ein Händepaar über den Kopf, normaler Wechsel nur kleiner Bogen',`new Promise(res=>{ const p0=playing, b0=beat; setPlaying(false); beat=4.2;   // feste Stelle: das Ergebnis hängt von der Haltung der Tänzer ab
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ const r=(()=>{ const sty=Object.values(STYLES)[0]; 
    const a=handTargets('zu',sty,herr,dame), e=handTargets('korb',sty,herr,dame), w=wickelWeg(handTargets('korb',sty,herr,dame),a,.5,'zu','korb',herr,dame);
    const n=wickelWeg(handTargets('offen',sty,herr,dame),handTargets('zu',sty,herr,dame),.5,'zu','offen',herr,dame);
    const kopf=Math.min(herr.headPos.y,dame.headPos.y), hoch=Math.max(...Object.values(w).map(v=>v.y)), nh=Math.max(...Object.values(n).map(v=>v.y));
    return {ok:hoch>kopf&&nh<kopf,info:'Körbchen '+hoch.toFixed(2)+' m, offen '+nh.toFixed(2)+' m, Kopf '+kopf.toFixed(2)+' m'}; })(); beat=b0; setPlaying(p0); res(r); })); })`);
  const durch=fig=>`new Promise(res=>{ const s=document.getElementById('source'); s.value='fig:${fig}'; s.dispatchEvent(new Event('change')); speedEl.value=150; setPlaying(true); beat=0;
    const segD=(p,a,b)=>{ const ab=b.clone().sub(a), t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/Math.max(ab.lengthSq(),1e-9))); return a.clone().addScaledVector(ab,t).distanceTo(p); };
    const segSeg=(a,b,c,d)=>{ let m=9; for(let i=0;i<=8;i++) m=Math.min(m,segD(a.clone().lerp(b,i/8),c,d)); return m; };
    let w=9; const t0=performance.now(); const iv=setInterval(()=>{ for(const [A,B] of [[herr,dame],[dame,herr]]){ const top=B.sh.L.clone().add(B.sh.R).multiplyScalar(.5), hip=top.clone(); hip.y-=.42*B.k;
      for(const q of 'LR') for(const [a,b] of [[A.sh[q],A.j['el'+q].position],[A.j['el'+q].position,A.j['ha'+q].position]]) w=Math.min(w,segSeg(a,b,hip,top)-(B.fem?.12:.14)*B.k,segSeg(a,b,B.headPos,B.headPos)-.1*B.k); }
      if(performance.now()-t0>6000){ clearInterval(iv); setPlaying(false); res({ok:w>-.05,info:'kleinster Abstand Arm–Partner '+(w*100).toFixed(0)+' cm (Kontakt bis −5 cm erlaubt)'}); } },40); })`;
  await pruef('Arme gehen nicht durch den Partner: Rope Spinning',durch('b_c_rope'));
  await pruef('Arme gehen nicht durch den Partner: Körbchen',durch('b_d_korb'));
  await pruef('An der Wand entlang: Slowfox beginnt an der langen Seite, Herr schaut zur Wand',`(()=>{ const s=document.getElementById('source'); s.value='seq:k_slowfox1'; s.dispatchEvent(new Event('change'));
    const a=evalRaw(tl.H,0); return {ok:WAND.an&&document.getElementById('wandOn').checked&&a.sup[1]>0.3&&Math.abs(Math.cos(a.h)-1)<.05,info:'Start bei z='+a.sup[1].toFixed(2)+' m, Blick '+Math.round(a.h*57.3)+'°'}; })()`);
  await pruef('Übung Ausrichtung: Frage erscheint am Figurenanfang, richtige Antwort setzt fort',`new Promise(res=>{ const q=document.getElementById('quizOn'); q.checked=true; q.dispatchEvent(new Event('change'));
    const s=document.getElementById('source'); s.value='seq:k_slowfox1'; s.dispatchEvent(new Event('change')); beat=0; setPlaying(true);
    setTimeout(()=>{ const box=document.getElementById('quiz'), n=box.querySelectorAll('button').length, a=evalRaw(tl.H,0), al=ausrichtung(a.sup,a.h);
      const b=[...box.querySelectorAll('button')].find(x=>x.dataset.k===al.kurz); if(b) b.click(); const txt=document.getElementById('quizAntwort')?.textContent||'';
      setTimeout(()=>{ const weiter=playing&&box.hidden; q.checked=false; q.dispatchEvent(new Event('change')); res({ok:!box.hidden===false&&n===8&&/Richtig/.test(txt)&&weiter,info:n+' Antworten, „'+txt+'“, weiter: '+weiter}); },1500); },2500); })`);
  await pruef('Annemarie-Polka: Partnerwechsel mit drei Paaren – nach einer Runde tanzt die Dame beim nächsten Herrn',`new Promise(res=>{ const n=document.getElementById('pairsN'); n.value='3'; n.dispatchEvent(new Event('change'));
    const s=document.getElementById('source'); s.value='seq:s_annemarie'; s.dispatchEvent(new Event('change')); setPlaying(false); jumpTo(4);
    setTimeout(()=>{ const vorher=dame.P.distanceTo(herr.P); jumpTo(20); setTimeout(()=>{ const zuHerr=dame.P.distanceTo(herr.P), zuNaechstem=dame.P.distanceTo(extra[0].H.P);
      n.value='1'; n.dispatchEvent(new Event('change')); res({ok:vorher<.8&&zuNaechstem<.8&&zuHerr>1,info:'Runde 1: Dame '+vorher.toFixed(2)+' m vom eigenen Herrn; Runde 2: '+zuNaechstem.toFixed(2)+' m vom nächsten, '+zuHerr.toFixed(2)+' m vom eigenen'}); },1500); },1500); })`);
  await pruef('Takt: Cha-Cha beginnt auf 2 – Einzählen endet auf der „1“',`(()=>{ const s=document.getElementById('source'); s.value='fig:b_c_gs'; s.dispatchEvent(new Event('change'));
    const r=[einzaehl(-5,true),einzaehl(-2,true),einzaehl(-1,true),taktZaehl(0),taktZaehl(3)].join(); return {ok:r==='5,8,1,2,1',info:r}; })()`);
  await pruef('Takt: betonte Eins läuft über Discofox-Figurenwechsel weiter',`(()=>{ const s=document.getElementById('source'); s.value='seq:k_disco1'; s.dispatchEvent(new Event('change'));
    const r=[taktZaehl(0),taktZaehl(4),taktZaehl(6),taktZaehl(8)].join(); return {ok:r==='1,1,3,1',info:r}; })()`);
  await pruef('Editor zeigt nicht schleifbare Folge an',`(()=>{ seqEdit={name:'x',bpm:90,items:[{fig:'b_w_vw',rep:1},{fig:'b_w_nat',rep:1}]}; renderSeqItems(); const t=document.querySelector('#seqItems .loopinfo').textContent; return {ok:/Keine Schleife/.test(t),info:t.slice(0,70)}; })()`);
  await pruef('Generator: Endfigur über der Höchststufe nicht wählbar',`(()=>{ document.querySelector('.tabs button[data-tab=seq]').click(); const d=document.getElementById('danceSel'); d.value='Discofox'; d.dispatchEvent(new Event('change'));
    document.querySelector('details.gen').open=true; fillGen(); const g=document.getElementById('genStufe'); g.value='2'; g.dispatchEvent(new Event('change')); const o=[...document.getElementById('genEnde').options].find(o=>o.value==='b_d_brezel');
    document.querySelector('.tabs button[data-tab=play]').click(); return {ok:!!o&&o.disabled,info:o?o.textContent:'fehlt'}; })()`);
  await pruef('Figuren-Editor prüft die bearbeitete Figur',`(()=>{ document.querySelector('.tabs button[data-tab=fig]').click(); figEdit={name:'Test',dance:'Langsamer Walzer',bpm:90,steps:[S('L','vor',30,1,'1'),S('L','vor',30,1,'2')]}; renderFigSteps();
    const t=document.getElementById('figQual').textContent; document.querySelector('.tabs button[data-tab=play]').click(); return {ok:/zweimal hintereinander/.test(t)&&/Phrase/.test(t),info:t.slice(0,90)}; })()`);
  await pruef('Videoclip-Bild bei Grafik hoch mit Umgebungsverdeckung ist nicht schwarz und hat die volle Größe',`(()=>{ const g0=$('gfx').value; $('gfx').value='hoch'; $('gfx').dispatchEvent(new Event('change'));
    const aktiv=aoAktiv(); zeichne(); const c=document.createElement('canvas'); c.width=64; c.height=40; const g=c.getContext('2d'); g.drawImage(renderer.domElement,0,0,64,40);   // wie js/clip.js direkt nach dem Zeichnen
    const d=g.getImageData(0,0,64,40).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]+d[i+1]+d[i+2]; const hell=s/(d.length/4), W=renderer.domElement.width;
    $('gfx').value=g0; $('gfx').dispatchEvent(new Event('change'));
    return {ok:aktiv&&hell>30&&W===Math.round(innerWidth*renderer.getPixelRatio()),info:'AO aktiv: '+aktiv+', mittlere Helligkeit '+Math.round(hell)+', Breite '+W}; })()`);
  await pruef('Automatik: zu langsam bei „hoch“ schaltet zuerst nur die Umgebungsverdeckung ab, ein fest gewähltes „hoch“ bleibt mit Verdeckung',`(()=>{ const g0=look.g, a0=look.aoAus;
    $('gfx').value='auto'; $('gfx').dispatchEvent(new Event('change')); look.ga='hoch'; applyGfx();
    fpsLast=performance.now(); fpsT=3000; fpsN=10; watchFps(); const nachEins=[gfxQ,aoAktiv()].join();
    $('gfx').value='hoch'; $('gfx').dispatchEvent(new Event('change')); const fest=aoAktiv();
    look.g=g0; if(a0===undefined) delete look.aoAus; else look.aoAus=a0; applyGfx();
    return {ok:nachEins==='hoch,false'&&fest,info:'nach einer langsamen Messung: '+nachEins+' · fest „hoch“: AO '+fest}; })()`);
  await pruef('Kontaktschatten: dunkler, weicher Fleck unter dem Paar bei „mittel“, keiner bei „niedrig“',`(()=>{ const g0=$('gfx').value, r={};
    for(const q of ['mittel','niedrig']){ $('gfx').value=q; $('gfx').dispatchEvent(new Event('change')); zeichne();
      const rt=kontakt.rt, n=rt.width, buf=new Uint8Array(n*n*4); renderer.readRenderTargetPixels(rt,0,0,n,n,buf);
      let max=0, weich=0; for(let i=3;i<buf.length;i+=4){ if(buf[i]>max) max=buf[i]; if(buf[i]>5&&buf[i]<max*.5) weich++; }
      r[q]={sichtbar:kontakt.flaeche.visible,max,weich}; }
    $('gfx').value=g0; $('gfx').dispatchEvent(new Event('change'));
    return {ok:r.mittel.sichtbar&&r.mittel.max>60&&r.mittel.weich>200&&!r.niedrig.sichtbar,info:JSON.stringify(r)}; })()`);
  await pruef('Figuren: keine sichtbaren Gelenkkugeln an Knie und Ellbogen, Dreiecke je Tänzer unter 60 000',`(()=>{ const r={};
    for(const [n,d] of [['Herr',herr],['Dame',dame]]){ const kugeln=['knL','knR','elL','elR'].filter(k=>d.j[k].isMesh&&d.j[k].visible).length;
      let tri=0; for(const m of d.meshes) if(m.geometry){ const g=m.geometry; tri+=(g.index?g.index.count:g.attributes.position.count)/3; } r[n]=kugeln+' Kugeln, '+Math.round(tri)+' Dreiecke'; r[n+'ok']=kugeln===0&&tri<60000; }
    return {ok:r.Herrok&&r.Dameok,info:r.Herr+' · '+r.Dame}; })()`);
  await pruef('Neuer Kopf: kein Comic-Mund (Torus) und keine Kegelnase, alter Kopf bleibt als kopfAlt im Code',`(()=>{ const r={};
    for(const [n,d] of [['Herr',herr],['Dame',dame]]){ const g=[]; d.headG.traverse(o=>{ if(o.isMesh) g.push(o.geometry.type); }); r[n]=g.includes('TorusGeometry')||g.includes('ConeGeometry'); }
    return {ok:!r.Herr&&!r.Dame&&typeof Dancer.prototype.kopfAlt==='function'&&typeof Dancer.prototype.kopfNeu==='function',info:'Comic-Teile Herr '+r.Herr+', Dame '+r.Dame}; })()`);
  await pruef('Umgebungsverdeckung: macht nichts heller, Hintergrund bleibt gleich, wirkt auch in der Übersicht von außerhalb des Raums',`(()=>{ const g0=$('gfx').value, a0=aoOn, sh=$('show').value;
    $('gfx').value='hoch'; $('gfx').dispatchEvent(new Event('change')); $('show').value='H'; $('show').dispatchEvent(new Event('change')); overview(); controls.update();
    const bild=()=>{ zeichne(); const c=document.createElement('canvas'); c.width=160; c.height=100; const x=c.getContext('2d'); x.drawImage(renderer.domElement,0,0,160,100); return x.getImageData(0,0,160,100).data; };
    aoOn=true; const mit=bild(); aoOn=false; const ohne=bild(); aoOn=a0;
    let heller=0, dunkler=0, ecke=0; for(let i=0;i<mit.length;i+=4){ const d=(mit[i]+mit[i+1]+mit[i+2])-(ohne[i]+ohne[i+1]+ohne[i+2]); if(d>9) heller++; if(d<-15) dunkler++; }
    for(let i=0;i<3;i++) ecke=Math.max(ecke,Math.abs(mit[i]-ohne[i]));
    $('show').value=sh; $('show').dispatchEvent(new Event('change')); $('gfx').value=g0; $('gfx').dispatchEvent(new Event('change'));
    return {ok:heller<20&&ecke<=2&&dunkler>40,info:'heller: '+heller+' Pixel, dunkler: '+dunkler+' Pixel, Ecke (Hintergrund) Abweichung '+ecke}; })()`);
}catch(e){ ok=false; console.log('✖ Starttest abgebrochen: '+e.message); }
finally{ try{ ws&&ws.close(); }catch(e){} ch.kill(); await sleep(800); fs.rmSync(profil,{recursive:true,force:true,maxRetries:5,retryDelay:300}); }
for(const f of fehler) console.log('✖ '+f);
console.log(ok&&!fehler.length?'Starttest bestanden':'Starttest fehlgeschlagen');
process.exit(ok&&!fehler.length?0:1);
