/* Country-Kreistänze für Paare (Tanzrichtung gegen den Uhrzeigersinn), nach den Tanzbeschreibungen von Bernhard & Bianca
   (Couple-Linedance Potsdam, Choreographie jeweils unbekannt):
     Sixteen Step (24 Zählzeiten, Sweetheart, Stand 1.9.2021)
       1–8   R Ferse vorn, R tippen, R Ferse vorn, R abstellen, L Ferse vorn, L abstellen, R Spitze hinten, R tippen
       1–8   R Ferse vorn, R tippen, R zweimal aufstampfen; linke Hände lösen: Herr Rocking Chair, Dame zweimal Step Turn ½ links
       1–8   vier Shuffles vorwärts (R L R, L R L, R L R, L R L)
     Barn Dance (32 Zählzeiten, gegenüber mit beiden Händen, Herr mit Blick zur Wand, Stand 11.10.2020)
       1–8   Seite, ran, Seite, tippen nach links und nach rechts (die Dame gegengleich)
       1–8   Herr Grapevine mit Klatschen nach links und rechts, die Dame rollt jeweils mit einer ganzen Drehung (Rolling Vine)
       1–8   ¼ Drehung in Tanzrichtung, nebeneinander (seine rechte, ihre linke Hand), vier Schritte mit Hitch
       1–8   ¼ zueinander drehen, drei Schritte rückwärts auseinander, tippen und klatschen, drei Schritte aufeinander zu, tippen und klatschen
   Die Schrittlängen sind geschätzt. Den „Sweetheart Scottish“ derselben Quelle gibt es hier nicht: Nach der Beschreibung schauen
   Herr und Dame am Ende in entgegengesetzte Richtungen. */
{
const Q='https://couple-linedance-potsdam.com/.cm4all/uproc.php/0/Tanzbeschreibungen/';
const tip=(st,t)=>({...st,tip:t});
const shuffle=(f,c,h,l=22)=>{ const o=f==='L'?'R':'L'; return [S(f,'vor',l,.5,c[0],0,h),S(o,'schliessen',0,.5,'&',0,h),S(f,'vor',l,1,c[1],0,h)]; };

/* ---------- Sixteen Step ---------- */
const hacken=h=>[tip(S('R','tap',15,1,'1',0,h),'Rechte Ferse vorn auftippen'),S('R','tap',0,1,'2',0,h),S('R','tap',15,1,'3',0,h),tip(S('R','schliessen',0,1,'4',0,h),'Rechts neben links abstellen'),
  tip(S('L','tap',15,1,'5',0,h),'Linke Ferse vorn auftippen'),S('L','schliessen',0,1,'6',0,h),tip(S('R','tapRueck',15,1,'7',0,h),'Rechte Spitze hinten auftippen'),S('R','tap',0,1,'8',0,h)];
const stampf=h=>[tip(S('R','tap',15,1,'1',0,h),'Rechte Ferse vorn auftippen'),S('R','tap',0,1,'2',0,h),tip(S('R','tap',0,1,'3',0,h),'Rechts zweimal aufstampfen (ohne Gewicht)'),S('R','tap',0,1,'4',0,h)];
const rockHerr=[tip(S('R','vor',18,1,'5',0,'hochR'),'Linke Hände lösen – Rocking Chair: rechts vor'),S('L','platz',0,1,'6',0,'hochR'),tip(S('R','rueck',18,1,'7',0,'hochR'),'Rechts zurück'),tip(S('L','platz',0,1,'8',0,'sweet'),'Linke Hände wieder fassen – Sweetheart')];
const turnDame=[tip(S('R','vor',15,1,'5',0),'Step Turn: rechts vor …'),tip(S('L','platz',0,1,'6',180),'… ½ links drehen, Gewicht links'),S('R','vor',15,1,'7',0),S('L','platz',0,1,'8',180)];
const shuffles=h=>[...shuffle('R',['1','2'],h),...shuffle('L',['3','4'],h),...shuffle('R',['5','6'],h),...shuffle('L',['7','8'],h)];
tanz('Sixteen Step',124,{
  b_ss_ganz:['Sixteen Step (ganzer Ablauf)',[...hacken('sweet'),...stampf('sweet'),...rockHerr,...shuffles('sweet')],[...hacken(),...stampf(),...turnDame,...shuffles()]],
  b_ss_hacken:['Teil 1: Fersen und Spitze tippen',hacken('sweet'),hacken()],
  b_ss_dreh:['Teil 2: Stampfen, Rocking Chair und Damendrehung',[...stampf('sweet'),...rockHerr],[...stampf(),...turnDame]],
  b_ss_shuffle:['Teil 3: vier Shuffles vorwärts',shuffles('sweet'),shuffles()],
});
for(const k of ['b_ss_ganz','b_ss_hacken','b_ss_dreh','b_ss_shuffle']){ BUILTIN[k].ganz=true; QUELLEN[k]=Q+'Sixteen-Step.pdf'; }
INFO.b_ss_ganz=[1,'gs','Sixteen Step: In Sweetheart-Position tanzen beide dieselben Schritte – Fersen und Spitze tippen, zweimal stampfen, dann löst er die linken Hände: Er tanzt einen Rocking Chair, sie dreht sich mit zwei Step Turns einmal links herum. Danach vier Shuffles vorwärts in Tanzrichtung.','s'];
INFO.b_ss_hacken=[1,'gs','Teil 1 des Sixteen Step: rechte Ferse vorn, tippen, Ferse vorn, abstellen; linke Ferse vorn, abstellen; rechte Spitze hinten, tippen.','s'];
INFO.b_ss_dreh=[1,'solo','Teil 2 des Sixteen Step: rechte Ferse vorn, tippen, zweimal stampfen; dann Rocking Chair für ihn und zwei Step Turns (je ½ links) für sie unter seiner rechten Hand.','s'];
INFO.b_ss_shuffle=[1,'gs','Teil 3 des Sixteen Step: vier Shuffles vorwärts in Tanzrichtung.','s'];
folge('s_sixteen','Sixteen Step (viermal)',124,[['b_ss_ganz',4]]);
folge('s_sixteen_ueben','Sixteen Step – Teile üben, dann ganz',124,[['b_ss_hacken',1],['b_ss_dreh',1],['b_ss_shuffle',1],['b_ss_ganz',2]]);

/* ---------- Barn Dance ---------- */
const seitHerr=[tip(S('L','seit',30,1,'1',0,'offen'),'Seite nach links (in Tanzrichtung)'),S('R','schliessen',0,1,'2',0,'offen'),S('L','seit',30,1,'3',0,'offen'),S('R','tap',0,1,'4',0,'offen'),
  tip(S('R','seit',30,1,'5',0,'offen'),'Seite nach rechts zurück'),S('L','schliessen',0,1,'6',0,'offen'),S('R','seit',30,1,'7',0,'offen'),S('L','tap',0,1,'8',0,'offen')];
const seitDame=[S('R','seit',30,1,'1'),S('L','schliessen',0,1,'2'),S('R','seit',30,1,'3'),S('L','tap',0,1,'4'),S('L','seit',30,1,'5'),S('R','schliessen',0,1,'6'),S('L','seit',30,1,'7'),S('R','tap',0,1,'8')];
const vineHerr=[tip(S('L','seit',30,1,'1',0,'frei'),'Hände lösen – Grapevine nach links'),S('R','kreuzSeitHinter',25,1,'2',0,'frei'),S('L','seit',30,1,'3',0,'frei'),tip(S('R','tap',0,1,'4',0,'frei'),'Tippen und mit der Partnerin in Halshöhe abklatschen'),
  tip(S('R','seit',30,1,'5',0,'frei'),'Grapevine nach rechts'),S('L','kreuzSeitHinter',25,1,'6',0,'frei'),S('R','seit',30,1,'7',0,'frei'),tip(S('L','tap',0,1,'8',0,'frei'),'Tippen und abklatschen')];
const vineDame=[tip(S('R','seit',25,1,'1',-90),'Rolling Vine: eine ganze Drehung rechts herum'),S('L','vor',25,1,'2',-180),S('R','rueck',25,1,'3',-90),tip(S('L','tap',0,1,'4'),'Tippen und abklatschen'),
  tip(S('L','seit',25,1,'5',90),'Rolling Vine zurück, ganze Drehung links herum'),S('R','vor',25,1,'6',180),S('L','rueck',25,1,'7',90),tip(S('R','tap',0,1,'8'),'Tippen und abklatschen')];
const hitchHerr=[tip(S('L','seit',30,1,'1',90,'RL'),'¼ links in Tanzrichtung, seine rechte Hand fasst ihre linke'),tip(S('R','kick',15,1,'2',0,'RL'),'Rechtes Knie heben (Hitch)'),S('R','vor',30,1,'3',0,'RL'),S('L','kick',15,1,'4',0,'RL'),
  S('L','vor',30,1,'5',0,'RL'),S('R','kick',15,1,'6',0,'RL'),S('R','vor',30,1,'7',0,'RL'),tip(S('L','tapRueck',15,1,'8',0,'RL'),'Links nach hinten schnippen')];
const hitchDame=[S('R','seit',30,1,'1',-90),S('L','kick',15,1,'2'),S('L','vor',30,1,'3'),S('R','kick',15,1,'4'),S('R','vor',30,1,'5'),S('L','kick',15,1,'6'),S('L','vor',30,1,'7'),S('R','tapRueck',15,1,'8')];
const zurueckHerr=[tip(S('L','seit',25,1,'1',-90,'frei'),'¼ rechts zur Partnerin, drei Schritte rückwärts auseinander'),S('R','rueck',25,1,'2',0,'frei'),S('L','rueck',25,1,'3',0,'frei'),tip(S('R','tap',0,1,'4',0,'frei'),'Tippen und klatschen'),
  tip(S('R','vor',25,1,'5',0,'frei'),'Drei Schritte aufeinander zu'),S('L','vor',25,1,'6',0,'frei'),S('R','vor',25,1,'7',0,'frei'),tip(S('L','tap',0,1,'8',0,'offen'),'Klatschen, beide Hände wieder fassen')];
const zurueckDame=[S('R','seit',25,1,'1',90),S('L','rueck',25,1,'2'),S('R','rueck',25,1,'3'),S('L','tap',0,1,'4'),S('L','vor',25,1,'5'),S('R','vor',25,1,'6'),S('L','vor',25,1,'7'),S('R','tap',0,1,'8')];
tanz('Barn Dance',112,{
  b_bd_ganz:['Barn Dance (ganzer Ablauf)',[...seitHerr,...vineHerr,...hitchHerr,...zurueckHerr],[...seitDame,...vineDame,...hitchDame,...zurueckDame]],
  b_bd_seit:['Teil 1: Seite, ran, Seite, tippen',seitHerr,seitDame],
  b_bd_vine:['Teil 2: Grapevine und Rolling Vine mit Klatschen',vineHerr,vineDame],
  b_bd_hitch:['Teil 3: Hitch-Schritte in Tanzrichtung',hitchHerr,hitchDame],
  b_bd_zurueck:['Teil 4: auseinander und wieder zusammen',zurueckHerr,zurueckDame],
});
for(const k of ['b_bd_ganz','b_bd_seit','b_bd_vine','b_bd_hitch','b_bd_zurueck']){ BUILTIN[k].ganz=true; QUELLEN[k]=Q+'Barn%20Dance.pdf'; }
INFO.b_bd_ganz=[1,'gs','Barn Dance: Gegenüber mit beiden Händen, er schaut zur Wand. Seite-ran-Seite nach links und rechts, dann Grapevine (sie rollt mit einer ganzen Drehung) mit Abklatschen, nebeneinander vier Hitch-Schritte in Tanzrichtung, zum Schluss rückwärts auseinander und wieder zusammen.','s'];
INFO.b_bd_seit=[1,'gs','Teil 1 des Barn Dance: Seite, ran, Seite, tippen – erst in Tanzrichtung, dann zurück. Die Dame tanzt gegengleich.','s'];
INFO.b_bd_vine=[1,'solo','Teil 2 des Barn Dance: Er tanzt Grapevine, sie rollt mit einer ganzen Drehung; am Ende klatschen beide die Hände ab.','s'];
INFO.b_bd_hitch=[1,'prom','Teil 3 des Barn Dance: Nebeneinander in Tanzrichtung, vier Schritte, nach jedem das Knie heben.','s'];
INFO.b_bd_zurueck=[1,'pos','Teil 4 des Barn Dance: Zueinander drehen, drei Schritte auseinander, klatschen, drei Schritte zusammen, klatschen.','s'];
folge('s_barndance','Barn Dance (viermal)',112,[['b_bd_ganz',4]]);
folge('s_barndance_ueben','Barn Dance – Teile üben, dann ganz',112,[['b_bd_seit',1],['b_bd_vine',1],['b_bd_hitch',1],['b_bd_zurueck',1],['b_bd_ganz',2]]);
}
