/* Annemarie-Polka: Partytanz im Kreis (Tanzrichtung gegen den Uhrzeigersinn), 16 Zählzeiten, Sweetheart-Position.
   Nach der Tanzbeschreibung von Bernhard & Bianca (Couple-Linedance Potsdam, Stand 2. Oktober 2020, Choreographie unbekannt):
     1–8   Hacke: linke Ferse zweimal vorn auftippen (beim zweiten Mal Gewicht links), rechte Ferse zweimal (Gewicht rechts)
     1&2 3&4  zwei Shuffles vorwärts (L R L, R L R)
     5&6 7&8  zwei Shuffles vorwärts, linke Hände lösen, die Dame dreht dabei je ½ rechts herum; danach wieder Sweetheart
   Herr und Dame tanzen dieselben Schritte mit demselben Fuß. Die Sweetheart-Position (Herr links hinter der Dame, Hände über ihren
   Schultern) ist die Haltung „sweet“, die Damendrehung unter seiner rechten Hand „hochR“.
   Im Spreewald wird die Annemarie-Polka auch mit Partnerwechsel getanzt (die Dame dreht zum nächsten Herrn); das zeigt die App mit
   mehreren Paaren an der Wand (js/app.js, Schalter „Partnerwechsel“). Die Schrittlängen sind geschätzt. */
{
const tip=(st,t)=>({...st,tip:t});
/* Teil 1: Hacke, 8 Zählzeiten (beide gleich) */
const hacke=h=>[tip(S('L','tap',15,1,'1',0,h),'Linke Ferse vorn auftippen'),S('L','tap',0,1,'2',0,h),S('L','tap',15,1,'3',0,h),tip(S('L','schliessen',0,1,'4',0,h),'Zurücksetzen, Gewicht auf links'),
  tip(S('R','tap',15,1,'5',0,h),'Rechte Ferse vorn auftippen'),S('R','tap',0,1,'6',0,h),S('R','tap',15,1,'7',0,h),tip(S('R','schliessen',0,1,'8',0,h),'Zurücksetzen, Gewicht auf rechts')];
/* Shuffle vorwärts: Schritt, schließen, Schritt (1 & 2) */
const shuffle=(f,c,h,l=22)=>{ const o=f==='L'?'R':'L'; return [S(f,'vor',l,.5,c[0],0,h),S(o,'schliessen',0,.5,'&',0,h),S(f,'vor',l,1,c[1],0,h)]; };
const shufflesHerr=[...shuffle('L',['1','2'],'sweet'),...shuffle('R',['3','4'],'sweet'),
  ...[tip(S('L','vor',22,.5,'5',0,'hochR'),'Linke Hände lösen – die Dame dreht unter seiner rechten Hand'),S('R','schliessen',0,.5,'&',0,'hochR'),S('L','vor',22,1,'6',0,'hochR')],
  ...[S('R','vor',22,.5,'7',0,'hochR'),S('L','schliessen',0,.5,'&',0,'hochR'),tip(S('R','vor',22,1,'8',0,'sweet'),'Linke Hände wieder fassen – Sweetheart')]];
/* Dame: dieselben Schritte; bei den letzten beiden Shuffles dreht sie je ½ rechts und kommt dabei weiter in Tanzrichtung voran */
const shufflesDame=[...shuffle('L',['1','2']),...shuffle('R',['3','4']),
  tip(S('L','vor',15,.5,'5',-60),'Die Dame dreht ½ rechts herum …'),S('R','seit',12,.5,'&',-60),S('L','rueck',15,1,'6',-60),
  tip(S('R','rueck',15,.5,'7',-60),'… und noch einmal ½ rechts'),S('L','seit',12,.5,'&',-60),S('R','vor',15,1,'8',-60)];
tanz('Annemarie-Polka',120,{
  b_am_ganz:['Annemarie-Polka (ganzer Ablauf)',[...hacke('sweet'),...shufflesHerr],[...hacke(),...shufflesDame]],
  b_am_hacke:['Teil 1: Hacke tippen (links, links, rechts, rechts)',hacke('sweet'),hacke()],
  b_am_shuffle:['Teil 2: Shuffles mit Damendrehung',shufflesHerr,shufflesDame],
});
for(const k of ['b_am_ganz','b_am_hacke','b_am_shuffle']){ BUILTIN[k].ganz=true; QUELLEN[k]='https://couple-linedance-potsdam.com/.cm4all/uproc.php/0/Tanzbeschreibungen/Annemarie%20Polka.pdf'; }
INFO.b_am_ganz=[1,'gs','Annemarie-Polka: In Sweetheart-Position (Herr links hinter der Dame, beide Hände über ihren Schultern gefasst) tanzen beide dieselben Schritte: linke Ferse zweimal vorn auftippen, rechte Ferse zweimal, dann vier Shuffles vorwärts – bei den letzten beiden dreht die Dame je ½ rechts unter seiner rechten Hand. Getanzt wird im Kreis in Tanzrichtung.','s'];
INFO.b_am_hacke=[1,'gs','Teil 1 der Annemarie-Polka zum Üben: linke Ferse zweimal vorn auftippen (beim zweiten Mal Gewicht links), dann rechte Ferse zweimal (Gewicht rechts).','s'];
INFO.b_am_shuffle=[1,'solo','Teil 2 der Annemarie-Polka zum Üben: zwei Shuffles vorwärts, dann zwei weitere, bei denen die Dame je ½ rechts unter seiner rechten Hand dreht.','s'];
folge('s_annemarie','Annemarie-Polka (viermal)',120,[['b_am_ganz',4]]);
folge('s_annemarie_ueben','Annemarie-Polka – Teile üben, dann ganz',120,[['b_am_hacke',2],['b_am_shuffle',2],['b_am_ganz',2]]);
}
