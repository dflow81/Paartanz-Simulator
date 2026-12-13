/* ================= Szene ================= */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12; document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x1b1d24);
/* Alles Sichtbare hängt an „world“. Für die Spiegelbild-Ansicht wird diese Gruppe seitenverkehrt (x → −x). */
const world=new THREE.Group(); scene.add(world);
/* Umgebung für Spiegelungen und weiches Licht: das eingebettete HDRI (lib/umgebung.js, Poly Haven, CC0).
   Rückfall, falls es fehlt oder sich nicht dekodieren lässt: ein kleiner gebauter Raum mit Deckenlicht. */
const ENV=(()=>{ const pm=new THREE.PMREMGenerator(renderer);
  try{ const d=new THREE.RGBELoader().parse(Uint8Array.from(atob(UMGEBUNG_HDR),ch=>ch.charCodeAt(0)).buffer);
    const t=new THREE.DataTexture(d.data,d.width,d.height,THREE.RGBAFormat,d.type); t.colorSpace=THREE.LinearSRGBColorSpace; t.mapping=THREE.EquirectangularReflectionMapping;
    t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false; t.flipY=true; t.needsUpdate=true;
    const env=pm.fromEquirectangular(t).texture; t.dispose(); return env; }catch(e){}
  try{ const es=new THREE.Scene(); es.background=new THREE.Color(0x0c0d12);
  const pan=(w,h,p,r,c)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide})); m.position.set(...p); m.rotation.set(...r); es.add(m); };
  pan(5,5,[0,4,0],[Math.PI/2,0,0],[2.6,2.5,2.3]); pan(8,3,[0,1.5,-5],[0,0,0],[.5,.55,.7]); pan(8,3,[5,1.5,0],[0,Math.PI/2,0],[.7,.6,.5]); pan(8,3,[-5,1.5,0],[0,Math.PI/2,0],[.35,.4,.55]); pan(12,12,[0,-1,0],[Math.PI/2,0,0],[.3,.2,.12]);
  return pm.fromScene(es,.03).texture; }catch(e){ return null; } })();
/* Alle Materialien mit Umgebung; ihre Grundstärke steht in userData.envBasis, envStaerke() passt sie je Ambiente an */
const ENV_MATS=[];
function envMat(m){ m.userData.envBasis=m.envMapIntensity; ENV_MATS.push(m); return m; }
const ENV_FAKTOR={schule:.6,saal:.6,ball:.15};
function envStaerke(a){ const f=ENV_FAKTOR[a]??1; for(const m of ENV_MATS) m.envMapIntensity=m.userData.envBasis*f; }
let mirrored=false;
function setMirror(m){ mirrored=m; world.scale.x=m?-1:1; clearDiagram(); }
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,0.05,100);
const controls=new THREE.OrbitControls(camera,renderer.domElement);
controls.enableDamping=true; controls.maxPolarAngle=Math.PI*.495;
const hemi=new THREE.HemisphereLight(0xffffff,0x334455,0.9); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1.4); sun.position.set(3,6,2); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.radius=5; sun.shadow.bias=-.0004; sun.shadow.normalBias=.02; Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});
world.add(sun); world.add(sun.target);
const rim=new THREE.DirectionalLight(0xbcd0ff,.55); rim.position.set(-3,3.5,-4); world.add(rim);   // Gegenlicht: zeichnet die Körper plastisch
/* Parkett: Stäbe mit Maserung */
const cv=document.createElement('canvas'); cv.width=cv.height=1024; const g=cv.getContext('2d');
for(let y=0;y<16;y++)for(let x=-1;x<4;x++){ const px=x*256+(y%2)*128, py=y*64, l=30+Math.random()*13, hue=26+Math.random()*8;
  g.fillStyle=`hsl(${hue},48%,${l}%)`; g.fillRect(px,py,256,64);
  for(let i=0;i<14;i++){ g.strokeStyle=`hsla(${hue},45%,${l+(Math.random()<.5?-9:8)}%,.35)`; g.lineWidth=.6+Math.random()*1.2;
    const yy=py+4+Math.random()*56; g.beginPath(); g.moveTo(px,yy); g.bezierCurveTo(px+80,yy+Math.random()*6-3,px+170,yy+Math.random()*6-3,px+256,yy+Math.random()*4-2); g.stroke(); }
  g.strokeStyle='#0007'; g.lineWidth=1.5; g.strokeRect(px,py,256,64); }
const tex=new THREE.CanvasTexture(cv); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.anisotropy=8;
tex.colorSpace=THREE.SRGBColorSpace;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),envMat(new THREE.MeshStandardMaterial({map:tex,roughness:.42,metalness:.05,envMap:ENV,envMapIntensity:.35})));
floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; world.add(floor);
/* Glanz: eine fast durchsichtige Spiegelfläche knapp über dem Parkett (abschaltbar, kostet Rechenleistung) */
const gloss=new THREE.Reflector(new THREE.PlaneGeometry(1,1),{textureWidth:Math.min(1024,innerWidth),textureHeight:Math.min(1024,innerHeight),clipBias:.003});
gloss.material.transparent=true; gloss.material.depthWrite=false; gloss.rotation.x=-Math.PI/2; gloss.position.y=.004; scene.add(gloss);
/* Weiche Kontaktschatten (nach dem three.js-Beispiel „webgl_shadow_contact“): eine Kamera blickt von unten durch das Parkett nach oben,
   zeichnet nur die Tänzer (eigener Layer) als Tiefe, die nach oben ausläuft, und zeichnet das Bild zweimal weich.
   Das Ergebnis liegt als durchsichtige Fläche knapp über dem Parkett. Hängt an „world“ und wird deshalb mit gespiegelt. */
const KONTAKT_LAYER=2;
const kontakt=(()=>{ const N=512, HOEHE=1.8, rt=new THREE.WebGLRenderTarget(N,N), rtBlur=new THREE.WebGLRenderTarget(N,N); rt.texture.generateMipmaps=rtBlur.texture.generateMipmaps=false;
  const gruppe=new THREE.Group(); gruppe.position.y=.0045; world.add(gruppe);
  const geo=new THREE.PlaneGeometry(1,1).rotateX(Math.PI/2);
  const flaeche=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:rt.texture,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide})); flaeche.scale.y=-1; gruppe.add(flaeche);
  const blur=new THREE.Mesh(geo); blur.visible=false; blur.layers.set(KONTAKT_LAYER); gruppe.add(blur);
  const cam=new THREE.OrthographicCamera(-.5,.5,.5,-.5,0,HOEHE); cam.rotation.x=Math.PI/2; cam.layers.set(KONTAKT_LAYER); gruppe.add(cam);
  const tiefe=new THREE.MeshDepthMaterial({side:THREE.DoubleSide}); tiefe.userData.dunkel={value:1.8};
  tiefe.onBeforeCompile=sh=>{ sh.uniforms.dunkel=tiefe.userData.dunkel;
    sh.fragmentShader='uniform float dunkel;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );','gl_FragColor = vec4( vec3( 0.0 ), pow( 1.0 - fragCoordZ, 3.0 ) * dunkel );'); };
  tiefe.depthTest=tiefe.depthWrite=false;
  const hBlur=new THREE.ShaderMaterial(THREE.HorizontalBlurShader), vBlur=new THREE.ShaderMaterial(THREE.VerticalBlurShader); hBlur.depthTest=vBlur.depthTest=false; hBlur.side=vBlur.side=THREE.DoubleSide;   // beidseitig: in der Spiegelansicht ist die Wicklung umgedreht
  return {rt,rtBlur,gruppe,flaeche,blur,cam,tiefe,hBlur,vBlur,N}; })();
function kontaktRaum(w,d){ const k=kontakt; k.flaeche.scale.set(w,-1,d); k.blur.scale.set(w,1,d); Object.assign(k.cam,{left:-w/2,right:w/2,top:d/2,bottom:-d/2}); k.cam.updateProjectionMatrix(); }
function kontaktWeich(st){ const k=kontakt; k.blur.visible=true;
  k.blur.material=k.hBlur; k.hBlur.uniforms.tDiffuse.value=k.rt.texture; k.hBlur.uniforms.h.value=st/256; renderer.setRenderTarget(k.rtBlur); renderer.render(k.blur,k.cam);
  k.blur.material=k.vBlur; k.vBlur.uniforms.tDiffuse.value=k.rtBlur.texture; k.vBlur.uniforms.v.value=st/256; renderer.setRenderTarget(k.rt); renderer.render(k.blur,k.cam);
  k.blur.visible=false; }
function kontaktSchatten(){ const k=kontakt, bg=scene.background, alpha=renderer.getClearAlpha();
  scene.background=null; scene.overrideMaterial=k.tiefe; renderer.setClearAlpha(0);
  renderer.setRenderTarget(k.rt); renderer.clear(); renderer.render(scene,k.cam);
  scene.overrideMaterial=null; kontaktWeich(1.6); kontaktWeich(.7);
  renderer.setRenderTarget(null); renderer.setClearAlpha(alpha); scene.background=bg; }
// Raum: Wände sind nur von innen sichtbar, damit man von außen hineinschauen kann
const walls=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x565d78,roughness:.95,side:THREE.BackSide}));
walls.receiveShadow=true; world.add(walls);
const skirting=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x2a2d3a,roughness:.8,side:THREE.BackSide})); world.add(skirting);
function buildRoom(w,d){
  ROOM.w=w; ROOM.d=d;
  floor.scale.set(w,d,1); gloss.scale.set(w,d,1); kontaktRaum(w,d); tex.repeat.set(w/3,d/3); texHell.repeat.set(w/3.2,d/3.2); buildSaal(w,d);
  walls.scale.set(w,3.25,d); walls.position.y=1.575; skirting.scale.set(w-.05,.17,d-.05); skirting.position.y=.035;   // Böden der Kästen liegen 5 cm unter dem Parkett
  leuchter.position.set(0,2.72,0); spiegel3d.scale.set(w-1,2.3,1); spiegel3d.position.set(0,1.32,d/2-.03); spiegelRahmen.scale.set(w-.84,2.46,1); spiegelRahmen.position.set(0,1.32,d/2-.02);
  overview();
}
/* Ballsaal: gedämpftes Licht, Scheinwerfer auf dem Paar, Kronleuchter und eine Spiegelwand */
const spot=new THREE.SpotLight(0xfff1d6,0,0,.42,.6,1.2); spot.castShadow=true; spot.shadow.mapSize.set(1024,1024); world.add(spot); world.add(spot.target);
const leuchter=new THREE.Group(); world.add(leuchter);
{ const gold=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:.3,metalness:.6}), glow=new THREE.MeshBasicMaterial({color:0xffe9b8});
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.5,8),gold); rod.position.y=.25; leuchter.add(rod);
  for(const [r,y,n] of [[.5,0,12],[.3,-.14,8]]){ const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.014,8,40),gold); ring.rotation.x=Math.PI/2; ring.position.y=y; leuchter.add(ring);
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, b=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),glow); b.position.set(Math.cos(a)*r,y+.05,Math.sin(a)*r); leuchter.add(b);
      const dr=new THREE.Mesh(new THREE.ConeGeometry(.012,.07,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.1,transparent:true,opacity:.6})); dr.position.set(Math.cos(a)*r,y-.06,Math.sin(a)*r); dr.rotation.x=Math.PI; leuchter.add(dr); } }
  const pl=new THREE.PointLight(0xffd9a0,9,0,1.6); pl.position.y=-.2; leuchter.add(pl); }
const spiegel3d=new THREE.Reflector(new THREE.PlaneGeometry(1,1),{textureWidth:Math.min(1024,innerWidth),textureHeight:Math.min(1024,innerHeight),clipBias:.003,color:0xb8bcc4});
spiegel3d.rotation.y=Math.PI; scene.add(spiegel3d);
const spiegelRahmen=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:0xb08d3c,roughness:.35,metalness:.5})); spiegelRahmen.rotation.y=Math.PI; world.add(spiegelRahmen);
/* „Unsere Tanzschule“: der Saal aus dem Video – heller Holzboden, dunkle Decke mit Leuchtröhren, blau-violette Wände mit braunem Band,
   eine braun gestrichene Wand mit Holztheke, eine weiße Wand mit gelb-schwarzem Streifen davor, Heizkörper, Türen und Lautsprecherboxen */
const cv2=document.createElement('canvas'); cv2.width=cv2.height=1024; { const g=cv2.getContext('2d');
  for(let y=0;y<24;y++)for(let x=-1;x<3;x++){ const px=x*400+(y%3)*133, py=y*43, l=72+Math.random()*8, hue=35+Math.random()*5;
    g.fillStyle=`hsl(${hue},42%,${l}%)`; g.fillRect(px,py,400,43);
    for(let i=0;i<6;i++){ g.strokeStyle=`hsla(${hue},40%,${l-8}%,.3)`; g.lineWidth=.6+Math.random(); const yy=py+3+Math.random()*37; g.beginPath(); g.moveTo(px,yy); g.bezierCurveTo(px+130,yy+Math.random()*4-2,px+270,yy+Math.random()*4-2,px+400,yy+Math.random()*3-1.5); g.stroke(); }
    g.strokeStyle='#5a3c1c55'; g.lineWidth=1; g.strokeRect(px,py,400,43); } }
const texHell=new THREE.CanvasTexture(cv2); texHell.wrapS=texHell.wrapT=THREE.RepeatWrapping; texHell.anisotropy=8; texHell.colorSpace=THREE.SRGBColorSpace;
const cv3=document.createElement('canvas'); cv3.width=512; cv3.height=64; { const g=cv3.getContext('2d');   // Holzvertäfelung: senkrechte Bretter
  for(let x=0;x<16;x++){ g.fillStyle=`hsl(${22+Math.random()*6},58%,${36+Math.random()*8}%)`; g.fillRect(x*32,0,32,64); g.fillStyle='#0004'; g.fillRect(x*32,0,1.5,64); } }
const texPaneel=new THREE.CanvasTexture(cv3); texPaneel.wrapS=texPaneel.wrapT=THREE.RepeatWrapping; texPaneel.colorSpace=THREE.SRGBColorSpace;
const cv4=document.createElement('canvas'); cv4.width=256; cv4.height=32; { const g=cv4.getContext('2d'); g.fillStyle='#f2c200'; g.fillRect(0,0,256,32); g.fillStyle='#161616';
  for(let x=-32;x<256;x+=64){ g.beginPath(); g.moveTo(x,32); g.lineTo(x+32,0); g.lineTo(x+64,0); g.lineTo(x+32,32); g.fill(); } }
const texWarn=new THREE.CanvasTexture(cv4); texWarn.wrapS=THREE.RepeatWrapping; texWarn.colorSpace=THREE.SRGBColorSpace;
const saal=new THREE.Group(); world.add(saal);
function buildSaal(w,d){
  for(const m of [...saal.children]){ saal.remove(m); m.geometry.dispose(); }
  const H=3.2, std=(c,r=.9,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  /* Fläche innen an einer Wand: side N/S/W/E, a..b = Anteil der Wandbreite (0–1), y0..y1 = Höhe, e = Abstand vor der Wand */
  const wand=(side,a,b,y0,y1,mat,e=.012)=>{ const L=side==='N'||side==='S'?w:d, m=new THREE.Mesh(new THREE.PlaneGeometry((b-a)*L,y1-y0),mat), u=((a+b)/2-.5)*L;
    if(side==='N'){ m.position.set(-u,(y0+y1)/2,d/2-e); m.rotation.y=Math.PI; } else if(side==='S') m.position.set(u,(y0+y1)/2,-d/2+e);
    else if(side==='W'){ m.position.set(-w/2+e,(y0+y1)/2,-u); m.rotation.y=Math.PI/2; } else { m.position.set(w/2-e,(y0+y1)/2,u); m.rotation.y=-Math.PI/2; }
    m.receiveShadow=true; saal.add(m); return m; };
  const kasten=(x,y,z,sx,sy,sz,mat)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; saal.add(m); return m; };
  const braun=std(0xa86a3c,.95), paneel=()=>braun;   // Wände glatt braun gestrichen (kein Holz); aus Holz ist nur die Theke
  const dunkel=std(0x17181c,.8), weiss=std(0xf2f2ee,.85,{emissive:0x55554f}), holz=std(0xa9743c,.6), schwarz=std(0x101012,.6);
  // Decke (von oben unsichtbar) und drei Reihen Leuchtröhren
  const decke=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std(0x14161d,1)); decke.rotation.x=Math.PI/2; decke.position.y=H-.01; saal.add(decke);
  for(const z of [-d*.3,0,d*.3]){ const r=new THREE.Mesh(new THREE.PlaneGeometry(w*.82,.11),new THREE.MeshBasicMaterial({color:0xf4f8ff})); r.rotation.x=Math.PI/2; r.position.set(0,H-.16,z); saal.add(r);
    const tr=new THREE.Mesh(new THREE.PlaneGeometry(w*.84,.2),std(0x8a8d93,.5)); tr.rotation.x=Math.PI/2; tr.position.set(0,H-.15,z); saal.add(tr); }
  // braunes Band oben rundum
  for(const sd of 'NSWE') wand(sd,0,1,2.45,H,paneel(sd==='N'||sd==='S'?w:d));
  const hell=std(0xc9a26a,.55), glas=std(0xbfd8e6,.3,{emissive:0x4a6470}), tuerW=std(0xe6e4dc,.7), teal=std(0x5f9a96,.7), lit=std(0xd9c9a8,.9,{emissive:0x6b5a3a});
  /* Nordwand (braun), von der Ecke zur weißen Wand aus: weiße Tür, Heizkörper, Glastür ins Foyer, Theke mit Leiter, Durchgang */
  wand('N',0,1,0,2.45,paneel(w));
  wand('N',.04,.04+.9/w,0,2.02,tuerW,.02); wand('N',.14,.14+1.1/w,.16,.62,weiss,.05);
  wand('N',.4,.4+1.3/w,0,2.1,glas,.02); wand('N',.4,.4+.04/w,0,2.1,weiss,.03); wand('N',.4+1.26/w,.4+1.3/w,0,2.1,weiss,.03);
  { const cx=-w*.17, cw=Math.min(3,w*.34); { const t=texPaneel.clone(); t.needsUpdate=true; t.repeat.set(cw/1.6,1); kasten(cx,.52,d/2-.75,cw,1.04,.55,std(0xffffff,.7,{map:t})); } kasten(cx,1.06,d/2-.75,cw+.15,.05,.68,std(0x7a4f24,.5));
    for(const sx of [-.2,.2]){ const l=kasten(cx+cw*.3+sx,1.05,d/2-.16,.035,2.1,.035,std(0xb9bcc2,.4,{metalness:.5})); l.rotation.x=.1; }
    for(let k=0;k<6;k++) kasten(cx+cw*.3,.3+k*.32,d/2-.19+k*.033,.4,.025,.03,std(0xb9bcc2,.4,{metalness:.5}));           // Leiter
    wand('N',.5+(.17*w-cw*.1)/w/1,.5+(.17*w-cw*.1+.34)/w,1.25,1.75,std(0x6d7076,.6),.04); }                                 // grauer Kasten an der Wand
  wand('N',.88,.88+1/w,0,2.05,dunkel,.02);
  /* Westwand (blau), von der Holzwand aus: Lautsprecher, dunkler und weißer Heizkörper, Durchgang mit türkisem Rahmen in einen hellen Raum */
  kasten(-w/2+.4,.28,d*.34,.34,.56,.3,schwarz); kasten(-w/2+.4,.28,d*.34-.5,.34,.56,.3,schwarz);
  wand('W',.24,.24+1.1/d,.14,.62,dunkel,.05); wand('W',.4,.4+1.3/d,.14,.62,weiss,.05);
  wand('W',.62,.62+1.5/d,0,2.15,teal,.02); wand('W',.62+.12/d,.62+1.38/d,0,2.05,lit,.03);
  /* Südwand (blau): zwei dunkle Türen, ein Heizkörper */
  wand('S',.08,.08+.95/w,0,2.05,dunkel,.02); wand('S',.82,.82+.95/w,0,2.05,dunkel,.02); wand('S',.45,.45+1.2/w,.14,.62,weiss,.05);
  /* Ostwand: große weiße Fläche, davor die niedrige Bühne mit gelb-schwarzer Kante und Holzstufen; braune Flächen in den Ecken */
  wand('E',.1,.9,0,2.45,weiss,.02); wand('E',0,.1,0,2.45,paneel(d*.1),.02); wand('E',.9,1,0,2.45,paneel(d*.1),.02);
  const bt=Math.min(1,w*.09); kasten(w/2-bt/2,.075,0,bt,.15,d*.8,hell);
  const tw=texWarn.clone(); tw.needsUpdate=true; tw.repeat.set(d*.8/.5,1);
  const st=new THREE.Mesh(new THREE.PlaneGeometry(d*.8,.07),new THREE.MeshStandardMaterial({map:tw,roughness:.7})); st.rotation.set(-Math.PI/2,0,Math.PI/2); st.position.set(w/2-bt+.04,.152,0); saal.add(st);
  kasten(w/2-bt-.2,.07,d*.3,.4,.14,1.0,holz); kasten(w/2-bt-.2,.07,d*.3-1.1,.4,.14,1.0,holz);
}
let ambiente='schule';
/* Grafikstufe: hoch = alles, mittel = ohne Spiegelung im Parkett und mit einfacheren Schatten, niedrig = ohne Schatten und gröber gerechnet */
let gfxQ='hoch', glossOn=true;
function setGfx(q){ gfxQ=q; const hi=q==='hoch', lo=q==='niedrig';
  renderer.setPixelRatio(hi?Math.min(devicePixelRatio,2):lo?Math.min(devicePixelRatio,1)*.75:Math.min(devicePixelRatio,1)); renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.type=hi?THREE.PCFSoftShadowMap:THREE.PCFShadowMap; renderer.shadowMap.needsUpdate=true;
  const n=hi?2048:1024; if(sun.shadow.mapSize.x!==n){ sun.shadow.mapSize.set(n,n); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } }
  sun.castShadow=!lo; gloss.visible=glossOn&&hi; kontakt.flaeche.visible=!lo; setAmbience(ambiente);
  scene.traverse(o=>{ if(o.material){ for(const m of [].concat(o.material)) m.needsUpdate=true; } }); groesse(); }
/* Umgebungsverdeckung (GTAO): nur bei Grafik „hoch“, mit Häkchen, nicht wenn die Automatik sie abgeschaltet hat und nicht bei mehreren Paaren.
   Die Szene wird wie sonst direkt gezeichnet (gleiche Farben, gleicher Hintergrund, gleiche Durchsichtigkeit); danach rechnet GTAO nur das
   Verdeckungsbild aus, und das wird auf das fertige Bild multipliziert – es kann also nur abdunkeln. */
let aoOn=true, gtao=null, aoZiel=null, aoQuad=null, aoKaputt=false;
function aoAktiv(){ return gfxQ==='hoch'&&aoOn&&!aoKaputt&&!(typeof look!=='undefined'&&look.aoAus&&(look.g||'auto')==='auto')&&!(typeof extra!=='undefined'&&extra.some(p=>p.on)); }
function aoHolen(){
  if(!gtao){ gtao=new THREE.GTAOPass(scene,camera,1,1); gtao.output=THREE.GTAOPass.OUTPUT.Denoise; gtao.updateGtaoMaterial({samples:16,radius:.25});
    aoZiel=new THREE.WebGLRenderTarget(1,1);
    aoQuad=new THREE.FullScreenQuad(new THREE.ShaderMaterial({uniforms:{tAO:{value:aoZiel.texture},staerke:{value:1}},
      vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:'uniform sampler2D tAO; uniform float staerke; varying vec2 vUv; void main(){ gl_FragColor=vec4(vec3(mix(1.,texture2D(tAO,vUv).r,staerke)),1.); }',
      blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,depthTest:false,depthWrite:false}));   // Bild × Verdeckung
    groesse(); }
  return gtao; }
/* Ein Bild zeichnen: Kontaktschatten, Szene, bei Bedarf Umgebungsverdeckung */
function zeichne(){
  if(kontakt.flaeche.visible) kontaktSchatten();
  renderer.render(scene,camera);
  if(!aoAktiv()) return;
  const su=renderer.shadowMap.autoUpdate, ac=renderer.autoClear;
  try{ aoHolen(); renderer.shadowMap.autoUpdate=false;   // Schattenkarten sind für dieses Bild schon gerechnet
    gtao.render(renderer,aoZiel,null); renderer.setRenderTarget(null); renderer.autoClear=false; aoQuad.render(renderer); }
  catch(e){ aoKaputt=true; console.warn('Umgebungsverdeckung abgeschaltet: '+e.message); }
  finally{ renderer.shadowMap.autoUpdate=su; renderer.autoClear=ac; renderer.setRenderTarget(null); } }
/* Fenstergröße oder Pixeldichte geändert: Kamera, Renderer und Umgebungsverdeckung anpassen */
function groesse(){ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight);
  if(gtao){ const pr=renderer.getPixelRatio(), w=Math.round(innerWidth*pr), h=Math.round(innerHeight*pr); gtao.setSize(w,h); aoZiel.setSize(w,h); } }
function setAmbience(a){ ambiente=a; envStaerke(a); const b=a==='ball', z=a==='saal';
  hemi.intensity=b?.26:z?.95:.72; sun.intensity=b?.35:z?1.0:1.3; rim.intensity=b?.3:.55; spot.intensity=b?30:0; spot.visible=b; spot.castShadow=b&&gfxQ==='hoch'; leuchter.visible=spiegel3d.visible=spiegelRahmen.visible=b; if(gfxQ==='niedrig') spiegel3d.visible=false; saal.visible=z;
  floor.material.map=z?texHell:tex; floor.material.needsUpdate=true;
  walls.material.color.set(b?0x4a2530:z?0x6d77b6:0x565d78); skirting.material.color.set(b?0x2a1418:z?0x3a3f5c:0x2a2d3a); scene.background.set(b?0x0d0b10:0x1b1d24); }
function overview(){ const w=ROOM.w,d=ROOM.d; camera.position.set(w*.5,Math.max(w,d)*.62+1.5,-d*.5-Math.max(w,d)*.75); controls.target.set(0,.7,0); }
buildRoom(ROOM.w,ROOM.d); setAmbience('schule');

/* ---------- Tänzer ---------- */
const UP=new THREE.Vector3(0,1,0), V3=THREE.Vector3;
function mk(geo,mat,parent=world){ const m=new THREE.Mesh(geo,mat); m.castShadow=true; parent.add(m); return m; }
/* Gliedmaße mit Form (Muskel, Verjüngung): prof = [[Anteil der Länge, Dicke], …] vom Körper weg */
/* L = Länge des Knochens (fest durch die Gelenkberechnung): die Enden werden halbkugelig geschlossen und ragen um ihren Radius über das Gelenk hinaus.
   So gehen Ober- und Unterschenkel bzw. Ober- und Unterarm ohne sichtbare Gelenkkugel ineinander über, auch gebeugt. */
function limb(r,mat,prof=[[0,1],[1,.8]],L=.45){ const pts=[], CAP=5;
  const rad=t=>{ let j=0; while(j<prof.length-2&&t>prof[j+1][0]) j++; const [t0,a]=prof[j],[t1,b]=prof[j+1], u=clamp((t-t0)/(t1-t0),0,1), w=u*u*(3-2*u); return r*(a+(b-a)*w); };
  const r0=rad(0), r1=rad(1);
  for(let i=0;i<CAP;i++){ const a=-Math.PI/2+i/CAP*Math.PI/2; pts.push(new THREE.Vector2(r0*Math.cos(a)+1e-4,r0*Math.sin(a)/L)); }
  for(let i=0;i<=16;i++){ const t=i/16; pts.push(new THREE.Vector2(rad(t),t)); }
  for(let i=1;i<=CAP;i++){ const a=i/CAP*Math.PI/2; pts.push(new THREE.Vector2(r1*Math.cos(a)+1e-4,1+r1*Math.sin(a)/L)); }
  return mk(new THREE.LatheGeometry(pts,20),mat); }
const SHAPE={thigh:[[0,1.02],[.18,1.12],[.55,.98],[1,.74]],calf:[[0,.98],[.1,1.02],[.3,1.16],[.6,.86],[1,.6]],hose:[[0,1.1],[.5,1],[1,.92]],hose2:[[0,1.12],[1,1.08]],
  upper:[[0,1.06],[.3,1.12],[.8,.9],[1,.84]],fore:[[0,1],[.22,1.1],[.7,.76],[1,.62]],aermel:[[0,1.1],[1,.94]],aermel2:[[0,1.02],[1,.9]]};
function placeLimb(m,a,b){ const d=new V3().subVectors(b,a), len=d.length();
  m.position.copy(a); m.scale.set(1,Math.max(len,1e-4),1); if(len>1e-6) m.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/len)); }
function ik(a,b,l1,l2,bend){ // Zwei-Knochen-IK: j = Gelenk, e = erreichter Endpunkt
  const d=new V3().subVectors(b,a), full=d.length(), dist=clamp(full,1e-4,(l1+l2)*.999);
  const dir=full>1e-6?d.multiplyScalar(1/full):new V3(0,-1,0);
  const x=(l1*l1-l2*l2+dist*dist)/(2*dist), hgt=Math.sqrt(Math.max(0,l1*l1-x*x));
  const perp=bend.clone().addScaledVector(dir,-bend.dot(dir)); if(perp.lengthSq()<1e-8) perp.set(0,0,1); perp.normalize();
  return {j:a.clone().addScaledVector(dir,x).addScaledVector(perp,hgt), e:a.clone().addScaledVector(dir,dist)};
}
/* Rumpf plastischer formen (vor dem Skalieren, Lathe-Koordinaten: y nach oben, z nach vorn):
   angedeutete Schulterblätter hinten, schmalere Taille, bei der Dame eine weiche Brustform */
function formRumpf(geo,fem,k){ const p=geo.attributes.position, g=(v,m,b)=>Math.exp(-(((v-m)/b)**2));
  for(let i=0;i<p.count;i++){ let x=p.getX(i), y=p.getY(i)/k, z=p.getZ(i); const ax=Math.abs(x)/k;
    if(z<0) z-=.012*k*g(ax,.065,.035)*g(y,.29,.06);                       // Schulterblätter
    x*=1-.07*g(y,fem?.06:.04,.07);                                           // Taille
    if(fem&&z>0) z+=.02*k*g(ax,.045,.03)*g(y,.2,.045);                       // Brust
    else if(z>0) z+=.006*k*g(ax,.05,.04)*g(y,.27,.06);                       // Brustmuskel unter dem Hemd
    p.setXYZ(i,x,y*k,z); }
  geo.computeVertexNormals(); return geo; }
const lathe=(pts,k,seg=28)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r*k,y*k)),seg);
class Dancer{
  constructor(color,fem){
    const k=this.k=fem?.93:1; this.fem=fem; this.shW=fem?.17:.2;
    this.mats=[]; this.meshes=[];
    const M=(c,r=.55,o={})=>{ const m=envMat(new THREE.MeshStandardMaterial({color:c,roughness:r,envMap:ENV,envMapIntensity:.45,...o})); this.mats.push(m); return m; };
    const stoff=(c,r,o={})=>{ const m=envMat(new THREE.MeshPhysicalMaterial({color:c,roughness:r,envMap:ENV,envMapIntensity:.5,sheen:fem?1:.5,sheenRoughness:fem?.35:.6,sheenColor:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.5),...o})); this.mats.push(m); return m; };
    const add=(geo,mat,parent)=>{ const m=mk(geo,mat,parent); this.meshes.push(m); geo.computeBoundingSphere();
      if(geo.boundingSphere.radius<.03){ m.castShadow=false; m.userData.klein=true; } return m; };   // Kleinteile (Augen, Knöpfe, Schmuck) werfen keinen Schatten: spart Rechenzeit
    const dark=new THREE.Color(color).multiplyScalar(.28);
    // Herr: Anzug (Jackett in seiner Farbe, dunkle Hose, weißes Hemd). Dame: Kleid in ihrer Farbe, Arme und Beine frei.
    const top=this.topM=stoff(color,fem?.42:.78), skin=this.skinM=envMat(new THREE.MeshPhysicalMaterial({color:0xe9b996,roughness:.62,sheen:.35,sheenRoughness:.8,sheenColor:new THREE.Color(0xffdccb),envMap:ENV,envMapIntensity:.45})), legs=fem?skin:(this.legM=M(dark,.85)), shoe=M(fem?0x7a1630:0x101014,.25), hair=M(fem?0x5a3418:0x2a1f16,.85), white=M(0xf4f4f0,.6), eye=M(0x1c1c22,.4);
    this.mats.push(skin);   // Haut wird wie alle anderen Materialien im Durchsichtig-Modus umgeschaltet
    this.P=new V3(); this.sh={L:new V3(),R:new V3()}; this.headPos=new V3(); this.fw=new V3(0,0,1); this.left=new V3(1,0,0);
    this.hipG=new THREE.Group(); this.chestG=new THREE.Group(); this.headG=new THREE.Group(); world.add(this.hipG,this.chestG);
    // Becken
    const pel=add(new THREE.SphereGeometry(.13*k,20,14),fem?top:legs,this.hipG); pel.scale.set(fem?.92:1.2,fem?.7:.78,fem?.78:.85);   // bei der Dame schmal, damit nichts durch den Rock sticht
    if(fem){ // Rock: schwingender Glockenrock mit hellerem Saum
      const sm_=this.skM=stoff(color,.42,{side:THREE.DoubleSide});
      this.skirt=add(lathe([[.1,.06],[.135,0],[.18,-.09],[.212,-.19],[.236,-.29],[.265,-.38],[.3,-.44]],1,40),sm_);
      const hem=add(lathe([[.293,-.43],[.312,-.455]],1,40),this.hemM=M(new THREE.Color(color).lerp(new THREE.Color(0xffffff),.45),.4,{side:THREE.DoubleSide}),this.skirt);
      // Oberteil: Taille, Brust, darüber Schultern und Dekolleté in Hautfarbe
      const bod=add(formRumpf(lathe([[.001,-.03],[.1,-.03],[.086,.05],[.092,.13],[.118,.24],[.112,.31],[.09,.345]],k,40),true,k),top,this.chestG); bod.scale.set(1.2,1,.82);
      const shd=add(lathe([[.1,.29],[.116,.35],[.095,.405],[.05,.44],[.001,.45]],k),skin,this.chestG); shd.scale.set(1.3,1,.72);
      const gold=this.gold=M(0xe2b955,.3,{metalness:.8});
      for(const sg of [1,-1]){ const tr=add(new THREE.CylinderGeometry(.006,.006,.14*k,6),top,this.chestG); tr.position.set(sg*.085*k,.37*k,.045*k); tr.rotation.set(-.35,0,sg*.22); }   // Träger
      const kette=this.kette=add(new THREE.TorusGeometry(.052*k,.003,6,24),gold,this.chestG); kette.rotation.x=1.2; kette.position.set(0,.43*k,.03*k);
    } else { // Jackett mit Hemdbrust und Krawatte
      const jac=add(formRumpf(lathe([[.001,-.14],[.122,-.14],[.126,-.02],[.118,.09],[.132,.24],[.142,.33],[.115,.40],[.055,.44],[.001,.45]],k,40),false,k),top,this.chestG); jac.scale.set(1.4,1,.8);
      const n0=this.meshes.length, shirt=add(new THREE.SphereGeometry(.06*k,14,10),white,this.chestG); shirt.scale.set(.62,1.75,.35); shirt.position.set(0,.31*k,.092*k);
      const tie=add(new THREE.BoxGeometry(.024*k,.15*k,.012),M(0x7a1322,.5),this.chestG); tie.position.set(0,.29*k,.113*k);
      const kr=add(new THREE.TorusGeometry(.047*k,.013*k,8,20),white,this.chestG); kr.rotation.x=Math.PI/2; kr.position.y=.445*k; kr.scale.set(1,1,1.5);   // Hemdkragen
      const lap=this.lapM=M(new THREE.Color(color).multiplyScalar(.6),.7);
      for(const sg of [1,-1]){ const l=add(new THREE.BoxGeometry(.034*k,.19*k,.008),lap,this.chestG); l.position.set(sg*.05*k,.3*k,.104*k); l.rotation.set(-.12,sg*.25,sg*.3); }   // Revers
      for(const y of [.17,.1]) add(new THREE.SphereGeometry(.009*k,8,6),M(0x15161a,.4),this.chestG).position.set(0,y*k,.103*k);                       // Knöpfe
      this.suit=this.meshes.slice(n0).filter(m=>m!==kr);   // Hemdbrust, Krawatte, Revers, Knöpfe: nur beim Anzug
    }
    // Hals, Kopf, Gesicht, Haare
    add(new THREE.CylinderGeometry(.04*k,.046*k,.1*k,12),skin,this.chestG).position.y=.47*k;
    this.chestG.add(this.headG); this.headG.position.y=.5*k;
    const h={add,M,skin,hair,white,eye,fem,k};
    this.kopfNeu(h);   // der alte Comic-Kopf (kopfAlt) bleibt bis zur Abnahme des neuen Gesichts im Code
    // Gliedmaßen und Gelenke
    const arm=fem?skin:top;
    const pT=fem?SHAPE.thigh:SHAPE.hose, pS=fem?SHAPE.calf:SHAPE.hose2, pU=fem?SHAPE.upper:SHAPE.aermel, pF=fem?SHAPE.fore:SHAPE.aermel2;
    const Lt=.46*k, Ls=.44*k, Lu=.29*k, Lf=.27*k;   // Knochenlängen wie in update() und arms()
    this.limbs={thL:limb(.066*k,legs,pT,Lt),thR:limb(.066*k,legs,pT,Lt),shL:limb((fem?.043:.05)*k,legs,pS,Ls),shR:limb((fem?.043:.05)*k,legs,pS,Ls),
      uaL:limb((fem?.036:.046)*k,arm,pU,Lu),uaR:limb((fem?.036:.046)*k,arm,pU,Lu),faL:limb((fem?.031:.04)*k,arm,pF,Lf),faR:limb((fem?.031:.04)*k,arm,pF,Lf)};
    this.meshes.push(...Object.values(this.limbs));
    this.j={}; const ball=(n,r,m,sc)=>{for(const s of 'LR'){ this.j[n+s]=add(new THREE.SphereGeometry(r*k,12,10),m); if(sc) this.j[n+s].scale.set(...sc); }};
    for(const n of ['kn','el']) for(const s of 'LR'){ this.j[n+s]=new THREE.Object3D(); world.add(this.j[n+s]); }   // Knie und Ellbogen: nur noch Gelenkpunkte, die Gliedmaßen schließen rund
    ball('so',fem?.045:.058,fem?skin:top,[1,1.3,1]);   // Schulter als Deltamuskel, in arms() zur Oberarmrichtung gedreht
    // Hände: Handfläche, vier Finger (leicht gebeugt) und Daumen; sie zeigen in Richtung des Unterarms
    for(const s of 'LR'){ const sg=s==='L'?1:-1, hg=new THREE.Group(); world.add(hg); this.j['ha'+s]=hg;
      const palm=add(new THREE.SphereGeometry(.03*k,12,10),skin,hg); palm.scale.set(.95,1.3,.42); palm.position.y=.032*k;
      for(let i=0;i<4;i++){ const f=add(new THREE.CapsuleGeometry(.0085*k,.036*k,3,8),skin,hg); f.position.set((i-1.5)*.0145*k,.085*k,.006); f.rotation.x=.3; f.scale.y=i===0||i===3?.86:1; }
      const th=add(new THREE.CapsuleGeometry(.0095*k,.026*k,3,8),skin,hg); th.position.set(sg*.031*k,.04*k,.008); th.rotation.z=-sg*.65;
      if(!fem) add(new THREE.CylinderGeometry(.031*k,.033*k,.022,12),white,hg).position.y=-.004; }   // Hemdmanschette
    this.feet={}; for(const s of 'LR'){ const g=new THREE.Group(); world.add(g);
      if(fem){ // Tanzschuh der Dame: Fuß auf dem Ballen; Sohle, Zehen- und Fersenkappe, geschwungener Absatz, Spann- und Knöchelriemchen mit Schnalle
        const lack=this.lack??=M(0x121216,.2), silber=this.silber??=M(0xd8dade,.25,{metalness:.7}), sohle=this.sohle??=M(0xb89a78,.7);
        const B=[0,-.07,.11*k], q=new THREE.Group(), sg=s==='L'?1:-1; q.position.set(...B); q.rotation.x=.3; g.add(q);
        const at=(m,x,y,z)=>{ m.position.set(x-B[0],y-B[1],z-B[2]); return m; };
        const ft=at(add(new THREE.CapsuleGeometry(.036*k,.14*k,4,10),skin,q),0,-.04,.05*k); ft.rotation.x=Math.PI/2; ft.scale.set(.82,1,.6);
        at(add(new THREE.BoxGeometry(.056*k,.005,.2*k),sohle,q),0,-.0665,.05*k);                              // helle Ledersohle
        at(add(new THREE.SphereGeometry(.037*k,14,10),lack,q),0,-.044,.118*k).scale.set(.88,.64,1.35);        // Zehenkappe (spitz zulaufend)
        at(add(new THREE.SphereGeometry(.037*k,14,10),lack,q),0,-.04,-.03*k).scale.set(.88,.85,.8);           // Fersenkappe
        for(const sd of [-1,1]){ const w=at(add(new THREE.BoxGeometry(.004,.014,.1*k),lack,q),sd*.029*k,-.056,.04*k); w.rotation.y=sd*.03; }   // schmale Seitenteile
        // Absatz: oben breit an der Ferse, nach unten schmal, mit kleinem Absatzfleck
        at(add(new THREE.CylinderGeometry(.021*k,.009*k,.052,12),lack,q),0,-.092,-.032*k);
        at(add(new THREE.CylinderGeometry(.0095*k,.0095*k,.004,10),sohle,q),0,-.119,-.032*k);
        // Riemchen über den Spann mit Schnalle außen
        const sp=at(add(new THREE.TorusGeometry(.03*k,.0035,6,20),lack,q),0,-.04,.035*k); sp.scale.set(.86,.66,1);
        at(add(new THREE.BoxGeometry(.004,.012,.012),silber,q),sg*.027*k,-.036,.035*k);
        // Knöchelriemchen (zum Zumachen) mit Schnalle außen, hinten an der Fersenkappe gehalten
        const kr=add(new THREE.TorusGeometry(.037*k,.0035,6,20),lack,g); kr.rotation.x=Math.PI/2; kr.position.set(0,.02,0);
        add(new THREE.BoxGeometry(.005,.013,.013),silber,g).position.set(sg*.039*k,.02,.004);
        const hs=add(new THREE.BoxGeometry(.012,.05,.004),lack,g); hs.position.set(0,0,-.036*k); hs.rotation.x=.12;
      } else { // Herrenschuh: glattes Oberleder, Sohlenrand, kleiner Absatz, Schnürung
        const sh=add(new THREE.CapsuleGeometry(.04*k,.15*k,4,10),shoe,g); sh.rotation.x=Math.PI/2; sh.scale.set(1,1,.6); sh.position.set(0,-.043,.055*k);
        const rand=this.rand??=M(0x3b2a1e,.6); add(new THREE.BoxGeometry(.076*k,.007,.215*k),rand,g).position.set(0,-.0665,.06*k);
        add(new THREE.BoxGeometry(.07*k,.012,.065*k),rand,g).position.set(0,-.064,-.02*k);
        for(let i=0;i<3;i++) add(new THREE.BoxGeometry(.03*k,.003,.004),this.band??=M(0x55555c,.5),g).position.set(0,-.019,(.05+i*.018)*k); }
      if(!fem) add(new THREE.CylinderGeometry(.05*k,.045*k,.05,10),legs,g).position.set(0,-.005,0);   // Hosensaum
      this.feet[s]=g; }
    for(const m of this.meshes) m.layers.enable(KONTAKT_LAYER);   // für die Kontaktschatten
    this.outfit=fem?'auto':'anzug'; this.reset();
  }
  /* Bisheriger Kopf (Comic-Gesicht mit Lächeln): bleibt, bis das neue Gesicht abgenommen ist. h = {add, M, skin, hair, white, eye, fem, k} */
  kopfAlt(h){ const {add,M,skin,hair,white,eye,fem,k}=h;
    const head=add(new THREE.SphereGeometry(.1*k,24,20),skin,this.headG); head.position.y=.1*k; head.scale.set(.9,1.08,.98);
    const nose=add(new THREE.ConeGeometry(.013,.034,8),skin,this.headG); nose.position.set(0,.09*k,.1*k); nose.rotation.x=Math.PI/2;
    const lip=M(fem?0xb5263c:0xa5665a,.45), iris=M(fem?0x3d2a1c:0x2c3a4a,.3);
    for(const sg of [1,-1]){ const w=add(new THREE.SphereGeometry(.0155*k,12,10),white,this.headG); w.position.set(.034*k*sg,.118*k,.079*k); w.scale.set(1.15,.72,.8);
      add(new THREE.SphereGeometry(.0078*k,10,8),iris,this.headG).position.set(.034*k*sg,.118*k,.0895*k);
      add(new THREE.SphereGeometry(.0038*k,8,6),eye,this.headG).position.set(.034*k*sg,.118*k,.0955*k);
      const br=add(new THREE.BoxGeometry(.03*k,.0055*k,.006),hair,this.headG); br.position.set(.035*k*sg,.146*k,.087*k); br.rotation.set(0,sg*.3,sg*.03);   // gehoben und geschwungen: freundlicher Blick
      if(fem){ const li=add(new THREE.BoxGeometry(.03*k,.003,.004),eye,this.headG); li.position.set(.035*k*sg,.127*k,.089*k); li.rotation.y=sg*.3; }               // Lidstrich
      const ear=add(new THREE.SphereGeometry(.022*k,10,8),skin,this.headG); ear.position.set(.088*k*sg,.105*k,-.005); ear.scale.set(.4,1,.7);
      if(fem) add(new THREE.SphereGeometry(.008*k,8,6),this.gold,this.headG).position.set(.091*k*sg,.078*k,-.003); }                                              // Ohrring
    // Lächeln: Mund als nach oben offener Bogen mit etwas Zahnweiß
    const bog=Math.PI*.62, mouth=add(new THREE.TorusGeometry(.03*k,(fem?.0062:.005)*k,6,14,bog),lip,this.headG); mouth.rotation.z=-Math.PI/2-bog/2; mouth.position.set(0,.079*k,.084*k); mouth.scale.set(1,1,.9);
    const zahn=add(new THREE.SphereGeometry(.012*k,10,8),white,this.headG); zahn.position.set(0,.0555*k,.088*k); zahn.scale.set(1.5,.42,.35);
    const chin=add(new THREE.SphereGeometry(.04*k,12,10),skin,this.headG); chin.position.set(0,.03*k,.036*k); chin.scale.set(1.1,.75,.95);
    if(!fem){ const hb=add(new THREE.SphereGeometry(.094*k,16,12),hair,this.headG); hb.position.set(0,.105*k,-.022*k); hb.scale.set(.94,.98,.92); }               // Haare am Hinterkopf
    const hr=add(new THREE.SphereGeometry(.106*k,22,14,0,Math.PI*2,0,Math.PI*.46),hair,this.headG); hr.position.y=.105*k; hr.rotation.x=-.5; hr.scale.set(.93,1.06,1);
    if(fem){ add(new THREE.SphereGeometry(.052*k,14,10),hair,this.headG).position.set(0,.19*k,-.085*k);   // Dutt
      const back=add(new THREE.SphereGeometry(.09*k,16,12),hair,this.headG); back.position.set(0,.08*k,-.035*k); back.scale.set(.98,1.05,.9); }
  }
  /* Neuer Kopf: ruhiger, realistischer, bewusst schlicht. Kopfform aus einer verformten Kugel (Kiefer, Wangen, Augenhöhlen, Hinterkopf),
     modellierte Nase, geschlossene Lippen, Augen mit Oberlid, geschwungene Brauen, vollere Haare. */
  kopfNeu(h){ const {add,M,skin,hair,white,eye,fem,k}=h, R=.1*k, gs=(v,m,b)=>Math.exp(-(((v-m)/b)**2));
    const rot=this.skinRot=M(fem?0xe2a491:0xdc9f86,.6);   // leicht gerötet: Ohren, Nasenspitze
    const kg=new THREE.SphereGeometry(R,40,30), p=kg.attributes.position;
    for(let i=0;i<p.count;i++){ let x=p.getX(i)/R, y=p.getY(i)/R, z=p.getZ(i)/R;
      if(y<0) x*=1-.2*Math.pow(-y,1.4);                                            // Kiefer schmaler
      if(y<-.55&&z>0) z+=.06*(-y-.55);                                              // Kinn
      x*=1+.04*gs(y,-.05,.2)*Math.max(0,z);                                         // Wangenknochen
      z-=.07*Math.max(0,z)*gs(Math.abs(x),.34,.13)*gs(y,.14,.12);                  // Augenhöhlen
      if(z<0&&y>-.2) z*=1.05;                                                      // Hinterkopf voller
      p.setXYZ(i,x*R,y*R,z*R); }
    kg.computeVertexNormals();
    const kopf=add(kg,skin,this.headG); kopf.position.y=.1*k; kopf.scale.set(.88,1.1,.98);
    // Nase: Rücken und Spitze mit Nasenflügeln
    const nr=add(new THREE.SphereGeometry(.0095*k,14,10),skin,this.headG); nr.position.set(0,.097*k,.094*k); nr.scale.set(.85,2.3,.9); nr.rotation.x=-.28;
    add(new THREE.SphereGeometry(.0085*k,12,10),rot,this.headG).position.set(0,.079*k,.1*k);
    for(const sg of [1,-1]) add(new THREE.SphereGeometry(.006*k,10,8),skin,this.headG).position.set(sg*.0085*k,.076*k,.095*k);
    // Lippen: geschlossen, entspannt
    const lipM=M(fem?0xb5505e:0xb57f73,.5);
    const ol=add(new THREE.SphereGeometry(.018*k,16,10),lipM,this.headG); ol.position.set(0,.057*k,.085*k); ol.scale.set(1.1,.26,.3);
    const ul=add(new THREE.SphereGeometry(.016*k,16,10),lipM,this.headG); ul.position.set(0,.05*k,.083*k); ul.scale.set(1.05,.3,.32);
    // Augen mit Oberlid, Brauen als geschwungene Röhren, Ohren
    const iris=M(fem?0x4a3322:0x3a4a5a,.3);
    for(const sg of [1,-1]){ const ex=.034*k*sg, ey=.112*k, ez=.08*k;
      const w=add(new THREE.SphereGeometry(.0145*k,14,10),white,this.headG); w.position.set(ex,ey,ez); w.scale.set(1.05,.8,.7);
      add(new THREE.SphereGeometry(.0072*k,12,8),iris,this.headG).position.set(ex,ey,ez+.0092*k);
      add(new THREE.SphereGeometry(.0036*k,8,6),eye,this.headG).position.set(ex,ey,ez+.0118*k);
      const lid=add(new THREE.SphereGeometry(.0158*k,14,8,0,Math.PI*2,0,Math.PI*.42),fem?M(0x9c6f63,.55):skin,this.headG); lid.position.set(ex,ey+.001*k,ez); lid.scale.set(1.05,.85,.76); lid.rotation.x=.35;
      const bc=new THREE.QuadraticBezierCurve3(new THREE.Vector3(sg*.014*k,.135*k,.091*k),new THREE.Vector3(sg*.036*k,.146*k,.093*k),new THREE.Vector3(sg*.056*k,.133*k,.078*k));
      add(new THREE.TubeGeometry(bc,10,(fem?.0022:.0032)*k,5,false),hair,this.headG);
      const ear=add(new THREE.SphereGeometry(.022*k,12,10),rot,this.headG); ear.position.set(.086*k*sg,.1*k,-.004*k); ear.scale.set(.35,1,.68); ear.rotation.y=sg*.25;
      if(fem) add(new THREE.SphereGeometry(.007*k,8,6),this.gold,this.headG).position.set(.089*k*sg,.074*k,-.002*k); }   // Ohrring
    // Haare
    const kappe=add(new THREE.SphereGeometry(.108*k,32,18,0,Math.PI*2,0,Math.PI*.52),hair,this.headG); kappe.position.set(0,.107*k,-.006*k); kappe.rotation.x=fem?-.62:-.42; kappe.scale.set(.92,1.04,1.02);   // Dame: Haar aus der Stirn gekämmt
    const nacken=add(new THREE.SphereGeometry(.097*k,24,16),hair,this.headG); nacken.position.set(0,(fem?.085:.1)*k,-.03*k); nacken.scale.set(.94,fem?1.05:.95,.9);
    if(fem){ add(new THREE.SphereGeometry(.05*k,18,12),hair,this.headG).position.set(0,.18*k,-.098*k);                     // Dutt
      const d2=add(new THREE.SphereGeometry(.042*k,16,12),hair,this.headG); d2.position.set(0,.205*k,-.075*k); d2.scale.set(1.1,.8,1); }
    else { const tolle=add(new THREE.SphereGeometry(.07*k,20,12),hair,this.headG); tolle.position.set(-.008*k,.165*k,.012*k); tolle.scale.set(1.2,.6,1.1); tolle.rotation.z=.1; }   // etwas Volumen oben, Scheitel angedeutet
  }
  /* Tänzer fast durchsichtig zeigen (damit man den Partner allein sieht) */
  setGhost(on){ for(const m of this.mats){ m.transparent=on; m.opacity=on?.12:1; m.depthWrite=!on; m.needsUpdate=true; } for(const m of this.meshes){ m.castShadow=!on&&!m.userData.klein; if(on) m.layers.disable(KONTAKT_LAYER); else m.layers.enable(KONTAKT_LAYER); } }
  /* Kleidung: Herr anzug | latein (Hemd, schwarze Hose) | freizeit (Hemd, Jeans); Dame ball (langes Kleid) | latein (kurz) | freizeit (knielang, ohne Kette) */
  setOutfit(o){ if(this.outfit===o) return; this.outfit=o;
    if(this.fem){ this.lenO={ball:1.62,latein:.7,freizeit:.95}[o]; this.wideO=o==='ball'?1.24:1; this.kette.visible=this.vis!==false&&o!=='freizeit'; }
    else for(const m of this.suit) m.visible=this.vis!==false&&o==='anzug';
    if(this.col!==undefined) this.setColor(this.col); }
  setColor(c){ this.col=c; const col=new THREE.Color(c); this.topM.color.copy(col); for(const m of [this.topM,this.skM]) if(m&&m.sheenColor) m.sheenColor.copy(col).lerp(new THREE.Color(0xffffff),.5); if(this.lapM) this.lapM.color.copy(col).multiplyScalar(.6);
    if(this.fem){ this.skM.color.copy(col); this.hemM.color.copy(col).lerp(new THREE.Color(0xffffff),.45); } else if(this.outfit==='latein') this.legM.color.set(0x121214); else if(this.outfit==='freizeit') this.legM.color.set(0x2c4268); else this.legM.color.copy(col).multiplyScalar(.28); }
  setVisible(v){ this.vis=v; for(const m of this.meshes) m.visible=v; const o=this.outfit; this.outfit=null; this.setOutfit(o); }
  reset(){ this.lag=null; this.hyS=null; this.headYaw=0; this.swayT=0; this.skY=null; this.prevYaw=null; this.spin=0; this.hs=null; }
  /* po = Ergebnis von evalDancer, sty = Bewegungsstil, tb = Zeit in Schlägen, ex = {prom, closed} */
  update(po,sty,dt,tb,ex){
    const k=this.k, yaw=po.h+ex.prom;
    const fw=new V3(Math.sin(yaw),0,Math.cos(yaw)), left=new V3(Math.cos(yaw),0,-Math.sin(yaw));
    // Füße: Knöchel so setzen, dass je nach Neigung Ballen oder Ferse am Boden bleibt
    const A={};
    for(const s of 'LR'){ const f=po.feet[s], sg=s==='L'?1:-1, fy=f.yaw+sg*sty.turnout, ph=f.pitch+po.rise*.28+(sty.heel?0:Math.min(.45,f.lift*9));   // ohne Fersenschritt: freier Fuß mit gestreckter Spitze
      const dir=new V3(Math.sin(fy),0,Math.cos(fy)), a=new V3(f.p[0],f.lift,f.p[1]), c=Math.cos(ph), sn=Math.sin(ph);
      if(ph>=0){ a.addScaledVector(dir,.11-.11*c+.07*sn); a.y+=.11*sn+.07*c; }
      else { a.addScaledVector(dir,-.05+.05*c+.07*sn); a.y+=-.05*sn+.07*c; }
      A[s]=a; const g=this.feet[s]; g.position.copy(a); g.rotation.set(ph,fy,0,'YXZ'); }
    // Becken: über dem Standbein, Höhe aus Stil (Heben/Senken, Federn) und Beinlänge
    const fl=po.feet.L.p, fr=po.feet.R.p, g0=lerp(po.sup,lerp(fl,fr,.5),sty.mid);
    if(po.flow){ g0[0]+=po.flow[0]; g0[1]+=po.flow[1]; }   // das Paar gleitet gemeinsam weiter
    const hipA=sty.hip*(this.fem?1:.65);   // der Herr bewegt die Hüfte sparsamer
    const gx=g0[0]+left.x*po.side*.04*hipA, gz=g0[1]+left.z*po.side*.04*hipA;
    if(!this.lag) this.lag=[gx,gz];
    const kl=Math.min(1,dt*5); this.lag[0]+=(gx-this.lag[0])*kl; this.lag[1]+=(gz-this.lag[1])*kl;
    let hy=k*.935-sty.drop+(sty.rise?(po.rise-.35)*.075:0)-sty.bounce*(.5+.5*Math.cos(2*Math.PI*tb));
    this.hyS=this.hyS===null?hy:this.hyS+(hy-this.hyS)*Math.min(1,dt*20); hy=this.hyS;
    const Lg=.9*k*.997;
    for(const s of 'LR'){ const sg=s==='L'?1:-1, hx=gx+left.x*.09*k*sg, hz=gz+left.z*.09*k*sg;
      hy=Math.min(hy,A[s].y+Math.sqrt(Math.max(.02,Lg*Lg-(A[s].x-hx)**2-(A[s].z-hz)**2))+.02); }
    const P=this.P.set(gx,hy,gz);
    const roll=this.roll=hipA*po.side*.125; this.side=po.side;
    this.hipG.position.copy(P); this.hipG.rotation.set(0,yaw+hipA*po.side*.2,roll,'YXZ'); this.hipG.updateMatrix();
    // Oberkörper: Gegenbewegung zu den Beinen, Neigung (Sway) durch Nachlaufen
    const swing=this.swing=clamp((fl[0]-fr[0])*fw.x+(fl[1]-fr[1])*fw.z,-.5,.5);
    const cy=this.chestYaw=yaw+clamp(swing*.45,-.2,.2)*(1-.6*ex.closed)-hipA*po.side*.07;   // Schultern drehen leicht gegen die Hüfte
    const ol=(this.lag[0]-gx)*left.x+(this.lag[1]-gz)*left.z;
    const st=po.step&&po.step.sway||0; this.swayT=(this.swayT||0)+(st-(this.swayT||0))*Math.min(1,dt*4);   // Sway aus der Technik (links +1, rechts −1)
    const sway=this.sway=clamp(-ol*(sty.rise?1.4:.5)-this.swayT*.06,-.16,.16);   // Drehung um z: positiv neigt nach rechts
    // Vorlage: in lockeren Tänzen geht der Oberkörper leicht mit der Bewegung mit; dazu ruhiges Atmen
    const of=(this.lag[0]-gx)*fw.x+(this.lag[1]-gz)*fw.z, lean=this.lean=sty.std?0:clamp(-of*.5,-.04,.07);
    const br=Math.sin(performance.now()*.0021+(this.fem?1.7:0));
    this.chestG.position.set(gx-left.x*po.side*.022*hipA,hy+.1*k+br*.0025,gz-left.z*po.side*.022*hipA);
    this.chestG.rotation.set((sty.drop>.03?.03:0)-(this.fem&&sty.std?.07*ex.closed:0)+lean,cy,sway-roll*.55,'YXZ');
    this.chestG.updateMatrix();
    this.fw.set(Math.sin(cy),0,Math.cos(cy)); this.left.set(Math.cos(cy),0,-Math.sin(cy));
    for(const s of 'LR'){ const sg=s==='L'?1:-1;
      this.sh[s].set(this.shW*k*sg,.37*k,0).applyMatrix4(this.chestG.matrix); this.j['so'+s].position.copy(this.sh[s]);
      const hip=new V3(.09*k*sg,-.02,0).applyMatrix4(this.hipG.matrix), fy=po.feet[s].yaw+sg*sty.turnout;
      const r=ik(hip,A[s],.46*k,.44*k,new V3(Math.sin(fy),0,Math.cos(fy)).add(fw));
      placeLimb(this.limbs['th'+s],hip,r.j); placeLimb(this.limbs['sh'+s],r.j,r.e); this.j['kn'+s].position.copy(r.j); }
    this.headPos.set(0,.6*k,0).applyMatrix4(this.chestG.matrix);
    // Drehtempo (für Rock und Arme)
    if(this.prevYaw===null) this.prevYaw=yaw;
    const om=Math.abs(wrap(yaw-this.prevYaw))/Math.max(dt,1e-3); this.prevYaw=yaw;
    this.spin+=(Math.min(om,8)-this.spin)*Math.min(1,dt*4);
    if(this.skirt){ // Rock schwingt nach und öffnet sich bei Drehungen
      if(this.skY===null) this.skY=yaw;
      this.skY+=wrap(yaw-this.skY)*Math.min(1,dt*7);
      const fl_=1+Math.min(.45,this.spin*.1)+Math.min(.2,Math.abs(swing)*.35);
      this.skirt.position.copy(P); this.skirt.rotation.set(0,this.skY,roll*.5,'YXZ'); const ln=this.lenO||(sty.hip>=.5?.7:1), wd=this.wideO||1; this.skLen=(this.skLen??ln)+(ln-(this.skLen??ln))*Math.min(1,dt*3);   // Lateinkleid ist kürzer
      this.skirt.scale.set(fl_*wd,(1-(fl_-1)*.3)*this.skLen,fl_*wd); }
  }
  freeHand(s,sty){ const sg=s==='L'?1:-1, k=this.k, p=this.sh[s].clone();
    const out=Math.min(.16,this.spin*.035);   // bei Drehungen zieht es den freien Arm nach außen und oben
    if(sty.hip>=.5){ const w=sg*(this.side||0);   // Latein: Arm seitlich; er hebt sich über dem Standbein und sinkt auf der anderen Seite
      p.addScaledVector(this.left,sg*(.33*k+out*.4+w*.03)).addScaledVector(this.fw,.12-w*.05); p.y-=.2*k-out*.5-w*.06; }
    else { p.addScaledVector(this.left,sg*(.15+out)).addScaledVector(this.fw,.1-sg*this.swing*.38); p.y-=.45*k-out*1.2-Math.abs(this.swing)*.06; }
    return p; }
  arms(hL,hR,closed){
    for(const [s,h] of [['L',hL],['R',hR]]){ const sg=s==='L'?1:-1, k=this.k;
      const bend=new V3(0,-mix(.5,.45,closed),0).addScaledVector(this.left,sg*mix(.45,1,closed)).addScaledVector(this.fw,-mix(.8,.25,closed));
      const r=ik(this.sh[s],h,.29*k,.27*k,bend);
      placeLimb(this.limbs['ua'+s],this.sh[s],r.j); placeLimb(this.limbs['fa'+s],r.j,r.e);
      this.j['el'+s].position.copy(r.j);
      const ob=r.j.clone().sub(this.sh[s]); if(ob.lengthSq()>1e-8){ ob.normalize(); const so=this.j['so'+s]; so.quaternion.setFromUnitVectors(UP,ob); so.position.copy(this.sh[s]).addScaledVector(ob,.025*k); }
      const hd=this.j['ha'+s], dir=r.e.clone().sub(r.j); if(dir.lengthSq()>1e-8){ dir.normalize(); hd.quaternion.setFromUnitVectors(UP,dir); hd.position.copy(r.e).addScaledVector(dir,-.03*k); } }
  }
}
const herr=new Dancer(0x2f5fd0,false), dame=new Dancer(0xe8365a,true);

/* Zielpunkte der Hände je Tanzhaltung */
function reach(p,a,ra,b,rb){ for(let i=0;i<4;i++) for(const [c,r] of [[a,ra],[b,rb]]){ const d=p.clone().sub(c), l=d.length(); if(l>r) p.copy(c).addScaledVector(d,r/l); } return p; }
/* Hände je Haltung, dazu die Armführung innerhalb der Haltung (fx = {arm, u}: Armaktion des Schritts und Fortschritt 0…1) */
function handTargets(hold,sty,herr,dame,fx){ const t=haltungsHaende(hold,sty,herr,dame); return fx&&fx.arm?armFuehrung(t,hold,herr,dame,fx):t; }
/* Welche Hände sind in einer Haltung gefasst? Die übrigen sind frei. */
const GEFASST={zu:'HL HR DL DR',prom:'HL HR DL DR',offen:'HL HR DL DR',kreuz:'HL HR DL DR',korb:'HL HR DL DR',schatten:'HL HR DL DR',hochB:'HL HR DL DR',hammer:'HL HR DL DR',brezel:'HL HR DL DR',schulter:'HL HR DL DR',
  LR:'HL DR',faecher:'HL DR',hoch:'HL DR',schal:'HL DR',RL:'HR DL',hochR:'HR DR',sweet:'HL HR DL DR',sweetL:'HL HR DL DR',frei:''};
function armFuehrung(t,hold,herr,dame,fx){
  const u=clamp(fx.u||0,0,1), w=Math.sin(Math.PI*u), ein=sm(u/.35), g=(GEFASST[hold]||'').split(' ').filter(Boolean);
  const paar=g.length===2?g:g.length===4?['HL','DR']:[];
  if(fx.arm==='aus'){   // Linie: der freie Arm streckt sich seitlich nach oben (New Yorker, Fencing, Spanische Linie)
    for(const k of ['HL','HR','DL','DR']) if(!g.includes(k)){ const P=k[0]==='H'?herr:dame, sg=k[1]==='L'?1:-1, z=P.sh[k[1]].clone().addScaledVector(P.left,sg*.5*P.k).addScaledVector(P.fw,.06); z.y+=.12*P.k; t[k].lerp(z,ein); } }
  else if(fx.arm==='zug'&&paar.length){   // Führung durch Zug: die gefasste Hand holt die Dame heran (Richtung seiner Körpermitte)
    const z=herr.P.clone(); z.y=t[paar[0]].y-.05; for(const k of paar) t[k].lerp(z,.32*w); }
  else if(fx.arm==='stopp'&&paar.length){   // Stopp: die gefasste Hand hält kurz dagegen (Checked Action)
    const v=dame.P.clone().sub(herr.P).setY(0); if(v.lengthSq()>1e-6) v.normalize(); for(const k of paar){ t[k].addScaledVector(v,.08*w); t[k].y+=.04*w; } }
  return t;
}
/* Haltungswechsel: Die Hände wandern von der alten zur neuen Haltung. Normal in einem kleinen Bogen; beim Ein- und Auswickeln
   (Körbchen, Hammerlock, Brezel, Schal, Schatten) führt ein weit wanderndes Händepaar über den Kopf dessen, um den gewickelt wird. */
const WICKEL={korb:1,hammer:1,brezel:1,schal:1,schatten:1};
function wickelWeg(t,a,hb,von,nach,herr,dame){
  const wickel=WICKEL[nach]||WICKEL[von], ein=!!WICKEL[nach];
  for(const k in t){ const e=t[k], s=a[k], weit=wickel&&s.distanceTo(e)>.25;
    if(!weit){ t[k]=s.clone().lerp(e,hb); t[k].y+=Math.sin(Math.PI*hb)*.07; continue; }
    const ziel=ein?e:s, P=ziel.distanceTo(herr.P)<ziel.distanceTo(dame.P)?herr:dame;   // um ihn oder um sie
    const top=s.clone().add(e).multiplyScalar(.5); top.x+=(P.headPos.x-top.x)*.6; top.z+=(P.headPos.z-top.z)*.6; top.y=P.headPos.y+.18*P.k;
    const c=top.multiplyScalar(2).addScaledVector(s,-.5).addScaledVector(e,-.5), q=1-hb;    // Bogen durch den Punkt über dem Kopf
    t[k]=s.clone().multiplyScalar(q*q).addScaledVector(c,2*q*hb).addScaledVector(e,hb*hb); }
  return t;
}
function haltungsHaende(hold,sty,herr,dame){
  const hr=.54*herr.k, dr=.54*dame.k;
  const join=(a,b)=>{ const p=a.clone().add(b).multiplyScalar(.5); p.y=dame.P.y+.14; return reach(p,a,hr,b,dr); };
  const t={HL:herr.freeHand('L',sty),HR:herr.freeHand('R',sty),DL:dame.freeHand('L',sty),DR:dame.freeHand('R',sty)};
  switch(hold){
    case 'zu': case 'prom': {
      const j=herr.sh.L.clone().add(dame.sh.R).multiplyScalar(.5).addScaledVector(herr.left,.2); j.y=dame.sh.R.y+(sty.std?.13:.03);
      reach(j,herr.sh.L,hr,dame.sh.R,dr);
      const back=reach(new V3(.09,.22*dame.k,-.11).applyMatrix4(dame.chestG.matrix),herr.sh.R,hr,herr.sh.R,hr);   // Hand am linken Schulterblatt der Dame
      const arm=herr.sh.R.clone().addScaledVector(herr.fw,.03); arm.y-=.05;                                 // ihre Hand auf seinem Oberarm
      return {HL:j,DR:j.clone(),HR:back,DL:reach(arm,dame.sh.L,dr,dame.sh.L,dr)}; }
    case 'offen': { const a=join(herr.sh.L,dame.sh.R), b=join(herr.sh.R,dame.sh.L); return {HL:a,DR:a.clone(),HR:b,DL:b.clone()}; }
    case 'LR': case 'faecher': { const a=join(herr.sh.L,dame.sh.R); t.HL=a; t.DR=a.clone(); return t; }
    case 'RL': { const b=join(herr.sh.R,dame.sh.L); t.HR=b; t.DL=b.clone(); return t; }
    case 'kreuz': { const a=join(herr.sh.R,dame.sh.R), b=join(herr.sh.L,dame.sh.L); b.y-=.08; return {HR:a,DR:a.clone(),HL:b,DL:b.clone()}; }
    case 'korb': { // seine rechte Hand hält hinter ihrem Rücken ihre linke an ihrer rechten Hüfte, die anderen Hände sind vor ihr gefasst
      const hip=dame.P.clone().addScaledVector(dame.left,-.19*dame.k).addScaledVector(dame.fw,.05); hip.y+=.2; reach(hip,herr.sh.R,hr,dame.sh.L,dr);
      const fr=dame.P.clone().addScaledVector(dame.fw,.3).addScaledVector(dame.left,.06); fr.y+=.16; reach(fr,herr.sh.L,hr,dame.sh.R,dr);
      return {HR:hip,DL:hip.clone(),HL:fr,DR:fr.clone()}; }
    case 'schatten': { // linke Hände seitlich gefasst, seine rechte Hand an ihrer rechten Hüfte
      const a=dame.sh.L.clone().addScaledVector(dame.left,.28).addScaledVector(dame.fw,.05); a.y-=.04; reach(a,herr.sh.L,hr,dame.sh.L,dr);
      const hip=dame.P.clone().addScaledVector(dame.left,-.18*dame.k); hip.y+=.14; reach(hip,herr.sh.R,hr,dame.sh.R,dr);
      return {HL:a,DL:a.clone(),HR:hip,DR:hip.clone()}; }
    case 'hoch': { // die Hand steht über dem Kopf dessen, der sich gerade dreht, und beschreibt dort einen kleinen Kreis (folgt seiner Drehung)
      const P=(herr.spin||0)>(dame.spin||0)+.4?herr:dame, j=P.headPos.clone(); j.y+=.25*P.k; j.addScaledVector(P.fw,.09*Math.min(1,(P.spin||0)/2.5));
      reach(j,herr.sh.L,hr,dame.sh.R,dr); t.HL=j; t.DR=j.clone(); return t; }
    case 'hochR': { // rechte Hände gefasst über dem Kopf dessen, der sich dreht (Annemarie-Polka: die Dame dreht unter seiner rechten Hand)
      const P=(herr.spin||0)>(dame.spin||0)+.4?herr:dame, j=P.headPos.clone(); j.y+=.25*P.k; j.addScaledVector(P.fw,.09*Math.min(1,(P.spin||0)/2.5));
      reach(j,herr.sh.R,hr,dame.sh.R,dr); t.HR=j; t.DR=j.clone(); return t; }
    case 'sweet': case 'sweetL': { // Sweetheart: der Herr links hinter der Dame, ihre Hände über ihren Schultern in seinen (rechts in rechts, links in links)
      const r=dame.sh.R.clone().addScaledVector(dame.fw,.02), l=dame.sh.L.clone().addScaledVector(dame.fw,.02); r.y+=.07*dame.k; l.y+=.07*dame.k;
      reach(r,herr.sh.R,hr,dame.sh.R,dr); reach(l,herr.sh.L,hr,dame.sh.L,dr); return {HR:r,DR:r.clone(),HL:l,DL:l.clone()}; }
    case 'hochB': { // beide Hände gefasst und über dem Kopf der Dame (Tunnel)
      const y=dame.headPos.y+.2*dame.k, a=join(herr.sh.L,dame.sh.R), b=join(herr.sh.R,dame.sh.L); a.y=b.y=y; reach(a,herr.sh.L,hr,dame.sh.R,dr); reach(b,herr.sh.R,hr,dame.sh.L,dr);
      return {HL:a,DR:a.clone(),HR:b,DL:b.clone()}; }
    case 'hammer': { // ihr rechter Arm hinter ihrem Rücken (Hand an der Taille), seine linke Hand hält sie; die anderen Hände vorn gefasst
      const back=dame.P.clone().addScaledVector(dame.fw,-.14).addScaledVector(dame.left,.05); back.y+=.06; reach(back,herr.sh.L,hr,dame.sh.R,dr);
      const v=join(herr.sh.R,dame.sh.L); return {HL:back,DR:back.clone(),HR:v,DL:v.clone()}; }
    case 'schal': { // ihre rechte Hand mit seiner linken auf seiner rechten Schulter, wie ein Schal um seinen Hals
      const p=herr.sh.R.clone().addScaledVector(herr.fw,.07).addScaledVector(herr.left,.04); p.y+=.03; reach(p,herr.sh.L,hr,dame.sh.R,dr); t.HL=p; t.DR=p.clone(); return t; }
    case 'brezel': { // beide Armpaare hinter den Rücken: seine rechte mit ihrer linken hinter ihr, seine linke mit ihrer rechten hinter ihm
      const a=dame.P.clone().addScaledVector(dame.fw,-.13); a.y+=.08; reach(a,herr.sh.R,hr,dame.sh.L,dr);
      const c=herr.P.clone().addScaledVector(herr.fw,-.13); c.y+=.08; reach(c,herr.sh.L,hr,dame.sh.R,dr);
      return {HR:a,DL:a.clone(),HL:c,DR:c.clone()}; }
    case 'schulter': { // ihre Hände auf seinen Schultern, seine Hände an ihrer Taille
      const sL=herr.sh.R.clone().addScaledVector(herr.fw,.04), sR=herr.sh.L.clone().addScaledVector(herr.fw,.04); sL.y+=.02; sR.y+=.02;
      const wL=dame.P.clone().addScaledVector(dame.left,-.15*dame.k).addScaledVector(dame.fw,.02), wR=dame.P.clone().addScaledVector(dame.left,.15*dame.k).addScaledVector(dame.fw,.02); wL.y+=.12; wR.y+=.12;
      return {DL:reach(sL,dame.sh.L,dr,dame.sh.L,dr),DR:reach(sR,dame.sh.R,dr,dame.sh.R,dr),HL:reach(wL,herr.sh.L,hr,herr.sh.L,hr),HR:reach(wR,herr.sh.R,hr,herr.sh.R,hr)}; }
  }
  return t;
}
function aimHead(a,b,sty,closed,prom,stdYaw,promYaw,dt){
  const d=b.headPos.clone().sub(a.headPos), look=clamp(wrap(Math.atan2(d.x,d.z)-a.chestYaw),-1.3,1.3);
  const cp=sty.std?mix(stdYaw,promYaw,prom):mix(look,promYaw*.7,prom), y=mix(look,cp,closed);
  a.headYaw+=(y-a.headYaw)*Math.min(1,dt*9);
  const t=a.fem&&sty.std?closed:0; a.headG.rotation.set(-.1*t-(a.lean||0)*.7,a.headYaw,.08*t-(a.sway||0)*.6+(a.roll||0)*.45,'YXZ');   // Kopf bleibt ruhig und waagerecht
}

/* ================= Fußabdrücke ================= */
const prints=[]; const printGeo=new THREE.CircleGeometry(.06,16);
function addPrint(p,yaw,color,opacity=.7,parent=world){
  const m=new THREE.Mesh(printGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity}));
  m.rotation.set(-Math.PI/2,yaw,0,'YXZ'); m.scale.set(.6,1.6,1);
  m.position.set(p[0]+Math.sin(yaw)*.055,.005,p[1]+Math.cos(yaw)*.055); parent.add(m); if(parent!==world) return m; prints.push(m);
  if(prints.length>48){const o=prints.shift(); world.remove(o); o.material.dispose();}
  return m;
}
const clearPrints=()=>{prints.forEach(p=>{world.remove(p);p.material.dispose();}); prints.length=0;};
const COL={H:0x3d7bff,D:0xff4d6d};
const markStep=(s,who)=>{ if(s&&s.weight&&$('prints').value==='spur'&&$('printWho').value.includes(who)) addPrint(s.to,s.yaw[1],COL[who]); };

/* Schrittdiagramm: alle Schritte der aktuellen Figur mit Schrittnummer, wie im Tanzbuch */
const diagram=new THREE.Group(); world.add(diagram); let diagramKey='';
const labelTex={};
function label(txt,color){
  const key=txt+color; if(!labelTex[key]){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d');
    x.fillStyle=color; x.beginPath(); x.arc(32,32,30,0,7); x.fill(); x.fillStyle='#fff'; x.font='bold 38px system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,32,35);
    labelTex[key]=new THREE.CanvasTexture(c); labelTex[key].colorSpace=THREE.SRGBColorSpace; }
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex[key],depthTest:false,transparent:true})); sp.scale.set(mirrored?-.13:.13,.13,1); sp.renderOrder=5; return sp;   // im Spiegelbild bleiben die Ziffern lesbar
}
function clearDiagram(){ for(const m of [...diagram.children]){ diagram.remove(m); m.material.dispose(); } diagramKey=''; }
function showDiagram(tl,item,rep,who){
  const key=[item,rep,who,tl.total,tl.H[0].from].join(); if(key===diagramKey) return; clearDiagram(); diagramKey=key;
  for(const w of who) { let n=0;
    for(const s of tl[w]) if(s.item===item&&s.rep===rep&&s.kind!=='halt'){ n++;
      addPrint(s.to,s.yaw[1],COL[w],s.weight?.8:.3,diagram);
      const sp=label(String(n),w==='H'?'#2456c9':'#c92447'); sp.position.set(s.to[0]+Math.cos(s.yaw[1])*(w==='H'?.1:-.1),.09,s.to[1]-Math.sin(s.yaw[1])*(w==='H'?.1:-.1)); diagram.add(sp); } }
}

