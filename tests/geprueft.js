/* Erzeugt Einträge für figuren/geprueft.js nach der Prüfung durch den Tanzlehrer.
   Aufruf:  node tests/geprueft.js b_w_box b_d_gs [--datum=2027-01-15] [--anmerkung="Text"]
   Gibt je Figur eine Zeile aus, die in GEPRUEFT eingefügt wird. Der Prüfcode ist der aktuelle Stand der Schritte;
   er muss mit dem Code auf der ausgedruckten Prüfliste übereinstimmen (sonst wurde die Figur inzwischen geändert). */
const {ladeAlles,lauf}=require('./lade.js');
const args=process.argv.slice(2), opt=k=>{ const a=args.find(x=>x.startsWith('--'+k+'=')); return a?a.slice(k.length+3):''; };
const ids=args.filter(a=>!a.startsWith('--')), datum=opt('datum')||new Date().toISOString().slice(0,10), anm=opt('anmerkung');
if(!ids.length){ console.error('Aufruf: node tests/geprueft.js <Figuren-ID> … [--datum=JJJJ-MM-TT] [--anmerkung="…"]'); process.exit(1); }
if(!/^\d{4}-\d{2}-\d{2}$/.test(datum)){ console.error('Datum bitte als JJJJ-MM-TT angeben: '+datum); process.exit(1); }
const c=ladeAlles(), q=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
const fehlt=ids.filter(k=>!lauf(c,`!!BUILTIN[${JSON.stringify(k)}]`));
if(fehlt.length){ console.error('Unbekannte Figur: '+fehlt.join(', ')); process.exit(1); }
for(const k of ids){ const code=lauf(c,`figurSignatur(BUILTIN[${JSON.stringify(k)}])`);
  console.log(`  ${k}:{datum:${q(datum)},von:'Tanzlehrer',code:${q(code)}${anm?',anmerkung:'+q(anm):''}},`); }
