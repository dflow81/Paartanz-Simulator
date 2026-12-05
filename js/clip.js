/* ================= Übungsclip als Video speichern =================
   Nimmt den markierten Übungsabschnitt („Abschnitt üben“ in js/ueben.js) einmal auf – ohne Abschnitt die aktuelle Figur – und speichert
   ihn als Videodatei: das Bild der gewählten Kamera, darüber Zählzeit, Schritte von Herr und Dame in ihren Farben, Figurname und
   Legende. Aufgenommen wird im eingestellten Tempo, Bild für Bild: Jedes Videobild ist genau 1/25 s Tanzzeit (festDt in js/app.js),
   kodiert mit WebCodecs (VP9 oder VP8) und als WebM gespeichert (js/webm.js). Zeichnet der Rechner langsam, dauert nur die Aufnahme
   länger – Tempo, Zählzeit und Länge im Video stimmen trotzdem. Ohne WebCodecs: Echtzeit-Aufnahme mit MediaRecorder (MP4 oder WebM).
   Höchstens 960 Pixel breit. */
let clip=null;
const CLIP_BREITE=960, CLIP_BILDER=25, CLIP_STAND=500;
function clipFormat(){
  if(typeof MediaRecorder==='undefined') return null;
  return ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>{ try{ return MediaRecorder.isTypeSupported(t); }catch(e){ return false; } })||null;
}
function clipBereich(){
  if(typeof abs!=='undefined'&&abs.a!==null&&abs.b!==null) return {a:Math.min(abs.a,abs.b),b:Math.max(abs.a,abs.b),name:'Abschnitt'};
  if(!tl) return null; const i=curItem>=0?curItem:0, r=itemRange(i); if(!r) return null;
  const F=allFigs()[src.items[i].fig]; return {a:r[0],b:r[1],name:F?F.name.replace(/\s*\(.*?\)/g,''):'Figur'};
}
/* Ein Bild zusammensetzen: 3D-Ansicht + Texte wie im Programm */
function clipMalen(g,W,H){
  const gl=renderer.domElement; g.drawImage(gl,0,0,W,H);
  const s=W/960, rechts=W-16*s, txt=(t,y,px,farbe,gew='')=>{ if(!t) return; g.font=`${gew} ${Math.round(px*s)}px system-ui,sans-serif`; g.fillStyle=farbe; g.fillText(t,rechts,y*s); };
  g.textAlign='right'; g.textBaseline='top'; g.shadowColor='#000'; g.shadowBlur=8*s;
  txt($('count').textContent,10,64,'#ffd166','bold'); txt($('stepname').textContent,82,19,'#ffffff'); txt($('damename').textContent,106,16,'#ff9db0'); txt($('figname').textContent,128,14,'#9fb4ff');
  g.shadowBlur=0; g.textAlign='left'; g.textBaseline='middle'; g.font=`${Math.round(13*s)}px system-ui,sans-serif`;
  const y=H-18*s; let x=14*s;
  for(const [farbe,name] of [['#3d7bff','Herr'],['#ff4d6d','Dame']]){ g.fillStyle=farbe; g.beginPath(); g.arc(x+5*s,y,5*s,0,7); g.fill(); g.fillStyle='#fff'; g.fillText(name,x+14*s,y); x+=g.measureText(name).width+30*s; }
  g.fillStyle='#ffffffaa'; g.fillText('Paartanz-Simulator',x+6*s,y);
}
/* Bild für Bild (WebCodecs): Welcher VP-Codec geht? Ergebnis wird gemerkt. */
let clipCodec;
async function clipCodecWahl(W,H){
  if(clipCodec!==undefined) return clipCodec; clipCodec=null;
  if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined') return null;
  for(const [codec,id] of [['vp09.00.10.08','V_VP9'],['vp8','V_VP8']]){
    try{ const r=await VideoEncoder.isConfigSupported({codec,width:W,height:H,bitrate:CLIP_RATE,framerate:CLIP_BILDER}); if(r.supported){ clipCodec={codec,id}; break; } }catch(e){} }
  return clipCodec;
}
const CLIP_RATE=2500000;
async function clipStart(){
  if(clip){ clipStopp(); return; }
  const gl=renderer.domElement, r=clipBereich(); if(!r){ flash($('clipBtn'),'Erst eine Folge oder Figur wählen'); return; }
  const k=Math.min(1,CLIP_BREITE/gl.width), W=Math.round(gl.width*k/2)*2, H=Math.round(gl.height*k/2)*2;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const cw=await clipCodecWahl(W,H);
  if(!cw) return clipEchtzeit(r,c,g,W,H);
  /* Jedes Videobild = 1/25 s Tanzzeit (festDt in js/app.js). Zeichnet der Rechner langsamer, dauert nur die Aufnahme länger – das Video stimmt. */
  const bilder=[], fehler=[], enc=new VideoEncoder({output:ch=>{ const d=new Uint8Array(ch.byteLength); ch.copyTo(d); bilder.push({data:d,t:ch.timestamp/1000,key:ch.type==='key'}); },error:e=>fehler.push(e)});
  enc.configure({codec:cw.codec,width:W,height:H,bitrate:CLIP_RATE,framerate:CLIP_BILDER});
  const bps=baseBpm()/60*spd(), still=Math.round(CLIP_STAND/1000*CLIP_BILDER), tanz=Math.ceil((r.b-r.a)/bps*CLIP_BILDER), gesamt=still*2+tanz+1;
  clip={r,enc,W,H,g,c,bilder,fehler,typ:'video/webm',saved:{schleife,loop:$('loopFig').checked}};
  schleife=null; $('loopFig').checked=false; jumpTo(r.a); clearPrints(); setPlaying(false); festDt=0;
  $('clipBtn').textContent='⏹ Aufnahme abbrechen'; $('clipBtn').classList.add('rec');
  let n=0, phase='vor';
  const schritt=()=>{ if(!clip||clip.enc!==enc) return;
    if(enc.encodeQueueSize>2){ festDt=0; requestAnimationFrame(schritt); return; }   // Kodierer kommt nicht nach: Tanz wartet, kein Bild geht verloren
    clipMalen(g,W,H); const f=new VideoFrame(c,{timestamp:Math.round(n*1e6/CLIP_BILDER),duration:Math.round(1e6/CLIP_BILDER)}); enc.encode(f,{keyFrame:n%(CLIP_BILDER*2)===0}); f.close(); n++;
    $('clipInfo').textContent=`⏺ Aufnahme läuft: Bild ${n} von etwa ${gesamt} …`;
    if(phase==='vor'&&n>=still){ phase='tanz'; setPlaying(true); }
    else if(phase==='tanz'&&beat>=r.b-1e-3){ phase='nach'; setPlaying(false); beat=r.b; clip.nachAb=n; }
    if(phase==='nach'&&n>=clip.nachAb+still){ clipEncFertig(n); return; }
    festDt=1/CLIP_BILDER;   // nächstes Bild: genau 1/25 s weiter
    requestAnimationFrame(schritt); };
  requestAnimationFrame(schritt);
}
async function clipEncFertig(n){
  const q=clip; festDt=null; setPlaying(false); schleife=q.saved.schleife; $('loopFig').checked=q.saved.loop;
  $('clipInfo').textContent='Video wird gespeichert …';
  try{ await q.enc.flush(); }catch(e){} try{ q.enc.close(); }catch(e){}
  clip=null;
  if(q.fehler.length||!q.bilder.length){ clipFertig({r:q.r,typ:q.typ,teile:[]}); return; }
  clipFertig({r:q.r,typ:q.typ,blob:new Blob([webmBauen({breite:q.W,hoehe:q.H,codec:clipCodec.id,bilder:q.bilder,dauer:n*1000/CLIP_BILDER})],{type:'video/webm'})});
}
/* Ohne WebCodecs: Echtzeit-Aufnahme mit MediaRecorder (die Länge hängt dann von der Bildrate ab) */
function clipEchtzeit(r,c,g,W,H){
  const typ=clipFormat();
  if(!typ||!HTMLCanvasElement.prototype.captureStream){ flash($('clipBtn'),'Dieser Browser kann keine Videos aufnehmen'); return; }
  const rec=new MediaRecorder(c.captureStream(CLIP_BILDER),{mimeType:typ,videoBitsPerSecond:CLIP_RATE}), teile=[];
  clip={r,rec,teile,typ,c,g,W,H,saved:{schleife,loop:$('loopFig').checked},start:performance.now()};
  schleife=null; $('loopFig').checked=false;
  rec.ondataavailable=e=>{ if(e.data&&e.data.size) teile.push(e.data); };
  rec.onstop=()=>{ const q=clip&&clip.rec===rec?clip:{r,teile,typ}; clip=null; clipFertig(q); };
  jumpTo(r.a); clearPrints(); setPlaying(false);   // die Aufnahme beginnt mit dem nächsten Bild – erst dann steht das Paar am Anfang des Abschnitts
  $('clipBtn').textContent='⏹ Aufnahme beenden'; $('clipBtn').classList.add('rec');
  const dauer=(r.b-r.a)/(baseBpm()/60*spd())*1000;
  $('clipInfo').textContent=`⏺ Aufnahme läuft (etwa ${Math.ceil(dauer/1000)+1} Sekunden) …`;
  let letzt=beat, los=null, ende=null;   // je eine halbe Sekunde Standbild am Anfang und am Ende
  const bild=()=>{ if(!clip||clip.rec!==rec) return;
    clipMalen(g,W,H); const jetzt=performance.now();
    if(rec.state==='inactive'){ rec.start(500); clip.start=jetzt; }
    if(los===null&&jetzt-clip.start>=CLIP_STAND){ los=jetzt; setPlaying(true); }
    if(ende===null&&los!==null&&(beat>=r.b-1e-3||beat<letzt-.5||jetzt-los>dauer*3+5000)){ ende=jetzt; setPlaying(false); if(beat>r.b&&beat<r.b+.5) beat=r.b; }   // Ende (genau am letzten Schritt stehen bleiben), Rücksprung oder hängt
    if(ende!==null&&jetzt-ende>=CLIP_STAND){ clipStopp(); return; }
    letzt=beat; requestAnimationFrame(bild); };
  requestAnimationFrame(bild);
}
function clipStopp(){ if(!clip) return; const q=clip; setPlaying(false); festDt=null; schleife=q.saved.schleife; $('loopFig').checked=q.saved.loop;
  if(q.enc){ clip=null; try{ q.enc.close(); }catch(e){} $('clipBtn').textContent='🎬 Als Video speichern'; $('clipBtn').classList.remove('rec'); $('clipInfo').textContent='Aufnahme abgebrochen.'; return; }
  if(q.rec.state!=='inactive'){ try{ q.rec.requestData(); }catch(e){} q.rec.stop(); } else { clip=null; clipFertig(q); } }
function clipFertig(q){
  clip=null; $('clipBtn').textContent='🎬 Als Video speichern'; $('clipBtn').classList.remove('rec');
  if(!q.blob&&!q.teile.length){ $('clipInfo').textContent='Die Aufnahme ist leer geblieben. Bitte noch einmal versuchen oder einen längeren Abschnitt wählen.'; return; }
  const blob=q.blob||new Blob(q.teile,{type:q.typ.split(';')[0]}), ext=/mp4/.test(q.typ)?'mp4':'webm';
  const name=`Tanzsimulator ${q.r.name}`.replace(/[\\/:*?"<>|]+/g,'').trim()+'.'+ext, url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  $('clipInfo').innerHTML=`✔ Gespeichert: <a href="${url}" download="${esc(name)}">${esc(name)}</a> (${blob.size<1048576?Math.max(1,Math.round(blob.size/1024))+' KB':(blob.size/1048576).toFixed(1).replace('.',',')+' MB'})`;
  clipLetzter={blob,name};
}
let clipLetzter=null;
$('clipBtn').onclick=clipStart;
