/* ============================================================
   REFUGIO 111 — Los estudios y cómo se llaman
   Cada estudio tiene un solo nombre en toda la web, lo ponga como lo ponga la ficha del juego:
   «Valve», «Valve Corporation» y «Valve Software» son Valve. No se toca lo guardado; se une al leerlo.
   · NOMBRES: los que ya conocemos, con su dirección en el Archivo. Uno que esté aquí nunca se une a otro.
   · ALIAS: los que no se parecen a su nombre bueno (Digital Illusions CE es DICE). Para unir dos a mano, se añade aquí.
   · Lo demás sale solo: se quitan Inc., Ltd., Corporation… y Games, Studios, Software… si lo que queda es un único estudio conocido.
   ============================================================ */
window.GT = window.GT || {};

window.GT.Estudios = (function () {
  var NOMBRES = {
    '11-bit-studios': '11 Bit Studios', '22cans': '22Cans', '24-entertainment-lin-an': '24 Entertainment Lin\'an', '2k': '2K', '4a-games': '4A Games', 'ace-team': 'ACE Team',
    'activision': 'Activision', 'adhoc-studio': 'AdHoc Studio', 'aggro-crab': 'Aggro Crab', 'ahr-ech': 'Ahr Ech', 'all-possible-futures': 'All Possible Futures', 'amanita-design': 'Amanita Design',
    'angel-matrix': 'Angel Matrix', 'annapurna-interactive': 'Annapurna Interactive', 'arcanaut-studios': 'Arcanaut Studios', 'archetype-entertainment': 'Archetype Entertainment', 'arkane-studios': 'Arkane Studios', 'arrowhead-game-studios': 'Arrowhead Game Studios',
    'asobo-studio': 'Asobo Studio', 'atari': 'Atari', 'atlantis-studio': 'Atlantis Studio', 'atlus': 'Atlus', 'avalanche-software': 'Avalanche Software', 'avalanche-studios': 'Avalanche Studios',
    'bad-vices-games': 'Bad Vices Games', 'balloon-studios': 'Balloon Studios', 'bandai-namco': 'Bandai Namco', 'beartwigs': 'Beartwigs', 'beethoven-and-dinosaur': 'Beethoven and Dinosaur', 'bend-studio': 'Bend Studio',
    'bethesda': 'Bethesda', 'bethesda-softworks': 'Bethesda Softworks', 'bioware': 'BioWare', 'bitmap-bureau': 'Bitmap Bureau', 'blind-squirrel-games': 'Blind Squirrel Games', 'blizzard-entertainment': 'Blizzard Entertainment',
    'bloober-team': 'Bloober Team', 'bloom-gloom-games': 'Bloom & Gloom Games', 'bluepoint-games': 'Bluepoint Games', 'bluetwelve-studio': 'BlueTwelve Studio', 'blukulele': 'Blukulélé', 'brilliant-game-studios': 'Brilliant Game Studios',
    'broken-bird-games': 'Broken Bird Games', 'btf': 'btf', 'bun-muen': 'Bun Muen', 'bungie': 'Bungie', 'bureau-81': 'Bureau 81', 'capcom': 'Capcom',
    'catchweight-studio': 'Catchweight Studio', 'cd-projekt': 'CD Projekt', 'ci-games-se': 'CI Games SE', 'cing': 'Cing', 'coal-supper': 'Coal Supper', 'coffee-stain-studios': 'Coffee Stain Studios',
    'cold-symmetry': 'Cold Symmetry', 'coldblood-inc': 'Coldblood Inc.', 'color-gray-games': 'Color Gray Games', 'compulsion-games': 'Compulsion Games', 'concernedape': 'ConcernedApe', 'core-design': 'Core Design',
    'crinkle-cut-games': 'Crinkle Cut Games', 'critical-hit-games': 'Critical Hit Games', 'critical-reflex': 'CRITICAL REFLEX', 'crystal-dynamics': 'Crystal Dynamics', 'cyberconnect2': 'CyberConnect2', 'cybernetic-walrus': 'Cybernetic Walrus',
    'cyberwave': 'Cyberwave', 'day-4-night': 'Day 4 Night', 'deck-nine-games': 'Deck Nine Games', 'deconstructeam': 'Deconstructeam', 'dice': 'DICE', 'dodge-roll': 'Dodge Roll',
    'dogubomb': 'Dogubomb', 'don-t-nod': 'Don’t Nod', 'dotemu': 'Dotemu', 'double-fine': 'Double Fine', 'douze-dixiemes': 'Douze Dixiêmes', 'dual-effect': 'Dual Effect',
    'duck-reaction': 'Duck Reaction', 'e-line-media': 'E-Line Media', 'ea': 'EA', 'ea-sports': 'EA Sports', 'eagleeye-games': 'EagleEye Games', 'eastshade-studios': 'Eastshade Studios',
    'edmund-mcmillen': 'Edmund McMillen', 'eidos-montreal': 'Eidos Montreal', 'embark-studios': 'Embark Studios', 'ember-lab': 'Ember Lab', 'emeteria': 'Emeteria', 'emotion-spark-studio': 'Emotion Spark Studio',
    'enix': 'Enix', 'enjoy-studio-s-a': 'Enjoy Studio S.A', 'epic-games': 'Epic Games', 'eremite-games': 'Eremite Games', 'evil-empire': 'Evil Empire', 'evil-raptor': 'Evil Raptor',
    'evr-studio': 'EVR Studio', 'far-out-games-studio': 'Far Out Games Studio', 'feel-free-games': 'Feel Free Games', 'firaxis-games': 'Firaxis Games', 'firesprite': 'Firesprite', 'flying-wild-hog': 'Flying Wild Hog',
    'free-lives': 'Free Lives', 'frictional-games': 'Frictional Games', 'friday-sundae': 'Friday Sundae', 'from-software': 'From Software', 'frontiers-development': 'Frontier Developments', 'fumi-games': 'Fumi Games',
    'fuse-games': 'Fuse Games', 'galactic-cafe': 'Galactic Cafe', 'game-freak': 'Game Freak', 'game-science': 'Game Science', 'gearbox-software': 'Gearbox Software', 'gendesign': 'genDESIGN',
    'geometric-interactive': 'Geometric Interactive', 'ghost-story-games': 'Ghost Story Games', 'giant-squid': 'Giant Squid', 'graceful-decay': 'Graceful Decay', 'grinding-gear-games': 'Grinding Gear Games', 'gsc-game-world': 'GSC Game World',
    'guerrilla-games': 'Guerrilla Games', 'gunfire-games': 'Gunfire Games', 'hal-laboratory': 'HAL Laboratory', 'hangar-13': 'Hangar 13', 'happy-broccoli-games': 'Happy Broccoli Games', 'hazelight-studios': 'Hazelight Studios',
    'hello-games': 'Hello Games', 'hi-rez-studios': 'Hi-Rez Studios', 'hinterland-studio-inc': 'Hinterland Studio Inc.', 'hotta-studio': 'Hotta Studio', 'house-house': 'House House', 'housemarque': 'Housemarque',
    'hypergryph': 'Hypergryph', 'id-software': 'id Software', 'infinity-ward': 'Infinity Ward', 'insomniac-games': 'Insomniac Games', 'invoke-studios': 'Invoke Studios', 'inxile-entertainment': 'InXile Entertainment',
    'io-interactive': 'IO Interactive', 'ion-storm': 'Ion Storm', 'ion-storm-austin': 'Ion Storm Austin', 'ironwood-studios': 'Ironwood Studios', 'jo-mei-games': 'Jo-Mei Games', 'joker-studio': 'Joker Studio',
    'jumpship': 'Jumpship', 'kenny-sun': 'Kenny Sun', 'kojima-productions': 'Kojima Productions', 'konami': 'Konami', 'konami-computer-entertainment-japan': 'Konami Computer Entertainment Japan', 'kong-orange': 'Kong Orange',
    'larian-studios': 'Larian Studios', 'last-sentinel': 'Last Sentinel', 'leenzee': 'Leenzee', 'lifeline-games': 'Lifeline Games', 'light-brick-a-s': 'Light Brick A/S', 'little-sewing-machine': 'Little Sewing Machine',
    'lka': 'LKA', 'localthunk': 'LocalThunk', 'looking-glass-studios': 'Looking Glass Studios', 'lucas-pope': 'Lucas Pope', 'lucasarts': 'LucasArts', 'lucasfilm-games': 'Lucasfilm Games',
    'lunar-software': 'Lunar Software', 'machine-head-works': 'Machine Head Works', 'machinegames': 'MachineGames', 'massive-entertainment': 'Massive Entertainment', 'massive-monster': 'Massive Monster', 'matt-makes-games': 'Matt Makes Games',
    'max-inferno': 'Max Inferno', 'maxis': 'Maxis', 'meadowflower': 'Meadowflower', 'media-molecule': 'Media Molecule', 'mediatonic': 'Mediatonic', 'mega-crit': 'Mega Crit',
    'mercurysteam': 'MercurySteam', 'microprose': 'MicroProse', 'mihoyo': 'miHoYo', 'milestone': 'Milestone', 'mintrocket': 'MINTROCKET', 'mobius-digital': 'Mobius Digital',
    'mojang': 'Mojang', 'mojiken': 'Mojiken', 'monolith-productions': 'Monolith Productions', 'moon-studios': 'Moon Studios', 'moonloop-games': 'Moonloop Games', 'motion-twin': 'Motion Twin',
    'mundfish': 'Mundfish', 'nagoshi-studio': 'Nagoshi Studio', 'namco': 'Namco', 'naughty-dog': 'Naughty Dog', 'neobards-entertainment': 'NeoBards Entertainment', 'neople': 'Neople',
    'netease-games': 'NetEase Games', 'ninja-theory': 'Ninja Theory', 'nintendo': 'Nintendo', 'nomada-studio': 'Nomada Studio', 'nuggets-entertainment': 'NUGGETS ENTERTAINMENT', 'obscure-tales': 'Obscure Tales',
    'obsidian-entertainment': 'Obsidian Entertainment', 'odd-bug-studio': 'Odd Bug Studio', 'odd-men-in-studios': 'Odd Men In Studios', 'one-more-level': 'One More Level', 'open-roads-team': 'Open Roads Team', 'other-ocean-interactive': 'Other Ocean Interactive',
    'out-of-the-blue-games': 'Out of the Blue Games', 'owlcat-games': 'Owlcat Games', 'panic': 'Panic', 'paper-cult': 'Paper Cult', 'paralives-studio': 'Paralives Studio', 'patattie-games': 'Patattie Games',
    'pearl-abyss': 'Pearl Abyss', 'perfect-garbage': 'Perfect Garbage', 'pixel-chest': 'Pixel Chest', 'platinumgames': 'PlatinumGames', 'playdead': 'Playdead', 'playground-games': 'Playground Games',
    'playside-studios-ltd': 'Playside Studios Ltd', 'powerhoof': 'Powerhoof', 'primal-game-studio': 'Primal Game Studio', 'psyonix': 'Psyonix', 'pugstorm': 'Pugstorm', 'quantic-dream': 'Quantic Dream',
    'raccoon-logic-studios-inc': 'Raccoon Logic Studios Inc', 'radical-entertainment': 'Radical Entertainment', 'rare': 'Rare', 'rat-monthly': 'Rat Monthly', 'raw-fury': 'Raw Fury', 'raw-power-games': 'Raw Power Games',
    'ready-at-dawn-studios': 'Ready at Dawn Studios', 'rebel-wolves': 'Rebel Wolves', 'rebellion-developments': 'Rebellion Developments', 'red-barrels': 'Red Barrels', 'red-candle-games': 'Red Candle Games', 'redbeet-interactive': 'Redbeet Interactive',
    'redemption-road-games': 'Redemption Road Games', 'remedy': 'Remedy', 'rene-rother': 'René Rother', 'respawn-entertainment': 'Respawn Entertainment', 'retro-studios': 'Retro Studios', 'riot-games': 'Riot Games',
    'river-end-games': 'River End Games', 'rockstar-games': 'Rockstar Games', 'rockstar-north': 'Rockstar North', 'rocksteady-studios': 'Rocksteady Studios', 'rogue-factor': 'Rogue Factor', 'round8-studio': 'Round8 Studio',
    'ryseup-studios': 'RyseUp Studios', 'ryu-ga-gotoku-studio': 'Ryu Ga Gotoku Studio', 's-game': 'S-Game', 'saber-interactive': 'Saber Interactive', 'sabotage-studio': 'Sabotage Studio', 'sad-cat-studios': 'Sad Cat Studios',
    'saibot-studios': 'Saibot Studios', 'sam-c': 'Sam C', 'sand-door-studio': 'Sand Door Studio', 'sandfall-interactive': 'Sandfall Interactive', 'santa-monica-studio': 'Santa Monica Studio', 'scavengers-studio': 'Scavengers Studio',
    'section-9-interactive': 'Section 9 Interactive', 'sega': 'SEGA', 'sega-am2': 'SEGA AM2', 'sfb-games': 'SFB Games', 'shapefarm': 'Shapefarm', 'she-was-such-a-good-horse': 'She Was Such A Good Horse',
    'shift-up': 'Shift Up', 'shiro-games': 'Shiro Games', 'sie-japan-studio': 'SIE Japan Studio', 'simogo': 'Simogo', 'slavic-magic': 'Slavic Magic', 'sledgehammer-games': 'Sledgehammer Games',
    'sloclap': 'Sloclap', 'slow-bros': 'Slow Bros', 'snk': 'SNK', 'spicy-horse': 'Spicy Horse', 'squanch-games': 'Squanch Games', 'square': 'Square',
    'square-enix': 'Square Enix', 'starward-industries': 'Starward Industries', 'stoic-studio': 'Stoic Studio', 'strange-scaffold': 'Strange Scaffold', 'striking-distance-studios': 'Striking Distance Studios', 'studio-abattoir': 'Studio Abattoir',
    'studio-mdhr': 'Studio MDHR', 'studio-noori': 'Studio Noori', 'studio-supersoft': 'Studio Supersoft', 'studio-wildcard': 'Studio Wildcard', 'sucker-punch': 'Sucker Punch', 'sumo-digital': 'Sumo Digital',
    'supergiant-games': 'Supergiant Games', 'supermassive-games': 'Supermassive Games', 'surgent-studios': 'Surgent Studios', 'tactical-adventures': 'Tactical Adventures', 'taito': 'Taito', 'tandemi': 'Tandemi',
    'tango-gameworks': 'Tango Gameworks', 'tarsier-studios': 'Tarsier Studios', 'team-asobi': 'Team Asobi', 'team-cherry': 'Team Cherry', 'team-clout': 'Team Clout', 'team-ico': 'Team Ico',
    'team-jade': 'Team Jade', 'team-ninja': 'Team Ninja', 'team-silent': 'Team Silent', 'team17-digital': 'Team17 Digital', 'techland': 'Techland', 'telltale-games': 'Telltale Games',
    'thatgamecompany': 'Thatgamecompany', 'the-astronauts': 'The Astronauts', 'the-chinese-room': 'The Chinese Room', 'the-coalition': 'The Coalition', 'the-creative-assembly': 'The Creative Assembly', 'the-game-bakers': 'The Game Bakers',
    'the-game-kitchen': 'The Game Kitchen', 'the-gentlebros': 'The Gentlebros', 'thekla-inc': 'Thekla Inc', 'thunder-lotus-games': 'Thunder Lotus Games', 'tipsworks-studio': 'TipsWorks Studio', 'tobspr-games': 'tobspr Games',
    'tomorrowhead-studio': 'TomorrowHead Studio', 'treyarch': 'Treyarch', 'trioskaz': 'Trioskaz', 'triple-espresso': 'Triple Espresso', 'tt-games': 'TT Games', 'tvgs': 'TVGS',
    'ubisoft': 'Ubisoft', 'ultizerogames': 'UltiZeroGames', 'undead-labs': 'Undead Labs', 'undercoders': 'Undercoders', 'unknown-worlds-entertainment': 'Unknown Worlds Entertainment', 'unseen': 'UNSEEN',
    'uppercut-games': 'Uppercut Games', 'valve': 'Valve', 'vermila-studios': 'Vermila Studios', 'vertpaint-studios': 'Vertpaint Studios', 'visceral-games': 'Visceral Games', 'warhorse-studios': 'Warhorse Studios',
    'warner-bros': 'Warner Bros', 'weappy-studio': 'Weappy Studio', 'westwood-studios': 'Westwood Studios', 'windflower-interactive': 'WindFlower Interactive', 'wrong-organ': 'Wrong Organ', 'wych-elm': 'Wych Elm',
    'xlgames': 'XLGAMES', 'yacht-club-games': 'Yacht Club Games', 'za-um': 'ZA / UM', 'zdt-studio': 'ZDT Studio', 'zoink-games': 'Zoink Games'
  };
  var ALIAS = { 'monolith': 'monolith-productions', 'fromsoftware': 'from-software', 'mojang-studios': 'mojang', 'rockstar': 'rockstar-games', 'rockstar-north': 'rockstar-games', 'creative-assembly': 'the-creative-assembly', 'remedy-entertainment': 'remedy',
    'sucker-punch-productions': 'sucker-punch', 'dontnod': 'don-t-nod', 'dontnod-entertainment': 'don-t-nod', 'cd-projekt-red': 'cd-projekt', 'frontier-developments': 'frontiers-development', 'frontiers-developments': 'frontiers-development', 'electronic-arts': 'ea', 'telltale': 'telltale-games',
    'sony-santa-monica': 'santa-monica-studio', 'sie-santa-monica-studio': 'santa-monica-studio', 'bethesda': 'bethesda-softworks', 'bethesda-game-studios': 'bethesda-softworks', 'hazelight': 'hazelight-studios', 'larian': 'larian-studios', 'guerrilla': 'guerrilla-games', 'arkane': 'arkane-studios', 'double-fine-productions': 'double-fine',
    'digital-illusions-ce': 'dice', 'digital-illusions': 'dice', 'ea-redwood-shores': 'visceral-games', 'namco-bandai': 'bandai-namco', 'namco-bandai-games': 'bandai-namco', 'sony-japan-studio': 'sie-japan-studio', 'japan-studio': 'sie-japan-studio', 'scej': 'sie-japan-studio', 'lucasarts-entertainment-company': 'lucasarts', 'square-enix-creative-business-unit-iii': 'square-enix', 'the-creative-assembly-sofia': 'the-creative-assembly', 'creative-assembly-sofia': 'the-creative-assembly', 'rgg-studio': 'ryu-ga-gotoku-studio', 'bluetwelve': 'bluetwelve-studio', 'hoyoverse': 'mihoyo', 'avalanche-studios-group': 'avalanche-studios' };
  var LEGAL = /-(co-ltd|pty-ltd|inc|incorporated|ltd|limited|llc|corporation|corp|gmbh|plc|s-a|s-l|a-s|ab|oy)$/;
  var COLA = /-(studios?|games?|entertainment|software|interactive|productions?|digital|developments?)$/;
  // los equipos internos van a la sala de su casa, como ya hacíais con Ubisoft o Rockstar
  var CASAS = [[/^ubisoft-/, 'ubisoft'], [/^nintendo-(ead|epd|spd|r-d)/, 'nintendo'], [/^capcom-(production|development|division)/, 'capcom'], [/^square-enix-(business|creative)/, 'square-enix'], [/^rockstar-/, 'rockstar-games'], [/^bioware-/, 'bioware']];
  var raices = {}, hecho = {};

  function llano(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function raiz(s) { var a; s = s.replace(/^the-/, ''); do { a = s; s = s.replace(LEGAL, '').replace(COLA, ''); } while (s !== a); return s; }
  Object.keys(NOMBRES).forEach(function (k) { var r = raiz(k); (raices[r] = raices[r] || []).push(k); });

  function conocido(s) {
    if (ALIAS.hasOwnProperty(s)) return ALIAS[s];
    if (NOMBRES.hasOwnProperty(s)) return s;
    for (var i = 0; i < CASAS.length; i++) if (CASAS[i][0].test(s)) return CASAS[i][1];
    var r = raiz(s), l = raices.hasOwnProperty(r) ? raices[r] : [];
    // uno de los dos tiene que ser el nombre pelado: «Hazelight» y «Hazelight Studios» sí; «Avalanche Software» y «Avalanche Studios» no
    return l.length === 1 && (s.replace(/^the-/, '') === r || l[0].replace(/^the-/, '').replace(LEGAL, '') === r) ? l[0] : '';
  }
  function busca(s) {
    var c = conocido(s), p = s.replace(LEGAL, ''), sin = s.replace(/^(sony-interactive-entertainment|sony-computer-entertainment|sony|sie|sce|ea)-/, '');
    return c || (p !== s && conocido(p)) || (sin !== s && conocido(sin)) || p;
  }
  function slug(t) { var s = llano(t); return hecho.hasOwnProperty(s) ? hecho[s] : (hecho[s] = busca(s)); }
  function nombre(t) { t = String(t || '').trim(); var k = slug(t); return NOMBRES.hasOwnProperty(k) ? NOMBRES[k] : t; }
  function lista(texto) {
    var out = [], ya = {};
    String(texto || '').split(/\s*(?:,(?!\s*(?:inc|ltd|limited|llc|co|corp|s\.a)\b)|;|\s\/\s(?!UM\b))\s*/i).forEach(function (s) { var k = slug(s); if (s.trim() && !ya[k]) { ya[k] = 1; out.push(nombre(s)); } });
    return out;
  }
  function de(g) { return lista(g.desarrollador); }
  // al guardar un juego: el nombre bueno; y si el estudio es nuevo pero ya lo tenéis escrito de otra forma, esa
  function limpio(texto) {
    var B = window.GT.Biblioteca, mios = {};
    if (B) B.getAll().forEach(function (g) { de(g).forEach(function (n) { var r = raiz(llano(n)); (mios[r] = mios[r] || {})[slug(n)] = n; }); });
    return lista(texto).map(function (n) {
      var s = slug(n), r = raiz(llano(n)), m = mios.hasOwnProperty(r) ? mios[r] : {}, ks = Object.keys(m);
      if (NOMBRES.hasOwnProperty(s) || ks.length !== 1) return n;
      return ks[0] === s || s === r || ks[0] === r ? m[ks[0]] : n;
    }).join(', ');
  }

  function dibujo(i) { var d = window.GT_LOGOS.d[i]; return '<svg viewBox="' + d[0] + '" fill="currentColor" aria-hidden="true">' + d[1] + '</svg>'; }
  function logo(nombre) { // '' si todavía no lo tenemos
    var L = window.GT_LOGOS, s = slug(nombre); if (!L) return '';
    return L.img[s] ? '<img src="' + L.img[s] + '" alt="">' : L.est[s] != null ? dibujo(L.est[s]) : '';
  }
  function plataforma(p) { var L = window.GT_LOGOS; return L && L.pla[p] != null ? dibujo(L.pla[p]) : ''; }
  return { de: de, slug: slug, llano: llano, nombre: nombre, limpio: limpio, logo: logo, plataforma: plataforma };
})();
