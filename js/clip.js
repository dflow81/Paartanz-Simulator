/* ================= Übungsclip als Video speichern =================
   Nimmt den markierten Übungsabschnitt („Abschnitt üben“ in js/ueben.js) einmal auf – ohne Abschnitt die aktuelle Figur – und speichert
   ihn als Videodatei: das Bild der gewählten Kamera, darüber Zählzeit, Schritte von Herr und Dame in ihren Farben, Figurname und
   Legende. Aufgenommen wird im eingestellten Tempo. Format: MP4, wenn der Browser es kann, sonst WebM.
   Auf schwachen Rechnern wird kleiner aufgenommen (höchstens 960 Pixel breit). */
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
function clipStart(){
  if(clip){ clipStopp(); return; }
  const typ=clipFormat(), gl=renderer.domElement;
  if(!typ||!HTMLCanvasElement.prototype.captureStream){ flash($('clipBtn'),'Dieser Browser kann keine Videos aufnehmen'); return; }
  const r=clipBereich(); if(!r){ flash($('clipBtn'),'Erst eine Folge oder Figur wählen'); return; }
  const k=Math.min(1,CLIP_BREITE/gl.width), W=Math.round(gl.width*k/2)*2, H=Math.round(gl.height*k/2)*2;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const rec=new MediaRecorder(c.captureStream(CLIP_BILDER),{mimeType:typ,videoBitsPerSecond:2500000}), teile=[];
  clip={r,rec,teile,typ,c,g,W,H,alt:beat,saved:{schleife,loop:$('loopFig').checked},start:performance.now()};
  schleife=null; $('loopFig').checked=false;
  rec.ondataavailable=e=>{ if(e.data&&e.data.size) teile.push(e.data); };
  rec.onstop=()=>clipFertig(clip&&clip.rec===rec?clip:{r,teile,typ,abbruch:true});
  jumpTo(r.a); clearPrints(); setPlaying(false); clipMalen(g,W,H); rec.start(500);
  $('clipBtn').textContent='⏹ Aufnahme beenden'; $('clipBtn').classList.add('rec');
  const dauer=(r.b-r.a)/(baseBpm()/60*spd())*1000;
  $('clipInfo').textContent=`⏺ Aufnahme läuft (etwa ${Math.ceil(dauer/1000)+1} Sekunden) …`;
  let letzt=beat, los=null, ende=null;   // je eine halbe Sekunde Standbild am Anfang und am Ende
  const bild=()=>{ if(!clip||clip.rec!==rec) return;
    clipMalen(g,W,H); const jetzt=performance.now();
    if(los===null&&jetzt-clip.start>=CLIP_STAND){ los=jetzt; setPlaying(true); }
    if(ende===null&&los!==null&&(beat>=r.b-1e-3||beat<letzt-.5||jetzt-los>dauer*3+5000)){ ende=jetzt; setPlaying(false); }   // Ende, Rücksprung oder hängt
    if(ende!==null&&jetzt-ende>=CLIP_STAND){ clipStopp(); return; }
    letzt=beat; requestAnimationFrame(bild); };
  requestAnimationFrame(bild);
}
function clipStopp(){ if(!clip) return; const q=clip; setPlaying(false); schleife=q.saved.schleife; $('loopFig').checked=q.saved.loop; if(q.rec.state!=='inactive'){ try{ q.rec.requestData(); }catch(e){} q.rec.stop(); } }
function clipFertig(q){
  clip=null; $('clipBtn').textContent='🎬 Als Video speichern'; $('clipBtn').classList.remove('rec');
  if(!q.teile.length){ $('clipInfo').textContent='Die Aufnahme ist leer geblieben. Bitte noch einmal versuchen oder einen längeren Abschnitt wählen.'; return; }
  const blob=new Blob(q.teile,{type:q.typ.split(';')[0]}), ext=/mp4/.test(q.typ)?'mp4':'webm';
  const name=`Tanzsimulator ${q.r.name}`.replace(/[\\/:*?"<>|]+/g,'').trim()+'.'+ext, url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  $('clipInfo').innerHTML=`✔ Gespeichert: <a href="${url}" download="${esc(name)}">${esc(name)}</a> (${blob.size<1048576?Math.max(1,Math.round(blob.size/1024))+' KB':(blob.size/1048576).toFixed(1).replace('.',',')+' MB'})`;
  clipLetzter={blob,name};
}
let clipLetzter=null;
$('clipBtn').onclick=clipStart;
