/* ================= Schritt-Engine =================
   Beide Tänzer werden einzeln simuliert (Füße, Blickrichtung, Gewicht). Tanzt die Dame gegengleich,
   wird ihr Schrittziel aus dem Schritt des Herrn und der Tanzhaltung abgeleitet. */
const RAD=Math.PI/180, W=0.2;
const dirv=h=>({fw:[Math.sin(h),Math.cos(h)],lf:[Math.cos(h),-Math.sin(h)]});
let SCHRITT_GROESSE=1;   // Faktor auf alle Schrittlängen (Einstellung „Schrittgröße“: kurz, normal, lang)
const BALL=.11;   // Abstand Knöchel → Ballen (Drehpunkt des Standfußes), wie in szene.js
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const wrap=a=>{a=(a+Math.PI)%(2*Math.PI); if(a<0) a+=2*Math.PI; return a-Math.PI;};
const near=(a,ref)=>ref+wrap(a-ref);

/* Bewegungsstil je Tanz: gap/off = Abstand und seitlicher Versatz in geschlossener Haltung, rise = Heben/Senken,
   bounce = Federn, hip = Hüftbewegung, fe = Anteil des Schlags für den Fußweg, heel = Fersenschritt vorwärts,
   flow = Zeitfenster (Schläge), über das das Paar gleichmäßig durch den Raum gleitet,
   drop = tiefere Knie, mid = Becken zwischen den Füßen, std = Standardhaltung, turnout = Fußöffnung */
const STYLES={
  swing:{flow:1,gap:.38,off:.07,rise:1,bounce:0,hip:0,fe:.8,lift:.03,heel:true,drop:0,mid:.3,std:true,turnout:.1},
  wiener:{flow:1.5,gap:.38,off:.07,rise:.55,bounce:0,hip:0,fe:.95,lift:.03,heel:true,drop:0,mid:.3,std:true,turnout:.1},
  tango:{gap:.36,off:.09,rise:0,bounce:0,hip:0,fe:.5,lift:.025,heel:true,drop:.05,mid:.3,std:true,turnout:.05},
  argentino:{gap:.34,off:.05,rise:0,bounce:0,hip:0,fe:.8,lift:.02,heel:true,drop:.03,mid:.3,std:true,turnout:.08,flow:.7},
  paso:{gap:.38,off:.05,rise:0,bounce:0,hip:0,fe:.6,lift:.03,heel:true,drop:0,mid:.3,std:true,turnout:.08},
  latin:{gap:.5,off:0,rise:0,bounce:0,hip:1,fe:.6,lift:.018,heel:false,drop:0,mid:.1,std:false,turnout:.22},
  bounce:{gap:.5,off:0,rise:0,bounce:.03,hip:.5,fe:.7,lift:.05,heel:false,drop:.02,mid:.15,std:false,turnout:.15},
  social:{gap:.5,off:.04,rise:0,bounce:.014,hip:.25,fe:.7,lift:.03,heel:true,drop:.01,mid:.25,std:false,turnout:.1},
};
/* Feste Angaben je Tanz. stil = Bewegungsstil (STYLES), takt = Schläge pro Takt, zaehl = übliches Zählschema,
   phrase = Schläge, in deren Vielfachen eine Figur aufgehen sollte (z. B. Discofox: Dreiergruppen „Schritt, Schritt, Tap“),
   standard = einer der fünf Standardtänze (strengere Regeln für die Promenade). Tänze, die hier fehlen (eigene Tanznamen),
   werden über den Namen eingeordnet (siehe styleOf). */
const TANZ_DATEN={
  'Langsamer Walzer':{stil:'swing',takt:3,zaehl:'1 2 3',phrase:3,standard:true},
  'Wiener Walzer':{stil:'wiener',takt:3,zaehl:'1 2 3',phrase:3,standard:true},
  'Tango':{stil:'tango',takt:4,zaehl:'S Q',phrase:2,standard:true},
  'Slowfox':{stil:'swing',takt:4,zaehl:'S Q',phrase:2,standard:true},
  'Quickstep':{stil:'swing',takt:4,zaehl:'S Q',phrase:2,standard:true},
  'Cha-Cha-Cha':{stil:'latin',takt:4,zaehl:'2 3 4 & 1',phrase:4},
  'Rumba':{stil:'latin',takt:4,zaehl:'2 3 4-1',phrase:4},
  'Samba':{stil:'bounce',takt:4,zaehl:'1 a 2',phrase:2},
  'Jive':{stil:'bounce',takt:4,zaehl:'1 2 3 a 4 5 a 6',phrase:2},
  'Paso Doble':{stil:'paso',takt:4,zaehl:'1–8',phrase:2},
  'Foxtrott':{stil:'swing',takt:4,zaehl:'S Q',phrase:2},
  'Discofox':{stil:'social',takt:4,zaehl:'1 2 3 (Schritt, Schritt, Tap)',phrase:3},
  'Blues':{stil:'social',takt:4,zaehl:'1–4',phrase:2},
  "Rock'n'Roll":{stil:'bounce',takt:4,zaehl:'1–6',phrase:2},
  'Polka':{stil:'bounce',takt:4,zaehl:'1 & 2',phrase:2},
  'Annemarie-Polka':{stil:'bounce',takt:4,zaehl:'1–8 (Hacke), 1&2 3&4 5&6 7&8 (Shuffle)',phrase:8},
  'Sixteen Step':{stil:'bounce',takt:4,zaehl:'1–8 (Tippen, Stampfen, Drehung), 1&2 3&4 5&6 7&8 (Shuffle)',phrase:8},
  'Barn Dance':{stil:'bounce',takt:4,zaehl:'1–8',phrase:8},
  'Cowboy Cha Cha':{stil:'latin',takt:4,zaehl:'1 2 3&4 5 6 7&8',phrase:4},
  'Paula':{stil:'bounce',takt:4,zaehl:'1–8, 1–16, 1&2 3&4 5&6 7&8',phrase:8},
  'Tango With The Sheriff':{stil:'tango',takt:4,zaehl:'1–8',phrase:8},
  'Country Western Cha Cha':{stil:'latin',takt:4,zaehl:'1 2 3&4 5 6 7&8',phrase:8},
  'Salsa':{stil:'latin',takt:4,zaehl:'1 2 3 – 5 6 7',phrase:4},
  'Bachata':{stil:'latin',takt:4,zaehl:'1 2 3 Tap',phrase:4},
  'Merengue':{stil:'latin',takt:4,zaehl:'1–8',phrase:2},
  'Boogie-Woogie':{stil:'bounce',takt:4,zaehl:'1–6',phrase:2},
  'Tango Argentino':{stil:'argentino',takt:4,zaehl:'frei, meist 1–8',phrase:2},
  'West Coast Swing':{stil:'social',takt:4,zaehl:'1–6',phrase:2},
  'Walzer-Musette':{stil:'swing',takt:3,zaehl:'1 2 3',phrase:3},
  'Tangowalzer':{stil:'tango',takt:3,zaehl:'1 2 3',phrase:3},
  'Disco-Samba':{stil:'bounce',takt:4,zaehl:'1 a 2',phrase:2},
  'Two Step':{stil:'social',takt:4,zaehl:'S S Q Q',phrase:2},
  'Bugg':{stil:'bounce',takt:4,zaehl:'1–4',phrase:2},
  'Cumbia':{stil:'latin',takt:4,zaehl:'1–8',phrase:4},
  'Tango Americano':{stil:'tango',takt:4,zaehl:'S Q',phrase:2},
  'Nordic Tango':{stil:'tango',takt:4,zaehl:'S Q',phrase:2},
  'Mambo':{stil:'latin',takt:4,zaehl:'1 2 3 – 5 6 7',phrase:4},
  'Marschfox':{stil:'swing',takt:4,zaehl:'S S',phrase:2},
};
const taktVon=d=>TANZ_DATEN[d]?TANZ_DATEN[d].takt:/walzer|waltz|musette/i.test(d||'')?3:4;
const phraseVon=d=>TANZ_DATEN[d]?TANZ_DATEN[d].phrase:taktVon(d)===3?3:/disco(?!-?samba)|discofox/i.test(d||'')?3:2;
const istStandard=d=>!!(TANZ_DATEN[d]&&TANZ_DATEN[d].standard);
function styleOf(d){ if(TANZ_DATEN[d]) return STYLES[TANZ_DATEN[d].stil]; d=(d||'').toLowerCase();
  if(/wiener/.test(d)) return STYLES.wiener;
  if(/argentin/.test(d)) return STYLES.argentino;   // vor der allgemeinen Tango-Regel
  if(/tango/.test(d)) return STYLES.tango;
  if(/paso/.test(d)) return STYLES.paso;
  if(/disco|hustle|west coast/.test(d)) return STYLES.social;
  if(/walzer|waltz|slow|fox|quick/.test(d)) return STYLES.swing;
  if(/jive|samba|boogie|rock|swing|lindy|charleston|polka|bugg/.test(d)) return STYLES.bounce;
  if(/cha|rumba|salsa|bachata|mambo|merengue|cumbia|latein|latin|kizomba/.test(d)) return STYLES.latin;
  return STYLES.social; }
/* Wo steht die Dame zum Herrn? gap = vor ihm, off = rechts von ihm, face = ihre Blickrichtung relativ zu seiner
   (π = gegenüber, 0 = gleiche Richtung), spin = Drehsinn, mit dem sie in diese Position eindreht */
const holdGeo=(hold,sty)=>hold==='zu'||hold==='prom'?{gap:sty.gap,off:sty.off,face:Math.PI}:hold==='hoch'?{gap:.62,off:0,face:Math.PI}:
  hold==='offen'||hold==='kreuz'?{gap:.8,off:0,face:Math.PI}:hold==='korb'?{gap:.1,off:.37,face:0,spin:1}:hold==='schatten'?{gap:.32,off:.12,face:0,spin:-1}:
  hold==='faecher'?{gap:.32,off:-.75,face:-Math.PI/2,exact:true}:hold==='hochB'?{gap:.62,off:0,face:Math.PI}:hold==='hammer'?{gap:.5,off:.08,face:Math.PI}:
  hold==='sweet'?{gap:.36,off:.18,face:0,spin:-1}:hold==='sweetL'?{gap:.36,off:-.18,face:0,spin:1}:hold==='hochR'?{gap:.5,off:.1,face:Math.PI}:hold==='schulter'?{gap:.42,off:0,face:Math.PI}:hold==='schal'?{gap:-.3,off:0,face:Math.PI}:hold==='brezel'?{gap:.1,off:.37,face:0}:{gap:.85,off:0,face:Math.PI};
const RISE={'1':.15,'2':1,'3':0,'4':.15,'5':1,'6':0,S:.2,Q:.75,'&':1,a:1};

const startH=(x=0,z=0,h=0)=>{ const lf=dirv(h).lf; return {L:[x+lf[0]*.1,z+lf[1]*.1],R:[x-lf[0]*.1,z-lf[1]*.1],yL:h,yR:h,pL:0,pR:0,h,sup:[x,z],side:0,rise:0,hold:null}; };
function startD(H,sty,hold){
  const {fw,lf}=dirv(H.h), g=holdGeo(hold,sty), h=H.h+g.face, c=add(add(lerp(H.L,H.R,.5),fw,g.gap),lf,-g.off), l2=dirv(h).lf, L=add(c,l2,.1), R=add(c,l2,-.1);
  return {L,R,yL:h,yR:h,pL:0,pR:0,h,sup:lerp(L,R,.5),side:0,rise:0};
}
function flatten(src,figs=allFigs()){
  const out=[];
  src.items.forEach((it,i)=>{const F=figs[it.fig]; if(!F||!F.steps||!F.steps.length) return;
    const n=Math.max(1,it.rep||1); for(let r=0;r<n;r++) out.push({F,id:it.fig,item:i,rep:r+1,reps:n});});
  return out;
}
/* Ein Schritt eines Tänzers. Die Richtung gilt aus der Blickrichtung VOR der Drehung; gedreht wird auf dem gesetzten Fuß.
   forced = {to,h2}: Ziel und Blickrichtung werden vom Partner vorgegeben (gegengleiche Dame).
   shift = kleine Verschiebung des Schrittziels (hält die Dame bei eigenen Schritten beim Herrn). */
function doStep(st,s,sty,start,d,forced,shift,piv){
  const f=s.f==='R'?'R':'L', o=f==='L'?'R':'L', side=f==='L'?1:-1;
  const h=st.h, h2=forced?forced.h2:h+(+s.turn||0)*RAD;
  const {fw,lf}=dirv(h), len=Math.max(0,+s.len||0)/100*SCHRITT_GROESSE;
  const w=W*clamp(1.5-Math.abs(h2-h)/(60*RAD),0,1);   // bei großen Drehungen stehen die Füße auf einer Linie
  const oth=st[o], cur=st[f], neutral=add(oth,lf,w*side);
  let to=neutral, weight=true, kind='step', kickAt=null;
  switch(s.dir){
    case 'vor': case 'vorAussen': to=add(neutral,fw,len); break;
    case 'rueck': case 'rueckAussen': to=add(neutral,fw,-len); break;
    case 'ferse': break;   // schließen; die Füße drehen auf den Fersen (siehe unten)
    case 'seit': to=add(neutral,lf,side*len); break;
    case 'diagVor': to=add(add(neutral,fw,len*.7),lf,side*len*.7); break;
    case 'diagRueck': to=add(add(neutral,fw,-len*.7),lf,side*len*.7); break;
    case 'kreuz': to=add(add(oth,fw,Math.max(len,.12)),lf,-side*.04); break;
    case 'kreuzHinter': to=add(add(oth,fw,-Math.max(len,.12)),lf,-side*.04); break;
    // seitlich über Kreuz: nur 4 cm vor bzw. hinter dem Standfuß, damit das Paar dabei nicht aufeinander zuläuft
    case 'kreuzSeit': to=add(add(oth,lf,-side*Math.max(len,.15)),fw,.04); break;
    case 'kreuzSeitHinter': to=add(add(oth,lf,-side*Math.max(len,.15)),fw,-.04); break;
    case 'platz': to=[...cur]; kind='platz'; break;
    case 'halt': to=[...cur]; kind='halt'; weight=false; break;
    case 'tap': to=add(neutral,fw,len); kind='tap'; weight=false; break;
    case 'tapSeit': to=add(neutral,lf,side*len); kind='tap'; weight=false; break;
    case 'tapRueck': to=add(neutral,fw,-Math.max(len,.15)); kind='tap'; weight=false; break;
    case 'kick': kind='kick'; weight=false; break;
  }
  if(forced&&forced.to&&kind!=='halt') to=forced.to;
  else if(shift&&kind!=='halt'&&(kind!=='platz'||shift.platz)) to=add(to,shift);   // shift.platz: Anfangsausgleich verschiebt auch Platz-Schritte
  // Paardrehung: In enger Haltung dreht das Paar um seine gemeinsame Mitte, nicht um den Fuß des Herrn – er geht dabei ein Stück um die Dame herum
  if(piv&&!forced&&kind==='step'&&s.dir!=='schliessen'&&s.dir!=='ferse'&&h2!==h){ const f2=dirv(h2).fw; to=add(add(to,fw,piv),f2,-piv); }
  const mv=sub(to,cur), dist=Math.hypot(mv[0],mv[1]);
  if(kind==='platz'&&dist>.03) kind='step';
  if(kind==='kick') kickAt=add(add(to,fw,Math.max(len,.3)),lf,side*.05);
  const yc=st['y'+f], yo=st['y'+o], pc=st['p'+f], po=st['p'+o];
  // Fußabrollen: land = Neigung beim Aufsetzen (− Ferse zuerst, + Ballen zuerst), oEnd = Standfuß am Ende (+ Ferse hebt ab)
  const sepF=dot(sub(to,oth),fw), sepS=Math.abs(dot(sub(to,oth),lf));
  let land=0,endP=0,oEnd=0;
  if(kind==='step'){
    if(sepF>.1){ land=sty.heel?-.4*Math.min(1,dist/.3):.25; oEnd=.5*Math.min(1,sepF/.45); }
    else if(sepF<-.1){ land=.4; oEnd=-.2*Math.min(1,-sepF/.45); }
    else { land=dist>.03?.13:0; oEnd=sepS>.28?.2:0; }
  } else if(kind==='platz'){ const rel=dot(sub(oth,cur),fw); oEnd=rel<-.1?.35:rel>.1?-.15:0; }
  else if(kind==='tap') endP=.55;
  if(s.dir==='ferse'){ land=-.3; oEnd=-.22; }   // Fersendrehung: Fußspitzen heben ab
  else if(kind==='halt'){ endP=pc; oEnd=po; }
  let riseA=0, late=false;
  if(sty.rise){ const t=RISE[String(s.c??'').trim()]??.5; riseA=t*sty.rise; late=t===0&&st.rise>.3; }
  const yTo=kind==='halt'?yc:(Math.abs(h2-yc)<=Math.PI+.01?h2:yc+wrap(h2-yc));
  const dY=wrap(yo-h2), yoTo=yo+(clamp(dY,-.9,.9)-dY);
  /* Der Standfuß dreht auf dem Ballen (fester Drehpunkt am Boden), nicht um den Knöchel – sonst rutscht der Ballen seitlich weg.
     Der Versatz des Knöchels gilt nur für die Darstellung (st.vL / st.vR): Er bleibt, solange der Fuß steht, und wird abgebaut, während
     der Fuß beim nächsten Schritt in der Luft ist. Die Schrittpositionen der Figur bleiben dadurch unverändert. */
  const nul=[0,0], vo=st['v'+o]||nul, vf=st['v'+f]||nul, oturn=(sty.turnout||0)*(o==='L'?1:-1), oq=add(oth,vo),
    oball=Math.abs(yoTo-yo)>1e-3?add(oq,dirv(yo+oturn).fw,BALL):null, voNeu=oball?sub(add(oball,dirv(yoTo+oturn).fw,-BALL),oth):vo;
  const fe=kind==='platz'||kind==='halt'?.6:clamp(Math.min(d*sty.fe,.85)/d,.3,.85);
  const r={f,o,dir:s.dir,len:s.len,turn:s.turn,c:s.c,d,start,kind,weight,fe,dist,from:[...cur],to,kickAt,other:[...oth],
    yaw:[yc,yTo],oyaw:[yo,yoTo],pit:[pc,land,endP],opit:[po,oEnd],supB:st.sup,supA:weight?to:st.sup,
    sideB:st.side,sideA:weight?side:st.side,hB:h,hA:h2,rise:[st.rise,riseA],late,
    warn:!forced&&weight&&kind==='step'&&st.side===side&&!(shift&&shift.platz&&s.dir==='platz')};   // Nachrutschen beim Anfangsausgleich ist kein Fußfehler
  r.ov=vo; if(oball){ r.oball=oball; r.oturn=oturn; } st['v'+o]=voNeu;
  const bleibt=kind==='halt'||(kind==='platz'&&dist<=.03); r.fv=vf; r.fvBleibt=bleibt; st['v'+f]=bleibt?vf:nul;   // gesetzter Fuß: Versatz in der Luft abbauen
  st[f]=to; st['y'+f]=yTo; st['y'+o]=yoTo; st['p'+f]=endP; st['p'+o]=oEnd; st.h=h2; st.rise=riseA;
  if(weight){ st.sup=to; st.side=side; }
  return r;
}
/* Raum: Das Paar bleibt auf der Tanzfläche. Vor jeder Figur wird geprüft, wohin sie (und die beiden folgenden) führen würde;
   droht das Paar die Fläche zu verlassen, wird jeder Schritt etwas mitgedreht – wie beim Tanzen entlang der Tanzrichtung. */
const ROOM={w:8,d:6,margin:1.25};
const STEER=[0,8,-8,16,-16,24,-24,32,-32,42,-42];
let lastSteer=0;
const pairCtr=(H,D)=>[(H.L[0]+H.R[0]+D.L[0]+D.R[0])/4,(H.L[1]+H.R[1]+D.L[1]+D.R[1])/4];
const outside=p=>Math.max(0,Math.abs(p[0])-(ROOM.w/2-ROOM.margin))+Math.max(0,Math.abs(p[1])-(ROOM.d/2-ROOM.margin));
/* Entlang der Wand in Tanzrichtung (Foxtrott, Tango, Slowfox …): Tanzrichtung gegen den Uhrzeigersinn, die Wand liegt rechts vom Herrn,
   wenn er in Tanzrichtung schaut. In fortschreitenden Tänzen bevorzugt die Raumlenkung dann Wege, die entlang der Tanzrichtung vorankommen,
   in einer Bahn etwa BAHN() Meter von der Wand; an den Ecken wird links herum weitergetanzt. Start an der langen Seite, Blick zur Wand
   (oder diagonal zur Wand bzw. in Tanzrichtung). Die App schaltet das ein (WAND.an), die Tests rechnen ohne. */
const WAND={an:false,start:'W',ecke:true,kv:.06,kb:.03,ko:10,ka:4};   // ecke: an Ecken eine Eckfigur einschieben   // kv: Vorankommen, kb: Bahn, ko: Rand (Gewichte der Raumlenkung)
const FORTSCHREITEND=new Set(['Langsamer Walzer','Wiener Walzer','Tango','Slowfox','Quickstep','Foxtrott','Marschfox','Tango Americano','Nordic Tango','Tangowalzer','Walzer-Musette','Polka','Two Step','Tango Argentino','Annemarie-Polka','Sixteen Step','Barn Dance','Paula']);   // Samba und Paso Doble werden hier überwiegend am Platz getanzt
const wandAbst=p=>Math.min(ROOM.w/2-Math.abs(p[0]),ROOM.d/2-Math.abs(p[1]));
const BAHN=()=>Math.min(1.7,Math.min(ROOM.w,ROOM.d)/2-.3);
function lodVon(p){ const s=[[ROOM.d/2-p[1],[1,0]],[ROOM.w/2-p[0],[0,-1]],[p[1]+ROOM.d/2,[-1,0]],[p[0]+ROOM.w/2,[0,1]]]; return s.reduce((a,b)=>b[0]<a[0]?b:a)[1]; }
const wandHier=F=>WAND.an&&FORTSCHREITEND.has(F&&F.dance);
/* Startplatz: Paar 0 an der langen Seite A, weitere Paare an den anderen Seiten; Blickrichtung nach WAND.start */
const START_LOD=new Set(['Annemarie-Polka','Sixteen Step','Paula']);   // Kreistänze: der Herr beginnt mit Blick in Tanzrichtung
function startWand(i=0,F,n=1){ const st=F&&START_LOD.has(F.dance)?'LOD':WAND.start, b=Math.min(BAHN()+(st==='W'?.6:0),Math.min(ROOM.w,ROOM.d)/2-.2);
  /* n Paare gleichmäßig auf der Bahn rund um die Fläche verteilt (gegen den Uhrzeigersinn ab Seite A), Paar 0 an der langen Seite A */
  const X=ROOM.w/2-b, Z=ROOM.d/2-b, P=4*(X+Z), s0=Math.min(Math.max(.6,2.2-(ROOM.w/2-X)),X), sl=((s0+i*P/Math.max(1,n))%P+P)%P;
  const seiten=[[2*X,(t)=>[-X+t,Z],Math.PI/2],[2*Z,(t)=>[X,Z-t],Math.PI],[2*X,(t)=>[X-t,-Z],-Math.PI/2],[2*Z,(t)=>[-X,-Z+t],0]];
  let r=sl, k=0; while(r>seiten[k][0]&&k<3){ r-=seiten[k][0]; k++; } r=Math.min(Math.max(r,.6),seiten[k][0]-.6);   // nicht genau in die Ecke
  const [x,z]=seiten[k][1](r), lod=seiten[k][2];
  return startH(x,z,lod-(st==='W'?Math.PI/2:st==='DW'?Math.PI/4:0)); }
/* Die Dame wurde für eine Figur aus fester Stellung (z. B. Alemana aus dem Fächer) an ihren Startplatz gesetzt. Damit ihre Füße nicht
   springen, beginnt jeder Fuß beim alten Platz: Bis er zum ersten Mal tritt, steht er noch dort, und sein erster Schritt führt vom alten
   Platz zum neuen Ziel. Auch Blickrichtung und Standfuß beginnen bei der alten Stellung. */
function umsetzenGehen(ds,i0,alt){
  const fertig={L:false,R:false}, seite=x=>x===1?'L':'R';
  for(let i=i0;i<ds.length&&!(fertig.L&&fertig.R);i++){ const r=ds[i], f=r.f, o=r.o, vorher={...fertig};
    if(i===i0) r.hB=r.hA+wrap(alt.h-r.hA);
    if(!fertig[f]){ r.from=[...alt[f]]; r.fv=alt['v'+f]||[0,0]; r.yaw=[r.yaw[0]+wrap(alt['y'+f]-r.yaw[0]),r.yaw[1]];
      if(r.kind==='halt'){ r.to=[...alt[f]]; r.yaw=[r.yaw[0],r.yaw[0]]; } else fertig[f]=true;
      r.dist=Math.hypot(r.to[0]-r.from[0],r.to[1]-r.from[1]); if(r.kind==='platz'&&r.dist>.03) r.kind='step'; }
    if(!fertig[o]){ r.other=[...alt[o]]; r.oyaw=[alt['y'+o],alt['y'+o]]; delete r.oball; r.ov=alt['v'+o]||[0,0]; }
    if(!vorher[seite(r.sideB)]) r.supB=[...alt[seite(r.sideB)]];
    if(!fertig[seite(r.sideA)]) r.supA=[...alt[seite(r.sideA)]];
  }
}
/* Fußarbeit und Neigung (Sway) der Animation aus denselben Technikdaten wie die Techniktabelle (technikKurz in js/technik.js, gleiche Regeln wie technikVon):
   belegte Werte aus TECHNIK_DATEN, sonst die abgeleiteten. Fußarbeit: H… = Ferse setzt zuerst auf, T…/B… = Ballen zuerst.
   Sway: r.sway = 1 links, -1 rechts, 0 gerade (szene.js neigt den Oberkörper dorthin). */
function technikAnwenden(b,sty,hs,hs0,ds,ds0){
  if(typeof technikKurz!=='function') return;
  const td=typeof TECHNIK_DATEN!=='undefined'?TECHNIK_DATEN[b.F.techId||b.id]:null;   // techId: Kopie einer Figur (Fehler-Lupe)
  for(const [recs,tdr] of [[hs.slice(hs0),td&&td.H],[ds.slice(ds0),td&&td.D]]){ if(!recs.length) continue;
    technikKurz(recs,sty,tdr).forEach((x,i)=>{ const r=recs[i];
      r.sway=x.sway==='links'?1:x.sway==='rechts'?-1:0;
      if(r.kind!=='step'||!x.technik) return; const erst=x.technik.replace(/[^HTBF]/g,'')[0];
      if(erst==='H'&&r.pit[1]>=0) r.pit[1]=-.4*Math.max(.4,Math.min(1,r.dist/.3));
      else if((erst==='T'||erst==='B')&&r.pit[1]<=0) r.pit[1]=.3; }); }
}
function simBlock(b,H,D,beat,extra,hs,ds){
  const hs0=hs.length, ds0=ds.length;   // für den Bogenweg der Dame (Ende der Funktion)
  const F=b.F, sty=styleOf(F.dance), c0=parseInt(F.steps[0].c);
  // Takt: Die Figur beginnt auf Zählzeit c0 (z. B. Cha-Cha auf „2“), betont wird die „1“ jedes Takts
  const meta={fig:figTitle(F),dance:F.dance,item:b.item,rep:b.rep,reps:b.reps,sty,name:F.name,blockStart:beat,meter:taktVon(F.dance),off:c0>0?c0-1:0};
  const own=Array.isArray(F.dame)&&F.dame.length>0, ohneLenk=/^(halt|tap|tapSeit|tapRueck|kick)$/, nsB=F.steps.filter(s=>!ohneLenk.test(s.dir)).length, ex=extra*Math.min(1,8/Math.max(1,nsB)),
    tw=s=>ex&&!ohneLenk.test(s.dir)?{...s,turn:(+s.turn||0)+ex}:s;   // Raumlenkung je Schritt; Tipps ohne Gewicht drehen nicht mit, lange Figuren (über 8 Schritte) anteilig weniger
  let altD=null;   // Stellung der Dame vor dem Umsetzen (siehe unten: sie geht mit den ersten Schritten hinüber, statt zu springen)
  if(own){ // Figur beginnt in einer festen Stellung (z. B. aus dem Fächer): Steht die Dame ganz woanders, etwa beim Üben in Schleife, beginnt sie dort
    const h0=HOLDS[F.steps[0].hold]?F.steps[0].hold:'zu', g0=holdGeo(h0,sty);
    if(g0.exact||g0.face===0){ const want=startD(H,sty,h0), c=lerp(D.L,D.R,.5), w=lerp(want.L,want.R,.5); if(Math.hypot(c[0]-w[0],c[1]-w[1])>.4){ altD=structuredClone(D); Object.assign(D,want); } }
    /* Beginnt die Figur in der Promenade, steht die Dame nicht frontal vor dem Herrn, sondern in der V-Stellung: Blick ¼ links von seinem
       (Herr Diagonale Wand, Dame Diagonale Mitte). Ihre Schritte aus der Quelle (vor und über Kreuz …) beziehen sich auf diese Blickrichtung. */
    if(h0==='prom') D.h=H.h+Math.PI/2; }
  let tH=beat,tD=beat,out=0;
  const anf=own?{c:lerp(H.L,H.R,.5),h:H.h,hold:HOLDS[F.steps[0].hold]?F.steps[0].hold:'zu'}:null;   // Stellung des Herrn am Anfang (Abstandsausgleich)
  /* Raumlenkung bei eigenen Damenschritten: Der Herr dreht zusätzlich um `extra` je Schritt. Die Dame tanzt ihre Schritte gedanklich ohne Lenkung
     (wie der Herr im Schatten), dann wird ihre Lage relativ zum Herrn mit seiner zusätzlichen Drehung mitgedreht – das Paar dreht gemeinsam,
     statt dass jeder um den eigenen Fuß dreht und sie seitlich wegdriftet. */
  const Hs=own&&extra?structuredClone(H):null, manC=[];
  for(const s of F.steps){
    const d=Math.max(.25,+s.d||1), hold=HOLDS[s.hold]?s.hold:'zu';
    // Führungshinweis: eigener Text des Schritts, sonst automatisch bei Haltungswechsel oder Solodrehung des Herrn
    const tip=s.tip||(hold!==(H.hold||'zu')?HOLD_TIP[hold]:'')||(ARM_TIP[s.arm]||'')||(own&&Math.abs(+s.turn||0)>=135?'Herr dreht '+(s.turn>0?'links':'rechts'):'');
    const r=Object.assign(doStep(H,tw(s),sty,tH,d,null,null,!own&&sty.std&&(hold==='zu'||hold==='prom')?sty.gap/2:0),meta,{hold,holdPrev:H.hold||hold,turn:s.turn,tip},s.arm?{arm:s.arm}:{}); H.hold=hold; hs.push(r);
    if(Hs){ doStep(Hs,s,sty,tH,d,null,null,0); manC.push({t:tH,real:lerp(H.L,H.R,.5),sh:lerp(Hs.L,Hs.R,.5),hr:H.h,hs:Hs.h}); }
    tH+=d;
    if(!own){
      const g=holdGeo(hold,sty), v=dirv(r.hA), aus=/Aussen$/.test(r.dir)?.16:0;   // außenseitlich: der Herr geht rechts an der Dame vorbei
      let to=add(add(r.to,v.fw,g.gap),v.lf,-g.off-aus);
      if(r.dir==='kreuzSeit') to=add(to,dirv(r.hB).fw,-.08);   // auch die Dame kreuzt vor dem Körper
      else if(r.dir==='kreuzSeitHinter') to=add(to,dirv(r.hB).fw,.08);
      // Blickrichtung der Dame; bei einer halben Drehung entscheidet die Haltung (ein-/ausdrehen) oder die Drehung des Herrn über den Drehsinn
      let dh=wrap(r.hA+g.face-D.h);
      if(Math.abs(Math.abs(dh)-Math.PI)<.5){ const sp=g.spin||-(D.spin||0)||Math.sign(r.hA-r.hB); if(sp) dh=sp*Math.abs(dh); }
      D.spin=g.spin||0;
      // dd: Schrittrichtung der Dame (nur Richtung, sie bleibt an ihrem Platz in der Haltung, z. B. rück beim Drehen im Körbchen)
      // df: besondere Fußarbeit der Dame bei diesem Schritt (z. B. 'ferse' = Fersendrehung: sie schließt, statt mitzugehen; der nächste Schritt holt sie wieder heran)
      ds.push(Object.assign(doStep(D,{f:r.o,dir:s.df||s.dd||(g.face===0?r.dir:(MIRROR[r.dir]||r.dir)),len:s.len,turn:s.turn,c:s.c},sty,r.start,d,{to:s.df?null:to,h2:D.h+dh}),meta));
      tD=tH; out=Math.max(out,outside(pairCtr(H,D)));
    }
  }
  if(own){
    const half=Math.floor(F.dame.length/2);   // nachgeführt wird erst in der zweiten Hälfte der Figur – der Anfang (z. B. Ausweichen) bleibt, wie er ist
    /* F.ganz: Figuren, die einen bestimmten Anfangsabstand brauchen (z. B. Stop and Go): Steht die Dame am Anfang näher oder weiter weg
       als in dieser Haltung üblich, gleicht sie das in der ersten Hälfte Schritt für Schritt aus */
    /* Abstandsausgleich für alle Figuren mit eigenen Damenschritten: Steht die Dame am Anfang deutlich näher oder weiter weg
       (mehr als 15 cm näher als in der Anfangshaltung üblich – etwa weil die vorige Figur eng endet), gleicht sie den Abstand in der
       ersten Hälfte Schritt für Schritt aus. Mit F.ganz wird immer ausgeglichen, auch seitlich und wenn sie zu weit weg steht. */
    /* Ausgleich am Anfang: der Gesamtversatz `pre` wird auf die ersten echten Schritte verteilt (mit F.ganz auf die ersten zwei, damit
       er vor engen Stellen wie dem Körbchen schon erreicht ist). Jeder Schritt setzt relativ zum anderen Fuß an und erbt so dessen Versatz;
       ein Platz-Schritt bezieht sich auf den eigenen Fuß und holt deshalb nur den Rückstand zum anderen Fuß auf. */
    let pre=null, preI=[];
    if(anf){ const v0=dirv(anf.h), g0=holdGeo(anf.hold,sty), rel=sub(lerp(D.L,D.R,.5),anf.c);
      preI=F.dame.map((s,i)=>i).filter(i=>i<half&&F.dame[i].dir!=='halt'&&F.dame[i].dir!=='platz'); if(F.ganz) preI=preI.slice(0,2);
      const dg=g0.gap-dot(rel,v0.fw), dl=-g0.off-dot(rel,v0.lf);
      if(F.ganz){ const l=Math.hypot(dg,dl), m=Math.min(1,.45/Math.max(l,1e-6)); pre=add(v0.fw.map(x=>x*dg*m),v0.lf,dl*m); }
      else if(dg>.06) pre=v0.fw.map(x=>x*Math.min(dg,.45));   // nur wenn sie zu nah steht: nach hinten ausgleichen (weiter weg ist ungefährlich)
      if(!preI.length) pre=null;
    }
    const mit=(Dsh,Dx,s,t,d,shift)=>{   // Damenschritt ohne Lenkung im Schatten, dann mit der Zusatzdrehung des Herrn um ihn herum mitgedreht
      const r0=doStep(Dsh,s,sty,t,d,null,shift), m=manC.findLast(q=>q.t<=t+1e-6)||manC[0], a=dirv(m.hs), b=dirv(m.hr), v=sub(r0.to,m.sh);
      const to=add(add(m.real,b.fw,dot(v,a.fw)),b.lf,dot(v,a.lf));
      return doStep(Dx,s,sty,t,d,s.dir==='halt'?null:{to,h2:Dsh.h+(m.hr-m.hs)}); };
    const inSchatten=v=>{ const a=dirv(H.h), b=dirv(Hs.h); return add(b.fw.map(x=>x*dot(v,a.fw)),b.lf,dot(v,a.lf)); };   // Raum → ungelenkter Schatten
    const run=(Dx,sh,rec)=>{ let t=beat; const Dsh=manC.length?structuredClone(Dx):null, off={L:[0,0],R:[0,0]}, teil=pre&&pre.map(x=>x/preI.length);
      F.dame.forEach((s,i)=>{ const d=Math.max(.25,+s.d||1); let sf=null;
        if(i>=half) sf=Dsh&&sh?inSchatten(sh):sh;   // die Nachführung ist im Raum berechnet, die Schattenschritte sind ungelenkt
        else if(pre&&s.dir!=='halt'){ const f=s.f==='R'?'R':'L', o=f==='L'?'R':'L';
          if(s.dir==='platz'){ const c=sub(off[o],off[f]); if(Math.hypot(c[0],c[1])>1e-4){ sf=c; sf.platz=true; } off[f]=[...off[o]]; }
          else { sf=preI.includes(i)?teil:null; off[f]=sf?add(off[o],sf):[...off[o]]; } }
        const r=Dsh?mit(Dsh,Dx,s,t,d,sf):doStep(Dx,tw(s),sty,t,d,null,sf); if(rec) rec.push(Object.assign(r,meta,{turn:s.turn,tip:s.tip})); t+=d; }); return t; };
    // Probeläufe: Landet die Dame zu weit weg, zu nah oder seitlich versetzt, werden ihre Schritte ein wenig nachgeführt
    const v=dirv(H.h), g=holdGeo(H.hold,sty), near0=g.face===0||g.exact;   // nebeneinander (Körbchen, Schatten): genau an den Platz, sonst nur grob
    const n=Math.max(1,F.dame.filter((s,i)=>i>=half&&s.dir!=='halt'&&s.dir!=='platz').length-.5);
    let sh=[0,0];
    for(let it=0;it<3;it++){
      const trial=structuredClone(D); run(trial,sh);
      const rel=sub(lerp(trial.L,trial.R,.5),lerp(H.L,H.R,.5)), gap=dot(rel,v.fw), lat=dot(rel,v.lf);
      const open=H.hold!=='zu'&&H.hold!=='prom'&&H.hold!=='hoch';   // in offenen Haltungen etwas mehr Abstand
      sh=add(sh,v.fw,(clamp(gap,near0?g.gap-.08:open?.6:.4,near0?g.gap+.08:.95)-gap)/n); sh=add(sh,v.lf,(clamp(lat,near0?-g.off-.08:-.1,near0?-g.off+.08:.1)-lat)/n);
      const l=Math.hypot(sh[0],sh[1]); if(l>.25) sh=[sh[0]*.25/l,sh[1]*.25/l];
    }
    const d0=ds.length; tD=run(D,Math.hypot(sh[0],sh[1])>.004?sh:null,ds);
    if(altD) umsetzenGehen(ds,d0,altD);
    for(let i=d0;i<ds.length;i++){ const r=ds[i]; if(r.tip||Math.abs(+r.turn||0)>=135){ // Hinweise der Dame beim passenden Schritt des Herrn zeigen
      const h=hs.findLast(x=>x.start<=r.start+1e-6); if(h&&h.blockStart===beat&&(!h.tip||h.tip===HOLD_TIP.hoch)) h.tip=r.tip||'Dame dreht '+(r.turn>0?'links':'rechts')+(h.hold==='hoch'?' unter seiner erhobenen Hand':''); } }
  }
  technikAnwenden(b,sty,hs,hs0,ds,ds0);
  if(F.lupe&&typeof lupeAnwenden==='function') lupeAnwenden(F.lupe,hs.slice(hs0),ds.slice(ds0));   // Fehler-Lupe: Fehler in der Technik
  const end=Math.max(tH,tD);
  if(end-tH>1e-6) hs.push(Object.assign(doStep(H,{f:'L',dir:'halt',c:''},sty,tH,end-tH),meta,{hold:H.hold,holdPrev:H.hold}));
  if(end-tD>1e-6) ds.push(Object.assign(doStep(D,{f:'L',dir:'halt',c:''},sty,tD,end-tD),meta));
  bogenweg(hs,ds,hs0,ds0);
  return {end,out:Math.max(out,outside(pairCtr(H,D)))};
}
/* Eckfiguren (Wandmodus): Kommt das Paar an eine Ecke, wird vor der nächsten Figur eine Figur mit Linksdrehung eingeschoben,
   die nach Fuß und Haltung zur vorigen und zur nächsten Figur passt (erste passende aus der Liste des Tanzes). */
const ECKFIGUR={'Slowfox':['b_sf_cod','b_sf_links','b_sf_lv','b_sf_hover'],'Quickstep':['b_q_links','b_q_qor','b_q_viertel'],'Langsamer Walzer':['b_w_links','b_w_rev'],'Tango':['b_t_wiegel','b_t_links'],
  'Foxtrott':['b_f_links'],'Wiener Walzer':['b_ww_links'],'Marschfox':['b_mf_links'],'Tango Argentino':['b_ta_cunita'],'Tangowalzer':['b_tw_links'],'Polka':['b_p_drehl'],
  'Two Step':['b_ts_links'],'Nordic Tango':['b_nt_links']};
const ECK_ABST=2.8;   // Abstand zur Wand voraus (Paarmitte), ab dem eine Eckfigur getanzt wird
function eckBlock(prevF,nextF,p0,figs){
  const lod=lodVon(p0), voraus=lod[0]?ROOM.w/2-lod[0]*p0[0]:ROOM.d/2-lod[1]*p0[1];
  if(voraus>ECK_ABST||typeof uebergang!=='function') return null;
  for(const id of ECKFIGUR[nextF.dance]||[]){ const C=figs[id]; if(!C||C===nextF) continue;
    const mc=figMeta(C,id); if((prevF&&!uebergang(figMeta(prevF),mc).ok)||!uebergang(mc,figMeta(nextF)).ok) continue;
    return {F:{...C,name:'Ecke: '+C.name},id,rep:1,reps:1,ecke:lod.join()}; }
  return null;
}
/* Bogenweg: Führt der Weg der Dame (Fuß und Körpergewicht) näher als BOGEN.r am Herrn vorbei, geht sie in einem Bogen um ihn herum
   statt durch ihn hindurch (Wegpunkt seitlich am Herrn im Abstand BOGEN.w). evalRaw folgt dann einer Kurve durch diesen Punkt. */
const BOGEN={r:.3,w:.36};   // r: ab diesem Abstand zum Herrn wird ausgewichen, w: Abstand des Wegpunkts
function wegpunkt(a,b,m){ const ab=sub(b,a), l2=dot(ab,ab); if(l2<1e-6) return null;
  const t=clamp(dot(sub(m,a),ab)/l2,0,1), q=add(a,ab.map(x=>x*t)), v=sub(q,m), d=Math.hypot(v[0],v[1]);
  if(d>=BOGEN.r||t<.05||t>.95) return null;
  const n=d>1e-3?v.map(x=>x/d):[-ab[1]/Math.sqrt(l2),ab[0]/Math.sqrt(l2)];   // genau durch die Mitte: zur Seite ausweichen
  return add(m,n.map(x=>x*BOGEN.w)); }
function bogenweg(hs,ds,hs0,ds0){
  if(hs.length<=hs0) return;
  for(let i=ds0;i<ds.length;i++){ const s=ds[i]; if(!s.from||!s.to||s.kind==='halt') continue;
    const m=evalRaw(hs,s.start+s.d*.5).sup;
    const w=wegpunkt(s.supB,s.supA,m); if(w) s.supVia=w;
    const f=wegpunkt(s.from,s.to,m); if(f) s.via=f; }
}
const durch=(a,b,w,t)=>{ const c=add(w.map(x=>2*x),add(a,b).map(x=>-.5*x)), q=1-t; return [a[0]*q*q+2*c[0]*q*t+b[0]*t*t,a[1]*q*q+2*c[1]*q*t+b[1]*t*t]; };   // Kurve von a nach b durch w (bei t = ½)
function simulate(blocks,st){
  const H=structuredClone(st.H), F0=blocks[0].F;
  const D=st.D?structuredClone(st.D):startD(H,styleOf(F0.dance),HOLDS[F0.steps[0].hold]?F0.steps[0].hold:'zu');
  const hs=[],ds=[]; let beat=0, prevF=st.prevF||null, letzteEcke=st.letzteEcke||null;
  /* Eine Figur tanzen: Raumlenkung wählen (Vorausschau über die folgenden Figuren), dann die Figur simulieren */
  const tanze=(blk,voraus)=>{
    let best=0, bc=Infinity; const wand=wandHier(blk.F), p0=pairCtr(H,D), lod=wand?lodVon(p0):null;
    for(const e of st.noSteer?[0]:STEER){   // noSteer: schnelle Probe ohne Raumlenkung (Folgen-Generator)
      const h=structuredClone(H), d=structuredClone(D); let c=Math.abs(e)*.002+(e*lastSteer<0?.03:0);
      for(let k=0,sch=0;k<voraus.length&&(!wand||sch<16);k++){ const hh=[],dd=[], r=simBlock(voraus[k],h,d,0,e,hh,dd); sch+=r.end; c+=r.out*(k?5:10)*(wand?WAND.ko/10:1);   // Annahme: die Kurve wird beibehalten; an der Wand höchstens etwa 16 Schläge voraus
        if(st.andere&&st.andere.length){ let mo=9; const ende=hh.at(-1).start+hh.at(-1).d, t0=sch-r.end;   // Ballsaal: anderen Paaren ausweichen (ihre Wege sind schon berechnet), über die ganze Vorausschau
          for(let b=0;b<ende;b+=.5){ const a=evalRaw(hh,b),q=evalRaw(dd,b), m=[(a.sup[0]+q.sup[0])/2,(a.sup[1]+q.sup[1])/2];
            for(const o of st.andere){ if(!o||!o.total) continue; const tb=(beat+t0+b)%o.total, oa=evalRaw(o.H,tb), od=evalRaw(o.D,tb); mo=Math.min(mo,Math.hypot(m[0]-(oa.sup[0]+od.sup[0])/2,m[1]-(oa.sup[1]+od.sup[1])/2)); } }
          c+=Math.max(0,1.3-mo)*WAND.ka; }
        if(wand&&!k){ let mn=9; for(let b=0;b<hh.at(-1).start+hh.at(-1).d;b+=.25){ const a=evalRaw(hh,b),q=evalRaw(dd,b); mn=Math.min(mn,Math.hypot(a.sup[0]-q.sup[0],a.sup[1]-q.sup[1])); } c+=Math.max(0,.2-mn)*20; } }   // an der Wand: Lenkungen meiden, bei denen sich die Partner zu nahe kommen
      const p=pairCtr(h,d); c+=wand?-WAND.kv*dot(sub(p,p0),lod)+WAND.kb*Math.abs(wandAbst(p)-BAHN()):Math.hypot(p[0],p[1])*.004;   // an der Wand: vorankommen in Tanzrichtung, in der Bahn bleiben
      if(c<bc-1e-9){ bc=c; best=e; }
    }
    if(best) lastSteer=best;
    beat=simBlock(blk,H,D,beat,best,hs,ds).end; prevF=blk.F;
  };
  for(let i=0;i<blocks.length;i++){
    const nb=k=>blocks[(i+k)%blocks.length];
    if(WAND.ecke&&!st.noSteer&&wandHier(blocks[i].F)){ const eb=eckBlock(prevF,blocks[i].F,pairCtr(H,D),st.figs||allFigs());
      if(eb&&eb.ecke!==letzteEcke){ letzteEcke=eb.ecke; eb.item=blocks[i].item; tanze(eb,[eb,nb(0),nb(1)]); } }
    tanze(blocks[i],[nb(0),nb(1),nb(2)]);
  }
  return {H:hs,D:ds,total:beat,end:{H,D,prevF,letzteEcke}};
}
/* Zwei aufeinanderfolgende Abläufe verbinden, damit die Bewegung über die Nahtstelle hinweg weich bleibt */
function chain(a,b){
  for(const k of 'HD'){ b[k].pre=a[k].slice(-6).map(s=>({...s,start:s.start-a.total})); a[k].post=b[k].slice(0,6).map(s=>({...s,start:s.start+a.total})); }
}
/* Führung vor dem ersten Schritt: Beginnt im Discofox eine Figur mit erhobener Hand (Damendrehung, Platzwechsel …), hebt der Herr die Hand
   schon im letzten Schlag davor (VORLAUF Schläge vor der Figur) – die Dame spürt die Führung, bevor sie dreht. Zum Anfang der Figur ist die
   Hand zu VOR_W oben, im ersten Schritt geht sie ganz hinauf. seite: wohin die Dame im ersten Schritt geht (in Blickrichtung des Herrn,
   + = zu seiner linken Seite, −1 … 1) – beim Platzwechsel zieht die Hand schon dorthin, bei der Drehung am Platz geht sie gerade hoch.
   Gibt {von, nach, w, seite} zurück (w: wie weit die Hände von der alten zur neuen Haltung sind) oder null (normale Überblendung). */
const VORLAUF=1.2, VOR_W=.75, VORLAUF_TAENZE={Discofox:1};
function vorlaufZiel(H,D,k){
  const s=H[k], p=H[k-1]; if(!s||!p||s.item===p.item&&s.rep===p.rep||!VORLAUF_TAENZE[s.dance]||!/^hoch/.test(s.hold)||s.holdPrev===s.hold) return null;
  const d=D&&D.find(x=>Math.abs(x.start-s.start)<1e-6), lf=dirv(s.hB).lf;
  const v=d?[d.supA[0]-d.supB[0]-(s.supA[0]-s.supB[0]),d.supA[1]-d.supB[1]-(s.supA[1]-s.supB[1])]:[0,0], q=v[0]*lf[0]+v[1]*lf[1], seite=Math.abs(q)<.25?0:clamp(q/.5,-1,1);   // ihr Weg gegenüber seinem; kleine Schritte beim Drehen am Platz zählen nicht
  return {von:s.holdPrev,nach:s.hold,seite};
}
function fuehrVorlauf(H,D,tb){
  let i=H.length-1; for(let k=0;k<H.length;k++) if(tb<H[k].start+H[k].d){ i=k; break; }
  const n=H[i+1]&&H[i+1].start-tb<=VORLAUF&&tb<H[i+1].start?vorlaufZiel(H,D,i+1):null;
  if(n) return {...n,w:VOR_W*sm(1-(H[i+1].start-tb)/VORLAUF)};
  const j=vorlaufZiel(H,D,i); if(!j) return null;
  const u=clamp((tb-H[i].start)/H[i].d,0,1); return {...j,w:VOR_W+(1-VOR_W)*sm(u/.6)};
}
/* Haltung eines Tänzers zum Zeitpunkt tb (in Schlägen). Die Füße setzen genau auf den Schlag; der Körper (Schwerpunkt, Blickrichtung,
   Heben/Senken) wird über ein kleines Zeitfenster gemittelt. So bleibt er zwischen zwei Schritten und Figuren nicht stehen,
   sondern fließt durch – er ist schon auf dem Weg, bevor der Fuß aufsetzt. */
const SMOOTH=[[-.4,1],[-.2,2],[.2,2],[.4,1]];
function evalDancer(steps,tb){
  const r=evalRaw(steps,tb); let sx=r.sup[0]*3, sy=r.sup[1]*3, h=r.h*3, rise=r.rise*3, n=3;
  for(const [o,w] of SMOOTH){ const t=tb+o;
    const q=rawAt(steps,t);
    sx+=q.sup[0]*w; sy+=q.sup[1]*w; h+=q.h*w; rise+=q.rise*w; n+=w; }
  r.sup=[sx/n,sy/n]; r.h=h/n; r.rise=rise/n;
  return r;
}
/* Beide Tänzer zum Zeitpunkt tb. In den Schwungtänzen gleitet das Paar als Ganzes gleichmäßig weiter (flow):
   Die Paarmitte wird über ein breiteres Zeitfenster gemittelt und beide werden gemeinsam verschoben – ihr Abstand zueinander bleibt gleich. */
function rawAt(steps,t){ const end=steps.at(-1).start+steps.at(-1).d; return t<0&&steps.pre?evalRaw(steps.pre,t):t>end&&steps.post?evalRaw(steps.post,t):evalRaw(steps,t); }
function evalPair(tl,tb){
  const H=evalDancer(tl.H,tb), D=evalDancer(tl.D,tb), fl=H.step.sty.flow||0;
  if(fl>.4){ let cx=0,cy=0,n=0; const m=Math.round(fl/.2), mid=H.step.sty.mid, g=p=>lerp(p.sup,lerp(p.feet.L.p,p.feet.R.p,.5),mid);
    for(let i=-m;i<=m;i++){ const w=m+1-Math.abs(i), a=g(rawAt(tl.H,tb+i*.2)), b=g(rawAt(tl.D,tb+i*.2)); cx+=(a[0]+b[0])*w/2; cy+=(a[1]+b[1])*w/2; n+=w; }
    const a=g(H), b=g(D);
    H.flow=D.flow=[cx/n-(a[0]+b[0])/2,cy/n-(a[1]+b[1])/2]; }
  return {H,D};
}
function evalRaw(steps,tb){
  let i=steps.length-1;
  for(let k=0;k<steps.length;k++) if(tb<steps[k].start+steps[k].d){i=k;break;}
  const s=steps[i], u=clamp((tb-s.start)/s.d,0,1), ue=Math.min(1,u/s.fe), ef=ease(ue), bump=Math.sin(Math.PI*ue), e=ease(u);
  const wt=sm((u-.25*s.fe)/(Math.min(1,s.fe+.3)-.25*s.fe));      // Gewichtsübertragung folgt dem Fuß
  let p=s.via?durch(s.from,s.to,s.via,ef):lerp(s.from,s.to,ef), lift=0, pitch=s.pit[0]*(1-sm(ue/.5))+s.pit[2]*sm((ue-.5)/.5);
  if(s.kind==='halt') pitch=s.pit[0];
  else if(s.kind==='step'){ lift=(s.dist>.03?s.sty.lift+s.dist*.05:.01)*bump;
    pitch+=s.pit[1]*sm((ue-.45)/.55)*(1-sm((u-s.fe)/Math.max(.08,Math.min(.25,1-s.fe)))); }
  else if(s.kind==='tap') lift=.04*bump;
  else if(s.kind==='kick'){ const kb=Math.sin(Math.PI*sm(ue)); p=lerp(p,s.kickAt,kb); lift=.22*kb; pitch+=.5*kb; }
  const feet={};
  if(s.fv&&(s.fv[0]||s.fv[1])) p=add(p,s.fv,s.fvBleibt?1:1-ef);   // Darstellungsversatz nach einer Drehung auf dem Ballen
  feet[s.f]={p,lift,pitch,yaw:mix(s.yaw[0],s.yaw[1],ef)};
  const oy=mix(s.oyaw[0],s.oyaw[1],e);
  feet[s.o]={p:s.oball?add(s.oball,dirv(oy+s.oturn).fw,-BALL):s.ov?add(s.other,s.ov):s.other,lift:0,pitch:mix(s.opit[0],s.opit[1],sm((wt-.3)/.7)),yaw:oy};
  return {feet,sup:s.supVia?durch(s.supB,s.supA,s.supVia,wt):lerp(s.supB,s.supA,wt),side:mix(s.sideB,s.sideA,wt),h:mix(s.hB,s.hA,e),
    rise:mix(s.rise[0],s.rise[1],s.late?sm((u-.45)/.55):s.frueh?sm(u/.3):sm(u)),idx:i,step:s,u};
}
