/* ================= QR-Code =================
   Erzeugt QR-Codes (ISO/IEC 18004) ohne fremden Dienst: Byte-Modus (UTF-8), Fehlerkorrektur M oder – bei langen Links – L,
   Version 1–40 (bis 2953 Zeichen). Nach dem Verfahren von Project Nayuki (MIT-Lizenz), stark gekürzt.
   qrMatrix(text) → Array von Zeilen mit true = dunkel, oder null, wenn der Text zu lang ist. qrSvg(text) → SVG-Text. */
const QR_ECC={ // je Version: Fehlerkorrektur-Bytes pro Block und Anzahl Blöcke; [L, M]
  proBlock:[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
            [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28]],
  bloecke:[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
           [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49]],
  formatBits:[1,0]   // L = 01, M = 00
};
function qrRohModule(v){ let r=(16*v+128)*v+64; if(v>=2){ const n=Math.floor(v/7)+2; r-=(25*n-10)*n-55; if(v>=7) r-=36; } return r; }
const qrDatenBytes=(v,e)=>Math.floor(qrRohModule(v)/8)-QR_ECC.proBlock[e][v]*QR_ECC.bloecke[e][v];
function qrMal(x,y){ let z=0; for(let i=7;i>=0;i--){ z=(z<<1)^((z>>>7)*0x11D); z^=((y>>>i)&1)*x; } return z&255; }
function qrTeiler(grad){ const r=new Array(grad).fill(0); r[grad-1]=1; let w=1;
  for(let i=0;i<grad;i++){ for(let j=0;j<grad;j++){ r[j]=qrMal(r[j],w); if(j+1<grad) r[j]^=r[j+1]; } w=qrMal(w,2); } return r; }
function qrRest(daten,teiler){ const r=new Array(teiler.length).fill(0);
  for(const b of daten){ const f=b^r.shift(); r.push(0); teiler.forEach((t,i)=>r[i]^=qrMal(t,f)); } return r; }
function qrAusrichtung(v){ if(v===1) return []; const n=Math.floor(v/7)+2, schritt=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2, r=[6];
  for(let p=v*4+17-7;r.length<n;p-=schritt) r.splice(1,0,p); return r; }
function qrMatrix(text){
  const bytes=[...new TextEncoder().encode(String(text))];
  let v=0,e=1;   // kleinste Version, zuerst mit Fehlerkorrektur M, sonst L
  for(const ee of [1,0]){ for(let vv=1;vv<=40;vv++){ if(4+(vv<10?8:16)+bytes.length*8<=qrDatenBytes(vv,ee)*8){ v=vv; e=ee; break; } } if(v) break; }
  if(!v) return null;
  // Bitfolge: Modus Byte, Länge, Daten, Abschluss, Füllbytes
  const bits=[], dazu=(w,n)=>{ for(let i=n-1;i>=0;i--) bits.push((w>>>i)&1); };
  dazu(4,4); dazu(bytes.length,v<10?8:16); bytes.forEach(b=>dazu(b,8));
  const kap=qrDatenBytes(v,e)*8; dazu(0,Math.min(4,kap-bits.length)); dazu(0,(8-bits.length%8)%8);
  for(let p=0xEC;bits.length<kap;p^=0xEC^0x11) dazu(p,8);
  const daten=[]; for(let i=0;i<bits.length;i+=8) daten.push(bits.slice(i,i+8).reduce((a,b)=>a<<1|b,0));
  // Blöcke mit Fehlerkorrektur, verschränkt
  const nb=QR_ECC.bloecke[e][v], eb=QR_ECC.proBlock[e][v], roh=Math.floor(qrRohModule(v)/8), kurz=nb-roh%nb, kurzLen=Math.floor(roh/nb), teiler=qrTeiler(eb);
  const bl=[]; for(let i=0,k=0;i<nb;i++){ const d=daten.slice(k,k+=kurzLen-eb+(i<kurz?0:1)), r=qrRest(d,teiler); if(i<kurz) d.push(0); bl.push(d.concat(r)); }
  const folge=[]; for(let i=0;i<bl[0].length;i++) bl.forEach((b,j)=>{ if(i!==kurzLen-eb||j>=kurz) folge.push(b[i]); });
  // Raster mit Funktionsmustern
  const n=v*4+17, m=[...Array(n)].map(()=>new Array(n).fill(false)), fn=[...Array(n)].map(()=>new Array(n).fill(false));
  const setz=(x,y,d)=>{ m[y][x]=d; fn[y][x]=true; };
  for(let i=0;i<n;i++){ setz(6,i,i%2===0); setz(i,6,i%2===0); }
  for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]]) for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ const d=Math.max(Math.abs(dx),Math.abs(dy)), x=cx+dx, y=cy+dy;
    if(x>=0&&x<n&&y>=0&&y<n) setz(x,y,d!==2&&d!==4); }
  const al=qrAusrichtung(v);
  al.forEach((a,i)=>al.forEach((b,j)=>{ if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0)) return;
    for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) setz(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1); }));
  const format=maske=>{ const d=QR_ECC.formatBits[e]<<3|maske; let r=d; for(let i=0;i<10;i++) r=(r<<1)^((r>>>9)*0x537);
    const b=(d<<10|r)^0x5412, bit=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++) setz(8,i,bit(i)); setz(8,7,bit(6)); setz(8,8,bit(7)); setz(7,8,bit(8));
    for(let i=9;i<15;i++) setz(14-i,8,bit(i));
    for(let i=0;i<8;i++) setz(n-1-i,8,bit(i)); for(let i=8;i<15;i++) setz(8,n-15+i,bit(i)); setz(8,n-8,true); };
  format(0);   // Platz reservieren
  if(v>=7){ let r=v; for(let i=0;i<12;i++) r=(r<<1)^((r>>>11)*0x1F25); const b=v<<12|r;
    for(let i=0;i<18;i++){ const d=((b>>>i)&1)===1, a=n-11+i%3, c=Math.floor(i/3); setz(a,c,d); setz(c,a,d); } }
  // Daten im Zickzack von rechts unten
  let i=0; for(let re=n-1;re>=1;re-=2){ if(re===6) re=5;
    for(let vert=0;vert<n;vert++) for(let j=0;j<2;j++){ const x=re-j, hoch=((re+1)&2)===0, y=hoch?n-1-vert:vert;
      if(!fn[y][x]&&i<folge.length*8){ m[y][x]=((folge[i>>>3]>>>(7-(i&7)))&1)===1; i++; } } }
  // Maske mit der kleinsten Strafpunktzahl wählen
  const MASKEN=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,
    (x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const anwenden=k=>{ for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(!fn[y][x]&&MASKEN[k](x,y)) m[y][x]=!m[y][x]; };
  let best=0, bestP=Infinity;
  for(let k=0;k<8;k++){ anwenden(k); format(k); const p=qrStrafe(m); if(p<bestP){ bestP=p; best=k; } anwenden(k); }
  anwenden(best); format(best);
  return m;
}
/* Strafpunkte nach der Norm (vereinfacht): lange Reihen gleicher Farbe, 2×2-Flächen, Finder-ähnliche Muster, Hell/Dunkel-Verhältnis */
function qrStrafe(m){
  const n=m.length; let p=0, dunkel=0;
  const zeile=get=>{ let lauf=1; const s=[]; for(let i=0;i<n;i++){ s.push(get(i)?'1':'0'); if(i&&get(i)===get(i-1)){ lauf++; if(lauf===5) p+=3; else if(lauf>5) p++; } else lauf=1; }
    const t='0000'+s.join('')+'0000'; for(const mu of ['00001011101','10111010000']) for(let k=t.indexOf(mu);k>=0;k=t.indexOf(mu,k+1)) p+=40; };
  for(let y=0;y<n;y++){ zeile(x=>m[y][x]); zeile(x=>m[x][y]);
    for(let x=0;x<n;x++){ if(m[y][x]) dunkel++; if(x<n-1&&y<n-1&&m[y][x]===m[y][x+1]&&m[y][x]===m[y+1][x]&&m[y][x]===m[y+1][x+1]) p+=3; } }
  return p+Math.floor(Math.abs(dunkel*20-n*n*10)/(n*n))*10;
}
/* SVG mit 4 Modulen Rand (Ruhezone) */
function qrSvg(text,px=4){
  const m=qrMatrix(text); if(!m) return null; const n=m.length, g=n+8; let d='';
  m.forEach((z,y)=>z.forEach((a,x)=>{ if(a) d+=`M${x+4},${y+4}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g} ${g}" width="${g*px}" height="${g*px}" shape-rendering="crispEdges"><rect width="${g}" height="${g}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
