// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Real football: real players placed in the real clubs (squads written from memory of the 2025/26
// season; summer 2026 moves are not known, and a squad is topped up with generated players where it
// is thin), the career so far of today's biggest names, the legends of the game for the history and
// GOAT tables, each club's real all-time top scorer, and the real records you can chase. Career
// figures are approximate. Everything is local data: nothing is fetched.
'use strict';

const REAL_SQUADS = window.REAL_SQUADS = window.REAL_SQUADS || {};

const Real = (() => {
  /** "Name/POS/age/NAT/rating" rows. A name starting with "=" is kept whole as the surname (Vinícius Júnior). */
  function parse(str) {
    return str.split(',').map(s => s.trim()).filter(Boolean).map(s => {
      const [nm, pos, age, nat, ovr] = s.split('/').map(x => x.trim());
      let fn = '', ln = nm;
      if (nm[0] === '=') ln = nm.slice(1);
      else if (nm.includes(' ')) { const i = nm.indexOf(' '); fn = nm.slice(0, i); ln = nm.slice(i + 1); }
      return { fn, ln, name: nm.replace(/^=/, ''), pos, age: +age, nat, ovr: +ovr };
    });
  }
  function squad(country, clubName) { const L = REAL_SQUADS[country]; return L && L[clubName] ? parse(L[clubName]) : null; }

  // Careers before 2026 of today's biggest names, so the GOAT table and the records start from the truth.
  // a apps, g goals, caps, ig international goals, clg Champions League goals; hon: trophies by kind; aw: individual awards.
  const PRE = {
    'Lionel Messi': { nat: 'ARG', a: 1120, g: 890, as: 390, caps: 196, ig: 115, clg: 129, peak: 94, hon: { league: 13, cup: 9, CC: 4, intl: 3, super: 10 }, aw: { 'Golden Ball': 2, "Ballon d'Or": 8, 'European Golden Shoe': 6, "The Best FIFA Men's Player": 3, 'FIFPRO World 11': 17 } },
    'Cristiano Ronaldo': { a: 1290, g: 960, as: 255, caps: 225, ig: 143, clg: 140, peak: 94, hon: { league: 7, cup: 6, CC: 5, intl: 3, super: 6 }, aw: { "Ballon d'Or": 5, 'European Golden Shoe': 4, "The Best FIFA Men's Player": 2, 'FIFPRO World 11': 15 } },
    'Robert Lewandowski': { a: 950, g: 690, as: 160, caps: 158, ig: 85, clg: 105, peak: 92, hon: { league: 13, cup: 5, CC: 1, super: 6 }, aw: { 'European Golden Shoe': 2, "The Best FIFA Men's Player": 2, 'FIFPRO World 11': 5 } },
    'Luka Modrić': { a: 930, g: 105, as: 170, caps: 190, ig: 28, clg: 8, peak: 91, hon: { league: 8, cup: 7, CC: 6, super: 9 }, aw: { 'Golden Ball': 1, "Ballon d'Or": 1, "The Best FIFA Men's Player": 1, 'FIFPRO World 11': 6 } },
    'Karim Benzema': { a: 900, g: 470, as: 190, caps: 97, ig: 37, clg: 90, peak: 91, hon: { league: 9, cup: 6, CC: 5, super: 8, intl: 1 }, aw: { "Ballon d'Or": 1, 'FIFPRO World 11': 2 } },
    'Luis Suárez': { nat: 'URU', a: 990, g: 570, as: 290, caps: 143, ig: 69, clg: 30, peak: 92, hon: { league: 9, cup: 7, CC: 1, intl: 1, super: 4 }, aw: { 'European Golden Shoe': 2, 'FIFPRO World 11': 3 } },
    'Neymar': { a: 720, g: 450, as: 280, caps: 128, ig: 79, clg: 43, peak: 92, hon: { league: 8, cup: 5, CC: 1, super: 4 }, aw: { 'FIFPRO World 11': 3 } },
    'Thomas Müller': { a: 1020, g: 290, as: 300, caps: 131, ig: 45, clg: 57, peak: 88, hon: { league: 13, cup: 6, CC: 2, intl: 1, super: 8 }, aw: {} },
    'Manuel Neuer': { a: 880, g: 0, as: 2, caps: 124, ig: 0, clg: 0, peak: 92, hon: { league: 13, cup: 6, CC: 2, intl: 1, super: 7 }, aw: { 'The Best FIFA Goalkeeper': 1, 'FIFPRO World 11': 5 } },
    'Harry Kane': { a: 680, g: 470, as: 120, caps: 112, ig: 78, clg: 45, peak: 91, hon: { league: 1, super: 1 }, aw: { 'European Golden Shoe': 2, 'Golden Boot': 5 } },
    'Mohamed Salah': { a: 790, g: 400, as: 180, caps: 110, ig: 61, clg: 50, peak: 91, hon: { league: 2, cup: 2, CC: 1 }, aw: { 'Golden Boot': 4, 'FIFPRO World 11': 2, 'Player of the Season': 2 } },
    'Kevin De Bruyne': { a: 780, g: 170, as: 290, caps: 108, ig: 30, clg: 20, peak: 92, hon: { league: 6, cup: 6, CC: 1, super: 4 }, aw: { 'FIFPRO World 11': 6, 'Player of the Season': 2 } },
    'Kylian Mbappé': { a: 470, g: 380, as: 120, caps: 94, ig: 55, clg: 60, peak: 92, hon: { league: 7, cup: 4, intl: 1, super: 3 }, aw: { 'European Golden Shoe': 1, 'FIFPRO World 11': 5, 'Kopa Trophy': 1, 'Golden Boy': 1 } },
    'Erling Haaland': { a: 330, g: 290, as: 60, caps: 48, ig: 55, clg: 50, peak: 91, hon: { league: 5, cup: 3, CC: 1, super: 2 }, aw: { 'European Golden Shoe': 1, 'Golden Boot': 2, 'Golden Boy': 1, 'Gerd Müller Trophy': 1 } },
    'Virgil van Dijk': { a: 650, g: 60, as: 25, caps: 85, ig: 10, clg: 5, peak: 91, hon: { league: 4, cup: 3, CC: 1 }, aw: { 'FIFPRO World 11': 3, 'Player of the Season': 2 } },
    'Alisson Becker': { a: 520, g: 1, as: 3, caps: 72, ig: 0, peak: 90, hon: { league: 2, cup: 2, CC: 1, intl: 1 }, aw: { 'Yashin Trophy': 1, 'The Best FIFA Goalkeeper': 1 } },
    'Thibaut Courtois': { a: 680, g: 0, as: 1, caps: 105, ig: 0, peak: 91, hon: { league: 6, cup: 3, CC: 2, super: 4 }, aw: { 'Yashin Trophy': 1, 'The Best FIFA Goalkeeper': 1 } },
    'Antoine Griezmann': { a: 800, g: 300, as: 140, caps: 137, ig: 44, clg: 25, peak: 89, hon: { league: 1, cup: 2, intl: 1, cont: 1 }, aw: {} },
    'Ángel Di María': { a: 860, g: 200, as: 280, caps: 145, ig: 31, clg: 30, peak: 88, hon: { league: 7, cup: 8, CC: 1, intl: 3 }, aw: {} },
    'Vinícius Júnior': { a: 360, g: 120, as: 85, caps: 45, ig: 7, clg: 25, peak: 91, hon: { league: 3, cup: 1, CC: 2, super: 3 }, aw: { "The Best FIFA Men's Player": 1, 'FIFPRO World 11': 2 } },
    'Jude Bellingham': { a: 320, g: 85, as: 55, caps: 45, ig: 6, clg: 15, peak: 90, hon: { league: 1, cup: 1, CC: 1 }, aw: { 'Kopa Trophy': 1, 'Golden Boy': 1 } },
    'Rodri': { a: 520, g: 50, as: 50, caps: 60, ig: 4, peak: 92, hon: { league: 4, cup: 2, CC: 1, intl: 1 }, aw: { "Ballon d'Or": 1, 'FIFPRO World 11': 2 } },
    'Ousmane Dembélé': { a: 430, g: 130, as: 110, caps: 55, ig: 6, clg: 20, peak: 91, hon: { league: 7, cup: 4, CC: 1, intl: 1 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } },
    'Lamine Yamal': { a: 130, g: 35, as: 45, caps: 22, ig: 6, clg: 6, peak: 89, hon: { league: 2, cup: 1, intl: 1 }, aw: { 'Kopa Trophy': 2, 'Golden Boy': 1 } },
    'Joshua Kimmich': { a: 560, g: 45, as: 130, caps: 105, ig: 8, clg: 6, peak: 89, hon: { league: 10, cup: 2, CC: 1 }, aw: {} },
    'Nicolás Otamendi': { a: 700, g: 45, as: 15, caps: 125, ig: 7, peak: 85, hon: { league: 8, cup: 4, intl: 3 }, aw: {} },
    'Sergio Busquets': { a: 900, g: 20, as: 60, caps: 143, ig: 2, peak: 89, hon: { league: 9, cup: 7, CC: 3, intl: 2 }, aw: {} },
  };

  // The legends: retired greats with their careers (approximate) for the history, GOAT and generation tables.
  const LEGENDS = [
    ['Pelé', 'BRA', 'ST', 1940, { a: 830, g: 760, caps: 92, ig: 77, peak: 98, seasons: 17, hon: { league: 10, cont: 2, intl: 3 }, aw: { 'FIFA Player of the Century': 1, 'Golden Ball': 1 } }],
    ['Diego Maradona', 'ARG', 'CAM', 1960, { a: 590, g: 310, caps: 91, ig: 34, peak: 98, seasons: 12, hon: { league: 3, cup: 2, cont: 1, intl: 1 }, aw: { 'FIFA Player of the Century': 1, 'Golden Ball': 1 } }],
    ['Johan Cruyff', 'NED', 'CAM', 1947, { a: 720, g: 420, caps: 48, ig: 33, clg: 22, peak: 97, seasons: 15, hon: { league: 10, cup: 6, CC: 3 }, aw: { "Ballon d'Or": 3, 'Golden Ball': 1 } }],
    ['Alfredo Di Stéfano', 'ESP', 'ST', 1926, { a: 680, g: 510, caps: 37, ig: 29, clg: 49, peak: 97, seasons: 15, hon: { league: 13, cup: 2, CC: 5 }, aw: { "Ballon d'Or": 2, "Super Ballon d'Or": 1 } }],
    ['Franz Beckenbauer', 'GER', 'CB', 1945, { a: 750, g: 105, caps: 103, ig: 14, peak: 96, seasons: 16, hon: { league: 5, cup: 4, CC: 3, intl: 2 }, aw: { "Ballon d'Or": 2 } }],
    ['Ferenc Puskás', 'HUN', 'ST', 1927, { a: 620, g: 610, caps: 89, ig: 84, clg: 35, peak: 96, seasons: 17, hon: { league: 10, cup: 1, CC: 3 }, aw: { 'Golden Ball': 1, 'FIFA Puskás Award': 0 } }],
    ['Eusébio', 'POR', 'ST', 1942, { a: 640, g: 560, caps: 64, ig: 41, clg: 46, peak: 95, seasons: 15, hon: { league: 11, cup: 5, CC: 1 }, aw: { "Ballon d'Or": 1, 'European Golden Shoe': 2 } }],
    ['Gerd Müller', 'GER', 'ST', 1945, { a: 700, g: 650, caps: 62, ig: 68, clg: 34, peak: 95, seasons: 15, hon: { league: 4, cup: 4, CC: 3, intl: 2 }, aw: { "Ballon d'Or": 1, 'European Golden Shoe': 2 } }],
    ['Michel Platini', 'FRA', 'CAM', 1955, { a: 600, g: 310, caps: 72, ig: 41, peak: 96, seasons: 13, hon: { league: 3, cup: 2, CC: 1, intl: 1 }, aw: { "Ballon d'Or": 3 } }],
    ['Marco van Basten', 'NED', 'ST', 1964, { a: 380, g: 280, caps: 58, ig: 24, peak: 96, seasons: 10, hon: { league: 7, cup: 3, CC: 2, intl: 1 }, aw: { "Ballon d'Or": 3, 'European Golden Shoe': 1 } }],
    ['Zinedine Zidane', 'FRA', 'CAM', 1972, { a: 690, g: 125, caps: 108, ig: 31, peak: 96, seasons: 15, hon: { league: 3, cup: 1, CC: 1, intl: 2 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 3, 'Golden Ball': 1 } }],
    ['Ronaldo Nazário', 'BRA', 'ST', 1976, { a: 520, g: 350, caps: 98, ig: 62, peak: 97, seasons: 13, hon: { league: 2, cup: 3, intl: 4, cont: 1 }, aw: { "Ballon d'Or": 2, "The Best FIFA Men's Player": 3, 'European Golden Shoe': 1, 'Golden Ball': 1 } }],
    ['Ronaldinho', 'BRA', 'CAM', 1980, { a: 580, g: 230, caps: 97, ig: 33, peak: 95, seasons: 11, hon: { league: 3, CC: 1, intl: 2, cont: 1 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 2 } }],
    ['Thierry Henry', 'FRA', 'ST', 1977, { a: 790, g: 360, caps: 123, ig: 51, clg: 50, peak: 94, seasons: 15, hon: { league: 5, cup: 4, CC: 1, intl: 2 }, aw: { 'European Golden Shoe': 2, 'Golden Boot': 4 } }],
    ['Paolo Maldini', 'ITA', 'LB', 1968, { a: 900, g: 33, caps: 126, ig: 7, peak: 94, seasons: 24, hon: { league: 7, cup: 1, CC: 5, super: 5 }, aw: {} }],
    ['Franco Baresi', 'ITA', 'CB', 1960, { a: 720, g: 30, caps: 81, ig: 1, peak: 94, seasons: 19, hon: { league: 6, CC: 3, super: 4, intl: 1 }, aw: {} }],
    ['Bobby Charlton', 'ENG', 'CAM', 1937, { a: 760, g: 250, caps: 106, ig: 49, peak: 94, seasons: 17, hon: { league: 3, cup: 1, CC: 1, intl: 1 }, aw: { "Ballon d'Or": 1 } }],
    ['George Best', 'NIR', 'RW', 1946, { a: 470, g: 180, caps: 37, ig: 9, peak: 95, seasons: 10, hon: { league: 2, CC: 1 }, aw: { "Ballon d'Or": 1 } }],
    ['Lev Yashin', 'RUS', 'GK', 1929, { a: 330, g: 0, caps: 74, ig: 0, peak: 95, seasons: 20, hon: { league: 5, cup: 3, intl: 1 }, aw: { "Ballon d'Or": 1 } }],
    ['Garrincha', 'BRA', 'RW', 1933, { a: 400, g: 130, caps: 50, ig: 12, peak: 95, seasons: 10, hon: { league: 3, intl: 2 }, aw: { 'Golden Ball': 1 } }],
    ['Xavi', 'ESP', 'CM', 1980, { a: 870, g: 85, caps: 133, ig: 13, peak: 94, seasons: 17, hon: { league: 9, cup: 3, CC: 4, intl: 3 }, aw: { 'FIFPRO World 11': 6 } }],
    ['Andrés Iniesta', 'ESP', 'CM', 1984, { a: 880, g: 80, caps: 131, ig: 14, peak: 94, seasons: 18, hon: { league: 10, cup: 7, CC: 4, intl: 3 }, aw: { 'FIFPRO World 11': 9 } }],
    ['Iker Casillas', 'ESP', 'GK', 1981, { a: 880, g: 0, caps: 167, ig: 0, peak: 93, seasons: 19, hon: { league: 7, cup: 3, CC: 3, intl: 3 }, aw: { 'FIFPRO World 11': 5 } }],
    ['Gianluigi Buffon', 'ITA', 'GK', 1978, { a: 1150, g: 0, caps: 176, ig: 0, peak: 93, seasons: 26, hon: { league: 11, cup: 6, intl: 1, cont: 1 }, aw: { 'FIFPRO World 11': 3 } }],
    ['Andrea Pirlo', 'ITA', 'CDM', 1979, { a: 760, g: 75, caps: 116, ig: 13, peak: 92, seasons: 17, hon: { league: 6, cup: 2, CC: 2, intl: 1 }, aw: {} }],
    ['Kaká', 'BRA', 'CAM', 1982, { a: 610, g: 200, caps: 92, ig: 29, peak: 94, seasons: 13, hon: { league: 3, cup: 1, CC: 1, intl: 2 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } }],
    ['Roberto Baggio', 'ITA', 'CAM', 1967, { a: 640, g: 320, caps: 56, ig: 27, peak: 94, seasons: 21, hon: { league: 2, cup: 1, cont: 1 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } }],
    ['Ryan Giggs', 'WAL', 'LW', 1973, { a: 960, g: 170, caps: 64, ig: 12, clg: 29, peak: 90, seasons: 24, hon: { league: 13, cup: 8, CC: 2 }, aw: {} }],
    ['Alan Shearer', 'ENG', 'ST', 1970, { a: 730, g: 420, caps: 63, ig: 30, peak: 92, seasons: 18, hon: { league: 1 }, aw: { 'Golden Boot': 3 } }],
    ['Wayne Rooney', 'ENG', 'ST', 1985, { a: 870, g: 370, caps: 120, ig: 53, clg: 30, peak: 91, seasons: 18, hon: { league: 5, cup: 4, CC: 1, cont: 1 }, aw: {} }],
    ['Zlatan Ibrahimović', 'SWE', 'ST', 1981, { a: 990, g: 570, caps: 122, ig: 62, clg: 48, peak: 92, seasons: 24, hon: { league: 12, cup: 3, cont: 1 }, aw: { 'FIFPRO World 11': 3 } }],
    ['Samuel Eto\u2019o', 'CMR', 'ST', 1981, { a: 750, g: 360, caps: 118, ig: 56, peak: 92, seasons: 18, hon: { league: 4, cup: 4, CC: 3, intl: 2 }, aw: {} }],
    ['Didier Drogba', 'CIV', 'ST', 1978, { a: 680, g: 300, caps: 105, ig: 65, peak: 90, seasons: 17, hon: { league: 5, cup: 4, CC: 1 }, aw: { 'Golden Boot': 2 } }],
    ['Steven Gerrard', 'ENG', 'CM', 1980, { a: 750, g: 190, caps: 114, ig: 21, peak: 91, seasons: 17, hon: { cup: 5, CC: 1, cont: 1 }, aw: {} }],
    ['Frank Lampard', 'ENG', 'CM', 1978, { a: 900, g: 270, caps: 106, ig: 29, peak: 91, seasons: 20, hon: { league: 3, cup: 6, CC: 1, cont: 1 }, aw: {} }],
    ['Luís Figo', 'POR', 'RW', 1972, { a: 820, g: 130, caps: 127, ig: 32, peak: 93, seasons: 18, hon: { league: 8, cup: 5, CC: 1 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } }],
    ['Toni Kroos', 'GER', 'CM', 1990, { a: 750, g: 70, caps: 114, ig: 17, peak: 93, seasons: 16, hon: { league: 7, cup: 4, CC: 6, intl: 1 }, aw: { 'FIFPRO World 11': 4 } }],
    ['Lothar Matthäus', 'GER', 'CM', 1961, { a: 780, g: 200, caps: 150, ig: 23, peak: 94, seasons: 20, hon: { league: 8, cup: 3, cont: 2, intl: 2 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } }],
    ['Romário', 'BRA', 'ST', 1966, { a: 720, g: 550, caps: 70, ig: 55, peak: 94, seasons: 20, hon: { league: 6, intl: 2 }, aw: { "The Best FIFA Men's Player": 1, 'Golden Ball': 1 } }],
    ['Fabio Cannavaro', 'ITA', 'CB', 1973, { a: 750, g: 15, caps: 136, ig: 2, peak: 92, seasons: 19, hon: { league: 2, cup: 2, intl: 1, cont: 1 }, aw: { "Ballon d'Or": 1, "The Best FIFA Men's Player": 1 } }],
    ['Sergio Ramos', 'ESP', 'CB', 1986, { a: 950, g: 135, caps: 180, ig: 23, peak: 92, seasons: 21, hon: { league: 7, cup: 5, CC: 4, intl: 3 }, aw: { 'FIFPRO World 11': 11 } }],
  ];

  // Real club records: each club's all-time leading scorer in all competitions (approximate).
  const CLUB_TOP = {
    'Arsenal': ['Thierry Henry', 228], 'Manchester United': ['Wayne Rooney', 253], 'Liverpool': ['Ian Rush', 346], 'Chelsea': ['Frank Lampard', 211],
    'Manchester City': ['Sergio Agüero', 260], 'Tottenham Hotspur': ['Harry Kane', 280], 'Newcastle United': ['Alan Shearer', 206], 'Everton': ['Dixie Dean', 383],
    'Aston Villa': ['Billy Walker', 244], 'West Ham United': ['Vic Watson', 326], 'Real Madrid': ['Cristiano Ronaldo', 450], 'FC Barcelona': ['Lionel Messi', 672],
    'Atlético Madrid': ['Antoine Griezmann', 200], 'Athletic Club': ['Aritz Aduriz', 172], 'Sevilla FC': ['Juan Arza', 207], 'Valencia CF': ['Mundo', 267],
    'FC Bayern München': ['Gerd Müller', 566], 'Borussia Dortmund': ['Adi Preißler', 177], 'Juventus': ['Alessandro Del Piero', 290], 'AC Milan': ['Gunnar Nordahl', 221],
    'Inter': ['Giuseppe Meazza', 284], 'AS Roma': ['Francesco Totti', 307], 'SSC Napoli': ['Dries Mertens', 148], 'SS Lazio': ['Ciro Immobile', 207],
    'Paris Saint-Germain': ['Kylian Mbappé', 256], 'Olympique de Marseille': ['Jean-Pierre Papin', 186], 'SL Benfica': ['Eusébio', 473], 'FC Porto': ['Fernando Gomes', 355],
    'Sporting CP': ['Fernando Peyroteo', 544], 'AFC Ajax': ['Piet van Reenen', 273], 'PSV': ['Willy van der Kuijlen', 308], 'Feyenoord': ['Coen Moulijn', 0],
    'Santos FC': ['Pelé', 643], 'CR Flamengo': ['Zico', 508], 'Boca Juniors': ['Martín Palermo', 236], 'River Plate': ['Ángel Labruna', 293], 'Inter Miami CF': ['Lionel Messi', 70],
  };
  delete CLUB_TOP.Feyenoord;

  // Real single-season league scoring records (top divisions).
  const LEAGUE_SEASON = {
    ENG1: ['Erling Haaland', 36, 2022], ESP1: ['Lionel Messi', 50, 2011], GER1: ['Robert Lewandowski', 41, 2020], ITA1: ['Ciro Immobile', 36, 2019],
    FRA1: ['Josip Skoblar', 44, 1970], POR1: ['Héctor Yazalde', 46, 1973], NED1: ['Coen Dillen', 43, 1956], KSA1: ['Cristiano Ronaldo', 35, 2023],
    USA1: ['Carlos Vela', 34, 2019], BRA1: ['Washington', 34, 2004],
  };
  // Real all-time top-division scoring records.
  const LEAGUE_ALLTIME = {
    ENG: ['Alan Shearer', 260], ESP: ['Lionel Messi', 474], GER: ['Gerd Müller', 365], ITA: ['Silvio Piola', 274], FRA: ['Delio Onnis', 299],
    NED: ['Willy van der Kuijlen', 311], POR: ['Fernando Peyroteo', 331], USA: ['Chris Wondolowski', 171],
  };
  const LEAGUE_TITLES = { ENG: ['Ryan Giggs', 13, 'Premier League'] };

  /** Legends as GOAT-table profiles, shaped like Legacy.profile. */
  function legendProfiles() {
    return LEGENDS.map(([name, nat, pos, born, d], i) => {
      const hon = [], aw = [];
      Object.entries(d.hon || {}).forEach(([kind, n]) => { for (let k = 0; k < n; k++) hon.push({ season: 0, name: kind, kind }); });
      Object.entries(d.aw || {}).forEach(([nm, n]) => { for (let k = 0; k < n; k++) aw.push({ season: 0, name: nm }); });
      const seasons = []; for (let k = 0; k < (d.seasons || 12); k++) seasons.push({ season: 0, a: 35, r: k < (d.seasons || 12) * 0.6 ? 7.4 : 7.0, tier: 1 });
      return { _prof: true, id: 'L' + i, legend: true, user: false, name, pos, nat, born, apps: d.a, g: d.g, as: d.as || Math.round(d.g * 0.4), caps: d.caps, ig: d.ig, clg: d.clg || 0, hon, aw, ranks: [], seasons, peak: d.peak, ret: true, records: 0 };
    });
  }
  /** Give a real star the career he had before 2026. */
  function seedCareer(p) {
    const d = PRE[(p.fn ? p.fn + ' ' : '') + p.ln]; if (!d || (d.nat && d.nat !== p.nat)) return;
    p.t = { a: d.a, g: d.g, as: d.as || 0 }; p.caps = d.caps || 0; p.ig = d.ig || 0; p.clg = d.clg || 0; p.peak = d.peak || Math.round(p.ca);
    const KIND = { league: 'League title', cup: 'Domestic cup', CC: 'Champions League', cont: 'Other continental trophy', intl: 'International tournament', super: 'Super cup' };
    p.hon = []; Object.entries(d.hon || {}).forEach(([kind, n]) => { for (let k = 0; k < n; k++) p.hon.push({ season: 0, name: KIND[kind] || kind, kind, club: '' }); });
    p.aw = []; Object.entries(d.aw || {}).forEach(([nm, n]) => { for (let k = 0; k < n; k++) p.aw.push({ season: 0, name: nm }); });
    p.pre = { a: d.a, g: d.g, as: d.as || 0 };
    // seasons at the top level before 2026, so consistency and longevity count
    p.sh = []; const n = Math.min(18, Math.max(2, Math.round(d.a / 45)));
    for (let k = n; k >= 1; k--) p.sh.push([S.season - k, '', 40, Math.round(d.g / n), Math.round((d.as || 0) / n), k <= n * 0.7 ? 74 : 70, 0, 1, 1]);
  }

  return { parse, squad, PRE, LEGENDS, CLUB_TOP, LEAGUE_SEASON, LEAGUE_ALLTIME, LEAGUE_TITLES, legendProfiles, seedCareer };
})();

// -------------------------------------------------------------------------------------------------
// Records: the real records you can chase. You are told when one comes into sight and when it falls.
const Records = (() => {
  const { clamp } = Core;
  const fl = () => { const u = S.user; u.flags.rc = u.flags.rc || {}; return u.flags.rc; };
  const cnt = () => { const u = S.user; u.flags.rcount = u.flags.rcount || { lg: {}, wc: 0, year: {} }; return u.flags.rcount; };
  const best = (f) => { let b = null; Object.values(S.players).forEach(p => { const v = f(p); if (v > 0 && (!b || v > b.n)) b = { name: (p.fn ? p.fn + ' ' : '') + p.ln, n: v, id: p.id }; }); return b; };

  /** Every record, its holder and your number. Some holders are alive in this world and can extend their mark. */
  function list() {
    const u = S.user, c = u.career, k = cnt(), y = Core.dateOf(S.day).y;
    const lgId = u.club && S.clubs[u.club] ? S.clubs[u.club].lg : null, lg = lgId && S.leagues[lgId];
    const out = [];
    const aw = n => c.awards.filter(a => a.name === n).length, tro = f => c.trophies.filter(f).length;
    if (lg && lg.tier === 1 && Real.LEAGUE_SEASON[lgId]) { const [h, n, sy] = Real.LEAGUE_SEASON[lgId]; const r = S.records.lgSeason[lgId]; out.push({ id: 'ls' + lgId + S.season, label: `Most goals in a ${lg.name} season`, holder: r ? r.name : h, n: r ? r.n : n, mine: (u.season.comps[lgId] || {}).goals || 0, season: true, when: r ? Core.seasonLabel(r.season) : Core.seasonLabel(sy) }); }
    Object.entries(Real.LEAGUE_ALLTIME).forEach(([cc, [h, n]]) => { const mine = k.lg[cc] || 0; if (mine > 0) out.push({ id: 'la' + cc, label: `Most ${Data.LEAGUES[cc].top} goals ever`, holder: h, n, mine }); });
    const ig = best(p => p.ig); if (ig) out.push({ id: 'ig', label: 'Most international goals', holder: ig.name, n: ig.n, mine: u.intlGoals || 0, live: true });
    const caps = best(p => p.caps); if (caps) out.push({ id: 'caps', label: 'Most international caps', holder: caps.name, n: caps.n, mine: u.intlCaps || 0, live: true });
    const cg = best(p => p.t.g); if (cg) out.push({ id: 'cg', label: 'Most career goals', holder: cg.name, n: cg.n, mine: c.goals, live: true });
    const clg = best(p => (p.clg || 0) + ((p.cg && p.cg.CC) || 0)); out.push({ id: 'clg', label: 'Most Champions League goals', holder: clg ? clg.name : 'Cristiano Ronaldo', n: clg ? clg.n : 140, mine: (u.seasons || []).reduce((t, x) => t + (x.clg || 0), 0) + ((u.season.comps.CC || {}).goals || 0) });
    out.push({ id: 'cls' + S.season, label: 'Most Champions League goals in a season', holder: 'Cristiano Ronaldo (2013/14)', n: 17, mine: (u.season.comps.CC || {}).goals || 0, season: true });
    out.push({ id: 'wc', label: 'Most World Cup goals', holder: 'Miroslav Klose', n: 16, mine: k.wc });
    out.push({ id: 'year' + y, label: 'Most goals in a calendar year', holder: 'Lionel Messi (2012)', n: 91, mine: k.year[y] || 0, season: true });
    out.push({ id: 'bdo', label: "Most Ballon d'Or wins", holder: 'Lionel Messi', n: 8, mine: aw("Ballon d'Or") });
    out.push({ id: 'shoe', label: 'Most European Golden Shoes', holder: 'Lionel Messi', n: 6, mine: aw('European Golden Shoe') });
    out.push({ id: 'ucl', label: 'Most Champions League titles', holder: 'Paco Gento, Luka Modrić and others', n: 6, mine: tro(t => t.kind === 'CC') });
    out.push({ id: 'wct', label: 'Most World Cup titles', holder: 'Pelé', n: 3, mine: tro(t => t.name === 'FIFA World Cup') });
    out.push({ id: 'pl', label: 'Most Premier League titles', holder: 'Ryan Giggs', n: 13, mine: tro(t => t.name === 'Premier League') });
    const cl = u.club && S.clubs[u.club];
    if (cl && cl.legend) { const forClub = u.history.filter(h => h.clubId === cl.id).reduce((s, h) => s + h.goals, 0) + (u.clubGoals || 0); out.push({ id: 'club' + cl.id, label: `${cl.name}\u2019s all-time top scorer`, holder: cl.legend.name, n: cl.legend.g, mine: forClub, club: 1 }); }
    return out;
  }
  /** How close counts as "in sight": a few goals for a season record, a few per cent for a career one. */
  const gap = r => r.season ? Math.max(1, Math.round(r.n * 0.1)) : Math.max(1, Math.round(r.n * 0.05));

  /** After every match and award: warn when a record comes into sight, celebrate when you equal or break it. */
  function check() {
    const u = S.user; if (!u || !S.records) return;
    const f = fl(), D = S.day + 1;   // never 0, so a flag set on the first day still counts
    list().forEach(r => {
      if (!r.n || r.mine <= 0) return;
      // the club and league season records have their own announcements in Awards.milestones; here they only get the warning
      const own = r.club || /^ls/.test(r.id);
      if (own && r.holder === u.fn + ' ' + u.ln) return;
      if (r.mine > r.n && !f[r.id + ':b']) {
        f[r.id + ':b'] = D; f[r.id + ':e'] = f[r.id + ':e'] || D; f[r.id + ':n'] = f[r.id + ':n'] || D;
        if (own) return;
        S.records.broken.push({ season: S.season, text: `${r.label}: ${r.mine}, beating ${r.holder} (${r.n})` });
        u.fame = clamp(u.fame + (r.season ? 3 : 6), 0, 100);
        Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head: `RECORD: ${u.ln} breaks ${r.holder}\u2019s record`, body: `${r.label}: ${u.fn} ${u.ln} now has ${r.mine}. The record was ${r.n}, held by ${r.holder}.`, tags: ['user', 'milestone'] });
        Inbox.add({ from: 'Record broken', subj: `You broke a record: ${r.label}`, body: `${r.mine}. The old record was ${r.n}, held by ${r.holder}. Your name is in the history books.`, important: 1 });
        Social.addTrend('#' + u.ln.replace(/\W/g, '') + 'Record', 60);
      } else if (r.mine === r.n && !f[r.id + ':e']) {
        f[r.id + ':e'] = D; f[r.id + ':n'] = f[r.id + ':n'] || D;
        Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head: `${u.ln} equals ${r.holder}\u2019s record`, body: `${r.label}: ${r.n}. One more and it is his alone.`, tags: ['user', 'milestone'] });
        Inbox.add({ from: 'Records', subj: `You equalled a record: ${r.label}`, body: `${r.n}, level with ${r.holder}. One more breaks it.`, important: 1 });
      } else if (r.mine < r.n && r.n - r.mine <= gap(r) && !f[r.id + ':n']) {
        f[r.id + ':n'] = D;
        Inbox.add({ from: 'Records', subj: `Record in sight: ${r.label}`, body: `You have ${r.mine}. ${r.holder} holds the record with ${r.n}: ${r.n - r.mine} more to equal it, ${r.n - r.mine + 1} to break it.` });
        Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'ledger', head: `${u.ln} closes in on ${r.holder}\u2019s record`, body: `${r.label}: ${r.mine} of ${r.n}.`, tags: ['user'] });
      }
    });
  }
  /** Count what the records need after each of your matches. */
  function afterMatch(res, c) {
    const u = S.user, U = res.user; if (!U || !(U.mins > 0) || !c || c.kind === 'friendly' || c.kind === 'youth') return;
    const k = cnt(), y = Core.dateOf(S.day).y;
    k.year[y] = (k.year[y] || 0) + U.goals;
    Object.keys(k.year).forEach(x => { if (+x < y - 1) delete k.year[x]; });
    const lg = S.leagues[c.id]; if (lg && lg.tier === 1 && c.kind === 'league') k.lg[lg.country] = (k.lg[lg.country] || 0) + U.goals;
    if (c.tourn && /^WC/.test(c.id)) k.wc += U.goals;
    check();
  }

  /** The real record holders take their places: each league's season record and each real club's top scorer. */
  function ensure() {
    if (!S.records) return;
    Object.entries(Real.LEAGUE_SEASON).forEach(([lgId, [name, n, y]]) => {
      const r = S.records.lgSeason[lgId];
      if (S.leagues[lgId] && (!r || (r.name === 'A club legend' && !r.real))) S.records.lgSeason[lgId] = { n, name, season: y, real: 1 };
    });
    Object.values(S.clubs).forEach(c => { const t = c.real && Real.CLUB_TOP[c.name]; if (t && t[1] > 0 && !(c.legend && c.legend.real)) c.legend = { name: t[0], g: t[1], real: 1 }; });
  }
  return { list, check, afterMatch, ensure };
})();
