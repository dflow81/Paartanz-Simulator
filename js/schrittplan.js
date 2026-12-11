/* Schrittplan zum Ausdrucken: jede Figur von oben mit nummerierten Füßen und Schrittliste.
   Läuft im Browser (zeichnet auf ein Canvas). Genutzt von der Druckfunktion in js/app.js und von pruefliste.html.
   Braucht basis.js, speicher.js (stepText, allFigs) und engine.js (simulate, flatten, startH, ROOM, lastSteer). */
const figSteps=(t,item)=>({H:t.H.filter(s=>s.item===item&&s.rep===1&&s.kind!=='halt'),D:t.D.filter(s=>s.item===item&&s.rep===1&&s.kind!=='halt')});
const cm=s=>/^(platz|schliessen|ferse|tap|halt)$/.test(s.dir)||!+s.len?'':`, ${s.len} cm`;
function planImage(t){
  const all=[...t.H,...t.D].filter(s=>s.kind!=='halt'), pts=all.flatMap(s=>[s.to,s.from,s.other]);
  const x0=Math.min(...pts.map(p=>p[0]))-.25, x1=Math.max(...pts.map(p=>p[0]))+.25, z0=Math.min(...pts.map(p=>p[1]))-.25, z1=Math.max(...pts.map(p=>p[1]))+.25;
  const sc=Math.min(260,900/(x1-x0),620/(z1-z0)), c=document.createElement('canvas'); c.width=Math.ceil((x1-x0)*sc); c.height=Math.ceil((z1-z0)*sc);
  const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height);
  g.strokeStyle='#e4e4e4'; g.lineWidth=1; for(let x=Math.ceil(x0*2)/2;x<x1;x+=.5){ g.beginPath(); g.moveTo((x1-x)*sc,0); g.lineTo((x1-x)*sc,c.height); g.stroke(); }
  for(let z=Math.ceil(z0*2)/2;z<z1;z+=.5){ g.beginPath(); g.moveTo(0,(z1-z)*sc); g.lineTo(c.width,(z1-z)*sc); g.stroke(); }
  const foot=(p,yaw,fill,stroke,txt,dash)=>{ const X=(x1-p[0]-Math.sin(yaw)*.055)*sc, Y=(z1-p[1]-Math.cos(yaw)*.055)*sc;
    g.save(); g.translate(X,Y); g.rotate(-yaw); g.beginPath(); g.ellipse(0,0,.045*sc,.115*sc,0,0,7); g.fillStyle=fill; g.fill(); g.setLineDash(dash?[4,3]:[]); g.strokeStyle=stroke; g.lineWidth=2; g.stroke(); g.restore();
    if(txt){ g.fillStyle=stroke; g.font=`bold ${Math.round(.075*sc)}px sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,X,Y); } };
  for(const [w,fill,stroke] of [['D','#ffd9e0','#c92447'],['H','#d6e2ff','#2456c9']]){ const st=t[w].filter(s=>s.kind!=='halt'); if(!st.length) continue;
    foot(st[0].from,st[0].yaw[0],'#f2f2f2','#999',st[0].f); foot(st[0].other,st[0].oyaw[0],'#f2f2f2','#999',st[0].o);   // Ausgangsstellung
    st.forEach((s,i)=>{ if(i){ const a=st[i-1].to, b=s.to; g.strokeStyle=stroke+'55'; g.lineWidth=1; g.beginPath(); g.moveTo((x1-a[0])*sc,(z1-a[1])*sc); g.lineTo((x1-b[0])*sc,(z1-b[1])*sc); g.stroke(); } });
    st.forEach((s,i)=>foot(s.to,s.yaw[1],fill,stroke,String(i+1),!s.weight)); }
  return c.toDataURL('image/png');
}
/* Ein Abschnitt je Figur: Überschrift, Diagramm von oben, Schritttabelle von Herr und Dame; extra wird nach der Tabelle eingefügt.
   Die Figur wird ohne Raumbegrenzung getanzt, damit sie gerade bleibt; Raum und Lenkung werden danach wiederhergestellt. */
function schrittplanAbschnitt(id,extra=''){
  const F=allFigs()[id]; if(!F) return '';
  const room={...ROOM}, ls=lastSteer; ROOM.w=ROOM.d=400;
  try{ const t=simulate(flatten({items:[{fig:id,rep:1}]}),{H:startH()}), st=figSteps(t,0), n=Math.max(st.H.length,st.D.length);
    let h=`<section><h2>${esc(figTitle(F))}</h2><img src="${planImage(t)}"><table><tr><th>Nr.</th><th>Zählzeit</th><th class="h">Herr</th><th class="d">Dame</th></tr>`;
    for(let i=0;i<n;i++){ const a=st.H[i], b=st.D[i]; h+=`<tr><td>${i+1}</td><td>${esc((a||b).c||'')}</td><td>${a?esc(stepText(a)+cm(a)):''}${a&&a.tip?'<br><i>'+esc(a.tip)+'</i>':''}</td><td>${b?esc(stepText(b)+cm(b)):''}</td></tr>`; }
    return h+'</table>'+extra+'</section>';
  } finally { ROOM.w=room.w; ROOM.d=room.d; lastSteer=ls; }
}
const SCHRITTPLAN_CSS=`    body{font-family:system-ui,sans-serif;margin:24px;color:#111} h1{font-size:22px;margin:0 0 4px} h2{font-size:17px;margin:18px 0 6px} p{color:#444;font-size:13px}
    section{page-break-inside:avoid} img{max-width:100%;max-height:520px;border:1px solid #ccc} table{border-collapse:collapse;font-size:13px;margin-top:8px;width:100%}
    td,th{border:1px solid #ccc;padding:3px 6px;text-align:left;vertical-align:top} .h{color:#2456c9} .d{color:#c92447} i{color:#666} .leg{font-size:12px;color:#555}
    @media print{button{display:none}}`;
const SCHRITTPLAN_LEGENDE='<p class="leg">Blau = Herr, Rot = Dame, Grau = Ausgangsstellung. Die Zahl ist die Schrittnummer; gestrichelt = Tap ohne Gewicht. Raster: 50 cm. Blick von oben, der Herr schaut am Anfang nach oben.</p>';
