/* Country-Paartänze (Kreistänze in Tanzrichtung gegen den Uhrzeigersinn und Wandtänze), nach den Tanzbeschreibungen von Bernhard & Bianca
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
const ohneH=st=>st.map(x=>{ const {hold,...r}=x; return r; });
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
/* ---------- Cowboy Cha Cha (Kelly Gellette & Michelle Stremche, 20 Zählzeiten, 4 Wände, Stand 23.6.2021) ----------
   Sweetheart, aber die Dame beginnt LINKS vom Herrn; beide tanzen dieselben Schritte. Bei jeder halben Drehung am Platz wechselt sie die Seite. */
const ccTeil1=[tip(S('L','vor',15,1,'1',0,'sweetL'),'Rock: links vor …'),S('R','platz',0,1,'2',0,'sweetL'),tip(S('L','platz',0,.5,'3',0,'sweetL'),'Cha-Cha am Platz'),S('R','platz',0,.5,'&',0,'sweetL'),S('L','platz',0,1,'4',0,'sweetL'),
  tip(S('R','rueck',15,1,'5',0,'sweetL'),'Rechts zurück, Gewicht wieder links'),S('L','platz',0,1,'6',0,'sweetL'),tip(S('R','vor',10,.5,'7',90,'sweet'),'Shuffle mit ½ Drehung links – die Dame steht jetzt rechts'),S('L','schliessen',0,.5,'&',90,'sweet'),S('R','vor',10,1,'8',0,'sweet')];
const ccTeil2=[tip(S('L','rueck',15,1,'1',0,'sweet'),'Links zurück, Gewicht wieder rechts'),S('R','platz',0,1,'2',0,'sweet'),tip(S('L','vor',10,.5,'3',-90,'sweetL'),'Shuffle mit ½ Drehung rechts – die Dame wieder links'),S('R','schliessen',0,.5,'&',-90,'sweetL'),S('L','vor',10,1,'4',0,'sweetL'),
  tip(S('R','rueck',15,1,'5',0,'sweetL'),'Rechts zurück, Gewicht wieder links'),S('L','platz',0,1,'6',0,'sweetL'),tip(S('R','vor',20,.5,'7',45,'sweetL'),'Shuffle mit ¼ Drehung links – das Paar dreht um seine Mitte'),S('L','schliessen',0,.5,'&',45,'sweetL'),S('R','vor',12,1,'8',0,'sweetL')];
/* Bei der Vierteldrehung dreht das Paar um seine gemeinsame Mitte: er geht dabei etwas vor, sie etwas zurück (sonst stünde sie danach vor ihm) */
const ccTeil2D=[...ohneH(ccTeil2.slice(0,7)),S('R','rueck',15,.5,'7',45),S('L','schliessen',0,.5,'&',45),S('R','rueck',10,1,'8',0)];
const ccTeil3=[tip(S('L','vor',15,1,'1',0,'sweetL'),'Step Turn: links vor – gleich die linken Hände lösen, die rechten heben'),S('R','platz',0,1,'2',-180,'hochR'),S('L','vor',15,1,'3',0,'hochR'),tip(S('R','platz',0,1,'4',-180,'sweetL'),'Linke Hände wieder fassen – Sweetheart')];
tanz('Cowboy Cha Cha',112,{
  b_cc_ganz:['Cowboy Cha Cha (ganzer Ablauf)',[...ccTeil1,...ccTeil2,...ccTeil3],[...ohneH(ccTeil1),...ccTeil2D,...ohneH(ccTeil3)]],
  b_cc_teil1:['Teil 1: Rock, Cha-Cha, Back Rock, Shuffle ½ links',ccTeil1,ohneH(ccTeil1)],
  b_cc_teil2:['Teil 2: Back Rock, Shuffle ½ rechts, Back Rock, Shuffle ¼ links',ccTeil2,ccTeil2D],
  b_cc_dreh:['Teil 3: zwei Step Turns',ccTeil3,ohneH(ccTeil3)],
});

/* ---------- Paula (32 Zählzeiten, Kreis, Sweetheart, beide gleich; Übersetzung Henry Fuß) ----------
   Wie bei den ganzen Drehungen gefasst wird, sagt die Beschreibung nicht; hier lösen beide die Hände und fassen danach wieder. */
const paulaA=[tip(S('R','tap',0,1,'1',0,'sweet'),'Rechts zweimal aufstampfen (Gewicht bleibt links)'),S('R','tap',0,1,'2',0,'sweet'),tip(S('R','seit',25,1,'3',0,'sweet'),'Rechts zur Seite, links tippen'),S('L','tap',0,1,'4',0,'sweet'),
  tip(S('L','seit',25,1,'5',0,'sweet'),'Links zur Seite, rechts tippen'),S('R','tap',0,1,'6',0,'sweet'),tip(S('R','schliessen',0,1,'7',-90,'sweet'),'¼ rechts, links tippen'),S('L','tap',0,1,'8',0,'sweet')];
const voll=(f,c0,richt,h)=>{ const o=[]; for(let i=0;i<5;i++){ const g=i%2?(f==='L'?'R':'L'):f; o.push(S(g,'vor',8,1,String(c0+i),richt*72,h)); } return o; };
const paulaB=[tip(S('L','seit',25,1,'1',90,'sweet'),'¼ links, links zur Seite'),tip(S('R','kick',20,1,'2',0,'sweet'),'Rechts vor kicken'),S('R','rueck',22,1,'3',0,'sweet'),S('L','rueck',22,1,'4',0,'sweet'),S('R','kick',20,1,'5',0,'frei'),
  ...voll('R',6,-1,'frei').map((x,i)=>i?x:tip(x,'Ganze Drehung rechts herum mit fünf Schritten')),tip(S('L','kick',20,1,'11',0,'frei'),'Links vor kicken'),...voll('L',12,1,'frei').map((x,i)=>i?x:tip(x,'Ganze Drehung links herum mit fünf Schritten'))];
const paulaC=[...shuffle('R',['1','2'],'sweet').map((x,i)=>i?x:tip(x,'Wieder Sweetheart – vier Shuffles vorwärts')),...shuffle('L',['3','4'],'sweet'),...shuffle('R',['5','6'],'sweet'),...shuffle('L',['7','8'],'sweet')];
tanz('Paula',120,{
  b_pa_ganz:['Paula (ganzer Ablauf)',[...paulaA,...paulaB,...paulaC],ohneH([...paulaA,...paulaB,...paulaC])],
  b_pa_teil1:['Teil 1: Stampfen, Seite tippen, ¼ rechts',paulaA,ohneH(paulaA)],
  b_pa_teil2:['Teil 2: Kick, zurück, zwei ganze Drehungen',paulaB,ohneH(paulaB)],
});

/* ---------- Tango With The Sheriff (Adrian Churm, 48 Zählzeiten, 4 Wände, geschlossene Haltung, Stand 27.10.2019) ----------
   Hier sind nur die Schritte des Herrn eingetragen; die Dame tanzt gegengleich. In Teil 4 und 6 weicht die Damenbeschreibung davon ab. */
tanz('Tango With The Sheriff',124,{
  b_sh_ganz:['Tango With The Sheriff (ganzer Ablauf)',[
    tip(S('L','vor',30,2,'1'),'Box: links vor, halten'),S('R','seit',30,1,'3'),S('L','schliessen',0,1,'4'),S('R','rueck',30,2,'5'),S('L','seit',30,1,'7'),S('R','schliessen',0,1,'8'),
    tip(S('L','seit',35,1,'1'),'Links zur Seite, rechts heranziehen …'),S('R','tap',0,2,'2'),tip(S('R','tap',0,1,'4'),'… und aufstampfen'),S('R','seit',35,1,'5'),S('L','tap',0,2,'6'),S('L','tap',0,1,'8'),
    tip(S('L','vor',15,1,'1'),'Rock vor, zurück, vor, halten'),S('R','platz',0,1,'2'),S('L','vor',30,2,'3'),S('R','vor',15,1,'5'),S('L','platz',0,1,'6'),S('R','vor',30,2,'7'),
    tip(S('L','vor',25,1,'1'),'Jazz Box mit ¼ Drehung links'),S('R','rueck',25,1,'2'),S('L','seit',25,1,'3',90),S('R','schliessen',0,1,'4'),S('L','vor',25,1,'5'),S('R','seit',15,1,'6'),S('L','seit',30,1,'7'),S('R','schliessen',0,1,'8'),
    tip(S('L','kreuzSeit',20,1,'1'),'Kreuzen, Seite, hinten kreuzen, rechts nach hinten ziehen'),S('R','seit',25,1,'2'),S('L','kreuzSeitHinter',20,1,'3'),S('R','tapRueck',20,1,'4'),S('R','kreuzSeitHinter',20,1,'5'),S('L','seit',25,1,'6'),S('R','kreuzSeit',20,1,'7'),S('L','tap',0,1,'8'),
    tip(S('L','diagVor',22,1,'1'),'Diagonal vor, Knie heben'),S('R','kick',15,1,'2'),S('R','diagVor',22,1,'3'),S('L','kick',15,1,'4'),tip(S('L','vor',15,1,'5'),'Rock vor, zurück, vor, schließen'),S('R','platz',0,1,'6'),S('L','vor',25,1,'7'),S('R','schliessen',0,1,'8')]],
});

/* ---------- Country & Western Cha Cha (48 Zählzeiten, 1 Wand, geschlossene Haltung, Stand 19.7.2020) ---------- */
const sh=(f,dir,l,c,turn=0,h)=>{ const o=f==='L'?'R':'L'; return [S(f,dir,l,.5,c[0],turn/2,h),S(o,dir==='platz'?'platz':'schliessen',0,.5,'&',turn/2,h),S(f,dir,l,1,c[1],0,h)]; };
const cwHerr=[
  tip(S('L','vor',15,1,'1',0,'zu'),'Rock vor, Shuffle zurück'),S('R','platz',0,1,'2',0,'zu'),...sh('L','rueck',12,['3','4'],0,'zu'),tip(S('R','rueck',15,1,'5',0,'LR'),'Seine rechte, ihre linke Hand lösen – Back Rock, Shuffle vor'),S('L','platz',0,1,'6',0,'LR'),...sh('R','vor',12,['7','8'],0,'LR'),
  tip(S('L','vor',15,1,'1',0,'LR'),'Step Turn ½ rechts (die Hände über seinen Kopf)'),S('R','platz',0,1,'2',-180,'LR'),...sh('L','vor',12,['3','4'],0,'LR'),tip(S('R','vor',15,1,'5',0,'LR'),'Step Turn ½ links'),S('L','platz',0,1,'6',180,'LR'),...sh('R','vor',12,['7','8'],0,'LR'),
  tip(S('L','vor',15,1,'1',0,'LR'),'Rock vor, Shuffle zurück'),S('R','platz',0,1,'2',0,'LR'),...sh('L','rueck',12,['3','4'],0,'zu'),tip(S('R','rueck',15,1,'5',0,'zu'),'Geschlossene Haltung – Back Rock, Shuffle vor'),S('L','platz',0,1,'6',0,'zu'),...sh('R','vor',12,['7','8'],0,'zu'),
  tip(S('L','kreuz',12,1,'1',0,'zu'),'Vor kreuzen, Gewicht zurück, Cha-Cha am Platz'),S('R','platz',0,1,'2',0,'zu'),...sh('L','platz',0,['3','4'],0,'zu'),S('R','kreuz',12,1,'5',0,'zu'),S('L','platz',0,1,'6',0,'zu'),...sh('R','platz',0,['7','8'],0,'zu'),
  tip(S('L','vor',15,1,'1',-90,'LR'),'Seine rechte Hand lösen – vor mit ¼ rechts und zurück'),S('R','platz',0,1,'2',90,'LR'),...sh('L','platz',0,['3','4'],0,'LR'),tip(S('R','vor',15,1,'5',90,'RL'),'Handwechsel – vor mit ¼ links und zurück'),S('L','platz',0,1,'6',-90,'RL'),...sh('R','platz',0,['7','8'],0,'RL'),
  tip(S('L','platz',0,1,'1',-180,'frei'),'Ganze Drehung rechts, die Hände kurz berühren'),S('R','platz',0,1,'2',-180,'frei'),...sh('L','platz',0,['3','4'],0,'frei'),tip(S('R','platz',0,1,'5',180,'frei'),'Ganze Drehung links'),S('L','platz',0,1,'6',180,'frei'),...sh('R','platz',0,['7','8'],0,'zu')];
const cwDame=[
  S('R','rueck',15,1,'1'),S('L','platz',0,1,'2'),...sh('R','vor',12,['3','4']),S('L','vor',15,1,'5'),S('R','platz',0,1,'6'),...sh('L','rueck',12,['7','8']),
  S('R','rueck',15,1,'1'),S('L','platz',0,1,'2'),...sh('R','vor',12,['3','4']),tip(S('L','vor',15,1,'5'),'Dame: Step Turn ½ rechts'),S('R','platz',0,1,'6',-180),...sh('L','vor',12,['7','8']),
  tip(S('R','vor',15,1,'1'),'Dame: Step Turn ½ links, zurück zum Herrn'),S('L','platz',0,1,'2',180),...sh('R','vor',12,['3','4']),S('L','vor',15,1,'5'),S('R','platz',0,1,'6'),...sh('L','rueck',12,['7','8']),
  S('R','kreuzHinter',12,1,'1'),S('L','platz',0,1,'2'),...sh('R','platz',0,['3','4']),S('L','kreuzHinter',12,1,'5'),S('R','platz',0,1,'6'),...sh('L','platz',0,['7','8']),
  S('R','vor',15,1,'1',90),S('L','platz',0,1,'2',-90),...sh('R','platz',0,['3','4']),S('L','vor',15,1,'5',-90),S('R','platz',0,1,'6',90),...sh('L','platz',0,['7','8']),
  S('R','platz',0,1,'1',180),S('L','platz',0,1,'2',180),...sh('R','platz',0,['3','4']),S('L','platz',0,1,'5',-180),S('R','platz',0,1,'6',-180),...sh('L','platz',0,['7','8'])];
tanz('Country Western Cha Cha',112,{ b_cw_ganz:['Country & Western Cha Cha (ganzer Ablauf)',cwHerr,cwDame] });

const PQ={b_cc_:'Cowboy%20Cha%20Cha%20.pdf',b_pa_:'Paula-32_circle.pdf',b_sh_:'Tango%20With%20A%20Sheriff.pdf',b_cw_:'Country%20Western%20Cha%20Cha.pdf'};
for(const k of Object.keys(BUILTIN)){ const p=Object.keys(PQ).find(x=>k.startsWith(x)); if(p){ BUILTIN[k].ganz=true; QUELLEN[k]=Q+PQ[p]; } }
INFO.b_cc_ganz=[1,'gs','Cowboy Cha Cha: Sweetheart mit der Dame links, beide tanzen dieselben Schritte. Rocks, Cha-Chas und Shuffles mit halben Drehungen am Platz – dabei wechselt die Dame jeweils die Seite. Zum Schluss zwei Step Turns unter den rechten Händen. Jede Runde endet ¼ weiter links (4 Wände).','s'];
INFO.b_cc_teil1=[1,'gs','Teil 1 des Cowboy Cha Cha: Rock vor, Cha-Cha am Platz, Back Rock, Shuffle mit ½ Drehung links.','s'];
INFO.b_cc_teil2=[1,'dreh','Teil 2 des Cowboy Cha Cha: Back Rock, Shuffle ½ rechts, Back Rock, Shuffle ¼ links.','s'];
INFO.b_cc_dreh=[1,'solo','Teil 3 des Cowboy Cha Cha: linke Hände lösen, zwei Step Turns je ½ rechts, dann wieder Sweetheart.','s'];
INFO.b_pa_ganz=[1,'gs','Paula: Kreistanz in Sweetheart, beide gleich. Stampfen, Seite tippen, ¼ rechts; ¼ links, Kick, zwei Schritte zurück, ganze Drehung rechts und links mit je fünf Schritten; vier Shuffles vorwärts.','s'];
INFO.b_pa_teil1=[1,'gs','Teil 1 der Paula: zweimal stampfen, Seite tippen rechts und links, ¼ rechts.','s'];
INFO.b_pa_teil2=[1,'dreh','Teil 2 der Paula: ¼ links, Kick, zwei Schritte zurück, Kick, ganze Drehung rechts, Kick, ganze Drehung links.','s'];
INFO.b_sh_ganz=[1,'gs','Tango With The Sheriff: Country-Paartanz in geschlossener Haltung, 48 Zählzeiten. Box, Seitschritte mit Heranziehen und Stampfen, Rocks, Jazz Box mit ¼ links, Kreuzschritte mit Sweep, diagonale Schritte mit Hitch. Jede Runde ¼ weiter links.','s'];
INFO.b_cw_ganz=[1,'gs','Country & Western Cha Cha: in geschlossener Haltung, 48 Zählzeiten. Rocks und Shuffles, Step Turns mit Handwechsel (die Dame dreht in die Schattenposition und zurück), Cross Rocks, Rocks mit ¼ Drehung, ganze Drehungen am Platz.','s'];
folge('s_cowboycha','Cowboy Cha Cha (viermal)',112,[['b_cc_ganz',4]]);
folge('s_cowboycha_ueben','Cowboy Cha Cha – Teile üben, dann ganz',112,[['b_cc_teil1',1],['b_cc_teil2',1],['b_cc_dreh',1],['b_cc_ganz',2]]);
folge('s_paula','Paula (viermal)',120,[['b_pa_ganz',4]]);
folge('s_sheriff','Tango With The Sheriff (viermal)',124,[['b_sh_ganz',4]]);
folge('s_cwcha','Country & Western Cha Cha (zweimal)',112,[['b_cw_ganz',2]]);
}
