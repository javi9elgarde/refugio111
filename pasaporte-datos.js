/* ============================================================
   REFUGIO 111 — Pasaportes: qué juegos hay en cada página
   Los nombres cortos son piezas del Archivo (wiki-data*.js): de ahí salen título, año y carátula.
   Para cambiar una página basta con cambiar su lista. Los que no están en el Archivo van en «extra».
   ============================================================ */
window.PASAPORTE = {
  // 100 juegos, por orden de salida (no es un ranking)
  historia: ('pong space-invaders pacman donkey-kong tetris smb zelda dragon-quest metroid castlevania ' +
    'final-fantasy mega-man smb3 prince simcity smw monkey-island sonic sf2 civilization ' +
    'zelda-lttp mario-kart mortal-kombat doom super-metroid ff6 dkc chrono-trigger mario64 resident-evil ' +
    'tomb-raider pokemon crash diablo ff7 castlevania-sotn goldeneye fallout zelda-oot half-life ' +
    'mgs starcraft baldurs aoe2 silent-hill sims diablo2 deus-ex counter-strike gta3 ' +
    'halo ico sh2 ffx melee metroid-prime vice-city warcraft3 hl2 wow ' +
    'san-andreas mgs3 re4 sotc gow oblivion okami bioshock portal cod4 ' +
    'mario-galaxy mass-effect gta4 demons-souls minecraft uncharted2 arkham mass-effect2 rdr dark-souls ' +
    'skyrim portal2 last-of-us gta5 witcher3 bloodborne undertale stardew botw hollow-knight ' +
    'persona5 rdr2 gow2018 celeste disco-elysium hades elden-ring baldurs3 totk expedition33').split(' '),

  // cinco por año
  anios: {
    1995: 'chrono-trigger rayman command-conquer tekken yoshi-island',
    1996: 'mario64 resident-evil tomb-raider crash quake',
    1997: 'ff7 castlevania-sotn goldeneye gta fallout',
    1998: 'zelda-oot half-life mgs starcraft re2',
    1999: 'aoe2 silent-hill planescape system-shock2 quake3',
    2000: 'diablo2 deus-ex majora sims counter-strike',
    2001: 'halo gta3 sh2 mgs2 ffx',
    2002: 'metroid-prime vice-city warcraft3 morrowind kingdom-hearts',
    2003: 'kotor sands-of-time call-of-duty bge viewtiful-joe',
    2004: 'hl2 san-andreas mgs3 wow halo2',
    2005: 're4 sotc gow psychonauts guitar-hero',
    2006: 'oblivion twilight okami gears company-heroes',
    2007: 'bioshock portal cod4 mario-galaxy mass-effect',
    2008: 'gta4 mgs4 fallout3 dead-space left4dead',
    2009: 'uncharted2 demons-souls arkham assassins2 minecraft',
    2010: 'mass-effect2 rdr new-vegas limbo heavy-rain',
    2011: 'skyrim dark-souls portal2 isaac terraria',
    2012: 'journey dishonored walking-dead xcom-eu hotline',
    2013: 'last-of-us gta5 papers bioshock-inf gone-home',
    2014: 'mk8 alien-iso shovel-knight hearthstone pt',
    2015: 'witcher3 bloodborne undertale mgsv rocket-league',
    2016: 'uncharted4 overwatch stardew doom2016 inside',
    2017: 'botw persona5 hollow-knight nier mario-odyssey',
    2018: 'rdr2 gow2018 celeste spiderman obra-dinn',
    2019: 'sekiro disco-elysium outer-wilds death-stranding re2-remake',
    2020: 'hades tlou2 tsushima alyx ff7-remake',
    2021: 'it-takes-two metroid-dread psychonauts2 returnal inscryption',
    2022: 'elden-ring ragnarok stray vampire-survivors tunic',
    2023: 'baldurs3 totk alan-wake2 re4-remake spiderman2',
    2024: 'astro-bot balatro metaphor wukong silent-hill2r',
    2025: 'expedition33 silksong kcd2 split-fiction hades2',
    2026: 'gta6 re9 pragmata mewgenics wolverine'
  },

  // raros, pequeños o distintos a todo
  joyas: ('another-world dott grim-fandango psychonauts viewtiful-joe katamari lumines braid fez papers ' +
    'gone-home edith-finch hellblade obra-dinn into-breach goose immortality animal-well dave blue-prince').split(' '),

  peores: 'et superman64 big-rigs ride-to-hell gollum'.split(' '),

  espana: 'abadia commandos pc-futbol runaway lords-shadow rime gris blasphemous metroid-dread neva'.split(' '),

  // t: título · a: otros nombres · y: año · img: [carátula, imagen ancha] en IGDB
  extra: {
    superman64: { t: 'Superman 64', a: ['Superman: The New Superman Adventures', 'Superman'], y: 1999, img: ['co2b3i', 'scqafx'] },
    'big-rigs': { t: 'Big Rigs: Over the Road Racing', y: 2003, img: ['co9k6j', 'ar3ecz'] },
    'ride-to-hell': { t: 'Ride to Hell: Retribution', y: 2013, img: ['co6p1x', 'ckvmhlf7okioxnbsb6n5'] },
    gollum: { t: 'The Lord of the Rings: Gollum', a: ['El Señor de los Anillos: Gollum'], y: 2023, img: ['co4sdl', 'ar6se'] },
    commandos: { t: 'Commandos', a: ['Commandos: Behind Enemy Lines'], y: 1998, img: ['coar13', 'arilg'] },
    'pc-futbol': { t: 'PC Fútbol 6.0', y: 1998, img: ['co835h', 'sc934l'] },
    runaway: { t: 'Runaway: A Road Adventure', y: 2001, img: ['co2234', 'ar21pp'] },
    'lords-shadow': { t: 'Castlevania: Lords of Shadow', y: 2010, img: ['co2slv', 'fqogsccibstke3aq8tta'] },
    rime: { t: 'RiME', y: 2017, img: ['co2h4w', 'ar4q4'] },
    gris: { t: 'Gris', y: 2018, img: ['co1qv5', 'arbue'] },
    blasphemous: { t: 'Blasphemous', y: 2019, img: ['codc10', 'ar68m6'] },
    neva: { t: 'Neva', y: 2024, img: ['co8x5c', 'ar2c1l'] }
  }
};
