/* ============================================================
   REFUGIO 111 — Pasaportes: qué juegos hay en cada categoría
   Los nombres cortos son piezas del Archivo (wiki-data*.js): de ahí salen título, año y carátula.
   Para cambiar una categoría basta con cambiar su lista. Los que no están en el Archivo van en «extra».
   ============================================================ */
window.PASAPORTE = {
  // Los 100 juegos distintos mejor valorados de Metacritic, en su orden (lista leída el 31 de diciembre de 2026).
  // Cada juego cuenta una vez, en el puesto de su mejor versión. Fuera: los deportivos de cada año (NFL 2K, Madden…), las expansiones y los recopilatorios; de The Orange Box se queda Portal.
  historia: ('zelda-oot gta6 soulcalibur galaxy2 gta4 mario-galaxy gta5 botw tony-hawk3 perfect-dark ' +
    'rdr2 metroid-prime gta3 mario-odyssey halo hl2 bioshock goldeneye uncharted2 re4 ' +
    'baldurs3 portal tekken3 mass-effect2 fata-morgana elden-ring skyrim half-life totk wind-waker ' +
    'gran-turismo mgs2 baldurs2 san-andreas vice-city lbp halo2 gt3 majora zelda-lttp ' +
    'last-of-us twilight hades2 persona5 rdr portal2 astro-bot ff9 gow2018 tony-hawk4 ' +
    'dmc arkham-city chrono-cross gears oblivion civ2 quake metaphor cod4 bioshock-inf ' +
    'halo3 ninja-gaiden-xbox grim-fandango mgs jet-set-radio smb3 chaos-theory ragnarok code-veronica burnout3 ' +
    'diablo mgs3 mw2 mgs4 gow kotor civ4 vf4 mario64 brawl ' +
    'company-heroes gt2 tlou2 pandora-tomorrow chinatown-wars pacman-dx alyx divinity2 ut2004 braid ' +
    'gow2 mario3dworld starcraft2 ssx sf4 minecraft persona4 homeworld splinter-cell quake3').split(' '),

  // Lo mejor de cada era. Los años y el nombre de cada era son los de las salas del Archivo (wiki-data.js)
  eras: {
    1958: 'pong breakout',
    1978: 'space-invaders asteroids pacman missile-command donkey-kong galaga frogger pitfall dragons-lair mario-bros tetris duck-hunt',
    1985: 'smb ghosts-goblins zelda dragon-quest metroid castlevania arkanoid out-run final-fantasy metal-gear mega-man smb3 ninja-gaiden simcity prince mario-land',
    1990: 'smw monkey-island sonic sf2 civilization lemmings another-world zelda-lttp mario-kart mortal-kombat wolf3d alone-dark sonic2 streets-rage doom secret-mana dott super-metroid ff6 dkc',
    1995: 'chrono-trigger yoshi-island mario64 resident-evil tomb-raider pokemon crash diablo ff7 castlevania-sotn goldeneye fallout zelda-oot half-life mgs starcraft re2 baldurs aoe2 silent-hill',
    2000: 'sims diablo2 deus-ex majora gta3 halo ico sh2 mgs2 ffx melee metroid-prime wind-waker vice-city warcraft3 kotor hl2 wow san-andreas mgs3',
    2005: 're4 sotc gow oblivion bioshock portal cod4 mario-galaxy mass-effect gta4 demons-souls minecraft arkham uncharted2 mass-effect2 rdr dark-souls skyrim portal2 journey',
    2013: 'last-of-us gta5 mk8 witcher3 bloodborne undertale stardew uncharted4 inside botw nier hollow-knight persona5 mario-odyssey celeste gow2018 rdr2 sekiro disco-elysium outer-wilds',
    2020: 'animal-crossing hades tlou2 tsushima it-takes-two metroid-dread elden-ring ragnarok cyberpunk baldurs3 totk alan-wake2 astro-bot balatro metaphor wukong expedition33 silksong split-fiction hades2'
  },

  // Premio de cada categoría completada: ruta de la imagen (cuadrada, sin fondo). Mientras esté vacío sale un sello provisional.
  premios: { historia: '', 1958: '', 1978: '', 1985: '', 1990: '', 1995: '', 2000: '', 2005: '', 2013: '', 2020: '' },

  // Vale cualquier versión. Los remakes y remasters con el mismo nombre se encuentran solos; aquí, las que se llaman de otra manera
  versiones: {
    uncharted: ['Uncharted: The Nathan Drake Collection'], uncharted2: ['Uncharted: The Nathan Drake Collection'], uncharted4: ['Uncharted: Legacy of Thieves Collection'],
    'mass-effect': ['Mass Effect Legendary Edition'], 'mass-effect2': ['Mass Effect Legendary Edition'],
    halo: ['Halo: The Master Chief Collection', 'Halo: Campaign Evolved'], halo2: ['Halo: The Master Chief Collection'],
    mgs: ['Metal Gear Solid: Master Collection Vol. 1', 'Metal Gear Solid: The Twin Snakes'], mgs2: ['Metal Gear Solid: Master Collection Vol. 1', 'Metal Gear Solid HD Collection'], mgs3: ['Metal Gear Solid Delta: Snake Eater', 'Metal Gear Solid: Master Collection Vol. 1', 'Metal Gear Solid HD Collection'],
    gta3: ['Grand Theft Auto: The Trilogy - The Definitive Edition'], 'vice-city': ['Grand Theft Auto: The Trilogy - The Definitive Edition'], 'san-andreas': ['Grand Theft Auto: The Trilogy - The Definitive Edition'],
    crash: ['Crash Bandicoot N. Sane Trilogy'], ff7: ['Final Fantasy VII Remake', 'Final Fantasy VII Rebirth'], bioshock: ['BioShock: The Collection'], 'tomb-raider': ['Tomb Raider I-III Remastered', 'Tomb Raider: Anniversary'],
    'mario-galaxy': ['Super Mario Galaxy + Super Mario Galaxy 2', 'Super Mario 3D All-Stars'], mario64: ['Super Mario 64 DS', 'Super Mario 3D All-Stars'], smb: ['Super Mario Bros. Deluxe', 'Super Mario All-Stars'], smb3: ['Super Mario All-Stars'],
    galaxy2: ['Super Mario Galaxy + Super Mario Galaxy 2'], 'tony-hawk3': ['Tony Hawk’s Pro Skater 3 + 4'], 'tony-hawk4': ['Tony Hawk’s Pro Skater 3 + 4'], halo3: ['Halo: The Master Chief Collection'], 'perfect-dark': ['Rare Replay'],
    'ninja-gaiden-xbox': ['Ninja Gaiden: Master Collection'], 'arkham-city': ['Batman: Return to Arkham'], gow: ['God of War Collection'], gow2: ['God of War Collection'], sotc: ['The Ico & Shadow of the Colossus Collection'], ico: ['The Ico & Shadow of the Colossus Collection'],
    portal: ['The Orange Box', 'Portal: Companion Collection'], portal2: ['Portal: Companion Collection'], hl2: ['The Orange Box'], persona5: ['Persona 5 Royal'], mk8: ['Mario Kart 8 Deluxe'], persona4: ['Persona 4 Revival'], 'last-of-us': ['The Last of Us Part I', 'The Last of Us Parte I'],
    'zelda-oot': ['The Legend of Zelda: Ocarina of Time 3D'], majora: ['The Legend of Zelda: Majora’s Mask 3D'], 'zelda-lttp': ['The Legend of Zelda: A Link to the Past / Four Swords'], dmc: ['Devil May Cry HD Collection'], 'chrono-cross': ['Chrono Cross: The Radical Dreamers Edition'],
    'final-fantasy': ['Final Fantasy Pixel Remaster', 'Final Fantasy I'], ff6: ['Final Fantasy VI Pixel Remaster'], 'dragon-quest': ['Dragon Quest I & II HD-2D Remake'], diablo2: ['Diablo II: Resurrected'], sonic: ['Sonic Origins'], sonic2: ['Sonic Origins'],
    pokemon: ['Pokémon Rojo Fuego', 'Pokémon Let’s Go, Pikachu!', 'Pokémon Let’s Go, Eevee!', 'Pokémon FireRed', 'Pokémon LeafGreen'], arkham: ['Batman: Return to Arkham'], metroid: ['Metroid: Zero Mission'], 'metal-gear': ['Metal Gear Solid: Master Collection Vol. 1'], castlevania: ['Castlevania Anniversary Collection']
  },

  // Juegos que se llaman igual pero son otro: el año del que no vale
  tocayos: { gow: [2018], gow2018: [2005], doom: [2016], mw2: [2022], ssx: [2012], 'tomb-raider': [2013], 'mortal-kombat': [2011], simcity: [2013], sonic: [2006], prince: [2008], 'alone-dark': [2008], 'ninja-gaiden': [2004], 'ninja-gaiden-xbox': [1988] },

  // Los que no están en el Archivo. t: título · a: otros nombres · y: año · img: [carátula, imagen ancha] en IGDB
  extra: {
    soulcalibur: { t: 'SoulCalibur', y: 1998, img: ['co1x6g', 'ar10x7'] },
    galaxy2: { t: 'Super Mario Galaxy 2', y: 2010, img: ['co21tl', 'ar4rw'] },
    'tony-hawk3': { t: 'Tony Hawk’s Pro Skater 3', y: 2001, img: ['co6ss7', 'sckw2x'] },
    'perfect-dark': { t: 'Perfect Dark', y: 2000, img: ['co77xv', 'ar21zm'] },
    tekken3: { t: 'Tekken 3', y: 1997, img: ['co8d7q', 'scsslb'] },
    'fata-morgana': { t: 'The House in Fata Morgana', y: 2012, img: ['co23cn', 'ar65gf'] },
    baldurs2: { t: 'Baldur’s Gate II: Shadows of Amn', y: 2000, img: ['co71yr', 'yilgqbbkc4hdyzl2asmn'] },
    gt3: { t: 'Gran Turismo 3: A-Spec', y: 2001, img: ['co5xru', 'sc8joe'] },
    'tony-hawk4': { t: 'Tony Hawk’s Pro Skater 4', y: 2002, img: ['co48wx', 'ar63ax'] },
    'arkham-city': { t: 'Batman: Arkham City', a: ['Batman Arkham City'], y: 2011, img: ['co1voh', 'tq08bqaup1ehcsikmm0h'] },
    'chrono-cross': { t: 'Chrono Cross', y: 1999, img: ['co1oj7', 'ar4741'] },
    civ2: { t: 'Civilization II', a: ['Civilization II', 'Sid Meier’s Civilization II'], y: 1996, img: ['co6yhe', 'edrj2towdfvdt55qkgrv'] },
    halo3: { t: 'Halo 3', y: 2007, img: ['co1xhc', 'gbkhvfsgkpysj2yepuuq'] },
    'ninja-gaiden-xbox': { t: 'Ninja Gaiden', a: ['Ninja Gaiden Black', 'Ninja Gaiden Sigma'], y: 2004, img: ['co41ls', 'ar79b'] },
    'jet-set-radio': { t: 'Jet Set Radio', a: ['Jet Grind Radio'], y: 2000, img: ['cobxjl', 'sc12yjk'] },
    'chaos-theory': { t: 'Splinter Cell: Chaos Theory', a: ['Splinter Cell: Chaos Theory', 'Tom Clancy’s Splinter Cell: Chaos Theory'], y: 2005, img: ['co95rb', 'scg84x'] },
    'code-veronica': { t: 'Resident Evil Code: Veronica', a: ['Resident Evil Code: Veronica X', 'Resident Evil – Code: Veronica'], y: 2000, img: ['co2vzn', 'fkggyydebeejkyu5abc1'] },
    burnout3: { t: 'Burnout 3: Takedown', y: 2004, img: ['co1y53', 'ar694q'] },
    mw2: { t: 'Call of Duty: Modern Warfare 2', a: ['Call of Duty: Modern Warfare 2 Campaign Remastered'], y: 2009, img: ['co3cwt', 'ar5kzx'] },
    civ4: { t: 'Civilization IV', a: ['Civilization IV', 'Sid Meier’s Civilization IV'], y: 2005, img: ['co1rjp', 'ar6uz'] },
    vf4: { t: 'Virtua Fighter 4', y: 2001, img: ['co849r', 'sc8cm2'] },
    brawl: { t: 'Super Smash Bros. Brawl', y: 2008, img: ['co221w', 'ar46xb'] },
    gt2: { t: 'Gran Turismo 2', y: 1999, img: ['co20af', 'di5qv6tudawcbcvksiwb'] },
    'pandora-tomorrow': { t: 'Splinter Cell: Pandora Tomorrow', a: ['Splinter Cell: Pandora Tomorrow', 'Tom Clancy’s Splinter Cell: Pandora Tomorrow'], y: 2004, img: ['co2tce', 'ar10gx'] },
    'chinatown-wars': { t: 'Grand Theft Auto: Chinatown Wars', y: 2009, img: ['co2lba', 'uc9gnfnqi5egvludf7ls'] },
    'pacman-dx': { t: 'Pac-Man Championship Edition DX', a: ['Pac-Man Championship Edition DX+'], y: 2010, img: ['co2qx6', 'xpa41nwakudv8zzrcymn'] },
    divinity2: { t: 'Divinity: Original Sin II', a: ['Divinity: Original Sin 2'], y: 2017, img: ['co1y5v', 'ar4h4'] },
    ut2004: { t: 'Unreal Tournament 2004', y: 2004, img: ['co2cpw', 'ar6qip'] },
    gow2: { t: 'God of War II', y: 2007, img: ['co3dik', 'yn4dkxb3hl1sa4bzsew6'] },
    mario3dworld: { t: 'Super Mario 3D World', a: ['Super Mario 3D World + Bowser’s Fury'], y: 2013, img: ['cob8wi', 'ar57ix'] },
    starcraft2: { t: 'StarCraft II: Wings of Liberty', y: 2010, img: ['co1tnn', 'rchvtoqmrqxldczm19gy'] },
    ssx: { t: 'SSX', y: 2000, img: ['co9232', 'sc93iq'] },
    sf4: { t: 'Street Fighter IV', a: ['Super Street Fighter IV', 'Ultra Street Fighter IV'], y: 2008, img: ['co1w4t', 'wyvde1eqpnqe1xzndja5'] },
    persona4: { t: 'Persona 4 Golden', a: ['Persona 4'], y: 2012, img: ['co1n1x', 'arm0o'] },
    homeworld: { t: 'Homeworld', y: 1999, img: ['coc6i8', 'ilnzntjuwfenzaywtxlc'] },
    'splinter-cell': { t: 'Splinter Cell', a: ['Splinter Cell', 'Tom Clancy’s Splinter Cell'], y: 2002, img: ['co95ri', 'ar8iu'] }
  }
};
