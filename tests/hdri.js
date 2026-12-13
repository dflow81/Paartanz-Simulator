/* Bettet ein HDRI (Radiance .hdr) als base64 in lib/umgebung.js ein, damit es auch per Doppelklick (file://) ohne Nachladen verfügbar ist.
   Aufruf:  node tests/hdri.js <datei.hdr> [Name auf polyhaven.com]
   Quelle der eingebauten Umgebung: https://polyhaven.com/a/photo_studio_loft_hall (1k, CC0) */
const fs=require('fs'), path=require('path');
const [datei,name='photo_studio_loft_hall']=process.argv.slice(2);
if(!datei){ console.error('Aufruf: node tests/hdri.js <datei.hdr> [Name]'); process.exit(1); }
const b=fs.readFileSync(datei);
if(b.slice(0,10).toString()!=='#?RADIANCE'){ console.error(datei+' ist keine Radiance-HDR-Datei (Kopf #?RADIANCE fehlt)'); process.exit(1); }
const aufl=(/-Y (\d+) \+X (\d+)/.exec(b.slice(0,400).toString('latin1'))||[]).slice(1).reverse().join('×')||'?';
const ziel=path.join(__dirname,'..','lib','umgebung.js');
fs.writeFileSync(ziel,`/* Umgebungslicht (HDRI) für Spiegelungen und weiches Licht: „${name}“ von Poly Haven, https://polyhaven.com/a/${name}
   Lizenz CC0 (gemeinfrei). Auflösung ${aufl}. Erzeugt mit: node tests/hdri.js <datei.hdr> ${name} */
const UMGEBUNG_HDR='${b.toString('base64')}';
`);
console.log(ziel+': '+(fs.statSync(ziel).size/1048576).toFixed(2)+' MB, '+aufl);
