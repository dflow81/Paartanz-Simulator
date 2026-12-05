/* ================= WebM-Datei schreiben (für den Übungsclip) =================
   Baut aus fertig kodierten Videobildern (WebCodecs VideoEncoder, VP8 oder VP9) eine WebM-Datei – ohne Bibliothek.
   Anders als bei MediaRecorder bekommt jedes Bild seine Zeit vom Programm (Bild i = i/25 s), nicht von der Uhr: Auch wenn der Rechner
   beim Aufnehmen langsam zeichnet, läuft der Tanz im Video im richtigen Tempo. Die Datei enthält die Länge (Duration) und eine
   Sprungtabelle (Cues), damit Player die Länge anzeigen und spulen können.
   webmBauen({breite, hoehe, codec:'V_VP8'|'V_VP9', bilder:[{data:Uint8Array, t:ms, key:bool}], dauer:ms}) → Uint8Array
   webmLesen(bytes) → {dauer, codec, breite, hoehe, bloecke, cues} – kleiner Leser für die Tests. */
const EBML_ID={EBML:0x1A45DFA3,EBMLVersion:0x4286,EBMLReadVersion:0x42F7,EBMLMaxIDLength:0x42F2,EBMLMaxSizeLength:0x42F3,DocType:0x4282,DocTypeVersion:0x4287,DocTypeReadVersion:0x4285,
  Segment:0x18538067,Info:0x1549A966,TimecodeScale:0x2AD7B1,MuxingApp:0x4D80,WritingApp:0x5741,Duration:0x4489,Tracks:0x1654AE6B,TrackEntry:0xAE,TrackNumber:0xD7,TrackUID:0x73C5,
  TrackType:0x83,CodecID:0x86,Video:0xE0,PixelWidth:0xB0,PixelHeight:0xBA,Cluster:0x1F43B675,Timecode:0xE7,SimpleBlock:0xA3,Cues:0x1C53BB6B,CuePoint:0xBB,CueTime:0xB3,
  CueTrackPositions:0xB7,CueTrack:0xF7,CueClusterPosition:0xF1};
function ebmlId(id){ const b=[]; while(id>0){ b.unshift(id&255); id=Math.floor(id/256); } return b; }
function ebmlGroesse(n){ const b=[1,0,0,0,0,0,0,0]; for(let i=7;i>0;i--){ b[i]=n%256; n=Math.floor(n/256); } return b; }   // immer 8 Bytes: einfach und erlaubt
function ebmlUint(n){ const b=[]; do{ b.unshift(n%256); n=Math.floor(n/256); }while(n>0); return b; }
function ebmlTeile(teile){ let n=0; for(const t of teile) n+=t.length; const o=new Uint8Array(n); let p=0; for(const t of teile){ o.set(t,p); p+=t.length; } return o; }
function ebmlEl(id,inhalt){
  const d=inhalt instanceof Uint8Array?inhalt:Array.isArray(inhalt)&&inhalt.every(x=>x instanceof Uint8Array)?ebmlTeile(inhalt):typeof inhalt==='string'?new TextEncoder().encode(inhalt)
    :typeof inhalt==='number'?Uint8Array.from(ebmlUint(inhalt)):Uint8Array.from(inhalt);
  return ebmlTeile([Uint8Array.from(ebmlId(id)),Uint8Array.from(ebmlGroesse(d.length)),d]);
}
function ebmlFloat(id,x){ const b=new Uint8Array(8); new DataView(b.buffer).setFloat64(0,x); return ebmlEl(id,b); }
function webmBauen({breite,hoehe,codec='V_VP8',bilder,dauer}){
  const E=EBML_ID, kopf=ebmlEl(E.EBML,[ebmlEl(E.EBMLVersion,1),ebmlEl(E.EBMLReadVersion,1),ebmlEl(E.EBMLMaxIDLength,4),ebmlEl(E.EBMLMaxSizeLength,8),
    ebmlEl(E.DocType,'webm'),ebmlEl(E.DocTypeVersion,4),ebmlEl(E.DocTypeReadVersion,2)]);
  const ende=dauer!==undefined?dauer:bilder.length?bilder.at(-1).t+40:0;
  const info=ebmlEl(E.Info,[ebmlEl(E.TimecodeScale,1000000),ebmlEl(E.MuxingApp,'Paartanz-Simulator'),ebmlEl(E.WritingApp,'Paartanz-Simulator'),ebmlFloat(E.Duration,ende)]);
  const spur=ebmlEl(E.Tracks,[ebmlEl(E.TrackEntry,[ebmlEl(E.TrackNumber,1),ebmlEl(E.TrackUID,1),ebmlEl(E.TrackType,1),ebmlEl(E.CodecID,codec),
    ebmlEl(E.Video,[ebmlEl(E.PixelWidth,breite),ebmlEl(E.PixelHeight,hoehe)])])]);
  /* Cluster: jeder beginnt mit einem Schlüsselbild (höchstens ~30 s, damit die relative Zeit in 16 Bit passt) */
  const cluster=[], cues=[]; let akt=null;
  for(const b of bilder){
    const t=Math.round(b.t);
    if(!akt||b.key||t-akt.t>30000){ akt={t,bloecke:[]}; cluster.push(akt); }
    const kopfB=new Uint8Array(4); kopfB[0]=0x81; new DataView(kopfB.buffer).setInt16(1,t-akt.t); kopfB[3]=b.key?0x80:0;
    akt.bloecke.push(ebmlEl(E.SimpleBlock,[kopfB,b.data instanceof Uint8Array?b.data:new Uint8Array(b.data)]));
  }
  let pos=info.length+spur.length; const cl=[];
  for(const c of cluster){ const el=ebmlEl(E.Cluster,[ebmlEl(E.Timecode,c.t),...c.bloecke]); cues.push({t:c.t,pos}); pos+=el.length; cl.push(el); }
  const cueEl=ebmlEl(E.Cues,cues.map(c=>ebmlEl(E.CuePoint,[ebmlEl(E.CueTime,c.t),ebmlEl(E.CueTrackPositions,[ebmlEl(E.CueTrack,1),ebmlEl(E.CueClusterPosition,c.pos)])])));
  return ebmlTeile([kopf,ebmlEl(E.Segment,[info,spur,...cl,cueEl])]);
}
/* Zum Prüfen: die Datei wieder auseinandernehmen */
function webmLesen(u){
  const r={dauer:null,codec:null,breite:null,hoehe:null,bloecke:0,keys:0,cues:0,zeiten:[]}, CONT=new Set([0x18538067,0x1549A966,0x1654AE6B,0xAE,0xE0,0x1F43B675,0x1C53BB6B,0xBB]);
  let cl=0;
  const vint=(p,id)=>{ const b=u[p]; let l=1; while(l<=8&&!(b&(0x80>>(l-1)))) l++; let v=id?b:b&(0xFF>>l); for(let i=1;i<l;i++) v=v*256+u[p+i]; return {v,l}; };
  const lauf=(a,b)=>{ let p=a; while(p<b){ const i=vint(p,true), g=vint(p+i.l,false), d=p+i.l+g.l, e=d+g.v;
      if(CONT.has(i.v)) lauf(d,e);
      else if(i.v===0x4489) r.dauer=new DataView(u.buffer,u.byteOffset+d,8).getFloat64(0);
      else if(i.v===0x86) r.codec=new TextDecoder().decode(u.subarray(d,e));
      else if(i.v===0xB0||i.v===0xBA||i.v===0xE7){ let n=0; for(let k=d;k<e;k++) n=n*256+u[k]; if(i.v===0xB0) r.breite=n; else if(i.v===0xBA) r.hoehe=n; else cl=n; }
      else if(i.v===0xA3){ r.bloecke++; if(u[d+3]&0x80) r.keys++; r.zeiten.push(cl+new DataView(u.buffer,u.byteOffset+d+1,2).getInt16(0)); }
      else if(i.v===0xB3) r.cues++;
      p=e; } };
  lauf(0,u.length); return r;
}
