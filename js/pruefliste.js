/* Prüfliste für den Tanzlehrer: je Kerntanz die Figuren bis Bronze mit Schrittdiagramm, Schritttabelle und Kästchen zum Ankreuzen.
   Wird von pruefliste.html geladen (nach js/schrittplan.js). Ablauf der Prüfung: docs/entwickler.md, Abschnitt „Fachliche Prüfung“. */
function prueflisteHTML(taenze,bisStufe=2){
  const heute=new Date().toLocaleDateString('de-DE'), stufeName=s=>STUFEN[s].replace(' (WTP 1)','');
  let h=`<div class="kopf"><p><b>Liebe Tanzlehrerin, lieber Tanzlehrer,</b> bitte prüfen Sie bei jeder Figur die Schritte von Herr und Dame, die Zählzeiten und die Kursstufe.
    Kreuzen Sie „stimmt“ oder „stimmt nicht“ an und notieren Sie, was abweicht. Die Diagramme zeigen die Füße von oben, der Herr schaut am Anfang nach oben.</p>
    <p class="leg">Stand: ${heute}. ${SCHRITTPLAN_LEGENDE.replace(/<\/?p[^>]*>/g,'')}</p></div>`;
  for(const tanz of taenze){ const ids=prueflisteFiguren(tanz,bisStufe);
    h+=`<h1 class="tanz">Prüfliste – ${esc(tanz)}</h1><p>${ids.length} Figuren, Stufen ${[...Array(bisStufe)].map((_,i)=>stufeName(i+1)).join(' und ')}</p>`;
    for(const id of ids){ const m=figMeta(BUILTIN[id],id), intl=typeof ALIASE!=='undefined'&&ALIASE[id]?ALIASE[id][0]:'';
      const extra=`<p class="info">${intl?'International: '+esc(intl)+' · ':''}Stufe: ${esc(stufeName(m.stufe))} · Zählung: ${esc(m.rhythmus)} · Prüfcode: <code>${figurSignatur(BUILTIN[id])}</code></p>
        <p class="kaestchen">☐ stimmt &nbsp;&nbsp;&nbsp; ☐ stimmt nicht</p><p class="anm">Anmerkung:</p><p class="anm"></p><p class="anm"></p>`;
      h+=schrittplanAbschnitt(id,extra); } }
  return h;
}
