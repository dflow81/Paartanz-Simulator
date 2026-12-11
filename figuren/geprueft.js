/* Vom Tanzlehrer geprüfte Figuren (fachliche Prüfung, siehe docs/entwickler.md, Abschnitt „Fachliche Prüfung“).
   GEPRUEFT[id] = {datum:'JJJJ-MM-TT', von:'Tanzlehrer', code:'<Prüfcode>', anmerkung:'…'}
   Der Prüfcode (figurSignatur in js/figurdaten.js) steht auf der Prüfliste unter jeder Figur. Ändern sich die Schritte
   einer geprüften Figur, passt der Code nicht mehr: Die App zeigt dann kein ✓, und node tests/test.js schlägt fehl.
   Einträge erzeugen:  node tests/geprueft.js b_w_box b_d_gs --datum=2027-01-15 --anmerkung="…" */
const GEPRUEFT={
  // b_w_box:{datum:'2027-01-15',von:'Tanzlehrer',code:'1a2b3c4d'},
};
