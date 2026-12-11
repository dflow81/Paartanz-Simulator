/* Kursstufe, Figurentyp und Beschreibung zu den Figuren.
   INFO[id] = [Stufe, Typ, Beschreibung, Hinweis]
     Stufe: 1 = Einsteiger (WTP 1), 2 = Bronze, 3 = Silber, 4 = Gold, 5 = Freies Tanzen
     Typ:   gs, dreh, solo, pos, prom, verb, eff (siehe ARTEN in js/figurdaten.js); leer = wird geschätzt
     Hinweis: 'v' = vereinfachte Darstellung (Armführung wird nicht gezeigt)
   Die Stufen orientieren sich am Aufbau üblicher Tanzschulkurse (Welttanzprogramm, Bronze, Silber, Gold).
   Das ist eine Orientierung, keine offizielle Zuordnung. Für Figuren ohne Eintrag wird die Stufe aus dem
   Schwierigkeitsgrad geschätzt. Neue Einträge einfach dazuschreiben. */
const INFO={};
{
const set=(stufen,texte={},typen={},hinweise={})=>{ for(const [k,s] of Object.entries(stufen)) INFO['b_'+k]=[s,typen[k]||'',texte[k]||'',hinweise[k]||'']; };

/* ---------- Discofox ---------- */
set({d_gs:1,d_dreh:1,d_drehr:1,d_offen:1,d_seit:1,d_korb:1,d_solo:1,d_solol:1,d_herr:1,d_pw:1,d_platz:1,d_rueckgs:1,d_platzw:1,d_drehl2:1,d_offenrueck:1,d_seitr:1,d_zu:1,
     d_kick:2,d_kreuzh:2,d_schatten:2,d_prom:2,d_wickel:2,d_herrr:2,d_pwr:2,
     d_doppel:3,d_handwechsel:3,d_hegoes:3,d_tunnel:3,d_hammer:3,d_schal:3,d_schulter:3,d_brezel:4},
  {d_gs:'Schritt, Schritt, Tap – Herr beginnt links vorwärts, auf 4–6 rückwärts. Grundlage aller Discofox-Figuren.',
   d_korb:'Die Dame wird links an die rechte Seite des Herrn eingedreht (auch „Wrap“ genannt), beide gehen gemeinsam, dann dreht sie rechts wieder aus; der Herr geht dabei zurück.',
   d_solo:'Der Herr hebt die linke Hand, die Dame dreht auf 1–2 eine ganze Rechtsdrehung darunter.',
   d_pw:'Platzwechsel: Die Dame geht unter dem erhobenen Arm des Herrn auf seine andere Seite und dreht dabei links.',
   d_pwr:'Platzwechsel mit Rechtsdrehung der Dame: der Herr weicht nach links aus und dreht mit, die Dame geht an seiner rechten Seite vorbei.',
   d_hegoes:'Erst wechselt die Dame unter dem Arm den Platz (She goes), dann geht der Herr unter seinem eigenen linken Arm hindurch (He goes). Am Ende steht das Paar wieder wie am Anfang.',
   d_tunnel:'Beide Hände gefasst und hoch: die Dame dreht rechts hindurch, danach der Herr links. Die Hände bleiben gefasst.',
   d_hammer:'Die Dame dreht ganz links ein, ihr rechter Arm liegt dabei hinter ihrem Rücken (Hammerlock). Ein Grundschritt in dieser Stellung, dann dreht sie rechts aus.',
   d_schal:'Der Herr dreht rechts unter den gefassten Händen, ihr Arm liegt wie ein Schal um seinen Hals; ein Grundschritt so, dann dreht er weiter zurück zur Dame.',
   d_brezel:'Die Dame wird ins Körbchen eingedreht, der Herr dreht rechts hinein – die Arme sind verschränkt wie eine Brezel. Er dreht zurück und die Dame dreht aus.',
   d_schulter:'Schulterfasser: die Dame legt beide Hände auf die Schultern des Herrn, er fasst sie an der Taille; ein Grundschritt vor und zurück in dieser Fassung, dann zurück in die offene Haltung.',
   d_zu:'Aus der offenen Haltung (eine Hand) holt der Herr die Dame mit einem Grundschritt zurück in die geschlossene Haltung.',
   d_wickel:'Einfache Wickelfigur: die Dame dreht ins Körbchen ein und unter dem Arm wieder aus.'},
  {},{d_hegoes:'v'});   // Tunnel, Hammerlock, Schal und Brezel haben jetzt eigene Haltungen mit Armführung

/* ---------- Langsamer Walzer ---------- */
set({w_box:1,w_links:1,w_rechts:1,w_vw:1,w_vwr:1,w_rw:1,w_rwl:1,w_nat:1,w_rev:1,w_pendel:1,w_wiege:1,
     w_wisch:2,w_chasse:2,w_zoeger:2,w_aussen:2,w_balance:2,w_prom:2,
     w_kreisel:3,w_zwechsel:3,w_vlock:3,w_rlock:3,w_impetus:3,w_kchasse:3,
     w_weave:4,w_telemark:4,w_hover:4},
  {w_nat:'Rechtsdrehung über sechs Schritte (zwei Takte), eine halbe Drehung nach rechts. Endet links, Anschluss mit einem Wechsel.',
   w_rev:'Linksdrehung über sechs Schritte, eine halbe Drehung nach links.',
   w_aussen:'Außenseitiger Wechsel: rückwärts beginnend, öffnet zur Diagonale – danach z. B. Rechtsdrehung.',
   w_wisch:'Wischer: der rechte Fuß kreuzt hinter, das Paar öffnet sich in die Promenade. Anschluss: Chassé aus der Promenade.',
   w_chasse:'Chassé aus der Promenade: führt aus dem Wischer zurück in die geschlossene Haltung.',
   w_kreisel:'Rechtskreisel: erste Hälfte der Rechtsdrehung, dann auf dem linken Fuß eine halbe Drehung nach rechts.',
   w_impetus:'Erste Hälfte der Rechtsdrehung, dann Impetus: links rückwärts, rechter Fuß schließt mit Fersendrehung. Anschluss rückwärts mit rechts.',
   w_kchasse:'Rechtskreisel, danach ein Chassé seitwärts (rück, seit, schließen, seit) zum Weitertanzen in die Linksdrehung.'},
  {w_kreisel:'dreh'});

/* ---------- Tango ---------- */
set({t_geh:1,t_gehr:1,t_gs:1,t_wiege:1,t_prom:1,
     t_links:2,t_corte:2,t_pss:2,t_link:2,t_wiegel:2,t_rechts:2,
     t_vier:3,t_oprom:3,t_rock:3,t_staccato:3,t_aussen:3,
     t_fallaway:4,t_brush:4,t_fuenf:4},
  {t_gs:'Zwei langsame Gehschritte, dann vor – seit – ran (langsam, langsam, schnell, schnell, langsam).',
   t_prom:'Promenade: das Paar öffnet sich, seit – kreuzen – seit – ran, endet wieder geschlossen.',
   t_rechts:'Aus der Promenade dreht der Herr vor der Dame nach rechts in die geschlossene Haltung; eine halbe Rechtsdrehung über vier Schritte.',
   t_fuenf:'Fünferschritt: vier schnelle Schritte (vor, seit, rück, rück), dann zeigt der linke Fuß ohne Gewicht zur Seite, Kopf zur Promenade. Anschluss: Promenade.',
   t_aussen:'Außenseitiger Wechsel: zwei Schritte rückwärts, seit mit Drehung, dann rechts außenseitlich an der Dame vorbei.',
   t_corte:'Rück-Corté: rückwärts, rückwärts, seit, ran – zum Abschluss oder Richtungswechsel.'},
  {},{t_fuenf:''});

/* ---------- Cha-Cha-Cha und Rumba (gleicher Aufbau) ---------- */
for(const p of ['c','r']){
  const g=p==='c'?'gs':'box', st={[p+'_'+g]:1,[p+'_solo']:1,[p+'_offen']:1,[p+'_platz']:1,
    [p+'_ny']:1,[p+'_hand']:2,[p+'_spot']:2,[p+'_schulter']:2,
    [p+'_fan']:2,[p+'_hockey']:2,[p+'_alemana']:2,[p+'_open']:3,   // Fächer, Hockeystick, Alemana: Bronze (wie in der Abgleichliste)
    [p+'_top']:4,[p+'_hip']:3};
  set(st,{[p+'_fan']:'Fächer: die Dame geht an die linke Seite des Herrn und steht im rechten Winkel zu ihm. Anschluss: Hockeystick oder Alemana.',
          [p+'_hockey']:'Aus dem Fächer: die Dame kommt heran und dreht links unter seinem erhobenen Arm; endet offen mit einer Hand.',
          [p+'_alemana']:'Aus dem Fächer: die Dame dreht unter seinem Arm nach rechts und kommt in die geschlossene Haltung zurück.',
          [p+'_ny']:'New Yorker: beide drehen ein Viertel nach außen und gehen nebeneinander vor, dann zur anderen Seite.',
          [p+'_hand']:'Hand to Hand: wie der New Yorker, aber rückwärts geöffnet.',
          [p+'_hip']:'Offener Hip Twist: der Herr holt die Dame an der Hand heran, sie dreht sich auf und geht in den Fächer. Anschluss: Hockeystick oder Alemana.',
          [p+'_open']:'Opening Out: der Herr schließt am Platz, die Dame öffnet sich mit einer Vierteldrehung nach rechts, dann nach links.',
          [p+'_spot']:'Platzdrehung (Spot Turn): beide drehen solo eine halbe Drehung am Platz, nach rechts und nach links.'});
}
set({c_seit:1,c_offen2:1,c_lock:2,c_time:2,c_vor:2,c_rueckl:2,c_drei:3,c_cuban:3,
     r_cuca:1,r_geh:1,r_seit:1,r_seitl:1,r_vorgeh:1,r_offen:1});

/* ---------- Samba ---------- */
set({sa_gs:1,sa_seit:1,sa_platz:1,sa_wisch:2,sa_solo:2,sa_walk:2,sa_prog:2,
     sa_volta:3,sa_bota:3,sa_links:3,sa_prom:3,sa_swalk:3,sa_rolle:4,sa_pbota:4},
  {sa_wisch:'Wischer (Whisk): seit, hinten kreuzen, Platz – nach links und nach rechts.',
   sa_bota:'Botafogo: vor, seit, Platz mit Körperdrehung, abwechselnd links und rechts.',
   sa_pbota:'Promenaden-Botafogos: das Paar öffnet sich abwechselnd zur Promenade und zur Gegenpromenade.',
   sa_swalk:'Samba-Walks in der Promenade: vor, kleiner Schritt zurück, Platz – je links und rechts.',
   sa_volta:'Voltas: seitlich über Kreuz gehen, je drei „1 a 2“ nach rechts und nach links.'});

/* ---------- Jive ---------- */
set({j_gs:1,j_dreh:1,j_offen:1,j_offen2:1,j_tap:1,j_pw:1,j_pwrl:1,
     j_kicks:2,j_spin:2,j_fall:2,j_amspin:2,
     j_whip:3,j_walk:3,j_chicken:3,j_flicks:3,j_prom:3,j_stopgo:3},
  {j_gs:'Rückschritt (Rock Step), dann zwei Chassés „3 a 4“ und „5 a 6“.',
   j_pwrl:'Platzwechsel von rechts nach links: die Dame dreht unter seinem erhobenen Arm nach rechts, der Herr dreht ein Viertel nach links. Endet offen mit einer Hand – Anschluss: Platzwechsel links nach rechts oder American Spin.',
   j_pw:'Platzwechsel von links nach rechts: die Dame dreht links unter seinem Arm. Endet offen mit einer Hand.',
   j_amspin:'American Spin: aus der offenen Haltung holt der Herr die Dame heran und gibt Schwung, sie dreht eine ganze Rechtsdrehung.',
   j_stopgo:'Stop and Go: die Dame dreht links an seine rechte Seite ein, seine rechte Hand stoppt sie, dann dreht sie rechts wieder aus.',
   j_fall:'Fallaway Rock: der Rock Step in der Promenade, beide gehen gleichzeitig zurück.'},
  {},{j_stopgo:'v',j_amspin:''});
/* ---------- Figuren mit Quelle (figuren/belegt.js) ---------- */
set({sf_bweave:2,q_npivot:2,q_rpivot:2,t_rockl:2,t_rockr:2,c_closedhip:2},
  {sf_bweave:'Basic Weave: sechs schnelle Schritte mit einer halben Linksdrehung, vom gegen die Tanzrichtung diagonal zur Mitte nach diagonal zur Wand; die letzten Schritte sind das „Weave-Ende“.',
   q_npivot:'Natural Pivot Turn: erste Hälfte der Rechtsdrehung, dann auf dem linken Fuß rückwärts eine halbe Rechtsdrehung (Pivot). Häufig an der Ecke.',
   q_rpivot:'Reverse Pivot: ein kleiner Schritt rück in CBMP mit einer halben Linksdrehung auf dem rechten Fuß.',
   t_rockl:'Rock auf dem linken Fuß: zurück, Gewicht wieder vor, kleiner Schritt zurück (Q Q S). Anschluss: Rock auf dem rechten Fuß oder Linksdrehung.',
   t_rockr:'Rock auf dem rechten Fuß in CBMP: zurück, Gewicht vor, kleiner Schritt zurück. Anschluss: Rück-Corté.',
   c_closedhip:'Closed Hip Twist: der Herr dreht die Dame aus der geschlossenen Haltung zur Seite auf und führt sie in den Fächer. Anschluss: Hockeystick oder Alemana.'},
  {sf_bweave:'dreh'},{c_closedhip:'s'});   // „Basic“ im Namen, aber eine Drehfigur, kein Grundschritt
set({w_lwhisk:4,w_oimpetus:3,w_cwing:4,w_tlockr:4,sf_ntelemark:3,sf_hcross:3,sf_zigzag:4,q_tipsy:4,q_rcross:4,t_plink:3,t_chase:4,t_roswivel:3,c_rtop:3,c_curl:3,r_rtop:3,r_curl:3,r_closedhip:2},
  {w_lwhisk:'Left Whisk: rückwärts mit Linksdrehung, der rechte Fuß kreuzt hinter; dann dreht der Herr auf beiden Füßen eine ganze Drehung nach rechts auf, die Dame geht mit kleinen Schritten um ihn herum.',
   w_oimpetus:'Open Impetus: Rückschritt, Fersendrehung des Herrn, endet in der Promenade. Anschluss: Chassé aus der Promenade, Weave aus der Promenade, Wing.',
   w_cwing:'Closed Wing: Herr vorwärts außenseitlich, zieht den linken Fuß heran und schließt ohne Gewicht; die Dame geht an seine linke Seite.',
   w_tlockr:'Turning Lock nach rechts: rückwärts mit Kreuzschritt und Rechtsdrehung, endet in der Promenade.',
   sf_ntelemark:'Natural Telemark: Rechtsdrehung mit Fersendrehung der Dame, ¾ Drehung, endet außenseitlich.',
   sf_hcross:'Hover Cross: Rechtsdrehung an der Ecke, kurzer Wiegeschritt mit der Dame außen links (Hover), endet außenseitlich.',
   sf_zigzag:'Natural Zig-Zag aus der Promenade: aus der Promenade nach rechts eindrehen, Schritt zurück außenseitlich, dann wieder vor.',
   q_tipsy:'Tipsy nach rechts: kurze, schnelle Schritte mit Rechtsdrehung und deutlichem Sway, scharfes Senken am Ende.',
   q_rcross:'Rumba Cross: vor, langer Schritt vor, schließen, dann Pivot – eine ganze Rechtsdrehung.',
   t_plink:'Promenade Link: aus der Promenade seit, kreuzen, dann mit einem Ruck zurück in die geschlossene Haltung.',
   t_chase:'The Chase: aus der Promenade über drei Gegenbewegungsschritte im Wechsel außen- und innenseitlich, endet wieder in der Promenade.',
   t_roswivel:'Reverse Outside Swivel: Linksdrehung, auf dem dritten Schritt dreht die Dame in die Promenade (Swivel), dann Link-Abschluss.',
   c_rtop:'Reverse Top: nach einem halben Grundschritt drehen beide eng zusammen nach links (hier zwei ganze Drehungen); endet geschlossen.',
   c_curl:'Curl: aus der offenen Haltung dreht die Dame unter dem Arm spiralartig nach links und geht in den Fächer.',
   r_rtop:'Reverse Top: nach einem halben Grundschritt drehen beide eng zusammen nach links (hier zwei ganze Drehungen); endet geschlossen.',
   r_curl:'Curl: aus der offenen Haltung dreht die Dame unter dem Arm spiralartig nach links und geht in den Fächer.',
   r_closedhip:'Closed Hip Twist: der Herr dreht die Dame zur Seite auf und führt sie in den Fächer. Anschluss: Hockeystick oder Alemana.'},
  {w_lwhisk:'dreh',w_cwing:'pos',w_tlockr:'verb',sf_hcross:'dreh',q_tipsy:'eff',q_rcross:'dreh',t_plink:'verb',t_chase:'prom',t_roswivel:'prom',c_rtop:'dreh',r_rtop:'dreh',c_curl:'solo',r_curl:'solo',r_closedhip:'pos'},
  {w_lwhisk:'s',sf_zigzag:'s',c_rtop:'s',r_rtop:'s',c_curl:'s',r_curl:'s',r_closedhip:'s'});

/* ---------- Festgelegte Stufen für Figuren, deren Stufe bisher geschätzt wurde ----------
   Die Schätzung aus dem Schwierigkeitsgrad hat einfache Unterarmdrehungen der Gesellschaftstänze auf „Gold“ gesetzt.
   In Tanzschulkursen kommen sie früh, wie die Damendrehung im Discofox (Stufe 1). Hier stehen die Stufen fest. */
// Slowfox, Quickstep, Wiener Walzer, Paso Doble, Salsa (Ergänzungen außerhalb der Abgleichliste)
set({sf_geh:1,sf_rf:2,sf_rdreier:2,sf_lv:2,sf_rsr:3,
     q_geh:1,q_rumpf:2,
     ww_pendel:2,ww_rwl:2,ww_balance:2,ww_vor:2,
     pd_rueck:1,pd_seit:1,pd_dreh:1,pd_drehr:1,pd_chassel:2,
     s_platz:1,s_offen:1,s_rueck:1,s_cumbia:2,s_herr:3});
// Foxtrott: Damendrehung in Bronze (wie im Welttanzprogramm nach dem Grundkurs)
set({f_gs:1,f_rueck:1,f_wiege:1,f_links:1,f_rechts:1,f_seit:1,f_box:1,f_rwiege:1,f_viertelr:1,
     f_prom:2,f_kreuz:2,f_kreuzh:2,f_lock:2,f_check:2,f_viertel:2,f_solo:2,f_promdreh:2});
// Blues, Rock'n'Roll, Polka
set({bl_seit:1,bl_dreh:1,bl_drehr:1,bl_wiege:1,bl_platz:1,bl_vor:2,bl_vorr:2,bl_prom:2,bl_lang:2,bl_solo:2,
     rr_gs:1,rr_offen:1,rr_dreh:1,rr_platz:1,rr_kreuz:1,rr_solo:1,rr_kbc:2,
     p_gs:1,p_galopp:1,p_rueck:1,p_seit:1,p_hacke:2,p_prom:2,p_offen:2,p_dreh:2,p_drehl:3});
// Bachata, Merengue: Damendrehung rechts gehört zum Grundkurs, links folgt danach
set({b_seit:1,b_vor:1,b_platz:1,b_links:1,b_rechts:1,b_kreuz:1,b_box:1,b_offen:1,b_rueck:1,b_sensual:1,b_dreh:1,b_drehl:2,
     m_platz:1,m_seit:1,m_vor:1,m_seitr:1,m_dreh:1,m_offen:1,m_kreuz:1,m_paar:1,m_paarr:1,m_solo:1,m_rueck:2,m_solol:2});
// Boogie-Woogie, Tango Argentino (Ochos gehören zu den ersten Aufbaufiguren)
set({bw_gs:1,bw_offen:1,bw_kreuz:1,bw_dreh:1,bw_triple:1,bw_drehl:1,bw_rechts:1,bw_kick:2,bw_platz:2,bw_solo:2,
     ta_geh:1,ta_cunita:1,ta_cambio:1,ta_pausa:1,ta_seit:1,ta_salida:1,ta_giro:1,ta_baldosa:2,ta_gehr:2,ta_ruecksal:2,ta_ocho:2,ta_ochor:2});
// West Coast Swing: Sugar Push, Left und Right Side Pass und Underarm Turn sind die vier Grundmuster
set({wc_push:1,wc_start2:1,wc_start:1,wc_left:1,wc_passR:1,wc_turn:1,wc_tuck:2});
// Übrige Tänze des Welttanzprogramms
set({mu_gs:1,mu_wiege:1,mu_rechts:1,mu_links:1,mu_pendel:2,mu_wr:2,mu_wl:2,mu_balance:2,mu_vor:2,mu_prom:2,
     tw_geh:1,tw_gehr:1,tw_links:1,tw_wechsel:2,tw_wiege:2,tw_prom:2,tw_corte:2,tw_seit:2,tw_rechts:2,
     ds_gs:1,ds_seit:1,ds_dreh:1,ds_platz:1,ds_offen:1,ds_wisch:2,ds_vor:2,ds_solo:2,
     ts_gs:1,ts_rueck:1,ts_check:1,ts_seit:1,ts_offen:1,ts_links:2,ts_prom:2,ts_rechts:2,ts_solo:2,
     bg_gs:1,bg_platz:1,bg_dreh:1,bg_seit:1,bg_kreuz:1,bg_zu:1,bg_solo:1,bg_pw:1,bg_solol:2,
     cu_vor:1,cu_seit:1,cu_rueck:1,cu_offen:1,cu_platz:1,cu_gs:1,cu_paar:1,cu_dreh:2,
     tam_gs:1,tam_wiege:1,tam_geh:1,tam_seit:1,tam_links:1,tam_corte:2,tam_rueck:2,tam_prom:2,
     nt_gs:1,nt_rueck:1,nt_seit:1,nt_wiege:1,nt_geh:1,nt_platz:1,nt_links:2,nt_prom:2,nt_rechts:2,
     ma_gs:1,ma_seit:1,ma_offen:1,ma_platz:1,ma_links:1,ma_rechts:1,ma_kreuz:2,ma_dreh:2,
     mf_geh:1,mf_rueck:1,mf_seit:1,mf_wiege:1,mf_platz:1,mf_dreh:1,mf_wechsel:2,mf_links:2,mf_rechts:2,mf_prom:2});
}
/* Gleiche Schritte unter zwei Namen (Aliasse). Beide Einträge bleiben, damit gespeicherte Folgen gültig bleiben. */
const ALIAS={
  b_pd_seit:['b_pd_chasse','gleiche Schritte wie „Chassés nach rechts“'],
  b_r_seitl:['b_r_cuca','gleiche Schritte wie die Cucaracha'],
  b_r_vorgeh:['b_r_geh','gleiche Schritte wie „Gehschritte vor und rück“'],
  b_d_drehl2:['b_d_solol','gleiche Schritte wie „Damensolo links“'],
  b_bl_vorr:['b_bl_vor','gleiche Schritte wie „Vor – Tap, Rück – Tap“'],
  b_b_sensual:['b_b_platz','die Füße tanzen den Grundschritt am Platz; die Wellenbewegung des Oberkörpers wird nicht dargestellt','v'],
};
/* Zulässige Rhythmusvarianten: Figuren, deren Länge bewusst nicht zur üblichen Phrase des Tanzes passt */
const RHYTHMUS_VARIANTE={
  b_d_seit:'Seitschritte im Vierer-Rhythmus (seit, ran, seit, Tap) statt der Dreiergruppe „Schritt, Schritt, Tap“',
};
