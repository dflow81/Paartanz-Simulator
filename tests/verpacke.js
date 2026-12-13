/* Verpackt einen three.js-Baustein (ES-Modul aus examples/jsm, Version r160) als normales Skript für lib/,
   damit die Seite ohne Module und per Doppelklick (file://) läuft.
   Aufruf:  node tests/verpacke.js <quelle.js> <Name> > lib/<Name>.js
   - „import {…} from 'three'“ und Importe anderer Bausteine werden zu „const {…}=THREE;“ (die Bausteine hängen sich an THREE)
   - „export“ fällt weg; alle exportierten Namen werden am Ende an THREE gehängt
   Eigene Änderungen danach von Hand mit „// geändert: …“ kennzeichnen. */
const fs=require('fs');
const [quelle,name]=process.argv.slice(2);
if(!quelle||!name){ console.error('Aufruf: node tests/verpacke.js <quelle.js> <Name>'); process.exit(1); }
let s=fs.readFileSync(quelle,'utf8');
const importe=[], exporte=[];
s=s.replace(/import\s*\{([^}]*)\}\s*from\s*'[^']+';?\n?/g,(_,n)=>{ importe.push(...n.split(',').map(x=>x.trim()).filter(Boolean)); return ''; });
if(/^\s*import\s/m.test(s)){ console.error('Unbekannte import-Form in '+quelle); process.exit(1); }
s=s.replace(/^export\s*\{([^}]*)\};?\s*$/gm,(_,n)=>{ exporte.push(...n.split(',').map(x=>x.trim().split(/\s+as\s+/).pop()).filter(Boolean)); return ''; });
s=s.replace(/^export\s+(default\s+)?(class|function|const|let)\s+([A-Za-z_$][\w$]*)/gm,(_,d,k,n)=>{ exporte.push(n); return k+' '+n; });
if(/^\s*export\s/m.test(s)){ console.error('Unbekannte export-Form in '+quelle); process.exit(1); }
const kopf=`/* three.js ${name} r160 (MIT, siehe LICENSE-three.txt) – als normales Skript verpackt (tests/verpacke.js) */\n(function(){\n`+
  (importe.length?`const {\n\t${importe.join(',\n\t')}\n} = THREE;\n`:'');
process.stdout.write(kopf+s.trim()+'\n\n'+[...new Set(exporte)].map(n=>`THREE.${n} = ${n};`).join('\n')+'\n})();\n');
