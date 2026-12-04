/* Andere Namen für Figuren und Tänze – für die Suche (figurSuche in js/figurdaten.js).
   ALIASE:    feste Zweitnamen je Figur, vor allem die internationalen Namen aus dem Turniertanz und gängige Kursnamen.
   SYNONYME:  Wörter, die in der Suche gleich gelten (deutsch ↔ englisch, Kurzformen). Ein Suchwort findet auch alle Wörter seiner Gruppe.
   TANZ_ALIASE: andere Schreibweisen der Tanznamen. Gesucht wird außerdem immer im Figurennamen, im Tanz und in der Beschreibung. */
const ALIASE={
  // Langsamer Walzer
  b_w_box:['Box','Box Step','Karree'], b_w_links:['Left Box Turn','Linksdrehung im Karree'], b_w_rechts:['Right Box Turn','Rechtsdrehung im Karree'],
  b_w_vw:['Closed Change','Geschlossener Wechsel'], b_w_vwr:['Closed Change','Geschlossener Wechsel'], b_w_rw:['Closed Change','Back Closed Change'], b_w_rwl:['Closed Change','Back Closed Change'],
  b_w_nat:['Natural Turn'], b_w_rev:['Reverse Turn'], b_w_wisch:['Whisk'], b_w_chasse:['Chassé from Promenade Position','Chasse from PP'],
  b_w_zoeger:['Hesitation'], b_w_kreisel:['Natural Spin Turn','Spin Turn'], b_w_zwechsel:['Hesitation Change'], b_w_aussen:['Outside Change'],
  b_w_vlock:['Forward Lock','Lock Step'], b_w_rlock:['Back Lock','Lock Step'], b_w_weave:['Weave'], b_w_telemark:['Telemark'], b_w_hover:['Hover Telemark'],
  b_w_impetus:['Closed Impetus','Impetus'], b_w_balance:['Balance Step'], b_w_prom:['Promenade Chassé'], b_w_pendel:['Pendulum'],
  // Wiener Walzer
  b_ww_rechts:['Natural Turn','Rechtsherum'], b_ww_links:['Reverse Turn','Linksherum','Linkswalzer'], b_ww_wr:['Change Step','Forward Change'], b_ww_wl:['Change Step','Forward Change'],
  b_ww_rwr:['Backward Change'], b_ww_rwl:['Backward Change'], b_ww_fleckerl:['Natural Fleckerl'], b_ww_rfleckerl:['Reverse Fleckerl'],
  // Tango
  b_t_geh:['Walk','Walks'], b_t_gehr:['Walks backward'], b_t_wiege:['Rock','Rock Turn'], b_t_prom:['Closed Promenade','Promenade'], b_t_links:['Reverse Turn','Closed Reverse Turn'],
  b_t_corte:['Back Corte','Back Corté'], b_t_pss:['Progressive Side Step'], b_t_vier:['Four Step'], b_t_oprom:['Open Promenade'], b_t_fuenf:['Five Step'], b_t_brush:['Brush Tap'],
  // Slowfox und Quickstep
  b_sf_feder:['Feather Step','Feather'], b_sf_dreier:['Three Step'], b_sf_links:['Reverse Turn'], b_sf_rechts:['Natural Turn'], b_sf_wellen:['Reverse Wave','Wave'],
  b_sf_impetus:['Impetus Turn','Natural Turn with Heel Turn'], b_sf_rfeder:['Back Feather'], b_sf_geh:['Walks'],
  b_q_viertel:['Quarter Turn','Quarter Turn to Right','Natural Turn and Chassé'], b_q_lock:['Forward Lock','Lock Step'], b_q_rlock:['Back Lock'], b_q_rechts:['Natural Turn'],
  b_q_chasse:['Progressive Chassé'], b_q_kreisel:['Natural Spin Turn'], b_q_zoeger:['Natural Turn with Hesitation','Hesitation'], b_q_links:['Chassé Reverse Turn','Reverse Turn'],
  b_q_tipple:['Tipple Chassé'], b_q_pepper:['Pepper Pot','Running Steps'], b_q_geh:['Walks'],
  // Cha-Cha-Cha und Rumba
  b_c_gs:['Basic Movement','Closed Basic','Basic'], b_c_offen:['Open Basic'], b_c_ny:['New York','Check from Open CPP'], b_c_hand:['Hand to Hand'],
  b_c_solo:['Underarm Turn to Right','Underarm Turn'], b_c_spot:['Spot Turn','Switch Turn'], b_c_fan:['Fan'], b_c_hockey:['Hockey Stick'], b_c_alemana:['Alemana'],
  b_c_schulter:['Shoulder to Shoulder'], b_c_time:['Time Steps','Time Step'], b_c_drei:['Three Cha Chas'], b_c_cuban:['Cuban Breaks'], b_c_top:['Natural Top'],
  b_c_seit:['Side Chassé'], b_c_platz:['Basic in Place'], b_c_rueckl:['Back Lock'],
  b_r_box:['Basic Movement','Closed Basic','Basic','Box'], b_r_cuca:['Cucaracha'], b_r_geh:['Forward Walks','Backward Walks'], b_r_ny:['New York','Check from Open CPP'],
  b_r_hand:['Hand to Hand'], b_r_solo:['Underarm Turn to Right','Underarm Turn'], b_r_spot:['Spot Turn','Switch Turn'], b_r_fan:['Fan'], b_r_hockey:['Hockey Stick'],
  b_r_alemana:['Alemana'], b_r_schulter:['Shoulder to Shoulder'], b_r_top:['Natural Top'], b_r_platz:['Basic in Place'], b_r_offen:['Open Basic'],
  // Samba
  b_sa_gs:['Basic Movement','Natural Basic','Basic'], b_sa_seit:['Side Basic'], b_sa_wisch:['Whisks','Whisk'], b_sa_volta:['Volta','Voltas','Travelling Voltas'], b_sa_solo:['Underarm Turn'],
  b_sa_walk:['Samba Walks in Place','Stationary Samba Walks'], b_sa_bota:['Botafogo','Travelling Botafogos'], b_sa_platz:['Basic in Place'], b_sa_prog:['Progressive Basic'],
  b_sa_rolle:['Reverse Roll'], b_sa_prom:['Promenade Runs'],
  // Jive
  b_j_gs:['Basic in Place','Basic','Jive Basic','Fallaway Rock'], b_j_dreh:['Change of Hands behind Back'], b_j_offen:['Open Basic','Fallaway Throwaway'], b_j_kicks:['Kicks','Flicks'],
  b_j_spin:['Spin','Underarm Spin'], b_j_pw:['Change of Places Left to Right','Change of Places'], b_j_pwrl:['Change of Places Right to Left','Change of Places'],
  b_j_fall:['Fallaway Rock'], b_j_whip:['Link and Whip','Whip'], b_j_walk:['Walks'], b_j_prom:['Promenade Walks'], b_j_amspin:['American Spin'], b_j_stopgo:['Stop and Go'],
  // Discofox
  b_d_gs:['Basic','Basic Step','Grundschritt'], b_d_dreh:['Left Turn','Linksdrehung'], b_d_drehr:['Right Turn','Rechtsdrehung'], b_d_offen:['Open Basic'],
  b_d_korb:['Cuddle','Wrap','Kuschelposition','Körbchendrehung'], b_d_schatten:['Shadow','Shadow Position','Schatten'],
  b_d_solo:['Underarm Turn','Unterarmdrehung','Rechtsdrehung der Dame','Damendrehung rechts','Single Turn'], b_d_solol:['Unterarmdrehung links','Damendrehung links','Left Underarm Turn'],
  b_d_doppel:['Double Turn','Doppeldrehung'], b_d_herr:['Herrendrehung','Herrendrehung links','Man Turn'], b_d_herrr:['Herrendrehung rechts','Man Turn'],
  b_d_pw:['Change of Places','Seitenwechsel','Platztausch'], b_d_pwr:['Change of Places','Seitenwechsel','Platztausch'], b_d_wickel:['Wrap','Wickel','Einwickeln'],
  b_d_hammer:['Hammerlock'], b_d_hegoes:['He goes she goes','Platzwechsel nacheinander'], b_d_tunnel:['Tunnel'], b_d_schal:['Schal','Halstuch'], b_d_brezel:['Brezel','Pretzel'],
  b_d_lasso:['Lasso','Dame umkreist den Herrn'], b_d_seilwurf:['Seilwurf'], b_d_zu:['Zurück in die Tanzhaltung','Abschluss'], b_d_kreuzh:['Cross Hand','Kreuzhand'],
  b_d_sliding:['Sliding Doors'], b_d_pushpull1:['Push and Pull'], b_d_pushpull2:['Push and Pull'],
  // Salsa
  b_s_gs:['Basic','Mambo Basic'], b_s_seit:['Side Basic'], b_s_rueckb:['Back Basic'], b_s_dreh:['Right Turn','Vuelta derecha','Damendrehung rechts'], b_s_drehl:['Left Turn','Vuelta izquierda'],
  b_s_cbl:['Cross Body Lead','CBL','Dile que no'], b_s_ench:['Enchufla'], b_s_herr:['Herrendrehung','Vuelta del hombre'],
  // Tango Argentino
  b_ta_geh:['Caminar','Walk'], b_ta_baldosa:['Box','Viereck'], b_ta_ocho:['Ocho','Achter'], b_ta_ochor:['Ocho','Achter'], b_ta_giro:['Molinete','Turn']
};
/* Wörter, die in der Suche gleich gelten. Jede Gruppe: alle Wörter darin finden einander. */
const SYNONYME=[
  ['grundschritt','basic','basis','basisschritt'],['rechtsdrehung','natural turn','rechtsherum'],['linksdrehung','reverse turn','linksherum'],
  ['drehung','turn','kreisel','spin'],['platzwechsel','change of places','seitenwechsel','platztausch'],['wechsel','change','wechselschritt'],
  ['fächer','fan'],['körbchen','cuddle','wrap','wickler'],['schatten','shadow','schattenposition'],['damensolo','unterarmdrehung','underarm','damendrehung'],
  ['herrensolo','herrendrehung'],['gehschritte','walks','walk','caminata'],['wiegeschritt','rock','wiegen'],['seitschritt','side step'],
  ['kreuzschritt','lock'],['federschritt','feather','feder'],['dreierschritt','three step'],['flechtschritt','weave'],['zögerschritt','hesitation','zögern'],
  ['schwebeschritt','hover'],['wischer','whisk'],['promenade','pp','promenadenposition'],
  ['schulter an schulter','shoulder to shoulder'],['kubanische brüche','cuban breaks'],['zeitschritt','time step'],['rückwärts','backward'],['vorwärts','forward'],
  ['am platz','in place','stationary'],['kick','kicks','flick','flicks'],['corté','corte'],['chassé','chasse','nachstellschritt'],['karree','box','viereck'],['pendelschritt','pendulum']
];
const TANZ_ALIASE={
  'Langsamer Walzer':['English Waltz','Slow Waltz','Waltz','Walzer','LW'],'Wiener Walzer':['Viennese Waltz','WW','Walzer'],'Tango':['Standard-Tango','International Tango'],
  'Slowfox':['Slow Foxtrot','Foxtrot','SF'],'Quickstep':['Quick','QS'],'Cha-Cha-Cha':['Cha Cha','Chacha','Cha-Cha','CCC'],'Rumba':['Rhumba'],'Samba':['Brazilian Samba'],
  'Jive':['Jitterbug'],'Paso Doble':['Paso','Pasodoble'],'Foxtrott':['Foxtrot','Fox'],'Discofox':['Disco Fox','Disco-Fox','Disco Swing','Fox'],'Rock\'n\'Roll':['Rock n Roll','Rock and Roll','Rock’n’Roll'],
  'Salsa':['Salsa cubana','Casino','Salsa on1'],'Tango Argentino':['Argentinischer Tango','Argentine Tango','Tango argentino'],'West Coast Swing':['WCS'],
  'Boogie-Woogie':['Boogie','Boogie Woogie'],'Annemarie-Polka':['Annemarie Polka','Annemarie'],'Country Western Cha Cha':['Country & Western Cha Cha','C&W Cha Cha']
};
