// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Static data: name pools, nations, league countries, brands, media, and text parts.
// Every club, person, brand, outlet and app here is fictional; countries and cities are real.
'use strict';

const Data = (() => {
  const NAMES = {
    en: { f: ['James','Jack','Harry','Oliver','Charlie','George','Alfie','Kyle','Callum','Ryan','Connor','Lewis','Jordan','Mason','Tyler','Reece','Ben','Sam','Tom','Luke','Jamie','Dan','Joe','Marcus','Kieran','Declan','Ethan','Josh','Liam','Nathan','Owen','Rhys'],
      l: ['Walker','Holloway','Carter','Pritchard','Bennett','Hughes','Dawson','Fletcher','Barnes','Whitfield','Ashworth','Kendall','Thornton','Marsh','Lowe','Reid','Sutton','Gallagher','Brennan','Hartley','Pearce','Coleman','Fenwick','Haynes','Rowley','Oakes','Mercer','Ellison','Bradshaw','Kirkland','Shaw','Tate'] },
    us: { f: ['Tyler','Brandon','Cody','Austin','Chase','Jalen','Mason','Logan','Hunter','Trey','Caleb','Devin','Nico','Gio','Diego','Weston','Reggie','Malik','Zach','Bryce'],
      l: ['Johnson','Miller','Harper','Reyes','Brooks','Sanders','Coleman','Bishop','Morales','Price','Fuller','Dawkins','Vance','Pulley','McKenzie','Ortega','Hale','Ramsey','Booker','Cruz'] },
    es: { f: ['Alejandro','Pablo','Sergio','Álvaro','Diego','Javier','Iker','Rodrigo','Marcos','Adrián','Hugo','Mario','Raúl','Andrés','Carlos','Dani','Unai','Gonzalo','Mateo','Nicolás','Facundo','Lautaro','Thiago','Santiago','Joaquín','Emiliano','Agustín','Luis','Fernando','Óscar'],
      l: ['García','Fernández','Moreno','Navarro','Romero','Ortega','Delgado','Castillo','Herrera','Iglesias','Medina','Vidal','Cortés','Serrano','Molina','Rubio','Vargas','Sosa','Acuña','Paredes','Benítez','Ramírez','Quiroga','Ledesma','Ferreyra','Montiel','Correa','Salcedo','Arrieta','Peralta'] },
    pt: { f: ['João','Pedro','Gabriel','Lucas','Rafael','Mateus','Vinícius','Thiago','Bruno','Diogo','Rúben','Tiago','André','Gonçalo','Rodrigo','Caio','Igor','Felipe','Danilo','Éverton','Wesley','Renan','Leandro','Paulinho','Henrique'],
      l: ['Silva','Santos','Oliveira','Costa','Pereira','Almeida','Carvalho','Ribeiro','Martins','Rocha','Teixeira','Moura','Cardoso','Barbosa','Nunes','Lopes','Correia','Fonseca','Pinto','Araújo','Mendes','Freitas','Sousa','Batista','Monteiro'] },
    de: { f: ['Lukas','Leon','Jonas','Felix','Maximilian','Niklas','Tim','Julian','Florian','Kai','Jannik','Moritz','Tobias','Fabian','Marvin','Dominik','Luca','Elias','Noah','Paul','Jan','Robin'],
      l: ['Müller','Schneider','Fischer','Weber','Becker','Hoffmann','Schäfer','Koch','Richter','Klein','Wolf','Neumann','Brandt','Krüger','Hartmann','Lange','Werner','Vogt','Seidel','Zimmer','Kühn','Albrecht'] },
    it: { f: ['Lorenzo','Matteo','Alessandro','Federico','Andrea','Riccardo','Davide','Simone','Nicolò','Gianluca','Marco','Stefano','Filippo','Tommaso','Daniele','Giacomo','Emanuele','Pietro','Luca','Francesco'],
      l: ['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Mancini','Costa','Lombardi','Moretti','Barbieri','Fontana','Caruso','Ferri'] },
    fr: { f: ['Lucas','Hugo','Théo','Mathis','Enzo','Kylian','Antoine','Maxime','Clément','Raphaël','Adrien','Benjamin','Jules','Nathan','Ousmane','Aurélien','Malo','Bastien','Yanis','Rayan'],
      l: ['Martin','Bernard','Dubois','Lefèvre','Moreau','Laurent','Girard','Roux','Fournier','Mercier','Blanc','Garnier','Faure','Chevalier','Lambert','Perrin','Morel','Rousseau','Vincent','Masson'] },
    nl: { f: ['Daan','Sem','Luuk','Jesse','Milan','Thijs','Bram','Lars','Ruben','Stijn','Jurriën','Teun','Wout','Kees','Niels','Joey','Sven','Rick'],
      l: ['de Jong','van Dijk','Bakker','Visser','Smit','Mulder','de Vries','Meijer','van den Berg','Bos','Vos','Peters','Hendriks','Dekker','Brouwer','Kuipers','van Leeuwen','Jansen'] },
    nordic: { f: ['Erik','Magnus','Oskar','Anders','Emil','Mikkel','Rasmus','Jonas','Kasper','Viktor','Sander','Henrik','Mathias','Elias','Isak','Albin'],
      l: ['Andersen','Nielsen','Hansen','Larsen','Johansson','Lindqvist','Eriksen','Berg','Haugen','Dahl','Nyström','Holm','Strand','Sørensen','Lund','Bakke'] },
    slav: { f: ['Luka','Marko','Ivan','Nikola','Mateo','Josip','Dušan','Filip','Jakub','Tomasz','Bartosz','Kamil','Dmytro','Oleksandr','Petr','Ondřej','Andrej','Stefan'],
      l: ['Kovačić','Horvat','Babić','Jović','Petrović','Nowak','Kowalski','Zieliński','Lewicki','Shevchuk','Bondarenko','Novák','Dvořák','Marković','Ilić','Vlasić','Kamiński','Tkachenko'] },
    tr: { f: ['Emre','Arda','Kerem','Burak','Mert','Hakan','Cengiz','Yusuf','Ozan','Barış','Kaan','Ferdi','Orkun','Salih'],
      l: ['Yılmaz','Kaya','Demir','Çelik','Şahin','Aydın','Öztürk','Arslan','Doğan','Kılıç','Aslan','Koç','Kurt','Özdemir'] },
    ar: { f: ['Mohamed','Ahmed','Youssef','Omar','Karim','Hakim','Achraf','Riyad','Salem','Fahad','Nasser','Saud','Abdullah','Hamza','Bilal','Ismail','Ayoub','Anas','Firas','Tariq'],
      l: ['El Amrani','Benali','Haddad','Mansour','Saleh','Al-Qahtani','Al-Dosari','Bouzid','Khalil','Rahman','Belkacem','Ziani','Mahrez','Saïdi','Al-Shehri','Hamdan','Nasri','Toumi','Fathi','Al-Harbi'] },
    afr_en: { f: ['Samuel','Victor','Emmanuel','Kelechi','Chidi','Joseph','Isaac','Kwame','Kofi','Daniel','Tunde','Ademola','Ebenezer','Felix','Michael','Abdul'],
      l: ['Okafor','Adeyemi','Mensah','Boateng','Owusu','Nwosu','Eze','Osei','Okonkwo','Asante','Balogun','Agyeman','Ndukwe','Danso','Iheanacho','Afolabi'] },
    afr_fr: { f: ['Moussa','Ibrahima','Sadio','Cheikh','Idrissa','Seko','Franck','Wilfried','Serge','Yves','Amadou','Mamadou','Abdou','Pape','Lamine','Christian'],
      l: ['Diallo','Ndiaye','Traoré','Koné','Diop','Sarr','Cissé','Touré','Bamba','Kouassi','Mbeumo','Fofana','Camara','Sylla','Gueye','Ekambi'] },
    jp: { f: ['Takumi','Daichi','Kaoru','Ritsu','Wataru','Hiroki','Kyogo','Yuto','Ao','Junya','Daizen','Kenta','Sota','Ren'],
      l: ['Tanaka','Suzuki','Takahashi','Watanabe','Ito','Nakamura','Kobayashi','Yamamoto','Kato','Endo','Morita','Ogawa','Sakai','Hayashi'] },
    kr: { f: ['Min-jae','Heung-woo','Jae-sung','Kang-in','Hee-chan','Gue-sung','Seung-ho','Ji-sung','In-beom','Woo-yeong'],
      l: ['Kim','Lee','Park','Hwang','Jeong','Cho','Son','Kang','Oh','Yoon'] },
  };

  // code, name, continent, national strength, name group, shirt colours
  const NATIONS = [
    ['ENG','England','EU',86,'en',['#ffffff','#1d3b8f']], ['ESP','Spain','EU',88,'es',['#c8102e','#f1bf00']],
    ['GER','Germany','EU',85,'de',['#ffffff','#111111']], ['FRA','France','EU',89,'fr',['#1d3b8f','#ffffff']],
    ['ITA','Italy','EU',83,'it',['#1f5fbf','#ffffff']], ['POR','Portugal','EU',85,'pt',['#a8102e','#0b6e3d']],
    ['NED','Netherlands','EU',83,'nl',['#f36c21','#ffffff']], ['BEL','Belgium','EU',80,'fr',['#c8102e','#111111']],
    ['CRO','Croatia','EU',79,'slav',['#e8e8e8','#c8102e']], ['DEN','Denmark','EU',76,'nordic',['#c8102e','#ffffff']],
    ['SUI','Switzerland','EU',75,'de',['#d52b1e','#ffffff']], ['AUT','Austria','EU',74,'de',['#ed2939','#ffffff']],
    ['SRB','Serbia','EU',73,'slav',['#c6363c','#0c4076']], ['POL','Poland','EU',72,'slav',['#ffffff','#dc143c']],
    ['SWE','Sweden','EU',72,'nordic',['#fecc00','#006aa7']], ['NOR','Norway','EU',73,'nordic',['#ba0c2f','#00205b']],
    ['SCO','Scotland','EU',68,'en',['#0b2a5b','#ffffff']], ['WAL','Wales','EU',66,'en',['#c8102e','#00ad36']],
    ['IRL','Ireland','EU',65,'en',['#169b62','#ffffff']], ['TUR','Türkiye','EU',74,'tr',['#e30a17','#ffffff']],
    ['UKR','Ukraine','EU',72,'slav',['#ffd500','#005bbb']], ['CZE','Czechia','EU',70,'slav',['#d7141a','#11457e']],
    ['BRA','Brazil','SA',88,'pt',['#ffdc02','#1b7a3c']], ['ARG','Argentina','SA',89,'es',['#75aadb','#ffffff']],
    ['URU','Uruguay','SA',79,'es',['#5cbfeb','#111111']], ['COL','Colombia','SA',78,'es',['#fcd116','#003893']],
    ['ECU','Ecuador','SA',73,'es',['#ffd100','#034ea2']], ['CHI','Chile','SA',70,'es',['#d52b1e','#0039a6']],
    ['PAR','Paraguay','SA',69,'es',['#d52b1e','#ffffff']], ['PER','Peru','SA',67,'es',['#ffffff','#d91023']],
    ['USA','United States','NA',74,'us',['#ffffff','#0a3161']], ['MEX','Mexico','NA',75,'es',['#006847','#ffffff']],
    ['CAN','Canada','NA',72,'en',['#d80621','#ffffff']], ['CRC','Costa Rica','NA',64,'es',['#ce1126','#002b7f']],
    ['JAM','Jamaica','NA',60,'en',['#fed100','#009b3a']], ['PAN','Panama','NA',61,'es',['#da121a','#ffffff']],
    ['MAR','Morocco','AF',80,'ar',['#c1272d','#006233']], ['SEN','Senegal','AF',77,'afr_fr',['#ffffff','#00853f']],
    ['NGA','Nigeria','AF',75,'afr_en',['#008751','#ffffff']], ['CIV',"Côte d'Ivoire",'AF',74,'afr_fr',['#f77f00','#009e60']],
    ['EGY','Egypt','AF',70,'ar',['#c8102e','#ffffff']], ['GHA','Ghana','AF',71,'afr_en',['#ffffff','#006b3f']],
    ['CMR','Cameroon','AF',70,'afr_fr',['#007a5e','#ce1126']], ['ALG','Algeria','AF',71,'ar',['#ffffff','#006233']],
    ['JPN','Japan','AS',77,'jp',['#0b2a8f','#ffffff']], ['KOR','South Korea','AS',74,'kr',['#c60c30','#ffffff']],
    ['KSA','Saudi Arabia','AS',66,'ar',['#ffffff','#006c35']], ['AUS','Australia','AS',70,'en',['#ffcd00','#00843d']],
    ['QAT','Qatar','AS',62,'ar',['#8a1538','#ffffff']],
    // smaller football nations, so the real players of the real clubs keep their nationality
    ['GEO','Georgia','EU',68,'slav',['#ffffff','#e8112d']], ['HUN','Hungary','EU',70,'slav',['#ce2939','#477050']],
    ['GRE','Greece','EU',69,'slav',['#0d5eaf','#ffffff']], ['SVK','Slovakia','EU',67,'slav',['#ffffff','#0b4ea2']],
    ['SVN','Slovenia','EU',66,'slav',['#ffffff','#005da4']], ['BIH','Bosnia and Herzegovina','EU',64,'slav',['#002395','#fecb00']],
    ['ALB','Albania','EU',65,'slav',['#e41e20','#111111']], ['KOS','Kosovo','EU',60,'slav',['#244aa5','#d0a650']],
    ['ROU','Romania','EU',67,'slav',['#fcd116','#002b7f']], ['ISL','Iceland','EU',62,'nordic',['#02529c','#dc1e35']],
    ['FIN','Finland','EU',62,'nordic',['#ffffff','#002f6c']], ['ISR','Israel','EU',61,'en',['#ffffff','#0038b8']],
    ['NIR','Northern Ireland','EU',60,'en',['#00843d','#ffffff']], ['MLI','Mali','AF',68,'afr_fr',['#14b53a','#fcd116']],
    ['GUI','Guinea','AF',64,'afr_fr',['#ce1126','#009460']], ['COD','DR Congo','AF',67,'afr_fr',['#007fff','#f7d618']],
    ['CPV','Cape Verde','AF',63,'pt',['#003893','#ffffff']], ['GAB','Gabon','AF',61,'afr_fr',['#009e60','#fcd116']],
    ['TUN','Tunisia','AF',66,'ar',['#e70013','#ffffff']], ['BFA','Burkina Faso','AF',64,'afr_fr',['#ef2b2d','#009e49']],
    ['GAM','Gambia','AF',58,'afr_en',['#ce1126','#0c1c8c']], ['VEN','Venezuela','SA',66,'es',['#7b1631','#ffffff']],
    ['BOL','Bolivia','SA',58,'es',['#007934','#f9e300']], ['UZB','Uzbekistan','AS',64,'slav',['#1eb53a','#0099b5']],
    ['IRN','Iran','AS',68,'ar',['#239f40','#ffffff']], ['NZL','New Zealand','AS',58,'en',['#ffffff','#111111']],
    ['HON','Honduras','NA',58,'es',['#0073cf','#ffffff']], ['HAI','Haiti','NA',56,'afr_fr',['#00209f','#d21034']],
    ['RSA','South Africa','AF',63,'afr_en',['#007749','#ffb612']], ['BUL','Bulgaria','EU',60,'slav',['#ffffff','#00966e']],
    ['MOZ','Mozambique','AF',55,'pt',['#d21034','#009739']], ['ZIM','Zimbabwe','AF',55,'afr_en',['#319208','#ffd200']],
    ['TOG','Togo','AF',56,'afr_fr',['#006a4e','#ffce00']], ['MKD','North Macedonia','EU',61,'slav',['#d20000','#ffe600']],
    ['LBY','Libya','AF',55,'ar',['#239e46','#111111']], ['EST','Estonia','EU',55,'nordic',['#0072ce','#111111']],
    ['LUX','Luxembourg','EU',56,'fr',['#ef3340','#00a3e0']], ['BEN','Benin','AF',57,'afr_fr',['#008751','#fcd116']],
    ['MNE','Montenegro','EU',60,'slav',['#c40308','#d4af37']], ['ARM','Armenia','EU',57,'slav',['#d90012','#0033a0']],
    ['ANG','Angola','AF',58,'pt',['#cc092f','#111111']], ['ZAM','Zambia','AF',57,'afr_en',['#198a00','#ef7d00']],
    ['IDN','Indonesia','AS',57,'en',['#ce1126','#ffffff']], ['EQG','Equatorial Guinea','AF',55,'es',['#3e9a00','#e32118']],
    ['LTU','Lithuania','EU',54,'slav',['#fdb913','#006a44']], ['CAF','Central African Republic','AF',52,'afr_fr',['#003082','#ffce00']],
    ['RUS','Russia','EU',70,'slav',['#ffffff','#d52b1e']], ['SLE','Sierra Leone','AF',53,'afr_en',['#1eb53a','#0072c6']],
    ['JOR','Jordan','AS',60,'ar',['#111111','#ce1126']], ['SUR','Suriname','NA',56,'nl',['#377e3f','#b40a2d']],
    ['COM','Comoros','AF',53,'afr_fr',['#3a75c4','#ffc61e']],
  ];
  /** Women's first names per name group (family characters). */
  const FNAMES = {
    en: ['Sarah','Emma','Claire','Rachel','Helen','Lucy','Joanne','Kate'], us: ['Jessica','Ashley','Megan','Lauren','Brittany','Nicole'], es: ['Lucia','Carmen','Elena','Marta','Isabel','Rosa'],
    pt: ['Ana','Beatriz','Mariana','Fernanda','Juliana','Camila'], de: ['Anna','Katrin','Sabine','Julia','Petra','Lena'], it: ['Giulia','Francesca','Chiara','Sara','Elisa','Paola'],
    fr: ['Camille','Claire','Sophie','Elodie','Nathalie','Manon'], nl: ['Sanne','Femke','Lotte','Anouk','Ingrid','Marieke'], nordic: ['Ingrid','Astrid','Karin','Sofie','Freja','Linnea'],
    slav: ['Ana','Marija','Ivana','Katarina','Milena','Petra'], tr: ['Elif','Zeynep','Ayse','Merve','Selin','Deniz'], ar: ['Fatima','Amira','Layla','Nour','Yasmin','Salma'],
    jp: ['Yuki','Aiko','Haruka','Sakura','Emi','Naomi'], kr: ['Jiyeon','Minji','Seoyeon','Hana','Yuna','Soojin'], af: ['Amara','Ngozi','Aisha','Fatou','Zainab','Adaeze'],
  };
  const CONT_NAMES = { EU: 'UEFA European Championship', SA: 'Copa América', NA: 'CONCACAF Gold Cup', AF: 'Africa Cup of Nations', AS: 'AFC Asian Cup' };

  // League countries: code, top-tier name, lower tier names, tier-1 average ability, wage scale,
  // tax rate, prestige (0-1), cities, club name patterns.
  const LEAGUES = {
    ENG: { top: "Premier League", lower: ["EFL Championship", "EFL League One", "EFL League Two", "National League"], avg: 76, wage: 1.45, tax: 0.45, prestige: 1.0, cup: "FA Cup", sup: "FA Community Shield", lcup: "EFL Cup", size: 20,
      cities: ['London','Manchester','Liverpool','Birmingham','Leeds','Newcastle','Sheffield','Bristol','Nottingham','Leicester','Southampton','Brighton','Norwich','Ipswich','Derby','Coventry','Sunderland','Middlesbrough','Stoke','Hull','Reading','Plymouth','Portsmouth','Bolton','Blackburn','Preston','Wigan','Bradford','Oxford','Cambridge','Exeter','Lincoln','Carlisle','York','Doncaster','Barnsley','Swindon','Luton','Wolverhampton','Burnley'],
      pat: ['{c} United','{c} City','{c} Town','{c} Rovers','{c} Athletic','{c} Albion','{c} Wanderers','{c} County','{c} Borough','{c} Rangers','AFC {c}','{c} Corinthians'] },
    ESP: { top: "LaLiga", lower: ["Segunda División", "Primera Federación", "Segunda Federación", "Tercera Federación"], avg: 75, wage: 1.0, tax: 0.47, prestige: 0.95, cup: "Copa del Rey", sup: "Supercopa de España", lcup: null, size: 20,
      cities: ['Madrid','Barcelona','Valencia','Sevilla','Bilbao','Málaga','Zaragoza','Vigo','Gijón','Valladolid','Granada','Alicante','Córdoba','Pamplona','Santander','Murcia','Cádiz','Almería','Huelva','Oviedo','Salamanca','Burgos','Logroño','Elche','Tarragona','Albacete','Lugo','Castellón'],
      pat: ['CD {c}','{c} CF','UD {c}','SD {c}','Racing {c}','Deportivo {c}','CF {c}','Unión {c}','Atlético {c}','Club {c}'] },
    GER: { top: "Bundesliga", lower: ["2. Bundesliga", "3. Liga", "Regionalliga", "Oberliga"], avg: 74, wage: 1.0, tax: 0.45, prestige: 0.92, cup: "DFB-Pokal", sup: "DFL-Supercup", lcup: null, size: 18,
      cities: ['Berlin','Hamburg','Munich','Cologne','Frankfurt','Stuttgart','Düsseldorf','Dortmund','Essen','Leipzig','Bremen','Dresden','Hanover','Nuremberg','Duisburg','Bochum','Wuppertal','Bielefeld','Bonn','Mannheim','Karlsruhe','Augsburg','Kiel','Rostock','Freiburg','Mainz','Kassel','Paderborn'],
      pat: ['FC {c}','SV {c}','VfB {c}','TSV {c}','SC {c}','1. FC {c}','Eintracht {c}','Fortuna {c}','VfL {c}','Viktoria {c}','Rot-Weiss {c}'] },
    ITA: { top: "Serie A", lower: ["Serie B", "Serie C", "Serie D", "Eccellenza"], avg: 74, wage: 0.95, tax: 0.43, prestige: 0.9, cup: "Coppa Italia", sup: "Supercoppa Italiana", lcup: null, size: 20,
      cities: ['Rome','Milan','Naples','Turin','Palermo','Genoa','Bologna','Florence','Bari','Catania','Venice','Verona','Messina','Padua','Trieste','Brescia','Parma','Modena','Reggio','Livorno','Cagliari','Perugia','Lecce','Pescara','Salerno','Bergamo','Ferrara','Ancona'],
      pat: ['AC {c}','US {c}','{c} Calcio','SS {c}','AS {c}','FC {c}','Sporting {c}','Virtus {c}','Polisportiva {c}','Real Vicus {c}'] },
    FRA: { top: "Ligue 1", lower: ["Ligue 2", "Championnat National", "National 2", "National 3"], avg: 72, wage: 0.85, tax: 0.45, prestige: 0.85, cup: "Coupe de France", sup: "Trophée des Champions", lcup: null, size: 18,
      cities: ['Paris','Marseille','Lyon','Toulouse','Nice','Nantes','Strasbourg','Montpellier','Bordeaux','Lille','Rennes','Reims','Le Havre','Saint-Étienne','Toulon','Grenoble','Dijon','Angers','Nîmes','Brest','Metz','Caen','Amiens','Lorient','Troyes','Le Mans','Orléans','Rouen'],
      pat: ['FC {c}','AS {c}','Olympique {c}','Stade {c}','SC {c}','Racing {c}','US {c}','EA {c}','AC {c}','Union {c}'] },
    POR: { top: "Liga Portugal", lower: ["Liga Portugal 2", "Liga 3", "Campeonato de Portugal", "Distrital"], avg: 68, wage: 0.42, tax: 0.48, prestige: 0.7, cup: "Taça de Portugal", sup: "Supertaça Cândido de Oliveira", lcup: "Taça da Liga", size: 18,
      cities: ['Lisbon','Porto','Braga','Coimbra','Funchal','Guimarães','Faro','Aveiro','Setúbal','Viseu','Leiria','Barcelos','Chaves','Vizela','Famalicão','Estoril','Arouca','Portimão','Tondela','Covilhã','Évora','Viana'],
      pat: ['SC {c}','FC {c}','CD {c}','Sporting {c}','GD {c}','Vitória {c}','União {c}','Atlético {c}'] },
    NED: { top: "Eredivisie", lower: ["Eerste Divisie", "Tweede Divisie", "Derde Divisie", "Vierde Divisie"], avg: 67, wage: 0.42, tax: 0.49, prestige: 0.7, cup: "KNVB Beker", sup: "Johan Cruijff Schaal", lcup: null, size: 18,
      cities: ['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven','Groningen','Tilburg','Almere','Breda','Nijmegen','Enschede','Arnhem','Haarlem','Zwolle','Leeuwarden','Maastricht','Venlo','Heerenveen','Alkmaar','Deventer','Sittard','Emmen'],
      pat: ['FC {c}','SC {c}','{c} \u201907','VV {c}','Sparta {c}','Achilles {c}','Quick {c}','SV {c}'] },
    BRA: { top: "Brasileirão Série A", lower: ["Brasileirão Série B", "Brasileirão Série C", "Brasileirão Série D", "Campeonato Estadual"], avg: 69, wage: 0.32, tax: 0.27, prestige: 0.72, cup: "Copa do Brasil", sup: "Supercopa do Brasil", lcup: null, size: 20,
      cities: ['São Paulo','Rio de Janeiro','Belo Horizonte','Porto Alegre','Salvador','Recife','Fortaleza','Curitiba','Goiânia','Belém','Manaus','Natal','Florianópolis','Campinas','Santos','Cuiabá','Vitória','Maceió','João Pessoa','Londrina','Juiz de Fora','Ribeirão Preto','Teresina','Aracaju'],
      pat: ['{c} EC','{c} FC','Atlético {c}','Esporte Clube {c}','Sport {c}','América {c}','Clube {c}','Associação {c}'] },
    ARG: { top: "Liga Profesional", lower: ["Primera Nacional", "Primera B Metropolitana", "Torneo Federal A", "Torneo Regional Amateur"], avg: 66, wage: 0.2, tax: 0.35, prestige: 0.65, cup: "Copa Argentina", sup: "Trofeo de Campeones", lcup: null, size: 30,
      cities: ['Buenos Aires','Córdoba','Rosario','Mendoza','La Plata','Tucumán','Mar del Plata','Salta','Santa Fe','San Juan','Neuquén','Bahía Blanca','Paraná','Quilmes','Lanús','Banfield','Avellaneda','Junín','Rafaela','Tandil'],
      pat: ['Club Atlético {c}','{c} FC','Deportivo {c}','Sportivo {c}','Unión {c}','Gimnasia de {c}','Estudiantes de {c}','Defensores de {c}'] },
    USA: { top: "Major League Soccer", lower: ["USL Championship", "USL League One", "USL League Two", "NPSL"], avg: 64, wage: 0.55, tax: 0.37, prestige: 0.55, cup: "U.S. Open Cup", sup: null, lcup: "Leagues Cup", size: 30,
      cities: ['New York','Los Angeles','Chicago','Houston','Phoenix','Philadelphia','San Diego','Dallas','Austin','Seattle','Denver','Boston','Atlanta','Miami','Portland','Nashville','Charlotte','Detroit','Minneapolis','Sacramento','Tampa','Pittsburgh'],
      pat: ['{c} FC','{c} SC','{c} United','Sporting {c}','{c} Athletic','{c} Breakers','{c} Pioneers','{c} Mariners','{c} Stars'] },
    KSA: { top: "Saudi Pro League", lower: ["Saudi First Division League", "Saudi Second Division", "Saudi Third Division", "Saudi Regional League"], avg: 66, wage: 1.6, tax: 0.0, prestige: 0.55, cup: "King's Cup", sup: "Saudi Super Cup", lcup: null, size: 18,
      cities: ['Riyadh','Jeddah','Dammam','Mecca','Medina','Taif','Abha','Tabuk','Buraidah','Khobar','Hail','Najran','Jizan','Yanbu','Al Ahsa','Qatif','Unaizah','Khamis Mushait'],
      pat: ['{c} FC','{c} Club','Al-Najm {c}','Al-Sahel {c}','Al-Fursan {c}','Al-Nakheel {c}','Al-Saqr {c}','Al-Wadi {c}'] },
  };
  const LEAGUE_ORDER = ['ENG','ESP','GER','ITA','FRA','POR','NED','BRA','ARG','USA','KSA'];
  const NAT_OF_LEAGUE = { ENG: 'ENG', ESP: 'ESP', GER: 'GER', ITA: 'ITA', FRA: 'FRA', POR: 'POR', NED: 'NED', BRA: 'BRA', ARG: 'ARG', USA: 'USA', KSA: 'KSA' };
  // Real club names the generator must never produce.
  const BLOCKED = ['Manchester United','Manchester City','Liverpool FC','Arsenal','Chelsea','Tottenham','Newcastle United','Leeds United','Leicester City','Aston Villa','Everton','Real Madrid','Atlético Madrid','FC Barcelona','Valencia CF','Sevilla FC','Athletic Bilbao','Real Sociedad','FC Bayern','Borussia Dortmund','Bayer Leverkusen','RB Leipzig','Eintracht Frankfurt','VfB Stuttgart','Hamburger SV','1. FC Köln','1. FC Cologne','AC Milan','Inter Milan','Juventus','AS Roma','SS Lazio','SSC Napoli','Napoli','Paris Saint-Germain','Olympique Marseille','Olympique Lyon','AS Monaco','Lille OSC','FC Porto','SL Benfica','Sporting CP','SC Braga','Ajax','PSV Eindhoven','Feyenoord','AZ Alkmaar','FC Utrecht','FC Groningen','FC Twente','Flamengo','Palmeiras','Corinthians','São Paulo FC','Santos FC','Grêmio','Internacional','Atlético Mineiro','Boca Juniors','River Plate','Racing Club','Independiente','LA Galaxy','Inter Miami','Seattle Sounders','Al-Hilal','Al-Nassr','Al-Ittihad','Al-Ahli','Sheffield United','Sheffield Wednesday','Bristol City','Bristol Rovers','Stoke City','Hull City','Coventry City','Norwich City','Derby County','Plymouth Argyle','Ipswich Town','Bolton Wanderers','Blackburn Rovers','Wigan Athletic','Swindon Town','Luton Town','Oxford United','Cambridge United','Exeter City','Lincoln City','York City','Carlisle United','Doncaster Rovers','Brighton & Hove Albion','Portsmouth','Reading FC','Preston North End','Bradford City','Sunderland AFC','Middlesbrough FC','Wolverhampton Wanderers','Burnley FC','Birmingham City','Nottingham Forest','Southampton FC','Real Zaragoza','Málaga CF','Granada CF','Cádiz CF','UD Almería','Real Valladolid','Celta Vigo','Sporting Gijón','Real Oviedo','Racing Santander','Elche CF','Albacete','CD Lugo','Deportivo La Coruña','FC Augsburg','SC Freiburg','VfL Bochum','Fortuna Düsseldorf','1. FC Nürnberg','Werder Bremen','Hannover 96','Karlsruher SC','SV Darmstadt','Hansa Rostock','Holstein Kiel','FC St. Pauli','Hertha BSC','Union Berlin','Dynamo Dresden','MSV Duisburg','Arminia Bielefeld','Bologna FC','Genoa CFC','Torino FC','Parma Calcio','US Lecce','Cagliari Calcio','Hellas Verona','Venezia FC','ACF Fiorentina','Atalanta','US Salernitana','Stade Rennais','FC Nantes','RC Strasbourg','Montpellier HSC','OGC Nice','Toulouse FC','Stade de Reims','Le Havre AC','Stade Brestois','FC Metz','SM Caen','Amiens SC','FC Lorient','ES Troyes AC','AS Saint-Étienne','Vitória Guimarães','Vitória Setúbal','Boavista','Gil Vicente','FC Famalicão','Estoril Praia','FC Arouca','Portimonense','CD Tondela','FC Vizela','GD Chaves','Sparta Rotterdam','Go Ahead Eagles','FC Emmen','VVV-Venlo','NEC Nijmegen','Vitesse','Heracles Almelo','PEC Zwolle','SC Heerenveen','Fortaleza EC','Bahia','Sport Recife','Ceará','Atlético Goianiense','Cuiabá EC','América Mineiro','Athletico Paranaense','Coritiba FC','Estudiantes de La Plata','Gimnasia de La Plata','Rosario Central','Newells','Talleres','Lanús','Banfield','Vélez Sarsfield','Atlanta United','Austin FC','Charlotte FC','Nashville SC','Portland Timbers','Philadelphia Union','New York City FC','Houston Dynamo','FC Dallas','San Diego FC','Minnesota United','Sporting Kansas City'];

  const OWNERS = ['Local businessman','Supporters\u2019 trust','American investment group','Sovereign wealth fund','Tech billionaire','Family dynasty','Private equity consortium','Construction magnate','Shipping heiress','Former club legend\u2019s consortium','Media conglomerate','Energy company'];
  const STYLES = ['Possession','High press','Counter-attack','Direct','Low block','Wing play','Balanced'];
  const FORMATIONS = {
    '4-3-3': ['GK','RB','CB','CB','LB','CM','CDM','CM','RW','ST','LW'],
    '4-2-3-1': ['GK','RB','CB','CB','LB','CDM','CDM','RW','CAM','LW','ST'],
    '4-4-2': ['GK','RB','CB','CB','LB','RM','CM','CM','LM','ST','ST'],
    '3-5-2': ['GK','CB','CB','CB','RWB','CM','CDM','CM','LWB','ST','ST'],
    '3-4-3': ['GK','CB','CB','CB','RWB','CM','CM','LWB','RW','ST','LW'],
    '4-1-4-1': ['GK','RB','CB','CB','LB','CDM','RM','CM','CM','LM','ST'],
    '5-3-2': ['GK','RWB','CB','CB','CB','LWB','CM','CDM','CM','ST','ST'],
  };
  const STYLE_FORM = { 'Possession': ['4-3-3','4-1-4-1'], 'High press': ['4-3-3','4-2-3-1','3-4-3'], 'Counter-attack': ['4-4-2','4-2-3-1','3-5-2'], 'Direct': ['4-4-2','3-5-2'], 'Low block': ['5-3-2','4-1-4-1'], 'Wing play': ['4-4-2','4-3-3','3-4-3'], 'Balanced': ['4-2-3-1','4-3-3','4-4-2'] };
  const MANAGER_TYPES = ['Authoritarian','Player-friendly','Tactician','Motivator','Youth developer','Pragmatist'];
  const PERSONALITIES = ['Model professional','Ambitious','Loyal','Temperamental','Joker','Natural leader','Quiet','Showman','Mercenary','Perfectionist','Easy-going','Driven'];
  const POSITIONS = ['GK','RB','CB','LB','RWB','LWB','CDM','CM','CAM','RM','LM','RW','LW','ST','CF'];
  const POS_GROUP = { GK: 'GK', RB: 'DEF', CB: 'DEF', LB: 'DEF', RWB: 'DEF', LWB: 'DEF', CDM: 'MID', CM: 'MID', CAM: 'MID', RM: 'MID', LM: 'MID', RW: 'ATT', LW: 'ATT', ST: 'ATT', CF: 'ATT' };
  // Positions a player of one position can cover reasonably (familiarity 0..1).
  const POS_NEAR = { GK: {}, RB: { RWB: .9, CB: .6, RM: .6, LB: .6 }, LB: { LWB: .9, CB: .6, LM: .6, RB: .6 }, CB: { CDM: .6, RB: .5, LB: .5 },
    RWB: { RB: .9, RM: .8, RW: .5 }, LWB: { LB: .9, LM: .8, LW: .5 }, CDM: { CM: .85, CB: .55 }, CM: { CDM: .85, CAM: .8, RM: .6, LM: .6 },
    CAM: { CM: .8, CF: .75, ST: .55, RW: .6, LW: .6 }, RM: { RW: .85, RWB: .65, CM: .55, LM: .6 }, LM: { LW: .85, LWB: .65, CM: .55, RM: .6 },
    RW: { RM: .85, LW: .7, ST: .6, CAM: .6 }, LW: { LM: .85, RW: .7, ST: .6, CAM: .6 }, ST: { CF: .95, CAM: .55, RW: .6, LW: .6 }, CF: { ST: .95, CAM: .75, RW: .55, LW: .55 } };

  const PLAY_STYLES = {
    ST: ['Poacher','Target man','Complete forward','False nine','Pressing forward'],
    CF: ['Deep-lying forward','Complete forward','False nine','Shadow striker'],
    RW: ['Inside forward','Traditional winger','Wide playmaker'], LW: ['Inside forward','Traditional winger','Wide playmaker'],
    RM: ['Wide midfielder','Traditional winger'], LM: ['Wide midfielder','Traditional winger'],
    CAM: ['Playmaker','Shadow striker','Advanced creator'], CM: ['Box-to-box','Deep-lying playmaker','Mezzala','Ball winner'],
    CDM: ['Anchor','Deep-lying playmaker','Ball winner'], CB: ['Ball-playing defender','Stopper','Sweeper'],
    RB: ['Attacking full-back','Defensive full-back','Inverted full-back'], LB: ['Attacking full-back','Defensive full-back','Inverted full-back'],
    RWB: ['Wing-back'], LWB: ['Wing-back'], GK: ['Sweeper keeper','Shot stopper','Traditional keeper'],
  };

  // Attributes by group. GK attributes only matter for keepers.
  const ATTRS = {
    Technical: ['finishing','longShots','volleys','penalties','freeKicks','crossing','shortPassing','longPassing','vision','ballControl','dribbling','firstTouch','weakFoot'],
    Physical: ['acceleration','sprintSpeed','agility','balance','strength','stamina','jumping','naturalFitness'],
    Mental: ['composure','decisions','positioning','anticipation','aggression','determination','concentration','workRate','leadership','creativity'],
    Defensive: ['tackling','interceptions','marking','defAwareness'],
    Goalkeeping: ['gkDiving','gkHandling','gkKicking','gkReflexes','gkPositioning','gkOneOnOnes'],
  };
  const ATTR_LABEL = { finishing: 'Finishing', longShots: 'Long shots', volleys: 'Volleys', penalties: 'Penalties', freeKicks: 'Free kicks', crossing: 'Crossing', shortPassing: 'Short passing', longPassing: 'Long passing', vision: 'Vision', ballControl: 'Ball control', dribbling: 'Dribbling', firstTouch: 'First touch', weakFoot: 'Weak foot',
    acceleration: 'Acceleration', sprintSpeed: 'Sprint speed', agility: 'Agility', balance: 'Balance', strength: 'Strength', stamina: 'Stamina', jumping: 'Jumping', naturalFitness: 'Natural fitness',
    composure: 'Composure', decisions: 'Decisions', positioning: 'Positioning', anticipation: 'Anticipation', aggression: 'Aggression', determination: 'Determination', concentration: 'Concentration', workRate: 'Work rate', leadership: 'Leadership', creativity: 'Creativity',
    tackling: 'Tackling', interceptions: 'Interceptions', marking: 'Marking', defAwareness: 'Def. awareness',
    gkDiving: 'Diving', gkHandling: 'Handling', gkKicking: 'Kicking', gkReflexes: 'Reflexes', gkPositioning: 'GK positioning', gkOneOnOnes: 'One-on-ones' };
  // Position weights: which attributes make up the overall rating for each position.
  const POS_WEIGHTS = {
    ST: { finishing: 5, composure: 3, positioning: 3, firstTouch: 2, ballControl: 2, acceleration: 2, sprintSpeed: 2, strength: 1, jumping: 1, volleys: 1, dribbling: 1, anticipation: 2, longShots: 1, penalties: .5, weakFoot: 1 },
    CF: { finishing: 4, composure: 3, firstTouch: 3, ballControl: 3, vision: 2, shortPassing: 2, positioning: 2, dribbling: 2, anticipation: 2, acceleration: 1, creativity: 2, longShots: 1, strength: 1, weakFoot: 1 },
    RW: { dribbling: 4, acceleration: 3, sprintSpeed: 3, crossing: 2, finishing: 2, ballControl: 3, agility: 2, vision: 1, shortPassing: 2, firstTouch: 2, creativity: 2, weakFoot: 1, longShots: 1 },
    CAM: { vision: 4, shortPassing: 4, creativity: 3, ballControl: 3, dribbling: 2, firstTouch: 3, decisions: 2, longShots: 2, finishing: 2, composure: 2, agility: 1 },
    CM: { shortPassing: 4, longPassing: 2, vision: 3, decisions: 3, ballControl: 2, stamina: 2, workRate: 2, tackling: 1, positioning: 1, firstTouch: 2, composure: 2, interceptions: 1 },
    CDM: { interceptions: 4, tackling: 3, positioning: 3, shortPassing: 3, strength: 2, stamina: 2, decisions: 2, marking: 2, defAwareness: 2, longPassing: 1, aggression: 1, concentration: 1 },
    RM: { crossing: 3, stamina: 3, sprintSpeed: 2, acceleration: 2, dribbling: 2, shortPassing: 3, workRate: 2, ballControl: 2, vision: 1, tackling: 1 },
    CB: { marking: 4, tackling: 4, defAwareness: 4, strength: 3, jumping: 3, interceptions: 3, positioning: 2, composure: 1, concentration: 2, shortPassing: 1, aggression: 1 },
    RB: { tackling: 3, sprintSpeed: 3, acceleration: 2, stamina: 3, crossing: 2, marking: 2, defAwareness: 3, interceptions: 2, shortPassing: 2, workRate: 1 },
    RWB: { stamina: 4, sprintSpeed: 3, crossing: 3, tackling: 2, acceleration: 2, dribbling: 1, workRate: 2, defAwareness: 2, shortPassing: 2 },
    GK: { gkDiving: 4, gkHandling: 3, gkReflexes: 4, gkPositioning: 4, gkOneOnOnes: 2, gkKicking: 1, composure: 1, concentration: 1, jumping: 1 },
  };
  POS_WEIGHTS.LW = POS_WEIGHTS.RW; POS_WEIGHTS.LM = POS_WEIGHTS.RM; POS_WEIGHTS.LB = POS_WEIGHTS.RB; POS_WEIGHTS.LWB = POS_WEIGHTS.RWB;

  // Fictional brands, by category: name, base value factor, image they care about.
  const BRANDS = [
    { name: 'Strydon', cat: 'Sportswear', base: 1.0, care: 'performance' }, { name: 'Vantor', cat: 'Sportswear', base: 1.1, care: 'fame' },
    { name: 'Kairo Athletic', cat: 'Sportswear', base: 0.7, care: 'youth' }, { name: 'Talon', cat: 'Boots', base: 0.9, care: 'performance' },
    { name: 'Velo Footwear', cat: 'Boots', base: 0.8, care: 'flair' }, { name: 'Arrowsole', cat: 'Boots', base: 0.6, care: 'youth' },
    { name: 'Haldmann', cat: 'Watches', base: 1.2, care: 'clean' }, { name: 'Corvane', cat: 'Watches', base: 0.9, care: 'fame' },
    { name: 'Montari', cat: 'Cars', base: 1.3, care: 'fame' }, { name: 'Vesper Motors', cat: 'Cars', base: 1.0, care: 'clean' },
    { name: 'Lumio', cat: 'Tech', base: 1.0, care: 'social' }, { name: 'Nexa Mobile', cat: 'Tech', base: 0.8, care: 'social' },
    { name: 'Pulsewave Audio', cat: 'Tech', base: 0.6, care: 'flair' }, { name: 'Maison Ardent', cat: 'Fashion', base: 1.1, care: 'style' },
    { name: 'Coastline Fragrance', cat: 'Lifestyle', base: 0.7, care: 'style' }, { name: 'Fuel+', cat: 'Drinks', base: 0.6, care: 'youth' },
    { name: 'Gridline Gaming', cat: 'Gaming', base: 0.5, care: 'social' }, { name: 'Mirana Hotels', cat: 'Travel', base: 0.8, care: 'clean' },
    { name: 'Northvault Bank', cat: 'Finance', base: 0.9, care: 'clean' }, { name: 'Peakform Nutrition', cat: 'Health', base: 0.5, care: 'performance' },
  ];

  // Media outlets and their journalists. reliability 0..1: how often their rumours prove true.
  const OUTLETS = [
    { id: 'ledger', name: 'The Sports Ledger', kind: 'Broadsheet', rel: 0.85 },
    { id: 'touch', name: 'The Daily Touchline', kind: 'Tabloid', rel: 0.45 },
    { id: 'goalmouth', name: 'Goalmouth Transfers', kind: 'Transfer desk', rel: 0.7 },
    { id: 'pitchside', name: 'Pitchside TV', kind: 'Broadcaster', rel: 0.8 },
    { id: 'tactics', name: 'The Tactics Board', kind: 'Analysis', rel: 0.9 },
    { id: 'starwatch', name: 'Starwatch', kind: 'Celebrity gossip', rel: 0.35 },
    { id: 'wire', name: 'Global Football Wire', kind: 'Agency', rel: 0.9 },
    { id: 'clubtv', name: 'Club Media', kind: 'Official', rel: 1.0 },
    { id: 'dugout', name: 'Inside the Dugout', kind: 'Podcast', rel: 0.6 },
  ];
  const JOURNALISTS = [
    { name: 'Marta Kessler', outlet: 'goalmouth', beat: 'transfer', tone: 'fair' },
    { name: 'Danny Royce', outlet: 'touch', beat: 'transfer', tone: 'sensational' },
    { name: 'Priya Lal', outlet: 'ledger', beat: 'match', tone: 'fair' },
    { name: 'Hugo Barrault', outlet: 'tactics', beat: 'analyst', tone: 'fair' },
    { name: 'Gary Pembridge', outlet: 'pitchside', beat: 'pundit', tone: 'harsh' },
    { name: 'Lena Ostrova', outlet: 'pitchside', beat: 'pundit', tone: 'fair' },
    { name: 'Chloe Varga', outlet: 'starwatch', beat: 'gossip', tone: 'sensational' },
    { name: 'Rob Feeney', outlet: 'touch', beat: 'gossip', tone: 'harsh' },
    { name: 'Tomás Aguirre', outlet: 'wire', beat: 'international', tone: 'fair' },
    { name: 'Sophie Hale', outlet: 'clubtv', beat: 'club', tone: 'friendly' },
    { name: 'Ade Okonjo', outlet: 'dugout', beat: 'pundit', tone: 'sensational' },
    { name: 'Ingrid Moe', outlet: 'ledger', beat: 'analyst', tone: 'fair' },
    { name: 'Felipe Andrade', outlet: 'goalmouth', beat: 'transfer', tone: 'fair' },
    { name: 'Nina Castell', outlet: 'wire', beat: 'match', tone: 'fair' },
  ];

  const PLATFORMS = [
    { id: 'snapgram', name: 'Snapgram', kind: 'Photos', like: 'photo', share: 0.45 },
    { id: 'cliptok', name: 'ClipTok', kind: 'Short video', like: 'video', share: 0.25 },
    { id: 'chirp', name: 'Chirp', kind: 'Posts & statements', like: 'statement', share: 0.15 },
    { id: 'streamtube', name: 'StreamTube', kind: 'Long video', like: 'vlog', share: 0.1 },
    { id: 'flashchat', name: 'Flashchat', kind: 'Stories', like: 'story', share: 0.05 },
  ];

  // Comment parts: thousands of combinations from opener x body x closer, by mood.
  const COMMENTS = {
    praise: { o: ['What a player.','Unreal.','Different class.','Big game player.','I said it from day one.','Respect.','Pure quality.','Goosebumps.','Clinical.','Simply elite.','Football heritage.','Can\u2019t take my eyes off this.'],
      b: ['{first} carried us today','{first} is the best thing at {club} right now','that touch from {first} was criminal','give {first} a new contract NOW','{first} plays like he\u2019s been there ten years','nobody in this league is stopping {first}','{first} for the national team, no debate','my season ticket is paid for by {first} alone','{first} silenced every doubter','the way {first} reads the game','{first} is levels above','we\u2019ve found a gem in {first}'],
      c: ['','','#{tag}','Keep going!','Legend in the making.','Proud of you.','This is the way.','On to the next one.','Frame it.','No notes.'] },
    criticism: { o: ['Honestly?','Not good enough.','Hate to say it.','Come on.','Embarrassing.','Wake up.','Disappointing.','Be serious.','Again?','Every week the same.'],
      b: ['{first} went missing when it mattered','{first} needs to drop to the bench','that wasn\u2019t a {club} performance','{first} looked half asleep','overrated, I\u2019ve said it before','{first} is coasting','the hype around {first} is wild','{first} cost us points today','focus on football, not posting','the manager has to sort {first} out'],
      c: ['','','Do better.','Fix it.','Sort it out.','#{tag}','Next week or never.','Fans deserve more.'] },
    troll: { o: ['LOL.','Cry more.','Funniest thing I\u2019ve seen.','Imagine.','Haha.','Bless.','Mate.','Oh dear.'],
      b: ['{rival} fans are loving this','{first} couldn\u2019t start for {rival}','another bottle job from {club}','{first} to the bench, final answer','who rated {first} again?','{club} are a library with a shop','that post aged badly','see you in the derby, {first}'],
      c: ['','\u2014 {rival} till I die','#{tag}','Ratio.','Screenshot this.'] },
    lifestyle: { o: ['The drip.','Living right.','Goals.','Clean.','Main character energy.','Okay then.','Who\u2019s the photographer?'],
      b: ['{first} knows how to live','{first} enjoying the life he earned','the fit is unreal','can I come next time {first}?','{first} is a whole brand now','that view though'],
      c: ['','Deserved.','Enjoy it.','#{tag}'] },
    lifestyleBad: { o: ['Priorities.','Interesting timing.','Hmm.','Right.','Shame.'],
      b: ['{first} out partying while we lose','maybe train instead of posting {first}','fans pay for tickets and this is the focus?','{first} lives like a superstar, plays like a sub','the manager is watching this, {first}'],
      c: ['','Not a good look.','Sort it out.','#{tag}'] },
    transfer: { o: ['So it\u2019s true?','Here we go?','Interesting.','No way.','Please no.','Sign him.','If this happens\u2026'],
      b: ['{first} to a bigger club soon','{first} stay at {club}, we need you','the agent is already talking','{first} has outgrown {club}','{first} owes {club} nothing','{first} is worth double what they\u2019re offering'],
      c: ['','#{tag}','Watch this space.','Get it done.'] },
    support: { o: ['Stand with you.','Ignore the noise.','We see you.','Head up.','Stay strong.','Love you mate.'],
      b: ['{first} has always been class','the media will move on','fans know the real {first}','{first} owes nobody an explanation','{first} bounce back like always'],
      c: ['','#{tag}','One club, one family.'] },
    angry: { o: ['Unacceptable.','Disgraceful.','Unbelievable.','Shocking.','Seriously?'],
      b: ['{first} needs to apologise','{first} has let {club} down','this is why {club} can\u2019t win anything','{first} thinks he\u2019s bigger than the club','{first} should be fined','{first} will never be forgiven for this'],
      c: ['','#{tag}','Out.','Done with him.'] },
  };
  const HANDLE_A = ['ultra','goal','pitch','terrace','north','south','east','west','true','real','only','proper','loyal','golden','blue','red','green','white','black','box','offside','away','home','tiki','route1','ballwatch','scout','tactics','matchday','stats'];
  const HANDLE_B = ['_fan','_boy','_girl','_hq','_talk','_daily','zone','_lad','_view','_takes','_corner','_army','_tv','_pod','_diary','_central','_gossip','_lens','_nerd','_kid'];
  const CREATORS = ['TacticsCam','xG Philosopher','The Fourth Official','Bench Report','Long Ball Larry','Pitch Notes','Overload Weekly','Inverted FB','Second Ball','Half-Space Hub'];
  const CELEBS = [
    { name: 'Ayla Monroe', role: 'Pop star' }, { name: 'Dev Sandhu', role: 'Rapper' }, { name: 'Camille Fontaine', role: 'Fashion model' },
    { name: 'Rico Delgado', role: 'Film actor' }, { name: 'Jess Park', role: 'TV presenter' }, { name: 'Marcus Vale', role: 'Boxer' },
    { name: 'Nadia Rousseau', role: 'Tennis champion' }, { name: 'Leo Brandt', role: 'DJ' }, { name: 'Imani Cole', role: 'Influencer' },
    { name: 'Oscar Lindqvist', role: 'F1 driver' }, { name: 'Sara Okoye', role: 'Singer-songwriter' }, { name: 'Tyrone Banks', role: 'Comedian' },
  ];
  const VENUES = {
    restaurant: ['Ardent Grill','Sorrel & Salt','Osteria Luna','The Copper Room','Kaiyo Sushi','Nine Elms Kitchen','Casa Marisol','The Gilded Fork'],
    event: ['a film premiere','a fashion week show','a charity gala','a music awards night','a boxing title fight','a product launch party','a rooftop album launch','an art auction'],
    nightlife: ['Velvet Club','Halo Lounge','The Vault','Neon Garden','Club Meridian'],
    holiday: ['Dubai','Ibiza','the Maldives','Miami','Mykonos','Bali','Los Angeles','Marbella','home with family'],
  };
  const SHOP = [
    // cat, name, price, upkeep per month, fame, style, notes
    { id: 'car1', cat: 'Cars', name: 'Vesper Motors GT hatch', price: 42000, upkeep: 400, fame: 0.5, happy: 2 },
    { id: 'car2', cat: 'Cars', name: 'Ostrand electric saloon', price: 95000, upkeep: 600, fame: 1, happy: 3 },
    { id: 'car3', cat: 'Cars', name: 'Montari Corsa V8 coupé', price: 240000, upkeep: 2200, fame: 3, happy: 5 },
    { id: 'car4', cat: 'Cars', name: 'Montari Imperatore hypercar', price: 2400000, upkeep: 12000, fame: 6, happy: 7 },
    { id: 'w1', cat: 'Watches', name: 'Corvane Diver steel', price: 7500, upkeep: 0, fame: 0.3, happy: 1 },
    { id: 'w2', cat: 'Watches', name: 'Haldmann Perpetual gold', price: 68000, upkeep: 0, fame: 1.5, happy: 2 },
    { id: 'w3', cat: 'Watches', name: 'Aurel & Fils Tourbillon', price: 450000, upkeep: 0, fame: 3, happy: 3 },
    { id: 'c1', cat: 'Clothing', name: 'Maison Ardent season wardrobe', price: 18000, upkeep: 0, fame: 0.8, happy: 2 },
    { id: 'c2', cat: 'Clothing', name: 'Couture tailoring set', price: 55000, upkeep: 0, fame: 1.5, happy: 2 },
    { id: 'p1', cat: 'Property', name: 'City apartment (2 bed)', price: 480000, upkeep: 1800, fame: 0.5, happy: 4, home: 2 },
    { id: 'p2', cat: 'Property', name: 'Suburban family house', price: 1200000, upkeep: 3500, fame: 1, happy: 6, home: 3 },
    { id: 'p3', cat: 'Property', name: 'Gated mansion with pool', price: 6500000, upkeep: 14000, fame: 3, happy: 8, home: 4 },
    { id: 'p4', cat: 'Property', name: 'Beachfront villa abroad', price: 3800000, upkeep: 9000, fame: 2.5, happy: 6, home: 0 },
    { id: 'p5', cat: 'Property', name: 'Penthouse with skyline view', price: 9000000, upkeep: 22000, fame: 4, happy: 8, home: 5 },
  ];
  const STAFF = [
    { id: 'trainer', name: 'Personal trainer', wage: 3500, desc: '+20% attribute growth from training; slightly lower injury risk' },
    { id: 'chef', name: 'Private chef', wage: 2800, desc: 'Faster fatigue recovery; better natural fitness over time' },
    { id: 'security', name: 'Security team', wage: 5200, desc: 'Paparazzi far less likely to catch you; safer public outings' },
    { id: 'pa', name: 'Personal assistant', wage: 2400, desc: 'Sponsor obligations handled; +10% sponsor offers' },
    { id: 'media', name: 'Media advisor', wage: 4200, desc: 'Controversy responses land better; softer headlines' },
    { id: 'psych', name: 'Performance psychologist', wage: 3000, desc: 'Confidence recovers faster after bad games; composure growth' },
  ];
  const INVESTMENTS = [
    { id: 'index', name: 'Global index fund', mean: 0.006, vol: 0.03, desc: 'Steady long-term growth' },
    { id: 'bonds', name: 'Government bonds', mean: 0.003, vol: 0.005, desc: 'Low risk, low return' },
    { id: 'realestate', name: 'Real-estate fund', mean: 0.005, vol: 0.02, desc: 'Property-backed, moderate swings' },
    { id: 'tech', name: 'Speculative tech stocks', mean: 0.008, vol: 0.09, desc: 'High risk, high reward' },
    { id: 'crypto', name: 'Digital tokens', mean: 0.006, vol: 0.2, desc: 'Wild swings; can crash' },
  ];
  const BUSINESSES = [
    { id: 'restaurant', name: 'Restaurant', cost: 650000, desc: 'Steady income if well run; fame brings diners' },
    { id: 'fashion', name: 'Clothing label', cost: 900000, desc: 'Big upside with fame, flops without it' },
    { id: 'academy', name: 'Youth football academy', cost: 400000, desc: 'Modest income; reputation and community boost' },
    { id: 'gym', name: 'Gym chain franchise', cost: 1100000, desc: 'Solid if the brand is strong' },
    { id: 'esports', name: 'Esports team', cost: 750000, desc: 'Volatile; social following matters' },
  ];
  const CHARITIES = ['Children\u2019s hospital appeal','Grassroots pitches fund','Homeless shelter drive','Mental health in sport campaign','Hometown food bank'];

  return { NAMES, FNAMES, NATIONS, CONT_NAMES, LEAGUES, LEAGUE_ORDER, NAT_OF_LEAGUE, BLOCKED, OWNERS, STYLES, FORMATIONS, STYLE_FORM, MANAGER_TYPES, PERSONALITIES,
    POSITIONS, POS_GROUP, POS_NEAR, PLAY_STYLES, ATTRS, ATTR_LABEL, POS_WEIGHTS, BRANDS, OUTLETS, JOURNALISTS, PLATFORMS, COMMENTS,
    HANDLE_A, HANDLE_B, CREATORS, CELEBS, VENUES, SHOP, STAFF, INVESTMENTS, BUSINESSES, CHARITIES };
})();
