(() => {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#scene'), ctx = canvas.getContext('2d');
  const STORE = 'mycelium-iron-save-v1';
  const slotNames = ['Head','Chest','Hands','Boots','Weapon'];
  const GEAR_STORAGE_CAP = 200;
  const GEAR_SPRITE_MAPS = {
    Head:[
      '................',
      '.....kkkkkk.....',
      '...kkhlllmmkk...',
      '..khllllmmmmmk..',
      '.khlllmmmmmmdmk.',
      '.klllmmmmmmmdmk.',
      '.kllmmgGGGGGddk.',
      '.kmmkGGkkkGGkdk.',
      '.kmmkddkGkddkdk.',
      '.kmmkddkGkddkdk.',
      '.kmmkdddkdddkdk.',
      '.kdmkdkdkdkddkk.',
      '..kdk.kdkdk.kdk.',
      '..kkk..kkk..kkk.',
      '................',
      '................'
    ],
    Chest:[
      '................',
      '..kkkkk..kkkkk..',
      '.khlllkkkkllldk.',
      '.klllmmmmmmllmk.',
      '.kllmkdddkkmmdk.',
      '.kkmmkddddkmmkk.',
      '..kmmmkddkmmmk..',
      '..kmmgGGGGGgmk..',
      '..kmmkGgGgGkmk..',
      '..kmmkGGGGGkmk..',
      '..kmmmkkkkkmmk..',
      '...kmmmmmmmddk..',
      '...kmmddddmmdk..',
      '...kgGGGGGGGgk..',
      '....kkkkkkkkk...',
      '................'
    ],
    Hands:[
      '................',
      '....kkkkkk......',
      '...khllllmk.....',
      '...kllkllkdk....',
      '...kllkllkdk....',
      '...kllkllkdk....',
      '...kllllllmdk...',
      '..kkllllllmdk...',
      '.khlklllllmmdk..',
      '.kllklllllmmdk..',
      '.kllmmkGgGmmdk..',
      '.kllmmkGGGmmdk..',
      '.kllmkkGGGkmmk..',
      '.kllmmmmmmmmdk..',
      '.kdddddddddddk..',
      '..kkkkkkkkkkk...'
    ],
    Boots:[
      '................',
      '..kkkkk..kkkkk..',
      '..kgGgk..kgGgk..',
      '..khllk..kllhk..',
      '..kllmk..kmllk..',
      '..kllmk..kmllk..',
      '..kmmdk..kdmmk..',
      '..kmmdk..kdmmk..',
      '..kmmdk..kdmmk..',
      '..kmmdk..kdmmk..',
      'kklllmk..kmlllkk',
      'khllmmk..kmmllhk',
      'khllmmk..kmmllhk',
      'kdddddk..kdddddk',
      '..kkkkk..kkkkk..',
      '................'
    ],
    sword:[
      '................',
      '.............kk.',
      '............kBBk',
      '...........kBbsk',
      '..........kBbsk.',
      '.........kBbsk..',
      '........kBbsk...',
      '.......kBbsk....',
      '......kBbsk.....',
      '.....kGGggk.....',
      '....kGGggk......',
      '...kwWkkk.......',
      '..kwWk..........',
      '.kwWk...........',
      '.kGk............',
      '..k.............'
    ],
    axe:[
      '................',
      '......kkkkkk....',
      '.....kBBbbbbsk..',
      '....kBBbbbbsssk.',
      '....kBbbbsssssk.',
      '...kkBbbsssskk..',
      '...kGgbsssk.....',
      '..kwWkkkkk......',
      '..kwWk..........',
      '.kwWk...........',
      '.kwWk...........',
      'kwWk............',
      'kwWk............',
      'kGk.............',
      '.k..............',
      '................'
    ],
    glaive:[
      '................',
      '.............kk.',
      '............kBk.',
      '...........kBbsk',
      '..........kBbsk.',
      '..........kssk..',
      '.........kGgk...',
      '........kwWk....',
      '.......kwWk.....',
      '......kwWk......',
      '.....kwWk.......',
      '....kwWk........',
      '...kwWk.........',
      '..kwWk..........',
      '.kGk............',
      '.k..............'
    ]
  };
  const classes = {
    warrior:{name:'Warrior',title:'Ironbound Vanguard',root:'warrior',hp:1.36,damage:1.32,speed:0.94,defense:14,description:'A steadfast frontline fighter. Greater vitality, heavier blows, and natural armor.',passive:'Iron Resolve',passiveDesc:'+8 Defense. Gain 1 shield stack when attacked (max 8). Each stack adds 2% of extra HP as shield; at 8 stacks gain +20% damage.'},
    mage:{name:'Mage',title:'Mosslight Arcanist',root:'mage',hp:1.04,damage:1.48,speed:1.08,defense:3,description:'A scholar of wild magic. The strongest attacks, but a more fragile frame.',passive:'Wildcasting',passiveDesc:'+12% critical damage.',passive2:'Fireball',passiveDesc2:'15% chance on basic attacks to hurl a fireball for 60% damage.'},
    archer:{name:'Archer',title:'Thornpath Ranger',root:'archer',hp:1.12,damage:1.26,speed:1.22,defense:6,description:'A sure-footed hunter. Balanced power with quick, precise attacks.',passive:'Double Shot',passiveDesc:'15% chance for a double attack.'},
    assassin:{name:'Assassin',title:'Duskleaf Shade',root:'assassin',hp:1,damage:1.32,speed:1.28,defense:4,description:'A swift ambusher. Strong attack pace, trading toughness for speed.',passive:'Shadowstep',passiveDesc:'+8% attack pace.',passive2:'Venom Edge',passiveDesc2:'Every attack applies poison (max 5 stacks). Poisoned enemies take 15% of your damage each second and deal 2% less damage per stack.'},
    paladin:{name:'Paladin',title:'Sunward Bastion',root:'warrior',hp:1.68,damage:1.44,speed:0.88,defense:23,description:'A holy shield of the front line.',passive:'Dawnward',passiveDesc:'+12 Defense.'},
    berserker:{name:'Berserker',title:'Rootfang Reaver',root:'warrior',hp:1.56,damage:1.74,speed:0.98,defense:12,description:'A relentless warrior who trades caution for raw might.',passive:'Blood Fury',passiveDesc:'+18% damage below 50% HP.',passive2:'Rage Threshold',passiveDesc2:'At 80% HP gain 10% lifesteal and +20 damage; at 60% gain 20% attack speed; at 50% gain a shield equal to 50% of your HP; at 30% transform with red long hair, no shirt, and two axes. While transformed, each hit grants 1% attack speed, stacking to 200%.'},
    druid:{name:'Druid',title:'Wildheart Keeper',root:'mage',hp:1.34,damage:1.62,speed:1.02,defense:9,description:'Ancient magic shaped from root and storm.',passive:'Bear Companion',passiveDesc:'Every third basic attack summons a huge bear beside the Druid. The bear lunges forward and strikes with both claws simultaneously for 20% of Druid damage at 40% of Druid attack speed.',passive2:'Renewing Roots',passiveDesc2:'+2% lifesteal.'},
    spellblade:{name:'Spellblade',title:'Runebark Duelist',root:'mage',hp:1.18,damage:1.72,speed:1.12,defense:10,description:'A warrior-scholar wielding blade and spell.',passive:'Arcane Edge',passiveDesc:'+15% critical damage.',passive2:'Arcane Resonance',passiveDesc2:'Basic attacks apply a stack for 4s (max 5). At 5 stacks, the next attack consumes them to unleash Resonant Sever: 120% Attack + 80% Magic Power as Adaptive Magic Damage in a cone.'},
    warden:{name:'Warden',title:'Thornland Sentinel',root:'archer',hp:1.38,damage:1.44,speed:1.2,defense:13,description:'A patient guardian of forest paths.',passive:'Briar Guard',passiveDesc:'+10 Defense.'},
    sharpshooter:{name:'Sharpshooter',title:'Moonbow Executioner',root:'archer',hp:1.12,damage:1.68,speed:1.3,defense:7,description:'Exceptional range and precise killing power.',passive:'Double Volley',passiveDesc:'25% chance for a double attack.'},
    nightblade:{name:'Nightblade',title:'Veilknife Phantom',root:'assassin',hp:1.08,damage:1.58,speed:1.34,defense:6,description:'A shadow blade of sudden, precise attacks.',passive:'Veilstrike',passiveDesc:'+12% damage against elites and bosses.'},
    ranger:{name:'Ranger',title:'Gloamtrail Stalker',root:'assassin',hp:1.22,damage:1.48,speed:1.32,defense:9,description:'A mobile hunter who thrives between shadows.',passive:'Trailblazer',passiveDesc:'+10% attack pace.'},
    warmaster:{name:'Warmaster',title:'Crown of Iron',root:'warrior',hp:1.98,damage:2.42,speed:1.04,defense:22,description:'An unmatched master of the battlefield.',passive:'War Rhythm',passiveDesc:'+10% damage.'},
    archmage:{name:'Archmage',title:'Elder Sporeweaver',root:'mage',hp:1.54,damage:2.95,speed:1.18,defense:16,description:'Wild magic perfected into devastating force.',passive:'Overgrowth',passiveDesc:'+8% maximum vitality.'},
    grandwarden:{name:'Grand Warden',title:'The Green Watch',root:'archer',hp:1.7,damage:2.28,speed:1.28,defense:18,description:'A legendary protector of every path.',passive:'Watchful',passiveDesc:'+15 Defense.'},
    shadowlord:{name:'Shadowlord',title:'Master of the Veil',root:'assassin',hp:1.56,damage:2.5,speed:1.45,defense:15,description:'The apex of precision and shadow, with balanced attack pace.',passive:'Perfect Ambush',passiveDesc:'+10% critical chance.'},
    ironsovereign:{name:'Iron Sovereign',title:'The Living Fortress',root:'warrior',hp:2.35,damage:2.15,speed:1.02,defense:29,description:'A peerless bulwark whose armor turns whole armies.',passive:'Living Bastion',passiveDesc:'+20 Defense.'},
    worldbreaker:{name:'Worldbreaker',title:'Titan of the Deep Roots',root:'warrior',hp:2.02,damage:2.55,speed:0.98,defense:21,description:'Cataclysmic strength made into a devastating weapon.',passive:'Tectonic Might',passiveDesc:'+20% damage.'},
    stormcaller:{name:'Stormcaller',title:'The Skyroot Tempest',root:'mage',hp:1.5,damage:2.58,speed:1.26,defense:14,description:'Moss, lightning, and wild aether in perfect accord.',passive:'Tempest Fury',passiveDesc:'Every 5th basic attack summons Lightning, Heavy Rain, Sun Ray, or Meteor Shower. Lightning always critically strikes for 180% critical damage and stuns the enemy for 3s; Meteor Shower burns them for 30s.'},
    lichkeeper:{name:'Lichkeeper',title:'Sovereign of the Last Secret',root:'mage',hp:1.83,damage:2.46,speed:1.08,defense:18,description:'Immortal wisdom guarded behind an ancient shield.',passive:'Last Secret',passiveDesc:'+4% lifesteal.'},
    starwarden:{name:'Starwarden',title:'Keeper of the Far Green',root:'archer',hp:1.86,damage:2.28,speed:1.46,defense:19,description:'A celestial guardian whose arrows cross impossible distance.',passive:'Star Guidance',passiveDesc:'+12% critical chance.'},
    eclipsehunter:{name:'Eclipse Hunter',title:'The Last Moonshot',root:'archer',hp:1.58,damage:2.56,speed:1.42,defense:14,description:'A flawless hunter commanding the light and shadow of eclipses.',passive:'Eclipse Shot',passiveDesc:'+25% critical damage.'},
    voidblade:{name:'Voidblade',title:'Edge Beyond Silence',root:'assassin',hp:1.54,damage:2.52,speed:1.62,defense:14,description:'A vanished blade that strikes from beyond mortal sight.',passive:'Event Horizon',passiveDesc:'+18% damage against elites and bosses.'},
    umbralking:{name:'Umbral King',title:'Crown of the Endless Night',root:'assassin',hp:1.78,damage:2.3,speed:1.5,defense:19,description:'A sovereign of shadow with brutal reach and poise.',passive:'Night Court',passiveDesc:'+14% attack pace.'},
    eternalbulwark:{name:'Eternal Bulwark',title:'The Unbroken Mountain',root:'warrior',hp:2.95,damage:2.45,speed:1.02,defense:33,description:'A titanic defender who has outlasted empires.',passive:'Unbroken',passiveDesc:'+25% maximum vitality.'},
    primaltitan:{name:'Primal Titan',title:'Heart of the Worldroot',root:'warrior',hp:2.32,damage:3.28,speed:0.98,defense:25,description:'Primordial force unleashed beneath iron and bark.',passive:'Worldroot',passiveDesc:'+25% damage.',passive2:'Titan Ascension',passiveDesc2:'Each hit adds 1 stack against the current enemy (max 10). At 10 stacks, transform into a towering armored titan gaining +60% damage, 30% damage reduction, and a 180%-damage hard punch every fourth attack.'},
    godseye:{name:'Godseye',title:'The Infinite Constellation',root:'mage',hp:1.82,damage:3.35,speed:1.26,defense:19,description:'Arcane sight and power spanning every constellation.',passive:'Omniscience',passiveDesc:'+18% critical chance.',passive2:'Omniscient Strike',passiveDesc2:'Basic attacks mark targets with True Sight for 5s. Against True Sight, attacks ignore 25% Defense and trigger 1 Arcane Resonance stack. Every 3rd consecutive hit triggers Fatal Gaze: 150% Attack as bonus True Damage and a guaranteed critical strike.'},
    rootlich:{name:'Rootlich',title:'Undying Memory of the Forest',root:'mage',hp:2.18,damage:2.92,speed:1.16,defense:22,description:'The ancient forest given an immortal, terrible will.',passive:'Undying Memory',passiveDesc:'+6% lifesteal.'},
    astralarcher:{name:'Astral Archer',title:'Arrow at the Edge of Dawn',root:'archer',hp:2.24,damage:2.82,speed:1.6,defense:21,description:'A legendary marksman of stars, seasons, and fate.',passive:'Astral Focus',passiveDesc:'+30% critical damage.',passive2:'Dawn Volley',passiveDesc2:'70% chance for a double attack.',passive3:'Starfall Constellation',passiveDesc3:'Every basic attack surrounds the enemy with a star, stacking up to 10. Each stack reduces enemy defense by 5% and grants you +5% damage, +5% attack speed, +5% critical chance, and +25% critical damage until that enemy dies. Reaching 10 stacks drops a huge star that deals 120% damage.'},
    verdantsovereign:{name:'Verdant Sovereign',title:'The Green Reign Eternal',root:'archer',hp:2.6,damage:2.62,speed:1.52,defense:24,description:'A forest sovereign whose dominion never recedes.',passive:'Evergreen Reign',passiveDesc:'+18% maximum vitality.'},
    nightsovereign:{name:'Night Sovereign',title:'Heir to the Unlit Throne',root:'assassin',hp:2,damage:3.2,speed:1.84,defense:19,description:'The ultimate apex of silent speed and perfect lethality.',passive:'Unseen Crown',passiveDesc:'+18% attack pace.'},
    eclipselord:{name:'Eclipse Lord',title:'Bearer of the Final Dusk',root:'assassin',hp:2.45,damage:2.86,speed:1.7,defense:22,description:'A ruler of shadow and eclipse beyond mortal limits.',passive:'Final Eclipse',passiveDesc:'+20% damage against elites and bosses.'},
    aetherwarden:{name:'Aether Warden',title:'The Iron Horizon',root:'warrior',hp:3.25,damage:3.45,speed:1.08,defense:38,description:'A post-mythic fortress wielding the weight of collapsing worlds.',passive:'Horizon Bastion',passiveDesc:'+32 Defense.'},
    worldeater:{name:'World Eater',title:'Devourer of Ages',root:'warrior',hp:2.72,damage:4.12,speed:1.02,defense:29,description:'A weapon-shaped titan whose blows break continents.',passive:'Agebreaker',passiveDesc:'+35% damage.'},
    mythicengine:{name:'Mythic Engine',title:'The Unending Citadel',root:'warrior',hp:4.05,damage:3.68,speed:1.06,defense:42,description:'Living siegecraft beyond mortal engineering.',passive:'Siegeheart',passiveDesc:'+40% maximum vitality.'},
    rootavatar:{name:'Root Avatar',title:'The Thousand-Year Grove',root:'mage',hp:2.72,damage:4.08,speed:1.22,defense:26,description:'The forest itself awakened to a boundless spell.',passive:'Viridian Crown',passiveDesc:'+10% lifesteal.'},
    voidoracle:{name:'Void Oracle',title:'Seer Beyond Time',root:'mage',hp:2.28,damage:4.32,speed:1.32,defense:23,description:'A seer whose magic has already answered before the foe acts.',passive:'Future Sight',passiveDesc:'+25% critical chance.'},
    cosmicloom:{name:'Cosmic Loom',title:'Weaver of All Roads',root:'mage',hp:2.95,damage:4.48,speed:1.28,defense:27,description:'A post-mythic arcanist weaving fate into destruction.',passive:'Fated Spell',passiveDesc:'+45% critical damage.'},
    dawnsentinel:{name:'Dawn Sentinel',title:'The Ever-Rising Watch',root:'archer',hp:3.18,damage:3.72,speed:1.68,defense:30,description:'An immortal guardian at the first edge of light.',passive:'Dawnward Reign',passiveDesc:'+35 Defense.'},
    starscourge:{name:'Star Scourge',title:'Arrow of the Final Sky',root:'archer',hp:2.58,damage:4.35,speed:1.78,defense:24,description:'A celestial executioner whose volley crosses dying stars.',passive:'Starfall Volley',passiveDesc:'85% chance for a double attack.'},
    greenabsolute:{name:'Green Absolute',title:'The Forest Unbound',root:'archer',hp:4.12,damage:3.82,speed:1.62,defense:34,description:'The absolute dominion of root, leaf, and season.',passive:'Absolute Evergreen',passiveDesc:'+30% maximum vitality.'},
    blackcrown:{name:'Black Crown',title:'Sovereign of Absolute Night',root:'assassin',hp:2.82,damage:4.28,speed:2.02,defense:26,description:'A shadow throne elevated beyond history and mercy.',passive:'Crowned Silence',passiveDesc:'+28% attack pace.'},
    eclipseascendant:{name:'Eclipse Ascendant',title:'The Death of All Suns',root:'assassin',hp:3.15,damage:4.02,speed:1.9,defense:30,description:'An eclipse given ambition, weapon, and will.',passive:'Absolute Eclipse',passiveDesc:'+38% damage against elites and bosses.'},
    temperknight:{name:'Temper Knight',title:'Forgemaster of the Vanguard',root:'warrior',hp:2.1,damage:2.62,speed:1.03,defense:26,description:'A battle-forged knight whose armor drinks the heat of every blow.',passive:'Forge Heart',passiveDesc:'+18% damage and +8 Defense.',bonus:{damage:1.18,defense:8}},
    runeseer:{name:'Runeseer',title:'Whisper of the Written Sky',root:'mage',hp:1.78,damage:2.82,speed:1.22,defense:16,description:'A scholar who reads the future in the scars of fallen runes.',passive:'Living Runes',passiveDesc:'+22% damage and +10% critical damage.',bonus:{damage:1.22,critDamage:10}},
    windranger:{name:'Windranger',title:'Whisper of the Open Sky',root:'archer',hp:1.92,damage:2.58,speed:1.52,defense:18,description:'A drifting marksman carried by every favorable gust.',passive:'Tailwind',passiveDesc:'+18% attack pace and +10% critical chance.',passive3:'Gale Rhythm',passiveDesc3:'Each attack against an enemy grants +2% attack pace and 1.5 damage until it dies, capped at 20 stacks. Every fourth attack fires a wind arrow for 125% damage with a guaranteed critical hit.',bonus:{speed:1.18,critRate:10}},
    veilweaver:{name:'Veilweaver',title:'Needle of the Silent Weave',root:'assassin',hp:1.64,damage:2.72,speed:1.56,defense:14,description:'A seamstress of shadows who stitches silence into every strike.',passive:'Silent Weave',passiveDesc:'+15% attack pace and +15% critical damage.',bonus:{speed:1.15,critDamage:15}},
    dreadvanguard:{name:'Dread Vanguard',title:'The Iron Tide',root:'warrior',hp:2.42,damage:3.02,speed:1.06,defense:30,description:'The first rank of an unstoppable host that never breaks formation.',passive:'Tidal Bulwark',passiveDesc:'+15% maximum vitality and +14 Defense.',bonus:{hp:1.15,defense:14}},
    runeforged:{name:'Runeforged',title:'Hammer of the Old Oath',root:'warrior',hp:2.28,damage:3.32,speed:1.08,defense:25,description:'An oathbound champion whose hammer bears the weight of ancient runes.',passive:'Oathbound Edge',passiveDesc:'+25% damage and +10% critical chance.',bonus:{damage:1.25,critRate:10}},
    astralsage:{name:'Astral Sage',title:'Keeper of Fallen Comets',root:'mage',hp:1.92,damage:3.34,speed:1.28,defense:18,description:'A sage who gathers the embers of comets into patient spells.',passive:'Comet Mind',passiveDesc:'+18% critical chance and +20% critical damage.',bonus:{critRate:18,critDamage:20}},
    verdantwitch:{name:'Verdant Witch',title:'Hex of the Blooming Dark',root:'mage',hp:2.14,damage:3.14,speed:1.24,defense:21,description:'A witch whose curses flower in the dark and drink deeply from her foes.',passive:'Bloomhex',passiveDesc:'+16% maximum vitality and +4% lifesteal.',bonus:{hp:1.16,lifesteal:4}},
    skyhunter:{name:'Skyhunter',title:'Spear of the High Canopy',root:'archer',hp:2.05,damage:2.96,speed:1.56,defense:21,description:'A hunter who strikes from above the highest leaves.',passive:'High Perch',passiveDesc:'+22% damage and +5% lifesteal.',bonus:{damage:1.22,lifesteal:5}},
    moonstalker:{name:'Moonstalker',title:'Shadow Between Branches',root:'archer',hp:1.98,damage:3.04,speed:1.64,defense:19,description:'A silent tracker who moves only when the moon looks away.',passive:'Moonlit Aim',passiveDesc:'+16% critical chance and +20% critical damage.',bonus:{critRate:16,critDamage:20}},
    phantomdancer:{name:'Phantom Dancer',title:'Steps Between Heartbeats',root:'assassin',hp:1.72,damage:3,speed:1.72,defense:16,description:'A killer who dances in the space between two pulses.',passive:'Heartbeat Step',passiveDesc:'+20% attack pace and +12% critical chance.',bonus:{speed:1.2,critRate:12}},
    duskreaver:{name:'Duskreaver',title:'The Last Shadow Before Night',root:'assassin',hp:1.82,damage:3.14,speed:1.64,defense:18,description:'A reaver who arrives with the last light and leaves only silence.',passive:'Dusk Edge',passiveDesc:'+25% damage and +4% lifesteal.',bonus:{damage:1.25,lifesteal:4}},
    sunbreaker:{name:'Sunbreaker',title:'The Shattered Dawn',root:'warrior',hp:2.66,damage:3.52,speed:1.08,defense:32,description:'A warrior whose blows fracture the dawn itself.',passive:'Daybreak Slam',passiveDesc:'+30% damage and +12 Defense.',bonus:{damage:1.3,defense:12}},
    earthwarden:{name:'Earthwarden',title:'Colossus of the Deep',root:'warrior',hp:2.94,damage:3.2,speed:1.04,defense:36,description:'A living rampart raised from the deepest roots of the world.',passive:'Rooted Colossus',passiveDesc:'+22% maximum vitality and +16 Defense.',bonus:{hp:1.22,defense:16}},
    chronomancer:{name:'Chronomancer',title:'Weaver of Borrowed Moments',root:'mage',hp:2.1,damage:3.62,speed:1.38,defense:20,description:'A spellcaster who steals seconds from her enemies and spends them twice.',passive:'Borrowed Time',passiveDesc:'+22% attack pace and +14% critical chance.',bonus:{speed:1.22,critRate:14}},
    starweaver:{name:'Starweaver',title:'Loom of the Night Sky',root:'mage',hp:2.3,damage:3.88,speed:1.3,defense:22,description:'A weaver who pulls constellations into deadly patterns.',passive:'Woven Constellations',passiveDesc:'+18% damage and +32% critical damage.',bonus:{damage:1.18,critDamage:32}},
    solarfletcher:{name:'Solar Fletcher',title:'Forger of Sunlit Arrows',root:'archer',hp:2.34,damage:3.4,speed:1.62,defense:23,description:'A bowyer who tempers every arrow in the heart of a star.',passive:'Sunforged Volley',passiveDesc:'+26% damage and +18% critical damage.',bonus:{damage:1.26,critDamage:18}},
    thornweaver:{name:'Thornweaver',title:'The Living Bow',root:'archer',hp:2.56,damage:3.24,speed:1.7,defense:25,description:'A guardian whose bow grows from her own thorned roots.',passive:'Thorned Roots',passiveDesc:'+20 Defense and +4% lifesteal.',bonus:{defense:20,lifesteal:4}},
    wraithking:{name:'Wraith King',title:'Crown of Hollow Echoes',root:'assassin',hp:1.96,damage:3.44,speed:1.78,defense:20,description:'A sovereign of echoes who rules the space after a killing blow.',passive:'Hollow Echo',passiveDesc:'+30% critical damage and +8% lifesteal.',bonus:{critDamage:30,lifesteal:8}},
    nightreaver:{name:'Nightreaver',title:'Fang of the Unlit Wood',root:'assassin',hp:2.06,damage:3.54,speed:1.86,defense:19,description:'A feral shadow that grows fiercer as the forest darkens.',passive:'Unlit Frenzy',passiveDesc:'+20% damage and +24% attack pace.',bonus:{damage:1.2,speed:1.24}},
    titanwarden:{name:'Titan Warden',title:'The Stariron Colossus',root:'warrior',hp:3.62,damage:3.94,speed:1.1,defense:41,description:'A titan clad in stariron, standing watch over the last horizon.',passive:'Stariron Shell',passiveDesc:'+20% maximum vitality and +22 Defense.',bonus:{hp:1.2,defense:22}},
    eclipseweaver:{name:'Eclipse Weaver',title:'Weaver of the Unseen Sun',root:'mage',hp:2.9,damage:4.42,speed:1.34,defense:26,description:'A sorcerer who pulls power from the sun no eye can see.',passive:'Unseen Sun',passiveDesc:'+35% damage and +8% lifesteal.',bonus:{damage:1.35,lifesteal:8}},
    celestialhuntress:{name:'Celestial Huntress',title:'Chaser of Dying Suns',root:'archer',hp:2.86,damage:4.14,speed:1.86,defense:28,description:'A huntress who follows the last light across the edge of night.',passive:'Starfall Chase',passiveDesc:'+28% attack pace and +26% critical damage.',bonus:{speed:1.28,critDamage:26}},
    shadowemperor:{name:'Shadow Emperor',title:'Throne Behind the Stars',root:'assassin',hp:2.46,damage:4.12,speed:2.02,defense:25,description:'An emperor whose throne waits in the dark behind every star.',passive:'Imperial Dusk',passiveDesc:'+32% damage and +24% attack pace.',bonus:{damage:1.32,speed:1.24}},
    eternalconqueror:{name:'Eternal Conqueror',title:'Crown Beyond Ages',root:'warrior',hp:4.1,damage:4.7,speed:1.16,defense:40,description:'A conqueror who has outlived every kingdom and every dawn.',passive:'Undying Conquest',passiveDesc:'+32% damage and +25% maximum vitality.',bonus:{damage:1.32,hp:1.25}},
    ironcosmos:{name:'Iron Cosmos',title:'The Unbreakable Firmament',root:'warrior',hp:4.4,damage:4.34,speed:1.12,defense:46,description:'An iron universe given form, unbroken by time or titan.',passive:'Firmament Guard',passiveDesc:'+20% damage and +30 Defense.',bonus:{damage:1.2,defense:30}},
    archonofstars:{name:'Star Archon',title:'Sovereign of the Infinite Sky',root:'mage',hp:3.3,damage:5.08,speed:1.4,defense:30,description:'An archon who commands the light of every star at once.',passive:'Infinite Sky',passiveDesc:'+40% damage and +22% critical chance.',bonus:{damage:1.4,critRate:22}},
    worldrootoracle:{name:'Worldroot Oracle',title:'Voice of the Living Cosmos',root:'mage',hp:3.6,damage:4.84,speed:1.32,defense:34,description:'An oracle in whom the worldroot and the cosmos speak as one.',passive:'Cosmic Root',passiveDesc:'+28% maximum vitality and +10% lifesteal.',bonus:{hp:1.28,lifesteal:10}},
    voidsinger:{name:'Void Singer',title:'Voice of the Final Arrow',root:'archer',hp:3.24,damage:4.84,speed:1.95,defense:30,description:'A singer whose final note is an arrow that erases distance.',passive:'Final Refrain',passiveDesc:'+35% damage and +20% critical chance.',bonus:{damage:1.35,critRate:20}},
    everbloomarcher:{name:'Everbloom Archer',title:'The Arrow That Never Withers',root:'archer',hp:3.54,damage:4.54,speed:1.9,defense:34,description:'An archer bound to an endless spring that heals as it fights.',passive:'Everbloom Vigor',passiveDesc:'+28% maximum vitality and +12 Defense.',bonus:{hp:1.28,defense:12}},
    nihilblade:{name:'Nihil Blade',title:'The End of All Roads',root:'assassin',hp:2.96,damage:4.9,speed:2.18,defense:28,description:'A blade that ends every road it crosses.',passive:'Absolute Nihil',passiveDesc:'+42% damage and +30% critical damage.',bonus:{damage:1.42,critDamage:30}},
    eclipseempress:{name:'Eclipse Empress',title:'Empress of the Final Star',root:'assassin',hp:3.2,damage:4.64,speed:2.1,defense:31,description:'An empress crowned when the last star goes dark.',passive:'Sovereign Eclipse',passiveDesc:'+26% critical chance and +22% attack pace.',bonus:{critRate:26,speed:1.22}},
    godmushroom:{name:'God Mushroom',title:'The Radiant Spore',root:'secret',hp:3.05,damage:3.3,speed:1.32,defense:28,description:'A luminous mushroom blessed by dawn. Its halo shelters the weary and burns away corruption.',passive:'Absolute Decay',passiveDesc:'Every hit adds a permanent Entropy mark for this enemy, increasing damage taken by 1–2% and lowering defense. Marks have no cap.',passive2:'Omnipresent Echo',passiveDesc2:'Every fourth basic attack repeats all other on-hit passives for 80% damage. Echo cannot repeat itself.',passive3:'Genesis Bloom',passiveDesc3:'Every six hits create a Bloom stack; the next auto-attack becomes a divine pillar with bonus true/execute damage and briefly delays the next enemy attack.',passives:[{name:'Sovereign Tithe',desc:'Every fifth basic attack restores vitality or grants a temporary shield; strength scales with boss strength.'},{name:'Ascendant Tempo',desc:'Genesis Bloom triggers grant 2.5 seconds of greatly increased attack pace and faster cooldown recovery toward Echo and Bloom.'},{name:'Immortal Veil',desc:'Every ninth auto-attack grants a one-hit ward that negates or reduces 80% of the next incoming attack and reflects spore damage.'}],bonus:{hp:1.2,defense:18}},
    demonicmushroom:{name:'Demonic Mushroom',title:'The Infernal Cap',root:'secret',hp:2.75,damage:3.95,speed:1.52,defense:22,description:'A wrathful mushroom crowned in crimson flame. It grows stronger in the heat of battle.',passive:'Crimson Hunger',passiveDesc:'+25% damage and +5% lifesteal. After 10 basic attacks, transform into a black demonic form with horns, a tail, glowing red eyes, and a massive claw — weapon and gear are hidden. Each following hit grants +3% attack speed (capped at +100%), and every fourth hit triggers a 150%-damage Demonic Slash that strikes at twice your pace until the enemy falls.',passive2:'Hellspore Frenzy',passiveDesc2:'Every basic attack applies a Scorch stack and a Curse stack to the enemy. Scorch burns over time and Curse lowers enemy defense. Each attack also grants a Frenzy stack whose attack speed grows stronger as your vitality falls.'},
    voidmushroom:{name:'Void Mushroom',title:'The Hollow Spore',root:'secret',hp:2.9,damage:3.65,speed:1.58,defense:24,description:'A mushroom rooted in the silence between stars. Its eyes see the weak point in all things.',passive:'Abyssal Sight',passiveDesc:'+15% critical chance and +30% critical damage.',passive2:'Twin Abyssal Fangs',passiveDesc2:'Every basic attack is a double attack: the left-hand curved dagger strikes first, then the right-hand curved dagger strikes in sequence.',passive3:'Phase Rend',passiveDesc3:'When both hits of a basic attack crit (or every 3rd double-strike), phase out of reality for 0.6s — untargetable and guaranteed to dodge the enemy\'s next swing while a shadow finishes the strike (2s cooldown).',passives:[{name:'Event Horizon',desc:'On-hit builds 1 Rift mark per hit (2 per auto-attack). At 6 marks, the next hit collapses the rift for void true damage that ignores shields and armor and blinds the enemy so its next attack misses.'},{name:'Echo Execution',desc:'Every 4th basic attack (8 total hits) fires a delayed shadow slash 0.5s later that repeats 100% of the damage dealt by that attack\'s two hits.'},{name:'Silence of the Void',desc:'The first 3 basic attacks of every wave (and after dodging) are guaranteed backstab crits that deal bonus max HP damage, starting the fight with an instant advantage.'},{name:'Null Siphon',desc:'Every 5th double-strike steals a sliver of the enemy\'s crit chance and attack power, converting it into bonus crit damage for 3 seconds.'}]},
    cosmicmushroom:{name:'Cosmic Mushroom',title:'The Starroot Wanderer',root:'secret',hp:3,damage:3.72,speed:1.7,defense:25,description:'A mushroom grown from a fallen constellation, moving with the rhythm of orbiting worlds.',passive:'Starroot Tempo',passiveDesc:'+20% attack pace and +15% critical chance.'},
    phoenix:{name:'The Phoenix',title:'Everburning Rebirth',root:'secret',hp:2.6,damage:3.35,speed:1.62,defense:23,description:'A legendary firebird crowned in living flame. Fifty rebirths have earned the right to rise again.',passive:'Eternal Flame',passiveDesc:'+25% damage, +15% critical chance, +10% critical damage, and +8% lifesteal.',passive2:'Phoenix Ascension',passiveDesc2:'Once per wave, fatal damage erupts into rebirth flame: revive with 50% vitality and gain +300% damage and +400% Defense for the rest of the wave.',bonus:{damage:1.25,critRate:15,critDamage:10,lifesteal:8}},
    grimreaper:{name:'Grim Reaper',title:'Harbinger of the Last Breath',root:'secret',hp:2.85,damage:3.82,speed:1.68,defense:26,description:'A small hooded specter born from one hundred and fifty deaths. Its ivory face watches from beneath a drooping cowl while it carries an ancient wooden scythe.',passive:'Reaper\'s Toll',passiveDesc:'+30% damage, +15% critical chance, +20% critical damage, and +8% lifesteal.',passive2:'Soul Reap',passiveDesc2:'Every 4th basic attack sweeps the scythe for 200% bonus damage and restores 5% of maximum vitality. Enemies below 15% vitality are executed.',passive3:'Reaper\'s Evolution',passiveDesc3:'Slay 200 enemies to evolve into the Second Form (+25% damage, +10% critical chance, execute below 25%). The count resets; slay 1000 more for the Third Form (+30% damage, +10% critical chance, +30% critical damage, execute below 40%). Reset again; slay 5000 more for the Fourth Form (+40% damage, +15% critical chance, +20% critical damage, +20% attack pace, execute below 50%, Soul Reap heals 10%). Reset again; slay 15000 more for the Fifth Form (+50% damage, +20% critical chance, +30% critical damage, +10% lifesteal, execute below 60%, Soul Reap heals 12%). Reset again; slay 100 more for the Sixth Form (+60% damage, +25% critical chance, +40% critical damage, +15% lifesteal, execute below 70%, Soul Reap heals 15%). Reset again; slay 100 more for the Seventh Form (+70% damage, +30% critical chance, +50% critical damage, +20% lifesteal, +25% attack pace, execute below 80%, Soul Reap heals 20%). Reset again; slay 100 more for the Eighth Form (+80% damage, +35% critical chance, +60% critical damage, +25% lifesteal, +30% attack pace, execute below 90%, Soul Reap heals 25%). Reset again; slay 100 more for the Ninth Form (+90% damage, +40% critical chance, +70% critical damage, +30% lifesteal, +35% attack pace, execute below 95%, Soul Reap heals 30%). Reset again; slay 100 more for the Tenth Form (+100% damage, +45% critical chance, +80% critical damage, +35% lifesteal, +40% attack pace, execute below 98%, Soul Reap heals 35%).',bonus:{damage:1.3,critRate:15,critDamage:20,lifesteal:8}}
  };
  const SECRET_CLASS_IDS=['godmushroom','demonicmushroom','voidmushroom','cosmicmushroom','phoenix','grimreaper'];
  const SECRET_CLASS_LEVEL=150;
  const PHOENIX_CLASS_ID='phoenix';
  const PHOENIX_REBIRTH_REQUIREMENT=50;
  const GRIM_REAPER_CLASS_ID='grimreaper';
  const GRIM_REAPER_DEATH_REQUIREMENT=150;
  const GRIM_REAPER_EVOLUTION_KILLS=200;
  const GRIM_REAPER_ASCENSION_KILLS=1000;
  const GRIM_REAPER_TRANSCENDENCE_KILLS=5000;
  const GRIM_REAPER_MASTERY_KILLS=15000;
  const GRIM_REAPER_PERFECTION_KILLS=100;
  const GRIM_REAPER_CROWNING_KILLS=100;
  const GRIM_REAPER_EIGHTH_FORM_KILLS=100;
  const GRIM_REAPER_NINTH_FORM_KILLS=100;
  const GRIM_REAPER_TENTH_FORM_KILLS=100;
  function secretClassLevel(key){return key===PHOENIX_CLASS_ID||key===GRIM_REAPER_CLASS_ID?10:SECRET_CLASS_LEVEL}
  function phoenixUnlocked(){return rebirthData.count>=PHOENIX_REBIRTH_REQUIREMENT}
  function grimReaperUnlocked(){return deathData.count>=GRIM_REAPER_DEATH_REQUIREMENT}
  function reaperStage(){return state.class===GRIM_REAPER_CLASS_ID?Math.max(0,Math.min(9,Math.floor(Number(state.reaperStage)||0))):0}
  function reaperEvolutionReady(){return reaperStage()>=1}
  function reaperAscensionReady(){return reaperStage()>=2}
  function reaperTranscendedReady(){return reaperStage()>=3}
  function reaperMasteredReady(){return reaperStage()>=4}
  function reaperPerfectedReady(){return reaperStage()>=5}
  function reaperCrownedReady(){return reaperStage()>=6}
  function reaperEighthReady(){return reaperStage()>=7}
  function reaperNinthReady(){return reaperStage()>=8}
  function reaperTenthReady(){return reaperStage()>=9}
  function classPassiveList(cls){
    if(!cls)return [];
    const list=[{name:cls.passive,desc:cls.passiveDesc||''}];
    if(cls.passive2)list.push({name:cls.passive2,desc:cls.passiveDesc2||''});
    if(cls.passive3)list.push({name:cls.passive3,desc:cls.passiveDesc3||''});
    if(Array.isArray(cls.passives))for(const p of cls.passives)list.push(typeof p==='string'?{name:p,desc:''}:{name:p.name,desc:p.desc||''});
    return list.filter(p=>p.name);
  }
  function classHasPassive(name,key=state.class){return classPassiveList(classes[key]).some(p=>p.name===name)}
  function activeAstralStacks(){return astralStacks>0&&classHasPassive('Starfall Constellation')?Math.min(10,astralStacks):0}
  const advancementTree={
    20:{warrior:['paladin','berserker'],mage:['druid','spellblade'],archer:['warden','sharpshooter'],assassin:['nightblade','ranger']},
    40:{
      paladin:['warmaster','ironsovereign'],berserker:['worldbreaker','primaltitan'],
      druid:['archmage','stormcaller'],spellblade:['lichkeeper','godseye'],
      warden:['grandwarden','starwarden'],sharpshooter:['eclipsehunter','astralarcher'],
      nightblade:['shadowlord','voidblade'],ranger:['umbralking','nightsovereign']
    }
  };
  const advancementPools={
    60:{
      warrior:['eternalbulwark','temperknight'],
      mage:['rootlich','runeseer'],
      archer:['verdantsovereign','windranger'],
      assassin:['eclipselord','veilweaver']
    },
    100:{
      warrior:['dreadvanguard','runeforged'],
      mage:['astralsage','verdantwitch'],
      archer:['skyhunter','moonstalker'],
      assassin:['phantomdancer','duskreaver']
    },
    200:{
      warrior:['sunbreaker','earthwarden'],
      mage:['chronomancer','starweaver'],
      archer:['solarfletcher','thornweaver'],
      assassin:['wraithking','nightreaver']
    },
    500:{
      warrior:['aetherwarden','worldeater','mythicengine','titanwarden'],
      mage:['rootavatar','voidoracle','cosmicloom','eclipseweaver'],
      archer:['dawnsentinel','starscourge','greenabsolute','celestialhuntress'],
      assassin:['blackcrown','eclipseascendant','shadowemperor']
    },
    1000:{
      warrior:['eternalconqueror','ironcosmos'],
      mage:['archonofstars','worldrootoracle'],
      archer:['voidsinger','everbloomarcher'],
      assassin:['nihilblade','eclipseempress']
    }
  };

  const earliestClassMilestone={};
  for(const level of Object.keys(advancementTree)){
    for(const parent of Object.keys(advancementTree[level])){
      for(const child of advancementTree[level][parent]||[]){
        if(!earliestClassMilestone[child]||Number(level)<earliestClassMilestone[child])earliestClassMilestone[child]=Number(level);
      }
    }
  }
  const advancementMilestones=[20,40,60,100,200,500,1000];

  function advancementChoices(level, previousKey){
    if(level>=60){
      const root=classes[previousKey]?.root;
      return root?[...(advancementPools[level]?.[root]||[])]:[];
    }
    const tier=advancementTree[level];
    if(!tier)return [];
    let ids=[];
    if(level===20)ids=tier[state.initialClass]||[];
    else if(previousKey)ids=tier[previousKey]||[];
    return ids.filter(id=>earliestClassMilestone[id]===level);
  }

  function normalizeClassProgression(s){
    s.advances=Object.assign({20:null,40:null,60:null,100:null,200:null,500:null,1000:null},s.advances||{});
    const normalRoots=['warrior','mage','archer','assassin'];
    const secretClass=SECRET_CLASS_IDS.includes(s.class);
    if(secretClass&&Number(s.level)>=secretClassLevel(s.class)){
      s.initialClass='secret';
      advancementMilestones.forEach(level=>s.advances[level]=null);
      return;
    }
    s.initialClass=normalRoots.includes(s.initialClass)?s.initialClass:null;
    if(s.level<10)s.initialClass=null;
    if(s.initialClass){
      let previous=s.initialClass;
      for(let i=0;i<advancementMilestones.length;i++){
        const level=advancementMilestones[i];
        const key=s.advances[level];
        if(!key||classes[key]?.root!==s.initialClass||!advancementChoices(level,previous).includes(key)){
          s.advances[level]=null;
        }else{
          previous=key;
        }
      }
    }else{
      advancementMilestones.forEach(level=>s.advances[level]=null);
    }

    if(s.initialClass&&classes[s.class]?.root!==s.initialClass){
      s.class=s.initialClass;
    }
    if(!s.initialClass&&s.class&&normalRoots.includes(s.class)&&classes[s.class]?.root===s.class){
      s.initialClass=s.class;
    }
    if(!s.initialClass)s.class=null;
  }

  const REBIRTH_STORE='myceliumIron.rebirth.v1';
  const DEATH_STORE='myceliumIron.deaths.v1';
  const base = {wave:1, highestWave:1, hp:100, level:1, xp:0, gold:120, gems:0, ownedSkins:['classic'], equippedSkin:'classic', points:0, kills:0, damage:12, speed:1, defense:0, class:null, initialClass:null, advances:{20:null,40:null,60:null,100:null,200:null,500:null,1000:null}, upgrade:{hp:0,damage:0,speed:0,defense:0}, stats:{hp:0,damage:0,speed:0,defense:0}, gear:{}, bag:[], inventoryPage:0, speedMode:5, tab:'inventory', reaperKills:0, reaperStage:0};
  let deathData;
  try { deathData=Object.assign({count:0},JSON.parse(localStorage.getItem(DEATH_STORE)||'{}')); } catch { deathData={count:0}; }
  deathData.count=Math.max(0,Math.floor(Number(deathData.count)||0));
  let rebirthData;
  try { rebirthData=Object.assign({points:0,count:0,rewards:{hp:0,damage:0,speed:0,defense:0,gold:0,critRate:0,critDamage:0,lifesteal:0}},JSON.parse(localStorage.getItem(REBIRTH_STORE)||'{}')); } catch { rebirthData={points:0,count:0,rewards:{hp:0,damage:0,speed:0,defense:0,gold:0,critRate:0,critDamage:0,lifesteal:0}}; }
  rebirthData.rewards=Object.assign({hp:0,damage:0,speed:0,defense:0,gold:0,critRate:0,critDamage:0,lifesteal:0},rebirthData.rewards||{});
  rebirthData.points=Number(rebirthData.points)||0;rebirthData.count=Number(rebirthData.count)||0;
  Object.keys(rebirthData.rewards).forEach(stat=>{rebirthData.rewards[stat]=Math.max(0,Math.floor(Number(rebirthData.rewards[stat])||0))});
  let state;
  try { state = Object.assign(structuredClone(base), JSON.parse(localStorage.getItem(STORE)||'{}')); } catch { state = structuredClone(base); }
  state.upgrade = Object.assign({}, base.upgrade, state.upgrade); state.stats=Object.assign({},base.stats,state.stats);state.gear=state.gear||{};state.bag=state.bag||[];state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0));state.reaperStage=Math.max(0,Math.min(9,Math.floor(Number(state.reaperStage)||0)));if(state.reaperStage===0&&state.reaperKills>=GRIM_REAPER_EVOLUTION_KILLS){state.reaperStage=1;state.reaperKills=0;}
  function isInfinityRarity(rarity){
    const value=String(rarity||'').trim().toLowerCase();
    return value==='infinity'||value==='all for infinity';
  }
  const migrateInfinityRarity=item=>{
    if(item&&typeof item==='object'&&String(item.rarity||'').trim().toLowerCase()==='all for infinity')item.rarity='infinity';
  };
  const stripRemovedGearStats=item=>{
    if(!item||typeof item!=='object')return;
    const rarity=String(item.rarity||'').toLowerCase();
    if(!['super ultra secret','infinity','all for infinity'].includes(rarity)){
      delete item.defense;
      delete item.critRate;
      delete item.critDamage;
    }
  };
  Object.values(state.gear).forEach(item=>{migrateInfinityRarity(item);stripRemovedGearStats(item)});state.bag.forEach(item=>{migrateInfinityRarity(item);stripRemovedGearStats(item)});
  state.advances=Object.assign({20:null,40:null,60:null,100:null,200:null,500:null,1000:null},state.advances||{});state.highestWave=Math.max(1,Math.floor(Number(state.highestWave)||1),Math.floor(Number(state.wave)||1));state.inventoryPage=Number.isInteger(state.inventoryPage)?state.inventoryPage:0;state.inventoryPage=Math.min(state.inventoryPage,Math.max(0,Math.ceil(state.bag.length/25)-1));
  {const perSlot={},kept=[],overflow=[];state.bag.forEach(it=>{const slot=it.slot||'Weapon';perSlot[slot]=(perSlot[slot]||0)+1;(perSlot[slot]<=GEAR_STORAGE_CAP?kept:overflow).push(it)});if(overflow.length){overflow.forEach(it=>{state.gold+=Math.round(8+state.wave*.25+((it.damage||0)+(it.hp||0))*2)});state.bag=kept;state.inventoryPage=Math.min(state.inventoryPage,Math.max(0,Math.ceil(state.bag.length/25)-1));}}
  state.gems=Math.max(0,Math.floor(Number(state.gems)||0));
  const COMBAT_SPEED_PRESETS=[1,2,5,10,20,30,40,50,100,1000,2000];
  const savedSpeed=Number(state.speedMode)||1;
  state.speedMode=COMBAT_SPEED_PRESETS.reduce((best,preset)=>Math.abs(preset-savedSpeed)<Math.abs(best-savedSpeed)?preset:best,COMBAT_SPEED_PRESETS[0]);
  const validSkins=['classic','ember','moss','frost','void','royal'];
  state.ownedSkins=Array.isArray(state.ownedSkins)?state.ownedSkins.filter(id=>validSkins.includes(id)):[];
  if(!state.ownedSkins.includes('classic'))state.ownedSkins.unshift('classic');
  state.equippedSkin=validSkins.includes(state.equippedSkin)&&state.ownedSkins.includes(state.equippedSkin)?state.equippedSkin:'classic';
  normalizeClassProgression(state);if(state.level<10&&state.tab==='class')state.tab='inventory';
  if(rebirthData.count<=0&&state.tab==='rebirth')state.tab='inventory';
  if(state.tab==='codex')state.tab='inventory';
  let elapsed=0, combatClock=0, spawnClock=0, enemyAttackClock=0, victoryTimer=0, particleClock=0, last=performance.now(), toastTimer, heroAttackAnim=0, heroDoubleShot=0, heroCosmicShot=0, fireballAnim=0, enemyAttackAnim=0, deadTimer=0, sceneTick=0;
  let tempestStun=0, tempestHaste=0, meteorBurn=0, meteorBurnTick=0, tempestCounter=0;
  let windrangerStacks=0, windArrowAnim=0;
  let arcaneStacks=0, arcaneTimer=0, arcaneBurstAnim=0, trueSightTimer=0, trueSightHits=0, fatalGazeAnim=0;
  let astralStacks=0, astralStarAnim=0;
  let godEntropyMarks=0, godEchoCounter=0, godBloomHits=0, godBloomReady=false;
  let godTempoTimer=0, godTitheCounter=0, godVeilCounter=0, godVeilActive=false;
  let godEnemyWindupDelay=0, godPillarAnim=0, godEchoAnim=0, godVeilAnim=0, godTitheAnim=0;
  let demonBasicHits=0, demonHellForm=false, demonHellSpeedStacks=0, demonHellAttackCount=0, demonSlashActive=false, demonSlashClock=0, demonSlashAnim=0;
  let demonScorchStacks=0, demonCurseStacks=0, demonFrenzyStacks=0, demonScorchClock=0, demonTransformAnim=0;
  let demonSlashMarks=[], demonSlashPartIndex=0;
  let voidPhaseTimer=0, voidPhaseCooldown=0, voidPhaseDodgeNext=false, voidPhaseAnim=0, voidShadowAnim=0;
  let voidRiftMarks=0, voidBlindNext=false;
  let voidAttackCount=0, voidEchoQueue=[], voidEchoAnim=0;
  let voidSilenceHits=0;
  let voidNullTimer=0, voidNullCritBonus=0, voidNullAtkStolen=0, voidNullCritStolen=0;
  let poisonStacks=0, poisonTick=0;
  let warriorShieldStacks=0, warriorShieldHp=0;
  let berserkerShieldHp=0, berserkerTransformed=false, berserkerHitStacks=0;
  let berserkerShieldGranted=false;
  let primalTitanStacks=0, primalTitanTransformed=false, primalTitanAttackCount=0;
  let phoenixReviveUsed=false, phoenixReviveAnim=0;
  let reaperAttackCount=0, reaperReapAnim=0;
  let druidBearAttackCount=0, druidBearAnim=0, druidBearClock=0;
  let thanosClock=0, thanosLaserAnim=0;
  function hasInfinitySet(){return slotNames.every(slot=>isInfinityRarity(state.gear?.[slot]?.rarity))}
  const INFINITY_SET_PASSIVE={name:'Infinity Ascendance',desc:'Full Infinity set: +200% maximum HP and +300% Defense.'};
  function clearDruidBearProgress(){druidBearAttackCount=0;druidBearAnim=0;druidBearClock=0}
  function clearBerserkerProgress(){berserkerShieldHp=0;berserkerTransformed=false;berserkerHitStacks=0;berserkerShieldGranted=false}
  function clearPrimalTitanProgress(){primalTitanStacks=0;primalTitanTransformed=false;primalTitanAttackCount=0}
  function refreshBerserkerThresholds(){
    if(state.class!=='berserker')return;
    const stats=calc();
    if(!berserkerShieldGranted&&state.hp<=stats.maxHp*.50&&state.hp>0){
      berserkerShieldHp=Math.round(stats.maxHp*.50);
      berserkerShieldGranted=true;
    }
    if(state.hp>stats.maxHp*.30)berserkerTransformed=false;
    if(state.hp>0&&state.hp<=stats.maxHp*.30&&!berserkerTransformed){berserkerTransformed=true;berserkerHitStacks=0}
  }
  function warriorExtraHp(maxHp=calc().maxHp){return Math.max(0,Math.round(maxHp)-100)}
  function refreshWarriorShield(){
    if(state.class!=='warrior'||warriorShieldStacks<=0){warriorShieldStacks=0;warriorShieldHp=0;return}
    const extraHp=warriorExtraHp();
    const perStack=extraHp*.02;
    warriorShieldHp=Math.min(extraHp*.16,perStack*warriorShieldStacks);
  }
  const DEMON_SLASH_PARTS=[
    {x:0,y:-54,len:28,angle:-.72},
    {x:0,y:-38,len:30,angle:.62},
    {x:-14,y:-35,len:23,angle:-.48},
    {x:14,y:-35,len:23,angle:.54},
    {x:-2,y:-26,len:26,angle:-.86},
    {x:-7,y:-11,len:21,angle:.44},
    {x:8,y:-11,len:21,angle:-.48},
    {x:9,y:-46,len:24,angle:.78}
  ];
  let weatherEffect=null;
  let particles=[]; let currentTab = state.tab || 'inventory';
  let inventoryFilter=null;
  // Never retain zero vitality across a reload. Remove a stale death state too.
  state.hp = Math.max(0, Number(state.hp) || 0);
  if(state.hp<=0) deadTimer=1.35;
  const palettes=[
    {sky:'#18291f',glow:'#d6c27a',far:'#263d2d',mid:'#1a3025',ground:'#303c27',accent:'#a6ae68',fog:'#8b9b70',name:'Whispering Wilds',chapter:'CHAPTER I',sub:'THE WITCHWOOD',biome:'ANCIENT FOREST',weather:'MISTFALL · DUSK',location:'THE MOSSBOUND PATH'},
    {sky:'#34231e',glow:'#df9b62',far:'#56342b',mid:'#39251f',ground:'#403027',accent:'#bf7554',fog:'#c18158',name:'Cinderfen Expanse',chapter:'CHAPTER II',sub:'THE ASHEN REACH',biome:'EMBER WASTES',weather:'CINDERFALL · SUNDOWN',location:'THE BLACKENED MARCH'},
    {sky:'#182b38',glow:'#b8d5dc',far:'#294457',mid:'#1d3542',ground:'#34454c',accent:'#a5c1c2',fog:'#9dbbc2',name:'Frostfall Keep',chapter:'CHAPTER III',sub:'THE FROSTFALL KEEP',biome:'FROSTBOUND CITADEL',weather:'SNOWDRIFT · BLUE HOUR',location:'THE SHIVERING GATE'},
    {sky:'#2b1d36',glow:'#ce86b5',far:'#4a3158',mid:'#30243d',ground:'#40354d',accent:'#bd8fc1',fog:'#a58caf',name:'Veilshade Hollow',chapter:'CHAPTER IV',sub:'THE VIOLET VEIL',biome:'ENCHANTED HOLLOW',weather:'MOONMIST · TWILIGHT',location:'THE SILENT LABYRINTH'},
    {sky:'#1f312f',glow:'#d9e3a4',far:'#3c5745',mid:'#2a4138',ground:'#4a4a31',accent:'#d1ba78',fog:'#91a78a',name:'Sunken Verdant',chapter:'CHAPTER V',sub:'THE DEEP GREEN',biome:'SUBMERGED GARDEN',weather:'RAINFALL · EMERALD DAWN',location:'THE FLOODED ROOTS'},
    {sky:'#3a1c25',glow:'#ef9a70',far:'#65333a',mid:'#49262d',ground:'#55312e',accent:'#d8885a',fog:'#bb7967',name:'Crimson Crucible',chapter:'CHAPTER VI',sub:'THE BLOOD FORGE',biome:'VOLCANIC DEPTHS',weather:'ASHFALL · RED HOUR',location:'THE MELTING ANVIL'}
  ];
  const species=['Bog Skeleton','Mire Zombie','Thorn Orc','Moss Goblin','Iron Dwarf'];
  const ENEMY_CATALOG=[
    ['Bog Skeleton','Bog Dead','UNDEAD','Skeleton'],['Mire Zombie','Mire Walker','UNDEAD','Zombie'],['Thorn Orc','Briar Breaker','BRUTE','Orc'],['Moss Goblin','Moss Sneak','BEAST','Goblin'],['Iron Dwarf','Iron Anvil','DWARVEN','Dwarf'],
    ['Fen Witch','Fen Hexer','ARCANE','Witch'],['Rootbound Slasher','Root Ripper','PLANT','Slasher'],['Briar Hound','Briar Fang','BEAST','Hound'],['Moss Knight','Gloam Knight','KNIGHT','Knight'],['Spore Bat','Cavern Flitter','BEAST','Bat'],
    ['Reed Imp','Reedling','FIEND','Imp'],['Rotcap Shaman','Rotcap Seer','PLANT','Shaman'],['Canker Beetle','Canker Shell','BEAST','Beetle'],['Bog Serpent','Fen Coil','BEAST','Serpent'],['Oldwood Treant','Oldwood Guardian','PLANT','Treant'],
    ['Ash Revenant','Ashen Husk','UNDEAD','Revenant'],['Cinder Ghoul','Cinder Maw','UNDEAD','Ghoul'],['Brimstone Brute','Brimstone Juggernaut','BRUTE','Brute'],['Ember Wraith','Ember Shade','SPIRIT','Wraith'],['Coalbound Orc','Coalbound Marauder','ORC','Orc'],
    ['Scorchwing','Scorch Talon','BEAST','Wyvern'],['Ash Moth','Emberwing','BEAST','Moth'],['Cinder Elf','Cinder Ranger','ELF','Elf'],['Magma Slime','Magma Ooze','ELEMENTAL','Slime'],['Forge Beetle','Furnace Shell','CONSTRUCT','Beetle'],
    ['Rimebound Knight','Frostplate','KNIGHT','Knight'],['Frost Wraith','White Shade','SPIRIT','Wraith'],['Icefang Troll','Icefang','GIANT','Troll'],['Glacial Mage','Glacier Sage','ARCANE','Mage'],['Snowborne Dwarf','Snow Anvil','DWARVEN','Dwarf'],
    ['Hoarfrost Wolf','Rimefang','BEAST','Wolf'],['Yeti','White Giant','GIANT','Yeti'],['Crystal Spider','Glass Spinner','BEAST','Spider'],['Frost Imp','Rimeling','FIEND','Imp'],['Avalanche Golem','Snowbound Stone','CONSTRUCT','Golem'],
    ['Veil Stalker','Veil Hunter','SPIRIT','Stalker'],['Hollow Witch','Hollow Hexer','ARCANE','Witch'],['Violet Shade','Violet Ghost','SPIRIT','Shade'],['Mycelium Horror','Mycelium Mass','PLANT','Horror'],['Eclipse Dryad','Eclipse Blossom','PLANT','Dryad'],
    ['Umbral Moth','Nightwing','BEAST','Moth'],['Moonlit Lynx','Pale Lynx','BEAST','Cat'],['Dream Wisp','Dreamlight','SPIRIT','Wisp'],['Hollow Knight','Veiled Sentinel','KNIGHT','Knight'],['Void Slime','Night Ooze','ELEMENTAL','Slime'],
    ['Drowned Marauder','Drowned Oar','UNDEAD','Marauder'],['Deepwood Serpent','Darkwood Coil','BEAST','Serpent'],['Reedbound Goblin','Reed Sneak','BEAST','Goblin'],['Silt Golem','Siltbound Stone','CONSTRUCT','Golem'],['Tidal Shaman','Tidecaller','ARCANE','Shaman'],
    ['Barnacle Crab','Drowned Shell','BEAST','Crab'],['Sunken Elf','Tide Elf','ELF','Elf'],['Blackfin Shark','Darkfin','BEAST','Shark'],['Brine Witch','Brine Hexer','ARCANE','Witch'],['Coral Treant','Reefwood','PLANT','Treant'],
    ['Crucible Knight','Molten Sentinel','KNIGHT','Knight'],['Ash Daemon','Cinder Fiend','FIEND','Daemon'],['Molten Ogre','Slag Brute','GIANT','Ogre'],['Forge-Wraith','Slag Shade','SPIRIT','Wraith'],['Cinder Dwarf','Ember Anvil','DWARVEN','Dwarf'],
    ['Obsidian Beast','Glass Hound','BEAST','Hound'],['Sulfur Imp','Cinder Imp','FIEND','Imp'],['Magma Wyrm','Lava Coil','DRAGON','Wyvern'],['Cinder Witch','Flame Hexer','ARCANE','Witch'],['Slag Golem','Iron Colossus','CONSTRUCT','Golem']
  ];
  const speciesStyle=[
    {body:'#d4c99d',dark:'#817a62',accent:'#ddd3ae'},
    {body:'#79966b',dark:'#354d3d',accent:'#a5b17a'},
    {body:'#9c5c43',dark:'#53362d',accent:'#d29a56'},
    {body:'#86a65c',dark:'#405639',accent:'#d2bd67'},
    {body:'#aa8060',dark:'#574435',accent:'#d2a452'},
    {body:'#d17a58',dark:'#713f35',accent:'#edb06a'},
    {body:'#b65e52',dark:'#65333a',accent:'#f08a63'},
    {body:'#d2d8e8',dark:'#6c7891',accent:'#f1f3ff'},
    {body:'#9180ac',dark:'#4e4568',accent:'#c7a8da'},
    {body:'#72a8a1',dark:'#3f6667',accent:'#add0be'}
  ];
  const enemyPrefixes=['Ashborn','Rootbound','Cinder','Frost','Veil','Sunken','Dread','Void','Raven','Ancient','Blighted','Iron','Thorn','Skull','Moss','Crimson','Shadow','Bone','Storm','Grave'];
  const rarityData=[['common',1],['uncommon',1.45],['rare',2.05],['epic',3.15],['legendary',5.25],['mythic',8.1],['unique',11.5],['ultra secret',16],['super ultra secret',21],['infinity',420]];
  function save(){try{localStorage.setItem(STORE,JSON.stringify(state));localStorage.setItem(REBIRTH_STORE,JSON.stringify(rebirthData));localStorage.setItem(DEATH_STORE,JSON.stringify(deathData))}catch{}}
  function recordMainCharacterDeath(){deathData.count++;save()}
  function rebirthPointsForWave(wave){let w=Math.max(1,Math.floor(Number(wave)||1));return 10*(Math.floor(w/10)+Math.floor(w/30)+1)}
  function rebirthGoldMultiplier(){return 1+rebirthData.rewards.gold*.25}
  function updateEnemyHP(){const pct=Math.max(0,enemy.hp/enemy.max*100);$('#enemyHP').style.width=`${pct}%`;const bar=$('#enemyHP').parentElement;bar.setAttribute('aria-valuenow',Math.max(0,enemy.hp));bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',enemy.max);$('#enemyHPText').textContent=`${Math.max(0,enemy.hp)} / ${enemy.max}`}
  function chapterIndex(w=state.wave){return Math.floor((w-1)/30)}
  const COSMIC_WAVE=3000;
  const doomPalette={sky:'#170b12',glow:'#ff492d',far:'#37111a',mid:'#241019',ground:'#31151a',accent:'#f04a32',fog:'#8f2827',name:'Doom',chapter:'DOOM DIMENSION',sub:'THE DOOM',biome:'INFERNAL WASTELAND',weather:'ASHFALL · BLOOD MOON',location:'THE DAMNED FRONTIER'};
  const cosmicPalette={sky:'#070418',glow:'#a7d8ff',far:'#1b1745',mid:'#0c0a2b',ground:'#120f36',accent:'#7b6cff',fog:'#5a4bb3',name:'Cosmic Space',chapter:'COSMIC DIMENSION',sub:'THE COSMIC SPACE',biome:'SPACE · GALAXY',weather:'STARFALL · GALACTIC DRIFT',location:'THE CELESTIAL EXPANSE'};
  const COSMIC_ENTITIES=[
    ['Voidborn Stalker','Rift Hunter','COSMIC','Stalker'],
    ['Nebula Wraith','Star Shade','COSMIC','Wraith'],
    ['Star-Eater','Sun Devourer','COSMIC','Horror'],
    ['Galaxy Sentinel','Orbital Knight','COSMIC','Knight'],
    ['Comet Leviathan','Nova Serpent','COSMIC','Serpent'],
    ['Quantum Shade','Phase Wraith','COSMIC','Shade'],
    ['Astral Devourer','Void Maw','COSMIC','Ghoul'],
    ['Nova Golem','Starforged Colossus','COSMIC','Golem'],
    ['Constellation Serpent','Zodiac Wyrm','COSMIC','Wyvern'],
    ['Dark Matter Fiend','Antimatter Imp','COSMIC','Daemon'],
    ['Supernova Herald','Star Witch','COSMIC','Mage'],
    ['Celestial Reaver','Moonblade','COSMIC','Reaver'],
    ['Eclipse Spider','Void Spinner','COSMIC','Spider'],
    ['Meteor Hound','Comet Fang','COSMIC','Hound']
  ];
  const COSMIC_BOSSES=['The Star-Eater','Galactic Overmind','Void Colossus','The Chrono Nebula','The Cosmic Devourer','The Quasar Tyrant'];
  const COSMIC_ELITES=['Nebula Warden','Star Reaver','Galaxy Inquisitor','Cosmic Archon','Celestial Tyrant'];
  function mapIndex(w=state.wave){return chapterIndex(w)%palettes.length}
  function localWave(w=state.wave){return (w-1)%30+1}
  function doomWave(w=state.wave){return Math.max(1,w-999)}
  function cosmicWave(w=state.wave){return Math.max(1,w-COSMIC_WAVE+1)}
  function abyssWave(w=state.wave){return Math.max(1,w-999)}
  function activePalette(w=state.wave){return w>=COSMIC_WAVE?cosmicPalette:w>=1000?doomPalette:palettes[mapIndex(w)]}
  function makeEnemy(w){
    const chapter=chapterIndex(w),map=mapIndex(w),local=localWave(w);
    const cosmic=w>=COSMIC_WAVE;
    const doom=w>=1000&&!cosmic;
    const abyss=doom||cosmic;
    const secretBoss=Math.random()<.001;
    const dragon=!secretBoss&&w>0&&w%100===0;
    const boss=secretBoss||dragon||local===30;
    const elite=!boss&&local%10===0;
    // Catalog rows are organized by region: bog, ash, frost, void, and tide.
    // Normal enemies rotate deterministically through all 55 kinds; regional compatibility
    // remains available through row alternates and biome-specific kind ranges.
    const regionalRanges=[[0,14],[15,24],[25,34],[35,44],[45,54],[55,64]];
    const range=regionalRanges[map]||regionalRanges[0];
    let kind,catalogKind;
    if(cosmic){
      kind=(Math.floor((w-1)/2)+chapter*3+(Math.floor(w/30)%5)*2)%COSMIC_ENTITIES.length;
      catalogKind=COSMIC_ENTITIES[kind];
    }else{
      kind=range[0]+((Math.floor((w-1)/2)+chapter*3+(Math.floor(w/30)%5)*2)%(range[1]-range[0]+1));
      catalogKind=ENEMY_CATALOG[kind];
    }
    let regionalNames=[['Bog Skeleton','Rootbound Slasher','Fen Witch','Briar Hound','Moss Knight'],['Ash Revenant','Cinder Ghoul','Brimstone Brute','Ember Wraith','Coalbound Orc'],['Rimebound Knight','Frost Wraith','Icefang Troll','Glacial Mage','Snowborne Dwarf'],['Veil Stalker','Hollow Witch','Violet Shade','Mycelium Horror','Eclipse Dryad'],['Drowned Marauder','Deepwood Serpent','Reedbound Goblin','Silt Golem','Tidal Shaman'],['Crucible Knight','Ash Daemon','Molten Ogre','Forge-Wraith','Cinder Dwarf']];
    let bossNames=['The Root-King','Ashen Colossus','Warden of Rime','The Violet Sovereign','The Sunken Heart','Crucible Tyrant'];let cycleBoss=bossNames.map((name,i)=>`${name} ${chapter>5?`of Cycle ${Math.floor(chapter/palettes.length)+1}`:''}`.trim());
    const variant=((w-1)%100)+1;
    let name;
    if(cosmic){
      const cosmicChapter=Math.floor(Math.max(0,w-COSMIC_WAVE)/30);
      if(secretBoss)name=`The Cosmic Sovereign · ${cosmicPalette.sub.replace('THE ','')}`;
      else if(dragon)name=`Cosmic ${['Star','Nebula','Quasar','Void','Galaxy','Supernova'][Math.floor(w/100-1)%6]} Dragon`;
      else if(boss)name=`${COSMIC_BOSSES[cosmicChapter%COSMIC_BOSSES.length]}${cosmicChapter>=COSMIC_BOSSES.length?` of Cycle ${Math.floor(cosmicChapter/COSMIC_BOSSES.length)+1}`:''}`;
      else if(elite)name=`Cosmic ${COSMIC_ELITES[kind%COSMIC_ELITES.length]}`;
      else name=`Cosmic ${((w/3)%2>1)?catalogKind[1]:catalogKind[0]}`;
    }else{
      name=secretBoss?`The Secret Sovereign · ${palettes[map].sub.replace('THE ','')}`:dragon?`Ancient ${['Ember','Mire','Frost','Void','Drowned','Crucible'][Math.floor(w/100-1)%6]} Dragon`:boss?cycleBoss[map]:elite?[`Bone Abbot of ${palettes[map].sub.replace('THE ','')}`,`Rotting Herald of ${palettes[map].sub.replace('THE ','')}`,`Bloodroot Brute of ${palettes[map].sub.replace('THE ','')}`,`Cave-Crown Sneak of ${palettes[map].sub.replace('THE ','')}`,`Anvilthane of ${palettes[map].sub.replace('THE ','')}`][kind%5]:catalogKind[0];
      if(!secretBoss&&!dragon&&!boss&&!elite&&((w/3)%2>1))name=catalogKind[1];
      if(doom)name=`Doom ${name}`;
    }
    let waveScale=1+Math.max(0,w-1)*.018;
    let baseHp=22+Math.pow(w,1.22)*6;
    let defense=secretBoss?30:dragon?25:boss?20:elite?15:10;
    let dimensionDepth=Math.max(0,w-1000),dimensionRamp=Math.min(1,dimensionDepth/200);
    let abyssHpScale=abyss?(1+1.5*dimensionRamp)*Math.pow(1.003,dimensionDepth):1;
    // All Doom and Cosmic enemies deal 65% less damage than their raw scaling.
    let abyssAttackScale=abyss?0.35*(1+2.5*dimensionRamp)*Math.pow(1.004,dimensionDepth):1;
    let max=Math.max(1,Math.round(baseHp*waveScale*abyssHpScale*(secretBoss?18:dragon?22:boss?9.6:elite?4.25:1.35)*(1-defense/100)));
    let attackBase=4.2+Math.pow(w,.82)*.95;
    let prefix=cosmic?'Starforged':doom?'Doomtouched':enemyPrefixes[Math.floor((w-1)/100)%enemyPrefixes.length];
    let attackSpeed=Math.max(.58,1.55*(secretBoss?0.76:dragon?0.72:boss?0.82:elite?0.88:1)-Math.floor(w/50)*0.018-Math.floor(w/100)*0.035);
    if(abyss){
      let abyssBossDepth=dimensionDepth;
      attackSpeed=Math.max(.16,attackSpeed*(.76+.24*(1-dimensionRamp))*(boss?(1-Math.min(.42,abyssBossDepth*.002))*(.62+.38*(1-dimensionRamp)):1));
    }
    const rarityNames=['common','uncommon','rare','epic','legendary','mythic','unique','ultra secret','super ultra secret'];let tier=secretBoss?7:dragon?7:boss?Math.min(7,5+chapter%3):elite?Math.min(6,3+Math.floor(w/100)):Math.min(5,Math.floor(w/30));let gearRarity=rarityNames[Math.max(0,tier)];let gearPalettes={common:['#6f765f','#9a9275','#77745f'],uncommon:['#7f9770','#b1a96d','#78956f'],rare:['#6f8da0','#70b1bd','#9aaab0'],epic:['#746785','#a576ad','#8e78a0'],legendary:['#a08a4d','#d8b66a','#c6a85f'],mythic:['#8e5d7d','#d68bb4','#bd739e'],unique:['#879695','#cbd3cd','#aebbb7'],'ultra secret':['#8b8063','#d7c58b','#b8a768'],'super ultra secret':['#3b0808','#ff2020','#ff7777']};let gp=gearPalettes[gearRarity];let gear={rarity:gearRarity,Head:{armor:gp[0],trim:gp[1]},Chest:{armor:gp[0],trim:gp[1]},Hands:{armor:gp[2],trim:gp[1]},Boots:{armor:gp[0],trim:gp[1]},Weapon:{blade:gp[1],trim:gp[2]}};
    // Abyss bosses hit hard, but are tuned to leave the hero standing after several blows instead of one-shotting.
    let abyssBossAttackScale=abyss&&boss?(0.30+0.18*dimensionRamp):1;let critRate=abyss&&boss?20:0;let critDamage=abyss&&boss?125:0;return{name,kind,variant,prefix,max,hp:max,defense,elite,boss,dragon,secretBoss,doom,cosmic,abyss,critRate,critDamage,lifestealReduction:abyss&&boss?15:0,map,chapter,local,catalogKind,gear,spriteSet:Math.floor((Math.max(1,w)-1)/30),attack:Math.round(attackBase*waveScale*abyssAttackScale*abyssBossAttackScale*(secretBoss?3.1:dragon?4.8:boss?2.75:elite?1.95:1.15)),attackSpeed,alive:true}
  }
  let enemy = makeEnemy(state.wave);
  let enemyIdentity = 0;
  function guardMitigation(defense){
    // Defense is a whole-number stat used internally for diminishing mitigation: 100 Defense = 50% reduction, capped at 90%.
    const d=Math.max(0,Number(defense)||0);
    return Math.min(90,100*d/(d+100));
  }
  function mitigateEnemyDamage(target,raw,ignore=0,trueDamage=false){
    if(trueDamage)return Math.max(1,Math.round(raw));
    const curseShred=target===enemy&&classHasPassive('Hellspore Frenzy')?Math.min(.60,demonCurseStacks*.03):0;
    const shred=target===enemy?Math.min(.85,activeAstralStacks()*.05+curseShred):0;
    const defense=(Number(target?.defense)||0)*(1-shred);
    return Math.max(1,Math.round(raw*(1-defense*(1-ignore)/100)));
  }
  function calc(){let gear=Object.values(state.gear).reduce((a,it)=>{if(it){a.damage+=it.damage||0;a.hp+=it.hp||0;a.speed+=it.speed||0;a.defense+=it.defense||0;a.critRate+=it.critRate||0;a.critDamage+=it.critDamage||0}return a},{damage:0,hp:0,speed:0,defense:0,critRate:0,critDamage:0});let cls=classes[state.class]||{hp:1,damage:1,speed:1,defense:0};let r=rebirthData.rewards;
    let passiveHp=cls.passive==='Overgrowth'?1.08:cls.passive==='Unbroken'?1.25:cls.passive==='Evergreen Reign'?1.18:1;
    let passiveDamage=cls.passive==='War Rhythm'?1.10:cls.passive==='Tectonic Might'?1.20:cls.passive==='Worldroot'?1.25:1;
    let passiveSpeed=cls.passive==='Shadowstep'?1.08:cls.passive==='Trailblazer'?1.10:cls.passive==='Night Court'?1.14:cls.passive==='Unseen Crown'?1.18:1;
    let passiveDefense=cls.passive==='Iron Resolve'?8:cls.passive==='Dawnward'?12:cls.passive==='Briar Guard'?10:cls.passive==='Watchful'?15:cls.passive==='Living Bastion'?20:0;
    let passiveCrit=cls.passive==='Keen Sight'?4:cls.passive==='Perfect Ambush'?10:cls.passive==='Star Guidance'?12:cls.passive==='Omniscience'?18:0;
    let passiveCritDamage=cls.passive==='Wildcasting'?12:cls.passive==='Arcane Edge'?15:cls.passive==='Eclipse Shot'?25:cls.passive==='Astral Focus'?30:0;
    let passiveLifesteal=cls.passive==='Renewing Roots'||cls.passive2==='Renewing Roots'?2:cls.passive==='Last Secret'?4:cls.passive==='Undying Memory'?6:0;
    if(cls.passive==='Radiant Mycelium'){passiveHp*=1.20;passiveDefense+=18}
    if(cls.passive==='Crimson Hunger'){passiveDamage*=1.25;passiveLifesteal+=5}
    if(cls.passive==='Abyssal Sight'){passiveCrit+=15;passiveCritDamage+=30}
    if(cls.passive==='Starroot Tempo'){passiveSpeed*=1.20;passiveCrit+=15}
    if(cls.bonus){
      const b=cls.bonus;
      if(b.hp)passiveHp*=b.hp;
      if(b.damage)passiveDamage*=b.damage;
      if(b.speed)passiveSpeed*=b.speed;
      if(b.defense)passiveDefense+=b.defense;
      if(b.critRate)passiveCrit+=b.critRate;
      if(b.critDamage)passiveCritDamage+=b.critDamage;
      if(b.lifesteal)passiveLifesteal+=b.lifesteal;
    }
    const astral=cls.passive3==='Starfall Constellation'?Math.min(10,astralStacks):0;
    if(reaperEvolutionReady()){passiveDamage*=1.25;passiveCrit+=10;}if(reaperAscensionReady()){passiveDamage*=1.3;passiveCrit+=10;passiveCritDamage+=30;}if(reaperTranscendedReady()){passiveDamage*=1.4;passiveCrit+=15;passiveCritDamage+=20;passiveSpeed*=1.2;}if(reaperMasteredReady()){passiveDamage*=1.5;passiveCrit+=20;passiveCritDamage+=30;passiveLifesteal+=10;}if(reaperPerfectedReady()){passiveDamage*=1.6;passiveCrit+=25;passiveCritDamage+=40;passiveLifesteal+=15;}if(reaperCrownedReady()){passiveDamage*=1.7;passiveCrit+=30;passiveCritDamage+=50;passiveLifesteal+=20;passiveSpeed*=1.25;}if(reaperEighthReady()){passiveDamage*=1.8;passiveCrit+=35;passiveCritDamage+=60;passiveLifesteal+=25;passiveSpeed*=1.3;}if(reaperNinthReady()){passiveDamage*=1.9;passiveCrit+=40;passiveCritDamage+=70;passiveLifesteal+=30;passiveSpeed*=1.35;}if(reaperTenthReady()){passiveDamage*=2.0;passiveCrit+=45;passiveCritDamage+=80;passiveLifesteal+=35;passiveSpeed*=1.4;}
    const infinitySet=slotNames.every(slot=>isInfinityRarity(state.gear?.[slot]?.rarity));
    let maxHp=Math.round((100+upgradeStatBonus('hp',15)+state.stats.hp*10+r.hp*25+gear.hp)*cls.hp*passiveHp)*(infinitySet?3:1);
    const warriorShieldDamage=state.class==='warrior'&&warriorShieldStacks>=8?1.20:1;
    const berserker=state.class==='berserker';
    const berserkerLowHp=berserker&&state.hp<=maxHp*.80;
    const berserkerHaste=berserker&&state.hp<=maxHp*.60?1.20:1;
    const phoenixAscended=state.class===PHOENIX_CLASS_ID&&phoenixReviveUsed;
    const damage=(((12+upgradeStatBonus('damage',2)+state.stats.damage*2+r.damage*3+gear.damage)*cls.damage*passiveDamage*warriorShieldDamage*(1+astral*.05))+(berserkerLowHp?20:0))*(state.class==='primaltitan'&&primalTitanTransformed?1.6:1)*(phoenixAscended?4:1);
    const speed=(1+upgradeStatBonus('speed',.08)+state.stats.speed*.05+r.speed*.10+gear.speed)*cls.speed*passiveSpeed*(1+astral*.05)*berserkerHaste;
    const defense=Math.max(0,Math.round(upgradeStatBonus('defense',2)+state.stats.defense+r.defense*3+cls.defense+passiveDefense+gear.defense))*(infinitySet?4:1)*(phoenixAscended?5:1);
    const infinityCritRate=infinitySet?100:Math.max(0,Math.min(100,Math.min(75,r.critRate*.1+passiveCrit+gear.critRate)+astral*5));
    const infinityDamage=infinitySet?damage*5:damage;
    const infinitySpeed=infinitySet?speed*2:speed;
    return{maxHp,damage:infinityDamage,speed:infinitySpeed,defense,critRate:infinityCritRate,critDamage:r.critDamage*25+passiveCritDamage+gear.critDamage+astral*25+(infinitySet?1000:0),lifesteal:Math.min(25,r.lifesteal*.5+passiveLifesteal+(berserkerLowHp?10:0)),astralStacks:astral}}
  function mapStart(w=state.wave){return chapterIndex(w)*30+1}
  function advancementLevel(){if(!state.initialClass||state.initialClass==='secret')return null;return advancementMilestones.find(level=>state.level>=level&&!state.advances[level])||null}
  function selectClass(key){
    if(!classes[key])return;
    const secretChoice=SECRET_CLASS_IDS.includes(key);
    if(!state.initialClass){
      if(state.class!==null)return;
      if(secretChoice){
        if(key===PHOENIX_CLASS_ID){if(!phoenixUnlocked()||state.level<10)return}
        else if(key===GRIM_REAPER_CLASS_ID){if(!grimReaperUnlocked()||state.level<10)return}
        else if(state.level<SECRET_CLASS_LEVEL)return;
        let oldMax=calc().maxHp,healthRatio=oldMax>0?state.hp/oldMax:1;
        state.initialClass='secret';state.class=key;
        advancementMilestones.forEach(level=>state.advances[level]=null);
        state.hp=Math.max(1,Math.min(calc().maxHp,Math.round(healthRatio*calc().maxHp)));
      }else{
        if(state.level<10||state.level>=SECRET_CLASS_LEVEL)return;
        const root=classes[key].root;if(!['warrior','mage','assassin','archer'].includes(root)||key!==root)return;
        let oldMax=calc().maxHp,healthRatio=oldMax>0?state.hp/oldMax:1;
        state.initialClass=key;state.class=key;
        state.hp=Math.max(1,Math.min(calc().maxHp,Math.round(healthRatio*calc().maxHp)));
      }
    }else{
      if(secretChoice||state.initialClass==='secret')return;
      const milestone=advancementLevel();if(!milestone)return;
      const previousIndex=advancementMilestones.indexOf(milestone)-1;
      const previousKey=previousIndex<0?state.initialClass:state.advances[advancementMilestones[previousIndex]];
      if(!advancementChoices(milestone,previousKey).includes(key))return;
      let oldMax=calc().maxHp,healthRatio=oldMax>0?state.hp/oldMax:1;
      state.advances[milestone]=key;state.class=key;
      state.hp=Math.max(1,Math.min(calc().maxHp,Math.round(healthRatio*calc().maxHp)));
    }
    astralStacks=0;astralStarAnim=0;warriorShieldStacks=0;warriorShieldHp=0;clearDruidBearProgress();clearBerserkerProgress();clearPrimalTitanProgress();clearWindrangerProgress();clearGodMushroomProgress();clearDemonicMushroomProgress();clearVoidMushroomProgress();phoenixReviveUsed=false;phoenixReviveAnim=0;clearGrimReaperProgress();updateUI();renderTab();save();toast(secretChoice?`Secret class ${classes[key].name} awakened permanently.`:`${classes[key].name} class chosen permanently.`)
  }
  function xpGoal(){return Math.round(90*Math.pow(state.level,1.28)+20)}
  function fmt(n){return Number.isInteger(n)?n:n.toFixed(1)}
  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2100)}
  function slotForType(type){return slotNames.find(n=>n.toLowerCase()===type.toLowerCase())||'Weapon'}
  function itemName(slot,rarity){const names={Head:['Cap of the Deepwood','Cinder-Crown','Snowmelt Shroomcap'],Chest:['Barkweave Hauberk','Emberguard Vest','Frostbound Carapace'],Hands:['Mossgrip Mitts','Ash-knuckle Wraps','Rimeclasp Gloves'],Boots:['Fernstalker Boots','Cinderstep Greaves','Tundra Treads'],Weapon:['Thornwake Blade','Coalheart Cleaver','Winterspore Glaive']};const pool=names[slot]||names.Weapon;return pool[Math.floor(Math.random()*pool.length)]}
  function addGearToBag(item){
    const slotIndices=[];
    for(let i=0;i<state.bag.length;i++)if(state.bag[i].slot===item.slot)slotIndices.push(i);
    if(slotIndices.length>=GEAR_STORAGE_CAP){
      let worstIndex=slotIndices[0];
      for(const i of slotIndices){
        const a=state.bag[i],b=state.bag[worstIndex];
        if(rarityRank(a.rarity)<rarityRank(b.rarity)||(rarityRank(a.rarity)===rarityRank(b.rarity)&&itemPower(a)<itemPower(b)))worstIndex=i;
      }
      const worst=state.bag[worstIndex];
      const newRank=rarityRank(item.rarity),worstRank=rarityRank(worst.rarity);
      if(newRank<worstRank||(newRank===worstRank&&itemPower(item)<=itemPower(worst))){
        const value=sellValue(item);state.gold+=value;toast(`${item.slot} storage full (${GEAR_STORAGE_CAP}) · ${item.name} auto-sold (+${value}g)`);return false;
      }
      state.bag.splice(worstIndex,1);const value=sellValue(worst);state.gold+=value;toast(`${item.slot} storage full (${GEAR_STORAGE_CAP}) · ${worst.name} auto-sold (+${value}g)`);
    }
    state.bag.push(item);return true;
  }
  function rollLoot(guaranteed=false){
    // Independent 0.01% kill roll; it is not blocked by the ordinary 27% loot gate.
    if(Math.random()<.0001){
      const rarity=9,slot=slotNames[Math.floor(Math.random()*slotNames.length)],rarityName=rarityData[rarity][0];
      const mult=rarityData[rarity][1],power=Math.max(1,Math.round((2+state.wave*.14)*mult));
      const palette=['#05071a','#1d7fff','#69b8ff'];
      const item={id:Date.now()+Math.random(),name:itemName(slot,rarityName),slot,rarity:rarityName,damage:0,hp:0,speed:0,defense:0,critRate:0,critDamage:0,cap:palette[0],trim:palette[1],armor:palette[0],blade:palette[2]};
      const preferred={Weapon:'damage',Chest:'hp',Head:'hp',Boots:'speed',Hands:'speed'}[slot];
      const allowed=['damage','hp','speed'];
      const stats=[preferred,...allowed.filter(stat=>stat!==preferred).sort(()=>Math.random()-.5)].slice(0,5);
      const scale={damage:1.32*20,hp:3.05*20,speed:.021*20};
      for(const stat of stats){
        if(stat==='damage')item.damage=Math.max(1,Math.round(power*scale.damage*(.9+Math.random()*.2)));
        if(stat==='hp')item.hp=Math.max(1,Math.round(power*scale.hp*(.9+Math.random()*.2)));
        if(stat==='speed')item.speed=Number((power*scale.speed*(.9+Math.random()*.2)).toFixed(2));
      }
      const secondaryScale=Math.max(1,Math.round(state.wave*.14));
      item.defense=Math.max(1,Math.round((3+secondaryScale*.18)*20));
      item.critRate=Math.max(1,Math.round((2+secondaryScale*.06)*20));
      item.critDamage=Math.max(8,Math.round((12+secondaryScale*.35)*20));
      if(addGearToBag(item))toast('Infinity gear dropped!');
      return;
    }
    if(!guaranteed&&Math.random()>.27)return;
    let r=Math.random(),rarity=r<.50?0:r<.80?1:r<.94?2:r<.97?3:r<.98?4:r<.986?5:r<.998?6:7;
    if(enemy.secretBoss){rarity=7}else if(!enemy.boss){rarity=Math.min(rarity,5)}else if(enemy.dragon){rarity=r<.40?4:r<.65?5:r<.85?6:7}else{rarity=r<.55?4:r<.78?5:r<.93?6:7}
    let slot=slotNames[Math.floor(Math.random()*slotNames.length)];
    if(enemy.abyss&&enemy.boss){
      const abyssBossRoll=Math.random();
      rarity=abyssBossRoll<.70?5:abyssBossRoll<.95?6:abyssBossRoll<.99?7:8;
      if(rarity===8)toast('Super Ultra Secret gear dropped!');
    }
    let mult=rarityData[rarity][1],power=Math.max(1,Math.round((2+state.wave*.14)*mult));
    let rarityName=rarityData[rarity][0];
    let palette={common:['#775b47','#d4b674','#b9ad84'],uncommon:['#566b49','#c4d28a','#b3c58a'],rare:['#4d6270','#b7d6de','#9bc8d4'],epic:['#69516f','#e2b9e8','#d5abe3'],legendary:['#806b35','#f3cf73','#ffe39a'],mythic:['#704f76','#ef9ad7','#ffc1e8'],unique:['#4d5558','#d9e1df','#ffffff'],'ultra secret':['#090909','#c2b889','#e5dcc1'],'super ultra secret':['#3b0808','#ff2020','#ff7777'],'infinity':['#05071a','#1d7fff','#69b8ff']}[rarityName];
    let statCount=rarity>=5?5:rarity>=3?3:rarity>=2?2:rarity===1?2:1;
    let item={id:Date.now()+Math.random(),name:itemName(slot,rarityName),slot,rarity:rarityName,damage:0,hp:0,speed:0,defense:0,critRate:0,critDamage:0,cap:palette[0],trim:palette[1],armor:palette[0],blade:palette[2]};
    let preferred={Weapon:'damage',Chest:'hp',Head:'hp',Boots:'speed',Hands:'speed'}[slot];
    let allowed=['damage','hp','speed'];
    let stats=[preferred,...allowed.filter(stat=>stat!==preferred).sort(()=>Math.random()-.5)].slice(0,statCount);
    const highRarityScale={legendary:{damage:.82,hp:2.25,speed:.016},mythic:{damage:.92,hp:2.40,speed:.017},unique:{damage:1.04,hp:2.55,speed:.018},'ultra secret':{damage:1.16,hp:2.70,speed:.019},'super ultra secret':{damage:1.32,hp:3.05,speed:.021}}[rarityName];
    for(const stat of stats){
      if(stat==='damage')item.damage=Math.max(1,Math.round(power*(highRarityScale?highRarityScale.damage:.75)*(highRarityScale?(.9+Math.random()*.2):(.8+Math.random()*.4))));
      if(stat==='hp')item.hp=Math.max(1,Math.round(power*(highRarityScale?highRarityScale.hp:1.35)*(.9+Math.random()*.2)));
      if(stat==='speed')item.speed=Number((power*(highRarityScale?highRarityScale.speed:.012)*(.9+Math.random()*.2)).toFixed(2));
    }
    if(rarityName==='super ultra secret'){
      const secondaryScale=Math.max(1,Math.round(state.wave*.14));
      item.defense=Math.max(1,Math.round(3+secondaryScale*.18));
      item.critRate=Math.max(1,Math.round(2+secondaryScale*.06));
      item.critDamage=Math.max(8,Math.round(12+secondaryScale*.35));
    }
    addGearToBag(item);
  }
  function levelUp(){while(state.xp>=xpGoal()){state.xp-=xpGoal();state.level++;state.points+=3;state.hp=calc().maxHp;toast(`Level ${state.level}! +3 stat points · fully healed`);$('#statPointBadge').classList.remove('badge-hidden');const secretUnlock=state.level===SECRET_CLASS_LEVEL&&!state.initialClass&&!state.class;const normalMilestone=[10,20,40,60,100,200,500,1000].includes(state.level)&&state.initialClass!=='secret';if(normalMilestone||secretUnlock){currentTab='class';state.tab='class';toast(secretUnlock?'Level 150 reached — a hidden calling awakens!':state.level===10?'Level 10 reached — choose your calling!':`Level ${state.level} reached — choose an advancement!`);renderTab()}}}
  function awardKill(){let defeatedEnemy=enemy;if(state.class===GRIM_REAPER_CLASS_ID){const rs=reaperStage();if(rs===0){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_EVOLUTION_KILLS){state.reaperStage=1;state.reaperKills=0;toast('Grim Reaper evolved — Second Form awakened! Kill count reset toward the Third Form.');floatText('EVOLVE',286,58,'#e7ecef');}}else if(rs===1){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_ASCENSION_KILLS){state.reaperStage=2;state.reaperKills=0;toast('Grim Reaper ascended — Third Form awakened! Kill count reset toward the Fourth Form.');floatText('ASCEND',286,58,'#f4f7fa');}}else if(rs===2){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_TRANSCENDENCE_KILLS){state.reaperStage=3;state.reaperKills=0;toast('Grim Reaper transcended — Fourth Form awakened! Kill count reset toward the Fifth Form.');floatText('TRANSCEND',286,58,'#bfeeff');}}else if(rs===3){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_MASTERY_KILLS){state.reaperStage=4;state.reaperKills=0;toast('Grim Reaper mastered — Fifth Form awakened! Kill count reset toward the Sixth Form.');floatText('MASTERED',286,58,'#ffd27a');}}else if(rs===4){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_PERFECTION_KILLS){state.reaperStage=5;state.reaperKills=0;toast('Grim Reaper perfected — Sixth Form awakened! Kill count reset toward the Seventh Form.');floatText('PERFECTED',286,58,'#8fe9ff');}}else if(rs===5){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_CROWNING_KILLS){state.reaperStage=6;state.reaperKills=0;toast('Grim Reaper crowned — Seventh Form awakened! Kill count reset toward the Eighth Form.');floatText('CROWNED',286,58,'#a9ffd9');}}else if(rs===6){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_EIGHTH_FORM_KILLS){state.reaperStage=7;state.reaperKills=0;toast('Grim Reaper ascended beyond the end — Eighth Form awakened! Kill count reset toward the Ninth Form.');floatText('EIGHTH FORM',286,58,'#f1ddff');}}else if(rs===7){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_NINTH_FORM_KILLS){state.reaperStage=8;state.reaperKills=0;toast('Grim Reaper defied the final gate — Ninth Form awakened! Kill count reset toward the Tenth Form.');floatText('NINTH FORM',286,58,'#c8f8ff');}}else if(rs===8){state.reaperKills=Math.max(0,Math.floor(Number(state.reaperKills)||0))+1;if(state.reaperKills>=GRIM_REAPER_TENTH_FORM_KILLS){state.reaperStage=9;state.reaperKills=0;toast('Grim Reaper became death eternal — Tenth Form awakened!');floatText('TENTH FORM',286,58,'#defcff');}}}astralStacks=0;clearAssassinPoison();clearDruidBearProgress();clearWindrangerProgress();clearPrimalTitanProgress();clearGodMushroomProgress();clearDemonicMushroomProgress();clearVoidMushroomProgress();let abyssGoldMultiplier=enemy.abyss?(enemy.boss?5:enemy.elite?3:2):1;let gold=Math.round((8+state.wave*1.45)*(enemy.elite?2:enemy.boss?5:1)*abyssGoldMultiplier*rebirthGoldMultiplier());let gems=enemy.dragon?25:enemy.boss?12:enemy.elite?4:2+Math.floor(state.wave/30);gems=Math.max(1,gems);let levelFactor=1+Math.max(0,state.level-1)*.018;let xp=Math.round((30+state.wave*2.15)*levelFactor*(enemy.elite?1.65:enemy.boss?3.5:1));state.gold+=gold;state.gems+=gems;state.xp+=xp;state.kills++;levelUp();if(defeatedEnemy.boss){state.hp=calc().maxHp;toast(defeatedEnemy.secretBoss?(defeatedEnemy.cosmic?'Cosmic Sovereign defeated · Ultra Secret gear guaranteed! · fully healed!':'Secret Sovereign defeated · Ultra Secret gear guaranteed! · fully healed!'):defeatedEnemy.dragon?(defeatedEnemy.cosmic?'Cosmic Dragon defeated · stardust claimed! · fully healed!':'Ancient Dragon defeated · gems claimed! · fully healed!'):(defeatedEnemy.cosmic?'Cosmic boss defeated · stardust claimed! · fully healed!':'Boss defeated · gems claimed! · fully healed!'))}const dropGranted=enemy.boss||enemy.elite||Math.random()<.35;rollLoot(dropGranted);victoryTimer=.65;enemyAttackClock=0;combatClock=0;$('#waveState').textContent=enemy.boss?'GATE BROKEN':'VICTORY';$('#sceneCaption').textContent=enemy.boss?'A chapter ends. The road opens.':'The path falls quiet — for a breath.';floatText(`+${gold}g`,298,78,'#f1d17b');floatText(`+${gems} ◆`,298,92,'#bfe4dc');if(enemy.local===30&&enemy.map<2){toast(`${palettes[enemy.map].sub} cleared — onward!`)}updateUI();save()}
  function allocate(stat,count=1){count=Number(count)||1;if(state.points<1)return;count=Math.min(count,state.points);for(let i=0;i<count;i++){state.points--;state.stats[stat]++;if(stat==='hp')state.hp=Math.min(calc().maxHp,state.hp+10)}updateUI();renderTab();save();toast(`${stat.toUpperCase()} improved ×${count}.`)}
  function upgradePurchaseMultiplier(resultRank){return resultRank>=100?2.5:resultRank>=10?1.5:1}
  function upgradeNextMultiplier(stat){return upgradePurchaseMultiplier((Number(state.upgrade[stat])||0)+1)}
  function upgradeStatBonus(stat,base){
    const rank=Math.max(0,Math.floor(Number(state.upgrade[stat])||0));
    const firstTier=Math.min(rank,9);
    const secondTier=Math.min(Math.max(0,rank-9),90)*1.5;
    const thirdTier=Math.max(0,rank-99)*2.5;
    return base*(firstTier+secondTier+thirdTier);
  }
  function upgradeCost(stat){let baseCost={hp:50,damage:55,speed:65,defense:60}[stat];return Math.round(baseCost*Math.pow(1.2,state.upgrade[stat]))}
  function affordableUpgradeCount(stat,limit){let total=0,purchased=0,rank=state.upgrade[stat];const baseCost={hp:50,damage:55,speed:65,defense:60}[stat];while(purchased<limit){const cost=Math.round(baseCost*Math.pow(1.2,rank+purchased));if(total+cost>state.gold)break;total+=cost;purchased++}return purchased}
  function buyUpgrade(stat,count=1){count=Number(count)||1;count=affordableUpgradeCount(stat,count);if(count<1){toast('Not enough gold for that upgrade.');return}for(let i=0;i<count;i++){const cost=upgradeCost(stat);state.gold-=cost;state.upgrade[stat]++;if(stat==='hp')state.hp+=15*upgradePurchaseMultiplier(state.upgrade[stat])}updateUI();renderTab();save();toast(`${stat.toUpperCase()} permanently improved ×${count}.`)}
  function equipItem(id){let i=state.bag.findIndex(x=>x.id===id);if(i<0)return;let item=state.bag.splice(i,1)[0],old=state.gear[item.slot];state.gear[item.slot]=item;if(old)state.bag.unshift(old);state.hp=Math.min(calc().maxHp,state.hp);updateUI();renderTab();save();toast(`${item.name} equipped`)}
   function itemPower(it){return (it.damage||0)+(it.hp||0)+(it.speed||0)*20}
   function weaponPower(it){return it.slot==='Weapon'?(it.damage||0):itemPower(it)}
   function rarityRank(r){return Math.max(0,rarityData.findIndex(x=>x[0]===r))}
  function sellValue(item){return Math.round(8+state.wave*.25+((item.damage||0)+(item.hp||0))*2)}
  function sellItem(id){let i=state.bag.findIndex(x=>x.id===id);if(i<0)return;let item=state.bag.splice(i,1)[0],value=sellValue(item);state.gold+=value;updateUI();renderTab();save();toast(`${item.name} sold for ${value} gold`)}
  function sellAllUnequipped(){if(!state.bag.length){toast('No unequipped gear to sell.');return}const count=state.bag.length,total=state.bag.reduce((sum,it)=>sum+sellValue(it),0);state.bag=[];state.gold+=total;state.inventoryPage=0;updateUI();renderTab();save();toast(`Sold ${count} unequipped item${count===1?'':'s'} for ${total} gold`)}
  function buyOrEquipSkin(id){const prices={classic:0,ember:80,moss:120,frost:180,void:260,royal:400};const names={classic:'Classic Thimblecap',ember:'Embercoat',moss:'Mossborn',frost:'Rimeveil',void:'Duskleaf',royal:'Goldcrest'};if(!prices.hasOwnProperty(id))return;if(state.ownedSkins.includes(id)){state.equippedSkin=id;toast(`${names[id]} equipped`)}else{const price=prices[id];if(state.gems<price){toast(`Need ${price-state.gems} more gems`);return}state.gems-=price;state.ownedSkins.push(id);state.equippedSkin=id;toast(`${names[id]} unlocked and equipped`)}updateUI();renderTab();save()}
  function buyRebirthUpgrade(stat,count=1){count=Number(count)||1;count=Math.min(count,rebirthData.points);if(count<1){toast('Not enough Rebirth Stats points.');return}rebirthData.points-=count;rebirthData.rewards[stat]=(rebirthData.rewards[stat]||0)+count;if(stat==='hp')state.hp=Math.min(calc().maxHp,state.hp+25*count);updateUI();renderTab();save();toast(`Rebirth upgrade improved ×${count}.`)}
  function updateUI(){
    let stats=calc(),map=activePalette(),num=String(state.wave).padStart(2,'0');
    const cosmic=state.wave>=COSMIC_WAVE;
    const doom=state.wave>=1000&&!cosmic;
    const dimensionWave=cosmic?cosmicWave():doom?doomWave():localWave();
    const dimensionLabel=cosmic?'COSMIC DIMENSION':doom?'DOOM DIMENSION':`CHAPTER ${chapterIndex()+1}`;
    const progressPct=cosmic||doom?((dimensionWave-1)%30+1)/30*100:dimensionWave/30*100;
    $('#mapName').textContent=map.name;
    $('#chapterEyebrow').innerHTML=`${dimensionLabel} <span>·</span> ${map.sub}`;
    $('#biomeText').textContent=map.biome;
    $('#weather').textContent=map.weather;
    $('#sceneLocation').textContent=map.location;
    $('#waveNum').textContent=num;
    $('.campaign-tag b').textContent=cosmic?`COSMIC · WAVE ${String(dimensionWave).padStart(2,'0')}`:doom?`DOOM · WAVE ${String(dimensionWave).padStart(2,'0')}`:`CHAPTER ${chapterIndex()+1} · WAVE ${String(dimensionWave).padStart(2,'0')}/30`;
    $('#progressFill').style.width=`${Math.max(1,progressPct)}%`;
    const chapterSteps=document.querySelector('.chapter-steps');
    if(chapterSteps)chapterSteps.innerHTML=cosmic?`<span class="active">COSMIC SPACE · GALAXY</span>`:doom?`<span class="active">DOOM · ENDLESS</span>`:palettes.map((p,i)=>`<span class="${i===mapIndex()?'active':''}">${String(i+1).padStart(2,'0')} · ${p.sub.replace('THE ','')}</span>`).join('');
    const sceneWrap=document.querySelector('.scene-wrap');
    if(sceneWrap)sceneWrap.classList.toggle('cosmic-scene',cosmic);
    $('#rankBadge').textContent=`LV ${String(state.level).padStart(2,'0')}`;$('#className').textContent=state.class?`${classes[state.class]?.title||'Wayfarer'} · ${classes[state.class]?.name||''}`:'SPOREWARDEN · UNCLASSIFIED';const rebirthCount=rebirthData.count||0;const rebirthTopEl=$('#rebirthTopCount');if(rebirthTopEl)rebirthTopEl.textContent=rebirthCount;const resetBtn=$('#resetBtn');if(resetBtn)resetBtn.title=`Rebirth: reset the run (rebirth count: ${rebirthCount})`;$('#classTab').classList.toggle('locked',state.level<10);$('#classLock').textContent=state.level<10?'LV 10':state.class?'CHOSEN':state.level>=SECRET_CLASS_LEVEL?'SECRET':grimReaperUnlocked()?'REAPER':phoenixUnlocked()?'PHOENIX':'CHOOSE';$('#hpText').textContent=Math.max(0,Math.ceil(state.hp));$('#maxHpText').textContent=stats.maxHp;$('#hpFill').style.width=`${Math.max(0,state.hp/stats.maxHp*100)}%`;$('#xpText').textContent=state.xp;$('#xpGoal').textContent=xpGoal();$('#xpFill').style.width=`${state.xp/xpGoal()*100}%`;$('#damageText').textContent=fmt(stats.damage);$('#speedText').textContent=fmt(stats.speed);$('#defenseText').textContent=fmt(stats.defense);$('#critRateText').textContent=`${fmt(stats.critRate)}%`;$('#critDamageText').textContent=`${fmt(stats.critDamage)}%`;$('#lifestealText').textContent=`${fmt(stats.lifesteal)}%`;
    refreshWarriorShield();
    const shieldIndicator=$('#warriorShieldIndicator');
    if(shieldIndicator){
      const isWarrior=state.class==='warrior';
      shieldIndicator.hidden=!isWarrior;
      if(isWarrior){
        const pips=$('#warriorShieldPips');
        if(pips)pips.innerHTML=Array.from({length:8},(_,i)=>`<i class="${i<warriorShieldStacks?'active':''}"></i>`).join('');
        const shieldText=$('#warriorShieldText');
        if(shieldText)shieldText.textContent=`${warriorShieldStacks} / 8 · ${Math.ceil(warriorShieldHp)} shield HP`;
      }
    }const cls=classes[state.class];const passives=classPassiveList(cls);if(state.class===GRIM_REAPER_CLASS_ID){const ep=passives.find(x=>x.name==='Reaper\'s Evolution');if(ep){const rc=Math.max(0,Math.floor(Number(state.reaperKills)||0));const rst=reaperStage();const progress=rst>=9?'TENTH FORM · MAX':rst===8?`${rc}/${GRIM_REAPER_TENTH_FORM_KILLS} kills to ascend`:rst===7?`${rc}/${GRIM_REAPER_NINTH_FORM_KILLS} kills to transcend`:rst===6?`${rc}/${GRIM_REAPER_EIGHTH_FORM_KILLS} kills to ascend`:rst===5?`${rc}/${GRIM_REAPER_CROWNING_KILLS} kills to crown`:rst===4?`${rc}/${GRIM_REAPER_PERFECTION_KILLS} kills to perfect`:rst===3?`${rc}/${GRIM_REAPER_MASTERY_KILLS} kills to master`:rst===2?`${rc}/${GRIM_REAPER_TRANSCENDENCE_KILLS} kills to transcend`:rst===1?`${rc}/${GRIM_REAPER_ASCENSION_KILLS} kills to ascend`:`${rc}/${GRIM_REAPER_EVOLUTION_KILLS} kills to evolve`;ep.desc=progress+' · '+ep.desc;}}if(hasInfinitySet())passives.push({...INFINITY_SET_PASSIVE,tag:'INFINITY SET'});$('#passiveName').textContent=passives[0]?.name||'—';$('#passiveDesc').textContent=passives[0]?.desc||'Choose a class to awaken a passive.';$('#passiveExtraList').innerHTML=passives.slice(1).map((p,i)=>`<div class="passive-skill"><span>${p.tag||'PASSIVE '+(['II','III','IV','V','VI'][i]||i+2)}</span><b>${p.name}</b>${p.tag==='INFINITY SET'?'':`<small>${p.desc}</small>`}</div>`).join('');const rebirthTab=document.querySelector('.tab[data-tab="rebirth"]');if(rebirthTab)rebirthTab.hidden=rebirthData.count<=0;if(rebirthData.count<=0&&currentTab==='rebirth'){currentTab='inventory';state.tab='inventory'}$('#goldText').textContent=state.gold;$('#gemText').textContent=state.gems;$('#pointsText').textContent=state.points;$('#itemCount').textContent=state.bag.length;$('#statPointBadge').classList.toggle('badge-hidden',state.points===0);updateEnemyHP();$('#waveState').textContent=enemy.alive?(enemy.boss?'BOSS ENCOUNTER':enemy.elite?'ELITE ENCOUNTER':'IN COMBAT'):'SCOUTING';$('#speedBtn').textContent=`×${state.speedMode}`;}
  function renderTab(){const host=$('#contentPanel');if(currentTab==='rebirth'&&rebirthData.count<=0){currentTab='inventory';state.tab='inventory'}if(currentTab==='codex'){currentTab='inventory';state.tab='inventory'}const rebirthTab=document.querySelector('.tab[data-tab="rebirth"]');if(rebirthTab)rebirthTab.hidden=rebirthData.count<=0;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===currentTab));if(currentTab==='inventory'){
      const slotHTML=slotNames.map(s=>{let it=state.gear[s],rarityClass=it?`rarity-${it.rarity.toLowerCase().replace(/\s+/g,'-')}`:'';return `<div class="slot ${it?rarityClass:''}"><div class="slot-art">${it?`<div class="gear-sprite gear-${s.toLowerCase()}" role="img" aria-label="${it.name} gear sprite">${gearSprite(it)}</div>`:`<span style="color:#7c8979">${slotGlyph(s)}</span>`}</div><label>${s.toUpperCase()}</label><b title="${it?`${it.name} · ${it.rarity}`:'Empty slot'}">${it?it.name:'— empty —'}</b>${it?`<small class="equipped-rarity ${rarityClass}">${it.rarity}</small><small class="equipped-stats">${itemStats(it)}</small>`:''}</div>`}).join('');
      let filtered=inventoryFilter?state.bag.filter(it=>it.slot===inventoryFilter):[...state.bag];
      if(inventoryFilter){
        filtered.sort((a,b)=>rarityRank(b.rarity)-rarityRank(a.rarity)||(a.slot==='Weapon'&&b.slot==='Weapon'?weaponPower(b)-weaponPower(a):itemPower(b)-itemPower(a))||b.id-a.id);
      }
      const pageCount=Math.max(1,Math.ceil(filtered.length/25));state.inventoryPage=Math.max(0,Math.min(state.inventoryPage,pageCount-1));const start=state.inventoryPage*25;const pageItems=filtered.slice(start,start+25);const slots=Array.from({length:25},(_,i)=>{const it=pageItems[i];if(!it)return `<div class="inventory-slot-empty"><span>${String(i+1).padStart(2,'0')}</span></div>`;const rarityClass=`rarity-${it.rarity.toLowerCase().replace(/\s+/g,'-')}`,color=rarityColor(it.rarity);return `<article class="loot-card ${rarityClass}" style="--rarity-color:${color}"><div class="loot-top"><span class="rarity-badge" title="${it.rarity} ${it.slot}" aria-label="${it.rarity} ${it.slot}">${it.rarity}</span><div class="gear-sprite gear-${it.slot.toLowerCase()}" role="img" aria-label="${it.slot} gear sprite">${gearSprite(it)}</div></div><h4 title="${it.name}">${it.name}</h4><p>${itemStats(it)}</p><div class="loot-actions"><button data-equip="${it.id}">EQUIP</button></div></article>`}).join('');
      const pageNav=`<div class="inventory-pages"><button data-inventory-page="prev" ${state.inventoryPage===0?'disabled':''}>‹</button><span>PAGE ${state.inventoryPage+1} / ${pageCount}</span><button data-inventory-page="next" ${state.inventoryPage>=pageCount-1?'disabled':''}>›</button></div>`;
      const satchelLabel=inventoryFilter?`SATCHEL · ${inventoryFilter.toUpperCase()} · ${state.bag.filter(it=>it.slot===inventoryFilter).length}/${GEAR_STORAGE_CAP}`:`SATCHEL · ALL · ${state.bag.length} ITEMS`;
      const sellAllTotal=state.bag.reduce((sum,it)=>sum+sellValue(it),0);
      host.innerHTML=`<div class="section-heading"><div><h3>Pack & panoply</h3><p>Found relics can be equipped or sold. Overflow gear may auto-sell only when that gear type reaches 200 pieces.</p></div><span class="subtle-label">${state.bag.length} ITEMS · ${GEAR_STORAGE_CAP} MAX / TYPE</span></div><div class="inventory-layout"><div><div class="subtle-label" style="margin-bottom:7px">EQUIPPED GEAR</div><div class="equip-grid">${slotHTML}</div></div><div><div class="inventory-filter-section"><div class="subtle-label">SORT BY SLOT · RAREST TO COMMON</div><div class="inventory-filters">${[['all','SHOW ALL'],['Head','HEAD'],['Chest','CHEST'],['Hands','HANDS'],['Boots','BOOTS'],['Weapon','WEAPON']].map(([value,label])=>`<button data-inventory-filter="${value}" class="${(inventoryFilter||'all')===value?'active':''}">${label}</button>`).join('')}</div><button class="sell-all-btn" data-sell-all ${state.bag.length?'':'disabled'}>SELL ALL UNEQUIPPED${state.bag.length?` (${state.bag.length}) · +${sellAllTotal} G`:''}</button></div><div class="satchel-heading"><div class="subtle-label">${satchelLabel}</div>${pageNav}</div><div class="item-grid">${slots}</div></div></div>`;
    }else if(currentTab==='stats'){
      const definitions=[['hp','♥','Vitality','+10 maximum HP','MAX HP',calc().maxHp],['damage','⚔','Might','+2 attack power','DAMAGE',fmt(calc().damage)],['speed','⌁','Agility','+0.05 movement & attack pace','PACE',fmt(calc().speed)],['defense','⬟','Defense','+1 Defense · reduces incoming damage','DEFENSE',fmt(calc().defense)]];
      host.innerHTML=`<div class="section-heading"><div><h3>Wayfarer attributes</h3><p>Spend earned points permanently. Each level grants three points.</p></div><span class="subtle-label">${state.points} POINT${state.points===1?'':'S'} AVAILABLE</span></div><div class="stat-grid">${definitions.map(([id,icon,title,desc,label,val])=>`<div class="stat-box"><span class="stat-icon">${icon}</span><h4>${title}</h4><p>${desc}</p><div class="stat-current">${label} <b style="float:right">${val}</b></div><div class="stat-current purchase-count">PURCHASED <b style="float:right">${Number(state.stats[id])||0}×</b></div><div class="upgrade-controls">${[1,5,50,100].map(count=>`<button data-allocate="${id}" data-allocate-count="${count}" ${state.points<count?'disabled':''}>×${count}</button>`).join('')}</div></div>`).join('')}</div>`;
    }else if(currentTab==='upgrades'){
      const upgradeDesc=(stat,base,text)=>{const mult=upgradeNextMultiplier(stat);return `+${fmt(base*mult)}${text} per rank · ×${fmt(mult)}`};
      const defs=[['hp','♥','Hardy cap',upgradeDesc('hp',15,' maximum HP'),'MAX HP',calc().maxHp],['damage','⚔','Keen edge',upgradeDesc('damage',2,' attack damage'),'DAMAGE',fmt(calc().damage)],['speed','⌁','Fleet foot',upgradeDesc('speed',.08,' combat & movement pace'),'PACE',fmt(calc().speed)],['defense','⬟','Ironbark',upgradeDesc('defense',2,' Defense'),'DEFENSE',fmt(calc().defense)]];
      host.innerHTML=`<div class="section-heading"><div><h3>Old-growth blessings</h3><p>Permanent improvements. Prices compound by ×1.2 with every purchase.</p></div><span class="subtle-label">● ${state.gold} GOLD</span></div><div class="upgrade-grid">${defs.map(([id,icon,title,desc,label,val])=>`<div class="upgrade-box"><span class="stat-icon">${icon}</span><h4>${title}</h4><p>${desc}</p><div class="stat-current">${label} <b style="float:right">${val}</b></div><div class="stat-current purchase-count">PURCHASED <b style="float:right">${Number(state.upgrade[id])||0}×</b></div><div class="upgrade-controls">${[1,5,50,100].map(count=>`<button data-upgrade="${id}" data-upgrade-count="${count}" ${state.gold<upgradeCost(id)||affordableUpgradeCount(id,count)<1?'disabled':''}>×${count}${count===1?`<br><span class="cost">${upgradeCost(id)}g</span>`:''}</button>`).join('')}</div></div>`).join('')}</div>`;
    }else if(currentTab==='rebirth'){
      const r=rebirthData.rewards;
      const defs=[
        ['hp','♥','Evergreen Heart','+25 maximum HP per rank','RANK',r.hp||0],
        ['damage','⚔','Ancestral Power','+3 attack damage per rank','RANK',r.damage||0],
        ['speed','⌁','Reborn Pace','+0.10 combat pace per rank','RANK',r.speed||0],
        ['defense','⬟','Mycelium Ward','+3 Defense per rank','RANK',r.defense||0],
        ['gold','●','Golden Afterbirth','+25% all gold gains per rank','RANK',r.gold||0],
        ['critRate','✦','Critical Eye','+0.1% critical chance per rank · max 75%','RANK',r.critRate||0],
        ['critDamage','◆','Felling Blow','+25% critical damage per rank','RANK',r.critDamage||0],
        ['lifesteal','❖','Bloodroot','+0.5% damage healed per rank · capped at 15%','RANK',r.lifesteal||0]
      ];
      host.innerHTML=`<div class="section-heading"><div><h3>Rebirth legacy</h3><p>The reward is <b>10 × (floor(highest wave / 10) + floor(highest wave / 30) + 1)</b>. Rebirth is available at Wave 100 or higher. Critical and lifesteal bonuses are exclusive to this panel.</p></div><span class="subtle-label">REMAINING: ${rebirthData.points} REBIRTH POINT${rebirthData.points===1?'':'S'} · ${rebirthData.count} REBIRTH${rebirthData.count===1?'':'S'}</span></div><div class="rebirth-summary"><div class="remaining-points"><span>REMAINING POINTS</span><b>${rebirthData.points}</b></div><div><span>NEXT REBIRTH</span><b>${state.highestWave>=100?rebirthPointsForWave(state.highestWave):0} point${(state.highestWave>=100?rebirthPointsForWave(state.highestWave):0)==1?'':'s'} at wave ${state.highestWave}</b></div><div><span>GOLD MULTIPLIER</span><b>×${rebirthGoldMultiplier().toFixed(2)}</b></div><div><span>CRIT CHANCE</span><b>${fmt(calc().critRate)}%</b></div><div><span>CRIT DAMAGE</span><b>+${rebirthData.rewards.critDamage*25}%</b></div><div><span>LIFESTEAL</span><b>${fmt(calc().lifesteal)}%</b></div></div><div class="rebirth-grid">${defs.map(([id,icon,title,desc,label,val])=>`<div class="rebirth-box"><span class="stat-icon">${icon}</span><h4>${title}</h4><p>${desc}</p><div class="stat-current">${label} <b style="float:right">${val}</b></div><div class="stat-current purchase-count">PURCHASED <b style="float:right">${Number(rebirthData.rewards[id])||0}×</b></div><div class="upgrade-controls">${[1,5,10,25,100,1000].map(count=>`<button data-rebirth-upgrade="${id}" data-rebirth-count="${count}" ${rebirthData.points<count?'disabled':''}>×${count}</button>`).join('')}</div></div>`).join('')}</div>`;
    }else if(currentTab==='skins'){
      const skins=[
        ['classic','Thimblecap Classic','The original mushroom wayfarer.',0,'#be674e','#d4c49a'],
        ['ember','Embercoat','A scorched cinder-red adventurer.',80,'#c45f45','#e8a06c'],
        ['moss','Mossborn','Deep green woodland camouflage.',120,'#66884c','#b5c76b'],
        ['frost','Rimeveil','Frostbound blue and moon-white.',180,'#6e91a5','#d2edf0'],
        ['void','Duskleaf','A violet shadow mantle.',260,'#685179','#c6a0d4'],
        ['royal','Goldcrest','A sovereign mantle of bark and gold.',400,'#b79543','#f0d789']
      ];
      const cards=skins.map(([id,name,desc,price,cap,trim])=>{const owned=state.ownedSkins.includes(id),equipped=state.equippedSkin===id;return `<article class="skin-card ${equipped?'equipped':''}"><div class="skin-preview" style="--skin-cap:${cap};--skin-trim:${trim}"><span class="skin-head"></span><span class="skin-body"></span><span class="skin-cape"></span></div><h4>${name}</h4><p>${desc}</p><button data-skin-action="${id}" ${!owned&&state.gems<price?'disabled':''}>${equipped?'EQUIPPED':owned?'EQUIP':`BUY · ${price} ◆`}</button></article>`}).join('');
      host.innerHTML=`<div class="section-heading"><div><h3>Wayfarer skins</h3><p>Cosmetics change the hero silhouette and never affect combat stats.</p></div><span class="subtle-label gem-balance">◆ ${state.gems} GEMS</span></div><div class="skin-grid">${cards}</div>`;
    }else if(currentTab==='class'){
      const symbols={warrior:'⚔',mage:'✦',archer:'➶',assassin:'◈',paladin:'⚔',berserker:'⚔',druid:'✦',spellblade:'✦',warden:'➶',sharpshooter:'➶',nightblade:'◈',ranger:'◈',warmaster:'⚔',archmage:'✦',grandwarden:'➶',shadowlord:'◈',ironsovereign:'⚔',worldbreaker:'⚔',stormcaller:'✦',lichkeeper:'✦',starwarden:'➶',eclipsehunter:'➶',voidblade:'◈',umbralking:'◈',eternalbulwark:'⚔',primaltitan:'⚔',godseye:'✦',rootlich:'✦',astralarcher:'➶',verdantsovereign:'➶',nightsovereign:'◈',eclipselord:'◈',godmushroom:'✹',demonicmushroom:'♆',voidmushroom:'◉',cosmicmushroom:'✶',phoenix:'🔥',grimreaper:'☠'};
      let milestone=10, ids=[], secretChoice=false, secretSelected=false;
      const phoenixAvailable=phoenixUnlocked();
      const grimAvailable=grimReaperUnlocked();
      if(!state.initialClass){
        if(state.level>=SECRET_CLASS_LEVEL){milestone=SECRET_CLASS_LEVEL;ids=[...SECRET_CLASS_IDS.filter(id=>id!==PHOENIX_CLASS_ID&&id!==GRIM_REAPER_CLASS_ID)];if(phoenixAvailable)ids.push(PHOENIX_CLASS_ID);if(grimAvailable)ids.push(GRIM_REAPER_CLASS_ID);secretChoice=true}
        else{ids=['warrior','mage','archer','assassin'];if(phoenixAvailable)ids.push(PHOENIX_CLASS_ID);if(grimAvailable)ids.push(GRIM_REAPER_CLASS_ID)}
      }else if(state.initialClass==='secret'){
        milestone=null;secretSelected=true;ids=state.class?[state.class]:[];
      }else{
        milestone=advancementLevel()||null;
        if(milestone){
          const previousIndex=advancementMilestones.indexOf(milestone)-1;
          const previousKey=previousIndex<0?state.initialClass:state.advances[advancementMilestones[previousIndex]];
          ids=advancementChoices(milestone,previousKey);
        }
      }
      const phoenixOffered=!state.initialClass&&ids.includes(PHOENIX_CLASS_ID);
      const grimOffered=!state.initialClass&&ids.includes(GRIM_REAPER_CLASS_ID);
      const cards=ids.map(id=>{const cls=classes[id],isSecret=SECRET_CLASS_IDS.includes(id),mark=symbols[id]||{warrior:'⚔',mage:'✦',archer:'➶',assassin:'◈'}[cls.root]||'✦';const passiveNames=classPassiveList(cls).map(p=>p.name).join(' · ');return `<article class="class-card ${state.class===id?'chosen':''} ${isSecret?'secret-card '+id:''}"><div class="class-mark ${id}">${mark}</div><h4>${cls.name}</h4><strong>${cls.title}</strong><p>${cls.description}</p><div class="class-passive compact"><b>PASSIVES</b><span>${passiveNames}</span></div><ul><li>VITALITY <b>×${cls.hp.toFixed(2)}</b></li><li>POWER <b>×${cls.damage.toFixed(2)}</b></li><li>PACE <b>×${cls.speed.toFixed(2)}</b></li><li>DEFENSE <b>+${cls.defense}</b></li></ul><button data-class="${id}" ${milestone&&state.level<milestone?'disabled':''}>${state.class===id?'CURRENT CLASS':'CHOOSE CLASS'}</button></article>`}).join('');
      const locked=milestone&&state.level<milestone;
      const phoenixSelected=secretSelected&&state.class===PHOENIX_CLASS_ID;
      const reaperSelected=secretSelected&&state.class===GRIM_REAPER_CLASS_ID;
      const unlockedSecrets=[phoenixOffered?'Your 50 rebirths have awakened a secret calling: The Phoenix.':'',grimOffered?'One hundred and fifty deaths have awakened a secret calling: The Grim Reaper.':''].filter(Boolean).join(' ');
      const heading=secretChoice?'The hidden calling awakens':(phoenixOffered||grimOffered)?'Choose your level 10 calling':phoenixSelected?'The Phoenix rises':reaperSelected?'The Grim Reaper answers':secretSelected?'Secret calling awakened':locked?'A calling awaits':milestone?'Choose your level '+milestone+' advancement':'Advancement complete';
      let description;
      if(secretChoice)description=`You reached level 150 without choosing a class. Four forbidden mushroom sovereigns${phoenixAvailable&&grimAvailable?', the reborn firebird, and the hooded reaper':phoenixAvailable?', and the reborn firebird':grimAvailable?', and the hooded reaper':''} answer your patience. Choose one secret class.`;
      else if(phoenixOffered||grimOffered)description=`Choose one path. ${unlockedSecrets}`;
      else if(phoenixSelected)description='Your phoenix form is complete. The eternal flame answers your call; no further advancements remain.';
      else if(reaperSelected)description='Your reaper form is complete. The last breath answers your call; no further advancements remain.';
      else if(secretSelected)description='Your hidden form is complete. No further advancements remain on this secret path.';
      else if(locked)description=`Reach level ${milestone} to unlock this choice. You are level ${state.level}.`;
      else{
        const hints=[];
        if(!phoenixAvailable)hints.push(`${rebirthData.count}/${PHOENIX_REBIRTH_REQUIREMENT} rebirths toward the secret Phoenix`);
        if(!grimAvailable)hints.push(`${deathData.count}/${GRIM_REAPER_DEATH_REQUIREMENT} deaths toward the secret Grim Reaper`);
        description=`Choose one path. It permanently advances your initial class family.${state.level>=10&&hints.length?' · '+hints.join(' · '):''}`;
      }
      const tag=secretChoice?'SECRET CHOICE · LEVEL 150':(phoenixOffered&&grimOffered)?'SECRET CHOICES UNLOCKED':phoenixOffered?'PHOENIX UNLOCKED · SECRET CHOICE':grimOffered?'GRIM REAPER UNLOCKED · SECRET CHOICE':phoenixSelected?'SECRET CLASS · PHOENIX':reaperSelected?'SECRET CLASS · GRIM REAPER':secretSelected?'SECRET CLASS':locked?'LOCKED · LEVEL '+milestone:milestone?'BRANCH CHOICE':'COMPLETE';
      host.innerHTML=`<div class="section-heading"><div><h3>${heading}</h3><p>${description}</p></div><span class="subtle-label">${tag}</span></div><div class="class-grid">${cards||'<p>No advancement choices remain.</p>'}</div>`;
    }else{
      const entries=[...palettes.map((p,i)=>[`BIOME ${String(i+1).padStart(2,'0')}`,p.name,`${p.sub} returns every six chapters; each chapter spans 30 waves.`]),['DOOM DIMENSION','Wave 1000','The road tears into the Doom dimension: infernal wastes, blood-red skies, and Doom-touched enemies.'],['COSMIC SPACE','Wave 3000','Beyond Doom lies Cosmic Space: a galaxy-lit void where star-born cosmic entities roam.'],['ELITE','Every tenth wave','Elite foes bring richer rewards and a fiercer blow.'],['BOSS','Every 30th wave','A chapter-ending guardian awaits at the end of every chapter.'],['FIELDCRAFT','An endless march','Chapter numbers keep climbing while biomes, dimensions, and monsters evolve.']];
      const catalog=ENEMY_CATALOG.map(([name,alternate,category,archetype],i)=>{const palette=speciesStyle[i%speciesStyle.length];return `<div class="codex-entry"><i style="background:${palette.body};box-shadow:0 0 0 2px ${palette.dark} inset"></i><div><b>${name}</b><span>${alternate} · ${category} · ${archetype}</span></div><em>${String(i+1).padStart(2,'0')}</em></div>`}).join('');
      host.innerHTML=`<div class="section-heading"><div><h3>Field notes</h3><p>Fragments collected from the road ahead. Enemy sprite sets are generated anew every 30 waves.</p></div><span class="subtle-label">65 ENEMY KINDS + COSMIC ENTITIES · ENDLESS ROAD</span></div><div class="log-list">${entries.map(([tag,title,desc])=>`<div class="log-entry"><b>${title}</b><span>${tag} · ${desc}</span></div>`).join('')}</div><div class="section-heading codex-heading"><div><h3>Enemy catalog</h3><p>Regional kinds, alternate names, categories, and pixel silhouettes.</p></div></div><div class="codex-grid">${catalog}</div>`;
    }
  }
  function rarityColor(r){return {common:'#a7b0a2',uncommon:'#8fc58c',rare:'#74b7cf',epic:'#c59ae0',legendary:'#f3cf73',mythic:'#ef9ad7',unique:'#d9e1df','ultra secret':'#c2b889','super ultra secret':'#ff2020','infinity':'#4da3ff'}[String(r).toLowerCase()]||'#a7b0a2'}
  function slotGlyph(s){return {Head:'◉',Chest:'▣',Hands:'✣',Boots:'⌑',Weapon:'⚔'}[s]||'◇'}
  function mixHex(a,b,t){
    const clean=v=>{const s=String(v||'#808080').replace('#','');return(s.length===3?s.split('').map(c=>c+c).join(''):s.padEnd(6,'0')).slice(0,6)};
    const ai=parseInt(clean(a),16),bi=parseInt(clean(b),16);if(Number.isNaN(ai)||Number.isNaN(bi))return a||b||'#808080';
    const ch=(x,y)=>Math.round(x+(y-x)*t).toString(16).padStart(2,'0');
    return '#'+ch((ai>>16)&255,(bi>>16)&255)+ch((ai>>8)&255,(bi>>8)&255)+ch(ai&255,bi&255);
  }
  const INFINITY_GEM_MAPS={
    Head:[
      '................','.....kkkkkk.....','...kkllhhllkk...','..kllhhllllhhk..',
      '.kllhllmmmmllhk.','.klhllmmddmmllk.','kllhlmmddddmmlk.','kllhlmmddddmmlk.',
      'kllhlmmddddmmlk.','kllhlmmddddmmlk.','.klhllmmddmmllk.','.kllhllmmmmllhk.',
      '..kllhhllllhhk..','...kkllhhllkk...','.....kkkkkk.....','................'
    ],
    Chest:[
      '................','.......kk.......','......khhk......','.....khllhk.....',
      '....khllmmhk....','...khllmmmmhk...','..khllmmddmmhk..','..kllmmddddmmk..',
      '..kllmmddddmmk..','..khllmmddmmhk..','...khllmmmmhk...','....khllmmhk....',
      '.....khllhk.....','......khhk......','.......kk.......','................'
    ],
    Hands:[
      '................','....kk....kk....','...khhk..khhk...','...khllkkllhk...',
      '..kkhllmmllhkk..','..kllhmmmmhllk..','..kllmmddmmllk..','..kllmmddmmllk..',
      '...kkllmmllkk...','....kllmmllk....','.....kllmlk.....','......klmk......',
      '.......kk.......','................','................','................'
    ],
    Boots:[
      '................','......kkkk......','.....khhhhk.....','....khllllhk....',
      '...khllmmllhk...','...kllmmddmlk...','...klmmddddmk...','...klmmddddmk...',
      '...kllmmddmlk...','....kllmmllk....','....kllmmllk....','.....kllmlk.....',
      '......kllk......','......kllk......','.....kkkkkk.....','................'
    ],
    Weapon:[
      '................','.......kk.......','......khhk......','......klmk......',
      '.....khllmk.....','.....kllmmk.....','....khllmmdk....','....kllmmddk....',
      '...khllmmddmk...','...kllmmddddk...','..khllmmddddmk..','..kllmmddddddk..',
      '..kkllmmmmmmkk..','....kkkkkkkk....','................','................'
    ]
  };
  const INFINITY_GEM_PALETTES={
    Head:{k:'#02040c',d:'#0b1f6e',m:'#1d7fff',l:'#69b8ff',h:'#e3f4ff'},
    Chest:{k:'#0a0802',d:'#8a6400',m:'#ffd92f',l:'#fff08a',h:'#fffbe0'},
    Hands:{k:'#0c0303',d:'#8f1010',m:'#ff3434',l:'#ff7a6b',h:'#ffe0d9'},
    Boots:{k:'#07030c',d:'#5b1ea6',m:'#b45cff',l:'#d69cff',h:'#f6e5ff'},
    Weapon:{k:'#020a04',d:'#0b7520',m:'#35e34f',l:'#78ff8b',h:'#e3ffe7'}
  };
  function gearSpriteKey(item){
    if(item.slot!=='Weapon')return GEAR_SPRITE_MAPS[item.slot]?item.slot:'Chest';
    const name=String(item.name||'').toLowerCase();
    if(name.includes('cleaver')||name.includes('axe'))return 'axe';
    if(name.includes('glaive')||name.includes('spear')||name.includes('lance'))return 'glaive';
    return 'sword';
  }
  const gearSpriteCache=new Map();
  function gearSprite(item){
    if(!item)return '';
    const infinity=isInfinityRarity(item.rarity);
    const infinitySlot=slotNames.includes(item.slot)?item.slot:'Head';
    const key=infinity?infinitySlot:gearSpriteKey(item),fallback={common:['#775b47','#d4b674','#b9ad84'],uncommon:['#566b49','#c4d28a','#b3c58a'],rare:['#4d6270','#b7d6de','#9bc8d4'],epic:['#69516f','#e2b9e8','#d5abe3'],legendary:['#806b35','#f3cf73','#ffe39a'],mythic:['#704f76','#ef9ad7','#ffc1e8'],unique:['#4d5558','#d9e1df','#ffffff'],'ultra secret':['#090909','#c2b889','#e5dcc1'],'super ultra secret':['#3b0808','#ff2020','#ff7777']}[String(item.rarity).toLowerCase()]||['#775b47','#d4b674','#b9ad84'];
    const cap=item.cap||fallback[0],trim=item.trim||fallback[1],blade=item.blade||fallback[2],cacheKey=infinity?`infinity-gem|${key}`:`${key}|${cap}|${trim}|${blade}`;
    if(gearSpriteCache.has(cacheKey))return gearSpriteCache.get(cacheKey);
    const pal=infinity?INFINITY_GEM_PALETTES[key]:{k:'#15100c',d:mixHex(cap,'#080706',.48),m:cap,l:mixHex(cap,blade,.52),h:mixHex(blade,'#ffffff',.45),g:trim,G:mixHex(trim,'#ffffff',.48),b:mixHex(blade,trim,.22),B:mixHex(blade,'#ffffff',.62),s:mixHex(blade,cap,.48),w:'#3e2717',W:'#70462a',t:'#a16b3b'};
    const map=infinity?INFINITY_GEM_MAPS[key]:GEAR_SPRITE_MAPS[key],rects=[];
    for(let y=0;y<16;y++){
      const row=map[y]||'';let x=0;
      while(x<16){
        const ch=row[x];let end=x+1;while(end<16&&row[end]===ch)end++;
        if(ch!=='.'&&pal[ch])rects.push(`<rect x="${x*2}" y="${y*2}" width="${(end-x)*2}" height="2" fill="${pal[ch]}"/>`);
        x=end;
      }
    }
    const svg=`<svg class="gear-art" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
    gearSpriteCache.set(cacheKey,svg);return svg;
  }
  function itemStats(it){
    let a=[];
    if(it.damage)a.push(`+${it.damage} power`);
    if(it.hp)a.push(`+${it.hp} HP`);
    if(it.speed)a.push(`+${it.speed.toFixed(2)} pace`);
    if(it.defense)a.push(`+${Math.round(it.defense)} Defense`);
    if(it.critRate)a.push(`+${it.critRate}% crit`);
    if(it.critDamage)a.push(`+${it.critDamage}% crit dmg`);
    return a.join(' · ')||'A curious keepsake.'
  }
  function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function outline(c,x,y,w,h,color='#171c16'){c.strokeStyle=color;c.lineWidth=1;c.strokeRect(Math.round(x)+.5,Math.round(y)+.5,Math.round(w)-1,Math.round(h)-1)}
  function dot(c,x,y,color,size=2){box(c,x,y,size,size,color)}
  // ── Pixel-art enemy sprites ────────────────────────────────────────────────
  // Every 30-wave chapter generates a fresh sprite set: a new palette tint, eye
  // colour, headgear, back adornment, weapon, and body proportion seeded from
  // the chapter index. Inside a set each catalog kind keeps its own silhouette.
  const SPRITE_W=18, SPRITE_H=22, SPRITE_CELL=3;
  function spriteRows(rows){
    const centered=rows.map(row=>{
      const clean=String(row||'');
      if(clean.length>=SPRITE_W)return clean.slice(0,SPRITE_W);
      const pad=SPRITE_W-clean.length, left=Math.floor(pad/2);
      return '.'.repeat(left)+clean+'.'.repeat(pad-left);
    });
    while(centered.length<SPRITE_H)centered.unshift('.'.repeat(SPRITE_W));
    return centered.slice(-SPRITE_H);
  }
  const ENEMY_SPRITE_BASES={
    devil:spriteRows([
      '','','','',
      'KKKKKKKK',
      'KDBBBBBBDK',
      'KDBBBBBBBBDK',
      'KKDBBBBBBBBDKK',
      'KDBKKBBBBKKBDK',
      'KDBEEBBBBEEBDK',
      'KDBBBBBBBBBBDK',
      'KDBKWWWWKBDK',
      'KDBBBBBBDK',
      'KDBBBDK',
      'KKDBAABBDKK',
      'KDBBBAABBBBDK',
      'KDBKBBBBBBKBDK',
      'KDBKBBBBBBKBDK',
      'KDDKBBBBBBKDDK',
      'KKKDBBBBDKKK',
      'KDBK..KBDK',
      'KDDK..KDDK'
    ]),
    brute:spriteRows([
      '','','','',
      'KKKKKKKK',
      'KDBBBBBBDK',
      'KDBBBBBBDK',
      'KDBKKBBKKBDK',
      'KDBEEBBEEBDK',
      'KDBWWWWBDK',
      'KDBBWWWWBBDK',
      'KKDBBBBBBDKK',
      'KDBHBBBBBBHBDK',
      'KDBBBABBBBAABBDK',
      'KDBBBBBBBBBBBBDK',
      'KDBKKBBBBBBKKBDK',
      'KDBKBBBBBBBBKBDK',
      'KDDKBBBBBBBBKDDK',
      'KKDBBBBBBBBBDKK',
      'KDBBK..KBBDK',
      'KDBBK..KBBDK',
      'KDDDK..KDDDK'
    ]),
    beast:spriteRows([
      '','',
      'KK........KK',
      'KDBK......KBDK',
      'KDBBKKKKKKBBDK',
      'KDBBBBBBBBBBBBDK',
      'KDBBBBBBBBBBBBDK',
      'KDBKKBBBBBBKKBDK',
      'KDBEEBBBBBBEEBDK',
      'KDBBBBBBKKBBBBDK',
      'KDBBBWWWWWWBBBDK',
      'KDBBBKWWWWKBBBDK',
      'KDBBKKKKKKBBDK',
      'KDBBBBBBBBDK',
      'KKDBHBBHBDKK',
      'KDBBBABBAABBDK',
      'KDBKBBBBBBKBDK',
      'KDBKBBBBBBKBDK',
      'KDDKBBBBBBKDDK',
      'KKKDBBBBDKKK',
      'KDBK..KBDK',
      'KDDK..KDDK'
    ]),
    skeleton:spriteRows([
      '','','','',
      'KKKKKKKK',
      'KDBWWWWBDK',
      'KDBWWWWWWBDK',
      'KDBKKWWKKBDK',
      'KDBEEWWEEBDK',
      'KDBWWKKWWBDK',
      'KDBWWWWBDK',
      'KDBWBDK',
      'KKDBWWWWWWBDKK',
      'KDBWWWWWWWWWWBDK',
      'KDBWDWDWDWDWBBDK',
      'KDBWWWWWWWWWWBDK',
      'KDDKWWWWWWWWKDDK',
      'KKDBWWWWWWBDKK',
      'KDBWWWWBDK',
      'KDBWKKWBDK',
      'KDBK..KBDK',
      'KDDK..KDDK'
    ]),
    knight:spriteRows([
      '','','','',
      'KKKKKKKK',
      'KDBmmmmBDK',
      'KDBmmmmmmBDK',
      'KDBmKKKKmBDK',
      'KDBmEEEEmBDK',
      'KDBmmmmmmBDK',
      'KDBmmKKmmBDK',
      'KDBmmmmBDK',
      'KKKDBBBBBBDKKK',
      'KDBmHBBBBBBHmBDK',
      'KDBmBBBAABBBmBDK',
      'KDBmBBAAAAABmBDK',
      'KDDmBBBBBBBBmDDK',
      'KDBBBBBBBBBBBBDK',
      'KDBKBBBBBBBBKBDK',
      'KKDBBK..KBBDKK',
      'KDBBK..KBBDK',
      'KDDDK..KDDDK'
    ]),
    mage:spriteRows([
      '','',
      'KKKKKK',
      'KDBBBBDK',
      'KDBBBBBBDK',
      'KDBBBBBBBBDK',
      'KDBKKBBKKBDK',
      'KDBEEBBEEBDK',
      'KDBBBBBBBBDK',
      'KDBBBBBBDK',
      'KDBBBDK',
      'KKDBBDKK',
      'KDBBAAABBBDK',
      'KDBBAAAAABBBBDK',
      'KDBBBAAABBBBBDK',
      'KDBBBBBBBBBBBBDK',
      'KDBBBABBBABBBBDK',
      'KDDKBBBBBBBBKDDK',
      'KDBBBBBBBBBBBBDK',
      'KKDBBBBBBBBBDKK',
      'KDBBBBBBBBBBBDK',
      'KKKKKKKKKKKKKKKK'
    ]),
    imp:spriteRows([
      '','','','',
      'KK..........KK',
      'KDBK......KBDK',
      'KDBBKKKKKKBBDK',
      'KDBBBBBBBBBBDK',
      'KDBKKBBBBKKBDK',
      'KDBEEBBBBEEBDK',
      'KDBBBBBBBBBBDK',
      'KDBWWWWWWWWBDK',
      'KDBKWWKKWWKBDK',
      'KDBBBDK',
      'KKDBBBBBBDKK',
      'KDBBAABBBBDK',
      'KDBKBBBBBBKBDK',
      'KDBKBBBBBBKBDK',
      'KDDKBBBBBBKDDK',
      'KKDBBBBBBDKK',
      'KDBK..KBDK',
      'KDDK..KDDK'
    ]),
    wraith:spriteRows([
      '','',
      'KKKKKKKK',
      'KDBBBBBBDK',
      'KDBBBBBBBBDK',
      'KDBKKBBKKBDK',
      'KDBEEBBEEBDK',
      'KDBBBBBBBBDK',
      'KDBBBBBBDK',
      'KKDBBBDKK',
      'KDBBAAABBDK',
      'KDBAAAAABBDK',
      'KDBBAAABBBBDK',
      'KDBBBBBBBBBBDK',
      'KDBBBABBBABBDK',
      'KDBBBBBBBBBBDK',
      'KKDBBBBBBBBBDKK',
      'KDBBBBBBBBBBBBDK',
      'KKDBBBBBBBBBBBDKK',
      'KDBBBK..KBBBBDK',
      'KDBBK....KBBBDK',
      'KKK.......KKK'
    ]),
    winged:spriteRows([
      '','','','','',
      'KK......KK',
      'KDBK....KBDK',
      'KDBBKKKKBBDK',
      'KDBBBBBBBBDK',
      'KDBKKBBKKBDK',
      'KDBEEBBEEBDK',
      'KDBBWWWWBBDK',
      'KDBBBDK',
      'KKDBBBBBBDKK',
      'KDBBAABBBBDK',
      'KDBKBBBBBBKBDK',
      'KDBKBBBBBBKBDK',
      'KDDKBBBBBBKDDK',
      'KKDBBBBBBDKK',
      'KDBBK..KBBDK',
      'KDBBKKKKBBDK',
      'KKKK....KKKK'
    ]),
    crawler:spriteRows([
      '','','','','','','','',
      'K..KK......KK..K',
      'KDK.KK....KK.KDK',
      'KDBK.KKKKKK.KBDK',
      'KDBBKKBBBBKKBBBDK',
      'KDBEEBBBBBBEEBDK',
      'KDBBBBBBBBBBBBDK',
      'KKDBBBBBBBBBBBKK',
      'KDBKBBBBBBBBKBDK',
      'KDBKBBBBBBBBKBDK',
      'KDDKBBBBBBBBKDDK',
      'KKDBBBBBBBBBBDKK',
      'KDBK..KKKK..KBDK',
      'KDDK........KDDK',
      'KKK..........KKK'
    ]),
    slime:spriteRows([
      '','','','','','','',
      'KKKKKKKKKKKK',
      'KDBBBBBBBBBBDK',
      'KDBHHBBBBHHBDK',
      'KDBHHBBBBBBBBBDK',
      'KDBEEBBBBBBEEBDK',
      'KDBBBBBKKBBBBBDK',
      'KDBBBKKKKKKBBBDK',
      'KDBBBBBBBBBBBBDK',
      'KDBBBBAABBBBBBDK',
      'KDBBAAAAABBBBBBDK',
      'KDBBBAAABBBBBBBDK',
      'KDDKBBBBBBBBBBKDDK',
      'KKDBBBBBBBBBBBBDKK',
      'KDBBBBBBBBBBBBBBDK',
      'KKKKKKKKKKKKKKKKKK'
    ]),
    zombie:spriteRows([
      '','','','',
      'KKKKKKKK',
      'KDBBBBBBDK',
      'KDBBBBBBBBDK',
      'KDBKKBBKKBDK',
      'KDBEEBBEEBDK',
      'KDBBBBBBBBDK',
      'KDBWWKKWWBDK',
      'KDBBBBBBDK',
      'KDBBBDK',
      'KKDBBBBBBDKK',
      'KDBBAABBBBDK',
      'KDBKBBBBBBKBDK',
      'KDBKBBBBBBKBDK',
      'KDDKBBBBBBKDDK',
      'KKDBBBBBBDKK',
      'KDBBK..KBBDK',
      'KDBBK..KBBDK',
      'KDDDK..KDDDK'
    ])
  };
  const ENEMY_SPRITE_META={
    devil:{top:4}, brute:{top:4}, beast:{top:2}, skeleton:{top:4}, knight:{top:4}, mage:{top:2},
    imp:{top:5}, wraith:{top:2}, winged:{top:5}, crawler:{top:8}, slime:{top:7}, zombie:{top:4}
  };
  function enemyArchetypeFor(catalogInfo){
    const a=String(catalogInfo?.[3]||'').toLowerCase();
    if(a.includes('daemon')||a.includes('devil')||a.includes('demon'))return 'devil';
    if(a.includes('imp')||a.includes('goblin'))return 'imp';
    if(a.includes('skeleton')||a.includes('revenant'))return 'skeleton';
    if(a.includes('zombie')||a.includes('ghoul')||a.includes('marauder'))return 'zombie';
    if(a.includes('wraith')||a.includes('shade')||a.includes('spirit')||a.includes('wisp'))return 'wraith';
    if(a.includes('bat')||a.includes('moth')||a.includes('wyvern')||a.includes('dragon'))return 'winged';
    if(a.includes('spider')||a.includes('beetle')||a.includes('crab'))return 'crawler';
    if(a.includes('slime')||a.includes('ooze')||a.includes('serpent')||a.includes('shark'))return 'slime';
    if(a.includes('wolf')||a.includes('hound')||a.includes('cat')||a.includes('lynx')||a.includes('slasher'))return 'beast';
    if(a.includes('treant')||a.includes('golem')||a.includes('horror')||a.includes('yeti')||a.includes('troll')||a.includes('ogre')||a.includes('brute')||a.includes('orc'))return 'brute';
    if(a.includes('knight')||a.includes('dwarf')||a.includes('elf'))return 'knight';
    if(a.includes('witch')||a.includes('mage')||a.includes('shaman')||a.includes('dryad')||a.includes('stalker'))return 'mage';
    return 'devil';
  }
  const ENEMY_SET_HEADGEAR=['horns','crown','antlers','helmCrest','crescent','spikes','halo','hornCrown'];
  const ENEMY_SET_BACKS=['cape','wings','spines','wisps','fins','flames','none'];
  const ENEMY_SET_WEAPONS=['trident','club','staff','blade','axe','scythe','claws','none'];
  const ENEMY_BIOME_SETS=[
    {head:'antlers',back:'cape',weapon:'blade',eye:'#f3d66d',tint:'#7bb36a',tintAmt:.20},
    {head:'crown',back:'flames',weapon:'axe',eye:'#ffb347',tint:'#d2693f',tintAmt:.24},
    {head:'helmCrest',back:'fins',weapon:'scythe',eye:'#bfe9ff',tint:'#86b8d6',tintAmt:.22},
    {head:'crescent',back:'wisps',weapon:'staff',eye:'#e3a4ff',tint:'#9a6bc4',tintAmt:.24},
    {head:'spikes',back:'fins',weapon:'trident',eye:'#c9ffe2',tint:'#5fa89c',tintAmt:.22},
    {head:'hornCrown',back:'spines',weapon:'trident',eye:'#ff8a5c',tint:'#b8432f',tintAmt:.26}
  ];
  function enemySetRng(seed){let t=(seed+0x6D2B79F5)>>>0;return function(){t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
  const enemySpriteSetCache=new Map();
  function enemySpriteSet(chapter){
    const key=Math.max(0,Math.floor(Number(chapter)||0));
    if(enemySpriteSetCache.has(key))return enemySpriteSetCache.get(key);
    const map=key%6, cycle=Math.floor(key/6), base=ENEMY_BIOME_SETS[map];
    const rand=enemySetRng(key*131+map*17+9);
    const pick=list=>list[Math.floor(rand()*list.length)];
    const head=cycle===0?base.head:pick(ENEMY_SET_HEADGEAR);
    const back=cycle===0?base.back:pick(ENEMY_SET_BACKS);
    const weapon=cycle===0?base.weapon:pick(ENEMY_SET_WEAPONS);
    const tint=cycle===0?base.tint:mixHex(pick(['#c94b36','#4f86c6','#8d5cc9','#5fa06b','#c99a3f','#3fa69c','#b0538c','#7c8fa8']),base.tint,rand());
    const tintAmt=cycle===0?base.tintAmt:.22+rand()*.14;
    const eye=cycle===0?base.eye:pick(['#ffcf4a','#ff5a3c','#7fe7ff','#b6ff7a','#ff8ce0','#fff2a8']);
    const bulkX=cycle===0?1:0.95+rand()*.12, bulkY=cycle===0?1:0.97+rand()*.08;
    const mark=Math.floor(rand()*4), shoulder=cycle===0?(map%2?'spikes':'plates'):pick(['plates','spikes','runes','none']);
    const set={index:key,generation:key,map,cycle,head,back,weapon,tint,tintAmt,eye,bulkX,bulkY,mark,shoulder,seed:Math.floor(rand()*99999)};
    if(enemySpriteSetCache.size>240)enemySpriteSetCache.clear();
    enemySpriteSetCache.set(key,set);
    return set;
  }
  function enemyPalette(sty,set,enemy){
    if(enemy.cosmic){
      const body=mixHex('#5a4bd8',set.tint,.30);
      const shade=mixHex('#211a58',set.tint,.22);
      const accent=mixHex('#8ff1ff',set.tint,.25);
      return {
        outline:'#080614', deep:mixHex(shade,'#02010a',.55), shade,
        base:body, highlight:mixHex(body,'#fff6ff',.46),
        accent, accentBright:mixHex(accent,'#ffffff',.52),
        trim:mixHex(accent,'#21174f',.30), eye:set.eye, glow:mixHex(set.eye,'#ffffff',.45),
        bone:'#efe9ff', mouth:'#1b0d3b',
        metalDark:'#191440', metalMid:'#44379e',
        steel:'#c2ceff', steelLight:'#f4f7ff', wood:'#33266b', gold:'#9be8ff', goldLight:'#fff4bd'
      };
    }
    const body=enemy.doom?'#9c3038':mixHex(sty.body,set.tint,set.tintAmt);
    const shade=enemy.doom?'#3a1018':mixHex(sty.dark,set.tint,set.tintAmt*.55);
    const accent=enemy.doom?'#ff593d':mixHex(sty.accent,set.tint,set.tintAmt*.45);
    return {
      outline:'#100c0d', deep:mixHex(shade,'#070607',.45), shade,
      base:body, highlight:mixHex(body,'#fff4d8',.34),
      accent, accentBright:mixHex(accent,'#fff8e0',.42),
      trim:mixHex(accent,'#1a1114',.28), eye:set.eye, glow:mixHex(set.eye,'#ffffff',.35),
      bone:'#f4ecd4', mouth:'#4b151a',
      metalDark:enemy.doom?'#3c0d16':'#272130', metalMid:enemy.doom?'#701f29':'#4d475c',
      steel:'#b9c4c8', steelLight:'#eef5f2', wood:'#5b3b28', gold:'#e2b45c', goldLight:'#ffe6a0'
    };
  }
  function paintEnemyBack(pb,pal,set,meta,archetype){
    const cx=9, pair=(off,y,w,h,col)=>{pb(cx-off-w,y,w,h,col);pb(cx+off,y,w,h,col)};
    let kind=archetype==='winged'?'wings':set.back;
    if(kind==='cape'){
      pb(cx-6,11,12,11,pal.trim);pb(cx-7,13,14,7,pal.shade);pb(cx-6,19,12,3,pal.trim);
      pb(cx-5,21,10,1,pal.deep);if(set.mark%2===0)pb(cx-4,14,8,1,pal.accent);
    }else if(kind==='wings'){
      pair(4,10,2,5,pal.shade);pair(6,8,3,3,pal.accent);pair(8,9,2,6,pal.trim);
      pair(6,12,3,4,pal.shade);pair(5,9,2,6,pal.accent);pair(7,15,2,2,pal.accentBright);
      pb(cx-1,9,2,8,pal.shade);
    }else if(kind==='spines'){
      for(let i=0;i<4;i++){const off=3+i*2,y=10-i;pair(off,y,2,3+i,pal.trim);pair(off+1,y-1,1,2,pal.accentBright)}
    }else if(kind==='wisps'){
      pair(6,9,2,2,pal.accentBright);pair(7,12,1,2,pal.accent);pair(5,15,2,1,pal.eye);
      pair(6,7,1,2,pal.eye);pair(8,14,1,1,pal.glow);
    }else if(kind==='fins'){
      for(let i=0;i<3;i++){pair(5+i*2,9+i*2,2,3,pal.accent);pair(5+i*2,8+i*2,1,1,pal.accentBright)}
    }else if(kind==='flames'){
      pair(5,8,2,5,pal.accent);pair(6,6,1,4,pal.eye);pair(4,11,2,4,pal.accentBright);
      pair(5,5,1,2,pal.glow);if(set.mark%2)pair(3,13,2,3,pal.trim);
    }
    if(archetype==='devil'||archetype==='beast'||archetype==='winged'){
      pb(cx+5,17,2,3,pal.shade);pb(cx+7,16,2,2,pal.base);pb(cx+9,14,1,3,pal.accent);
      pb(cx+10,12,2,2,pal.accentBright);
    }
  }
  function paintEnemyHeadgear(pb,pal,set,meta,archetype,variant,elite,boss){
    const cx=9, t=meta.top, h=set.head;
    const onlyCap=archetype==='crawler'||archetype==='slime';
    if(!onlyCap){
      if(h==='horns'||h==='hornCrown'||h==='antlers'){
        const height=(h==='antlers'?3:2)+(variant%2?1:0);
        for(const dir of [-1,1]){
          for(let i=0;i<=height;i++){
            const x=cx+dir*(4+i)-1, y=t-i;
            pb(x,y,2,1,i>=height?pal.goldLight:i===0?pal.gold:pal.accentBright);
          }
          if(h==='antlers'){pb(cx+dir*3-1,t-2,1,2,pal.gold);pb(cx+dir*(5+height)-1,t-height-2,2,1,pal.goldLight)}
          else pb(cx+dir*(5+height)-1,t-height-1,1,1,pal.goldLight);
        }
      }
      if(h==='crown'||h==='hornCrown'){
        pb(cx-5,t-1,10,2,pal.gold);
        pb(cx-5,t-2,2,1,pal.goldLight);pb(cx-1,t-3,2,2,pal.goldLight);pb(cx+3,t-2,2,1,pal.goldLight);
        pb(cx-2,t-1,1,1,pal.eye);pb(cx+1,t-1,1,1,pal.eye);
      }
      if(h==='helmCrest'){
        pb(cx-5,t-1,10,2,pal.metalMid);pb(cx-4,t-2,8,1,pal.steel);
        pb(cx-1,t-4,2,3,pal.accent);pb(cx-1,t-5,2,1,pal.accentBright);
      }
      if(h==='crescent'){
        pb(cx-4,t-2,8,1,pal.accentBright);pb(cx-5,t-1,2,2,pal.accentBright);pb(cx+3,t-1,2,2,pal.accentBright);
        pb(cx-3,t-1,6,1,pal.eye);
      }
      if(h==='spikes'){
        for(let i=-2;i<=2;i++)pb(cx+i*2-1,t-(Math.abs(i)%2?2:1),2,Math.abs(i)%2?2:1,i===0?pal.goldLight:pal.accent);
        pb(cx-5,t-1,10,1,pal.metalMid);
      }
      if(h==='halo'){
        pb(cx-3,t-3,6,1,pal.eye);pb(cx-4,t-2,1,1,pal.eye);pb(cx+3,t-2,1,1,pal.eye);
      }
    }else{
      // Crawlers and oozes get a set crest instead of a humanoid crown.
      pb(cx-3,t-1,6,1,pal.accent);pb(cx-1,t-2,2,1,pal.accentBright);
    }
    if(elite||boss){
      const crownW=boss?12:8, ct=t-(boss?3:2);
      pb(cx-crownW/2,ct,crownW,2,pal.gold);
      for(let i=0;i<3;i++)pb(cx-crownW/2+1+i*(crownW-3)/2,ct-2,2,2,pal.goldLight);
      pb(cx-1,ct,2,2,boss?pal.eye:pal.accentBright);
    }
  }
  function paintEnemyArmor(pb,pal,set,meta,archetype,variant){
    if(archetype==='crawler'||archetype==='slime'||archetype==='winged')return;
    const cx=9, sy=meta.top+9;
    if(set.shoulder==='plates'){
      pb(cx-8,sy,3,3,pal.metalMid);pb(cx+5,sy,3,3,pal.metalMid);
      pb(cx-8,sy,3,1,pal.trim);pb(cx+5,sy,3,1,pal.trim);
    }else if(set.shoulder==='spikes'){
      pb(cx-8,sy+1,3,2,pal.trim);pb(cx+5,sy+1,3,2,pal.trim);
      pb(cx-9,sy-1,1,2,pal.accentBright);pb(cx+8,sy-1,1,2,pal.accentBright);
    }else if(set.shoulder==='runes'){
      pb(cx-6,sy+1,2,2,pal.accent);pb(cx+4,sy+1,2,2,pal.accent);
    }
    const mark=(set.mark+variant)%4;
    if(mark===0){pb(cx-1,meta.top+4,2,2,pal.goldLight)}
    else if(mark===1){pb(cx-3,meta.top+8,6,1,pal.accent)}
    else if(mark===2){pb(cx-1,meta.top+8,2,3,pal.accentBright)}
    else{pb(cx-4,meta.top+7,2,1,pal.eye);pb(cx+2,meta.top+7,2,1,pal.eye)}
  }
  function paintEnemyWeapon(c,ox,oy,cell,pal,set,meta,strike){
    const kind=set.weapon; if(!kind||kind==='none')return;
    const wx=ox+1*cell, wy=oy+Math.min(15,meta.top+10)*cell;
    const swing=strike>0?Math.sin(strike*Math.PI):0;
    c.save();c.translate(wx,wy);c.rotate(.18-swing*1.55);c.scale(.7,.7);
    const wb=(x,y,w,h,col)=>box(c,x*cell,y*cell,w*cell,h*cell,col);
    if(kind==='trident'){
      wb(-1,-13,2,21,pal.wood);wb(-1,-15,2,2,pal.gold);
      wb(-4,-15,1,7,pal.steel);wb(-4,-17,1,2,pal.steelLight);
      wb(3,-15,1,7,pal.steel);wb(3,-17,1,2,pal.steelLight);
      wb(-1,-17,2,9,pal.steel);wb(-2,-19,4,3,pal.steelLight);
      wb(-3,-10,7,1,pal.gold);
    }else if(kind==='club'){
      wb(-1,-9,2,17,pal.wood);
      wb(-3,-15,6,7,pal.shade);wb(-4,-13,8,4,pal.accent);
      wb(-4,-16,2,2,pal.steelLight);wb(2,-16,2,2,pal.steelLight);wb(-5,-12,1,2,pal.steelLight);wb(4,-12,1,2,pal.steelLight);
    }else if(kind==='staff'){
      wb(-1,-12,2,21,pal.wood);wb(-1,-15,2,3,pal.gold);
      wb(-3,-18,6,4,pal.accent);wb(-2,-17,4,3,pal.eye);wb(-4,-16,1,2,pal.accentBright);wb(3,-16,1,2,pal.accentBright);
    }else if(kind==='blade'){
      wb(-1,-1,2,6,pal.wood);wb(-4,-1,8,1,pal.gold);
      wb(-1,-14,2,13,pal.steel);wb(0,-14,1,11,pal.steelLight);wb(-1,-16,2,2,pal.steelLight);
    }else if(kind==='axe'){
      wb(-1,-10,2,18,pal.wood);
      wb(-5,-12,5,7,pal.steel);wb(-6,-11,2,5,pal.steelLight);wb(1,-12,2,7,pal.accent);wb(-1,-13,2,9,pal.steelLight);
    }else if(kind==='scythe'){
      wb(-1,-10,2,19,pal.wood);
      wb(-4,-14,5,2,pal.steel);wb(-6,-13,2,3,pal.steelLight);wb(-7,-10,2,4,pal.steel);wb(-8,-7,1,4,pal.steelLight);
    }else if(kind==='claws'){
      wb(-3,-2,1,6,pal.steel);wb(0,-3,1,7,pal.steel);wb(3,-2,1,6,pal.steel);
      wb(-3,-4,1,2,pal.steelLight);wb(0,-5,1,2,pal.steelLight);wb(3,-4,1,2,pal.steelLight);
    }
    c.restore();
  }
  function drawEnemyPixelSprite(c,kind,gear,enemyRef,swing){
    const enemyData=enemyRef||enemy;
    const catalogInfo=enemyData.catalogKind||ENEMY_CATALOG[kind]||ENEMY_CATALOG[0];
    const archetype=enemyArchetypeFor(catalogInfo);
    const grid=ENEMY_SPRITE_BASES[archetype]||ENEMY_SPRITE_BASES.devil;
    const meta=ENEMY_SPRITE_META[archetype]||ENEMY_SPRITE_META.devil;
    const chapter=enemyData.spriteSet??Math.floor((Math.max(1,state.wave)-1)/30);
    const set=enemySpriteSet(chapter);
    let sty=speciesStyle[kind%speciesStyle.length]||speciesStyle[0];
    if(enemyData.doom)sty={body:'#9c3038',dark:'#3a1018',accent:'#ff593d'};
    if(enemyData.cosmic)sty={body:'#5a4bd8',dark:'#211a58',accent:'#8ff1ff'};
    const pal=enemyPalette(sty,set,enemyData);
    const cosmicEye=['#8ff6ff','#ff9cf2','#fff2a6','#b9a6ff'][(set.seed||0)%4];
    const proto=enemyData.doom?{...set,eye:'#ffd04a',back:set.cycle>0?set.back:'flames',head:set.head==='halo'?'hornCrown':set.head}:enemyData.cosmic?{...set,eye:cosmicEye,back:set.cycle>0?set.back:(set.mark%2?'wisps':'wings'),head:set.head==='crown'?'halo':set.head}:set;
    const strike=swing>0?1-swing:0;
    const cx=9, cell=SPRITE_CELL, ox=-cx*cell, oy=-SPRITE_H*cell;
    const pb=(gx,gy,gw,gh,col)=>box(c,ox+gx*cell,oy+gy*cell,gw*cell,gh*cell,col);
    const variant=enemyData.variant||((state.wave-1)%100)+1;
    const elite=enemyData.elite||enemyData.boss;
    c.save();
    c.scale(set.bulkX,set.bulkY);
    c.rotate(-.035*Math.sin(strike*Math.PI));
    if(enemyData.cosmic){
      // Starfield glints orbiting the cosmic body.
      const sparkles=[[-17,-37],[15,-42],[-21,-20],[20,-23],[-7,-50],[12,-8]];
      for(let i=0;i<sparkles.length;i++){
        const tw=.35+.65*Math.abs(Math.sin(sceneTick*3+i*1.7+(enemyData.variant||0)));
        c.globalAlpha=tw*.8;
        box(c,sparkles[i][0],sparkles[i][1],i%3===0?3:2,i%3===0?3:2,i%2?'#9fe4ff':'#fff0b8');
      }
      c.globalAlpha=1;
    }
    // Generated set features behind the body.
    paintEnemyBack(pb,pal,proto,meta,archetype);
    // Base pixel grid.
    for(let r=0;r<SPRITE_H;r++){
      const row=grid[r];
      for(let q=0;q<SPRITE_W;q++){
        const ch=row[q]; if(ch==='.')continue;
        let col=pal.base;
        if(ch==='K')col=pal.outline; else if(ch==='D')col=pal.deep; else if(ch==='B')col=pal.base;
        else if(ch==='H')col=pal.highlight; else if(ch==='A')col=pal.accentBright;
        else if(ch==='E')col=pal.eye; else if(ch==='W')col=pal.bone;
        else if(ch==='m')col=pal.metalMid; else if(ch==='S')col=pal.shade;
        else if(ch==='a')col=pal.accent; else if(ch==='R')col=pal.mouth;
        else if(ch==='C')col=pal.steelLight; else if(ch==='M')col=pal.steel;
        else if(ch==='G')col=pal.gold;
        box(c,ox+q*cell,oy+r*cell,cell,cell,col);
      }
    }
    // A tiny bright spark in each glowing eye.
    if(archetype==='devil'||archetype==='brute'||archetype==='skeleton'||archetype==='knight'||archetype==='mage'||archetype==='imp'||archetype==='wraith'||archetype==='zombie'){
      const eyeRow=archetype==='brute'?8:archetype==='knight'?8:archetype==='zombie'?8:9;
      const leftEye=(archetype==='knight'||archetype==='brute'||archetype==='skeleton'||archetype==='zombie')?6:5;
      const rightEye=archetype==='knight'?11:(archetype==='brute'||archetype==='skeleton'||archetype==='zombie'?10:11);
      box(c,ox+leftEye*cell,oy+eyeRow*cell,cell,1,pal.glow);
      box(c,ox+rightEye*cell,oy+eyeRow*cell,cell,1,pal.glow);
    }
    paintEnemyArmor(pb,pal,proto,meta,archetype,variant);
    paintEnemyHeadgear(pb,pal,proto,meta,archetype,variant,enemyData.elite,enemyData.boss);
    paintEnemyWeapon(c,ox,oy,cell,pal,proto,meta,strike);
    c.restore();
  }
  function paintDemonicHeroForm(c,t,swing,walking){
    const ink='#080607', shade='#120b0d', dim='#a8231c', red='#ff3b24', hot='#ff7a52', ember='#ffd0a8';
    const bob=Math.sin(t*4.6)*1.2, tailSway=Math.sin(t*5.4)*6;
    box(c,-20,1,39,4,'#10180f99');
    // Full-black silhouette with a smouldering crimson aura.
    c.save();c.globalAlpha=.16+.05*Math.sin(t*5);c.fillStyle=red;
    c.beginPath();c.ellipse(0,-42+bob,29,40,0,0,Math.PI*2);c.fill();c.restore();
    // Sweeping demon tail with a glowing spade tip.
    box(c,-10,-23+bob,9,7,ink);box(c,-18,-22+bob,9,7,ink);box(c,-25,-25+bob,8,7,ink);
    box(c,-31,-31+bob,7,8,ink);box(c,-34+tailSway*.25,-38+bob,7,8,ink);
    box(c,-38+tailSway*.45,-46+bob,6,9,ink);box(c,-42+tailSway*.6,-53+bob,5,8,ink);
    box(c,-46+tailSway*.65,-58+bob,4,7,ink);box(c,-49+tailSway*.65,-56+bob,7,4,ink);
    box(c,-51+tailSway*.65,-53+bob,3,4,red);box(c,-44+tailSway*.6,-48+bob,2,6,dim);
    box(c,-35+tailSway*.25,-34+bob,2,5,red);
    c.save();c.translate(0,bob*.35);
    // Digitigrade legs with clawed, ember-tipped feet.
    box(c,-13+walking,-24,11,14,ink);box(c,-14+walking,-12,12,10,shade);box(c,-16+walking,-5,15,5,ink);
    box(c,-19+walking,-4,4,2,ink);box(c,-20+walking,-2,4,2,dim);
    box(c,3-walking,-24,11,14,ink);box(c,3-walking,-12,12,10,shade);box(c,2-walking,-5,15,5,ink);
    box(c,16-walking,-4,4,2,ink);box(c,16-walking,-2,4,2,dim);
    box(c,-11+walking,-18,3,2,dim);box(c,7-walking,-15,3,2,dim);
    // Armoured black torso split by glowing crimson seams.
    box(c,-14,-47,28,27,ink);box(c,-11,-50,22,6,shade);box(c,-10,-41,20,15,shade);box(c,-13,-34,26,4,ink);
    box(c,-2,-38,4,9,red);box(c,-1,-37,2,7,ember);
    box(c,-8,-34,4,2,dim);box(c,4,-40,4,2,dim);
    box(c,-16,-43,4,3,red);box(c,12,-42,4,3,red);
    box(c,-15,-39,3,2,dim);box(c,13,-37,3,2,dim);
    // Off-hand arm and small talons.
    box(c,-21,-44,7,16,ink);box(c,-24,-33,7,7,shade);
    box(c,-28,-32,4,3,ink);box(c,-29,-29,4,2,dim);
    box(c,-26,-27,4,3,ink);box(c,-27,-24,3,2,red);
    // Shadowed head, huge curved horns and burning red eyes.
    box(c,-10,-64,20,16,ink);box(c,-8,-67,16,4,shade);box(c,-12,-59,4,8,ink);box(c,8,-59,4,8,ink);
    box(c,-13,-66,6,6,ink);box(c,-17,-71,5,7,ink);box(c,-21,-78,5,8,ink);box(c,-22,-86,4,9,shade);
    box(c,-23,-83,2,4,red);box(c,-20,-75,2,6,dim);
    box(c,7,-66,6,6,ink);box(c,12,-71,5,7,ink);box(c,16,-78,5,8,ink);box(c,18,-86,4,9,shade);
    box(c,21,-83,2,4,red);box(c,18,-75,2,6,dim);
    c.save();c.globalAlpha=.35;box(c,-10,-60,9,8,red);box(c,2,-60,9,8,red);c.restore();
    box(c,-8,-58,5,3,red);box(c,4,-58,5,3,red);
    box(c,-7,-57,2,2,ember);box(c,5,-57,2,2,ember);
    box(c,-5,-53,10,2,dim);box(c,-4,-52,8,1,red);box(c,-3,-51,2,2,ember);box(c,1,-51,2,2,ember);
    box(c,-11,-49,4,2,red);box(c,7,-49,4,2,red);
    c.restore();
    // Massive front claw that swings during the hero's attack animation.
    const clawRot=swing>0?(-.95+Math.sin((1-swing)*Math.PI)*1.75):(-.12+Math.sin(t*2.2)*.05);
    c.save();c.translate(13,-48+bob);c.rotate(clawRot);
    box(c,-2,-3,11,17,ink);box(c,1,8,14,14,shade);
    box(c,3,18,20,12,ink);box(c,5,20,16,8,shade);
    box(c,5,22,4,2,dim);box(c,11,21,4,2,dim);box(c,17,22,4,2,dim);
    box(c,2,27,6,12,ink);box(c,9,29,6,13,ink);box(c,16,28,6,12,ink);box(c,22,24,5,12,ink);
    box(c,2,37,6,3,red);box(c,9,40,6,3,red);box(c,16,38,6,3,red);box(c,22,34,5,3,red);
    box(c,3,40,4,2,hot);box(c,10,43,4,2,hot);box(c,17,41,4,2,hot);box(c,23,37,3,2,hot);
    c.restore();
  }
  function paintPhoenixHeroForm(c,t,swing,walking){
    const ink='#2a0b12', crimson='#6d141d', red='#b5261f', orange='#ef6a24', flame='#ff9d2e', gold='#ffd35b', cream='#fff4b8';
    const bob=Math.sin(t*4.8)*1.2, wingBeat=Math.sin(t*3.2)*.08;
    box(c,-21,1,41,4,'#10180f99');
    // Warm sunrise aura behind the firebird form.
    c.save();c.globalAlpha=.17+.05*Math.sin(t*5);c.fillStyle='#ff8a2b';
    c.beginPath();c.ellipse(0,-44+bob,31,45,0,0,Math.PI*2);c.fill();c.restore();
    c.save();c.globalAlpha=.42;c.strokeStyle='#ffd35b';c.lineWidth=1.1;
    c.beginPath();c.arc(0,-56+bob,19,0,Math.PI*2);c.stroke();c.restore();
    const feather=(x,y,ang,len,w,outer,mid,hot,phase=0,sway=.06)=>{
      c.save();c.translate(x,y);c.rotate(ang+Math.sin(t*4+phase)*sway);
      c.beginPath();c.moveTo(0,-w*.34);
      c.bezierCurveTo(len*.26,-w*1.12,len*.72,-w*.96,len,0);
      c.bezierCurveTo(len*.70,w*.92,len*.28,w*1.04,0,w*.34);
      c.closePath();c.fillStyle=outer;c.fill();c.strokeStyle=ink;c.lineWidth=.8;c.stroke();
      c.beginPath();c.moveTo(len*.12,-w*.16);
      c.bezierCurveTo(len*.32,-w*.68,len*.68,-w*.58,len*.91,0);
      c.bezierCurveTo(len*.66,w*.52,len*.33,w*.64,len*.12,w*.16);
      c.closePath();c.fillStyle=mid;c.fill();
      c.beginPath();c.moveTo(len*.36,-w*.08);
      c.quadraticCurveTo(len*.67,-w*.3,len*.84,0);
      c.quadraticCurveTo(len*.66,w*.24,len*.36,w*.08);
      c.closePath();c.fillStyle=hot;c.fill();
      c.globalAlpha=.55;c.strokeStyle=ink;c.lineWidth=.7;
      c.beginPath();c.moveTo(len*.08,0);c.lineTo(len*.9,0);c.stroke();
      c.restore();
    };
    // Long tail feathers trail behind the body and sway with the beat of the wings.
    const tailSway=Math.sin(t*3.5);
    feather(-8,-25+bob,2.55+tailSway*.06,42,8,crimson,red,orange,1.1);
    feather(-7,-24+bob,2.86+tailSway*.08,46,8.5,red,orange,gold,2.2);
    feather(-6,-23+bob,3.15+tailSway*.07,38,7,orange,gold,cream,3.3);
    feather(-8,-22+bob,3.42+tailSway*.05,31,6,crimson,red,orange,4.4);
    // Great flame wings fan out behind the shoulders.
    const wingAngles=[-1.47,-1.20,-.94,-.69,-.45,-.21,.03];
    const wingLens=[27,35,41,39,34,28,23];
    const drawWing=(side)=>{
      c.save();c.translate(side*7,-46+bob);c.scale(side,1);c.rotate(wingBeat*side);
      box(c,0,-5,20,8,red);box(c,2,-7,16,4,crimson);
      for(let i=0;i<wingAngles.length;i++){
        const outer=i<2?crimson:i<4?red:orange;
        const mid=i<2?orange:i<4?flame:gold;
        const hot=i<2?gold:i<3?gold:cream;
        feather(4,-3,wingAngles[i],wingLens[i],7.5-i*.25,outer,mid,hot,i*.8+side,.055);
      }
      feather(2,-2,1.9,17,6,crimson,orange,gold,side*2,.08);
      c.restore();
    };
    drawWing(-1);drawWing(1);
    // Digitigrade legs with golden talons.
    box(c,-12+walking,-25,10,15,crimson);box(c,-14+walking,-13,12,9,orange);
    box(c,-16+walking,-7,15,4,gold);box(c,-18+walking,-4,6,3,gold);box(c,-11+walking,-4,5,3,orange);box(c,-5+walking,-4,5,3,gold);
    box(c,2-walking,-25,10,15,crimson);box(c,2-walking,-13,12,9,orange);
    box(c,1-walking,-7,15,4,gold);box(c,-1-walking,-4,5,3,gold);box(c,6-walking,-4,5,3,orange);box(c,12-walking,-4,6,3,gold);
    box(c,-12+walking,-19,3,2,flame);box(c,6-walking,-17,3,2,flame);
    // Crimson-and-gold phoenix armour over a slender humanoid frame.
    box(c,-14,-49+bob,28,25,ink);
    box(c,-12,-48+bob,24,22,crimson);
    box(c,-10,-45+bob,20,13,red);
    box(c,-8,-44+bob,17,10,gold);
    box(c,-5,-42+bob,11,6,cream);
    box(c,-2,-42+bob,4,8,orange);box(c,-4,-36+bob,8,4,red);box(c,-1,-45+bob,3,4,cream);
    box(c,-13,-30+bob,26,5,ink);box(c,-12,-29+bob,24,3,gold);box(c,-3,-28+bob,6,5,orange);box(c,-2,-27+bob,4,3,cream);
    // Shoulder pauldrons shaped like folded wings.
    box(c,-23,-48+bob,11,7,red);box(c,-25,-46+bob,8,4,gold);box(c,-21,-43+bob,6,3,orange);
    box(c,12,-48+bob,11,7,red);box(c,17,-46+bob,8,4,gold);box(c,15,-43+bob,6,3,orange);
    // Left talon arm and chest sash.
    box(c,-18,-43+bob,6,15,crimson);box(c,-21,-32+bob,8,7,gold);
    box(c,-24,-30+bob,3,5,orange);box(c,-22,-25+bob,3,4,gold);box(c,-19,-27+bob,3,4,orange);
    box(c,8,-34+bob,8,12,orange);box(c,10,-32+bob,5,16,gold);
    // Phoenix head: golden beak, burning eye, and a sweeping flame crest.
    box(c,-5,-47+bob,9,6,red);
    box(c,-10,-66+bob,19,18,orange);box(c,-10,-68+bob,17,5,gold);
    box(c,-8,-60+bob,13,12,flame);
    box(c,-6,-58+bob,11,10,cream);
    box(c,0,-61+bob,7,5,ink);box(c,1,-60+bob,5,3,'#fff8d6');box(c,4,-60+bob,2,3,ink);
    c.save();c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=.8;
    c.beginPath();c.moveTo(6,-60+bob);c.lineTo(20,-54+bob);c.lineTo(6,-50+bob);c.closePath();c.fill();c.stroke();
    c.fillStyle=orange;c.beginPath();c.moveTo(5,-54+bob);c.lineTo(14,-52+bob);c.lineTo(5,-49+bob);c.closePath();c.fill();
    c.restore();
    box(c,4,-55+bob,14,2,flame);box(c,5,-52+bob,8,2,gold);
    feather(-2,-64+bob,-2.55,22,6,crimson,red,orange,1.7,.07);
    feather(-1,-65+bob,-2.18,28,6.5,red,orange,gold,2.8,.07);
    feather(0,-66+bob,-1.82,23,6,orange,gold,cream,3.9,.07);
    feather(2,-67+bob,-1.42,17,5,red,flame,gold,5.0,.07);
    paintStar(c,-9,-73+bob,4.6,1.5,4,-Math.PI/2+Math.sin(t*2)*.2,gold);
    // Right arm reaches forward to grip the phoenix weapon.
    box(c,12,-43+bob,7,12,crimson);box(c,12,-34+bob,8,7,gold);
    box(c,14,-29+bob,8,7,orange);
    // The Phoenix weapon: a blazing feather-blade with golden wing guards and an ember heart.
    const weaponRot=swing>0?(-1.02+Math.sin((1-swing)*Math.PI)*1.95):(-.17+Math.sin(t*2.1)*.04);
    c.save();c.translate(16,-30+bob);c.rotate(weaponRot);
    c.save();c.globalAlpha=.28;c.strokeStyle='#ff8a2b';c.lineWidth=8;c.lineCap='round';
    c.beginPath();c.moveTo(0,-18);c.lineTo(2,-60);c.stroke();c.restore();
    box(c,-2,-14,4,30,'#3b1118');box(c,-2,-9,4,2,gold);box(c,-2,-2,4,2,orange);box(c,-2,5,4,2,gold);
    box(c,-4,15,8,5,gold);box(c,-2,20,4,3,orange);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      feather(0,-15,.22,16,5,crimson,red,orange,side,.025);
      feather(0,-15,-.08,20,5,red,orange,gold,side*2,.025);
      feather(0,-15,-.38,15,4.5,orange,gold,cream,side*3,.025);
      c.restore();
    }
    c.save();c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=.9;c.beginPath();c.arc(0,-15,6.2,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle=orange;c.beginPath();c.arc(0,-15,4.2,0,Math.PI*2);c.fill();c.fillStyle=cream;c.beginPath();c.arc(0,-15,2.1,0,Math.PI*2);c.fill();c.restore();
    // Sweeping feather-blade.
    c.save();
    c.beginPath();c.moveTo(-5,-17);
    c.bezierCurveTo(-13,-31,-11,-53,4,-75);
    c.bezierCurveTo(13,-59,13,-38,5,-17);
    c.closePath();c.fillStyle=orange;c.fill();c.strokeStyle=ink;c.lineWidth=1.2;c.join='round';c.stroke();
    c.beginPath();c.moveTo(-1,-21);
    c.bezierCurveTo(-7,-35,-6,-50,3,-67);
    c.bezierCurveTo(7,-53,7,-36,2,-21);
    c.closePath();c.fillStyle=gold;c.fill();
    c.beginPath();c.moveTo(1,-25);
    c.bezierCurveTo(-2,-37,-2,-49,3,-60);
    c.bezierCurveTo(5,-49,5,-37,3,-25);
    c.closePath();c.fillStyle=cream;c.fill();
    c.strokeStyle='#b5261f';c.lineWidth=.8;c.globalAlpha=.8;
    for(let i=0;i<5;i++){
      const by=-27-i*6;
      c.beginPath();c.moveTo(-2,by+2);c.lineTo(-7+i*.25,by-2);c.stroke();
      c.beginPath();c.moveTo(3,by+1);c.lineTo(7-i*.35,by-3);c.stroke();
    }
    c.globalAlpha=1;c.strokeStyle=ink;c.lineWidth=.9;
    c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(2,-43,4,-69);c.stroke();
    c.restore();
    paintStar(c,4,-76,4.2,1.35,4,-Math.PI/2+t*.7,gold);
    // Hovering sparks cling to the weapon even at rest.
    for(let i=0;i<4;i++){
      const a=t*1.9+i*1.57;
      dot(c,Math.sin(a)*(10+i*2),-38+Math.cos(a*1.2)*(18+i*3),i%2?gold:flame,i%2?2:1.5);
    }
    c.restore();
  }
  function paintNormalSharpDagger(c,blade,grip,gem){
    // Standard assassin dagger: a straight, double-edged steel blade with a plain guard.
    box(c,-2,-5,6,11,grip);
    box(c,-2,3,6,3,'#25242b');
    box(c,-5,-6,12,3,gem);
    c.beginPath();
    c.moveTo(-3,-6);
    c.lineTo(-3,-27);
    c.lineTo(0,-43);
    c.lineTo(3,-27);
    c.lineTo(3,-6);
    c.closePath();
    c.fillStyle=blade;c.fill();
    c.strokeStyle='#2a2d32';c.lineWidth=1.1;c.lineJoin='round';c.stroke();
    c.beginPath();c.moveTo(0,-39);c.lineTo(0,-8);c.strokeStyle='#f1f5f6';c.lineWidth=.7;c.stroke();
    dot(c,0,-7,gem,1.4);
  }
  function paintVoidCurvedDagger(c,blade,grip,gem){
    // Wrapped grip and crescent guard.
    box(c,-2,-4,6,10,grip);
    box(c,-2,3,6,3,'#1b1328');
    box(c,-5,-5,13,3,gem);
    box(c,-7,-7,3,6,gem);
    // Violet aura hugging the curved blade.
    c.save();
    c.globalAlpha=.3;c.strokeStyle='#b98cff';c.lineWidth=5.5;c.lineCap='round';
    c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(-4,-25,16,-42);c.stroke();
    c.restore();
    // Sharp crescent blade: convex outer edge sweeps up into a hooked point.
    c.beginPath();
    c.moveTo(-2,-5);
    c.quadraticCurveTo(-5,-25,15,-43);
    c.quadraticCurveTo(1,-21,6,-5);
    c.closePath();
    c.fillStyle=blade;c.fill();
    c.strokeStyle='#2a1c47';c.lineWidth=1.2;c.lineJoin='round';c.stroke();
    // Honed inner cutting edge and white-hot point.
    c.save();
    c.beginPath();
    c.moveTo(0,-6);
    c.quadraticCurveTo(-2.5,-22,14,-41);
    c.strokeStyle='#f6efff';c.lineWidth=1.1;c.lineCap='round';c.stroke();
    c.beginPath();
    c.moveTo(15,-43);
    c.lineTo(12,-37);c.lineTo(10,-40);c.closePath();
    c.fillStyle='#ffffff';c.fill();
    c.restore();
    // Dark inner bevel gives the blade its curved, double-edged read.
    c.save();
    c.beginPath();
    c.moveTo(4,-8);c.quadraticCurveTo(1,-22,10,-35);
    c.strokeStyle='#3a2860';c.lineWidth=1;c.stroke();
    c.restore();
    dot(c,1,-7,gem,1.5);
  }
  function paintVoidHandHitBurst(c,x,y,pulse,isLeft){
    if(pulse<=.18)return;
    const f=Math.max(0,Math.min(1,(pulse-.18)/.82));
    c.save();
    c.translate(x,y);
    // Expanding shock ring bursting from the striking hand.
    c.globalAlpha=f*.85;c.strokeStyle=isLeft?'#f7efff':'#ffffff';c.lineWidth=1.4;
    c.beginPath();c.arc(0,0,6+f*13,0,Math.PI*2);c.stroke();
    c.globalAlpha=f*.55;c.strokeStyle='#b98cff';c.lineWidth=1;
    c.beginPath();c.arc(0,0,9+f*17,0,Math.PI*2);c.stroke();
    // Radial impact spikes.
    for(let i=0;i<6;i++){
      const a=i*Math.PI*2/6+.4, r1=7+f*5, r2=13+f*12;
      c.globalAlpha=f*(i%2?.85:.6);
      c.strokeStyle=i%2?'#f7efff':'#b98cff';c.lineWidth=i%2?1.6:1;
      c.beginPath();c.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);c.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);c.stroke();
    }
    // Bright four-point hit star at the hand.
    c.globalAlpha=f;
    const sr=4+f*5;
    c.fillStyle='#ffffff';
    c.beginPath();
    c.moveTo(0,-sr);c.lineTo(sr*.32,-sr*.32);c.lineTo(sr,0);c.lineTo(sr*.32,sr*.32);
    c.lineTo(0,sr);c.lineTo(-sr*.32,sr*.32);c.lineTo(-sr,0);c.lineTo(-sr*.32,-sr*.32);
    c.closePath();c.fill();
    // Violet embers kicked out from each hand on impact.
    c.globalAlpha=f*.9;
    for(let i=0;i<5;i++){
      const a=i*1.35+.9, r=10+f*(10+i*2);
      box(c,Math.cos(a)*r-1,Math.sin(a)*r-1,2.4,2.4,i%2?'#ffd9b8':'#d9c2ff');
    }
    c.restore();
  }
  function paintVoidMushroomArms(c,t,swing,body,bodyShade,glove,blade,grip,gem){
    // Left hand strikes first, then the right hand follows in the same attack.
    const leftPhase=swing>0?Math.min(1,swing/.5):0;
    const rightPhase=swing>.5?Math.min(1,(swing-.5)/.5):0;
    const leftPulse=swing>0?Math.sin(leftPhase*Math.PI):0;
    const rightPulse=swing>.5?Math.sin(rightPhase*Math.PI):0;
    const paintArm=(isLeft,pulse)=>{
      const pivotX=isLeft?-15:15;
      const pivotY=-34;
      const idleRot=isLeft?.10:-.10;
      const strikeRot=isLeft?-1.35:-1.42;
      const rot=idleRot+(strikeRot-idleRot)*pulse;
      const shiftX=pulse*(isLeft?5:4);
      c.save();
      c.translate(pivotX+shiftX,pivotY);c.rotate(rot);
      box(c,-3,0,7,16,isLeft?bodyShade:body);
      box(c,-4,13,9,7,glove);
      box(c,-4,13,9,2,isLeft?'#7b63a3':'#9a80c6');
      c.restore();
      const hx=pivotX+shiftX-17*Math.sin(rot);
      const hy=pivotY+17*Math.cos(rot);
      // The dagger gripped in this hand follows the wrist's sharp forward arc.
      c.save();
      c.translate(hx,hy);
      const idleTilt=isLeft?-.46:.02;
      const strikeTilt=isLeft?1.12:1.22;
      c.rotate(idleTilt+(strikeTilt-idleTilt)*pulse);
      if(state.class==='assassin') paintNormalSharpDagger(c,blade,grip,gem);
      else paintVoidCurvedDagger(c,blade,grip,gem);
      c.restore();
      // Void Mushroom gets violet swing trails and hand-anchored impact bursts.
      if(state.class==='voidmushroom'&&pulse>.04){
        c.save();
        c.globalAlpha=pulse*.78;c.strokeStyle='#6d43c7';c.lineWidth=3.2;c.lineCap='round';
        c.beginPath();c.arc(hx,hy,25+pulse*5,-1.2,.7);c.stroke();
        c.globalAlpha=pulse*.55;c.strokeStyle='#c9a8ff';c.lineWidth=1.6;
        c.beginPath();c.arc(hx,hy,22+pulse*4,-1.12,.6);c.stroke();
        c.globalAlpha=pulse*.45;c.strokeStyle='#ffffff';c.lineWidth=.8;
        c.beginPath();c.arc(hx,hy,19+pulse*3,-1,.48);c.stroke();
        c.restore();
      }
      if(state.class==='voidmushroom') paintVoidHandHitBurst(c,hx,hy,pulse,isLeft);
    };
    paintArm(true,leftPulse);
    paintArm(false,rightPulse);
  }
  function paintVoidSlashCrescent(c,x,y,scale,angle,alpha){
    if(alpha<=0)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    c.lineCap='round';
    c.globalAlpha=alpha*.38;c.strokeStyle='#6d43c7';c.lineWidth=5.2;
    c.beginPath();c.moveTo(-22,7);c.quadraticCurveTo(-2,-19,21,-6);c.stroke();
    c.globalAlpha=alpha*.95;c.strokeStyle='#b98cff';c.lineWidth=2.6;
    c.beginPath();c.moveTo(-22,6);c.quadraticCurveTo(-2,-18,21,-6);c.stroke();
    c.globalAlpha=alpha;c.strokeStyle='#f7efff';c.lineWidth=1;
    c.beginPath();c.moveTo(-20,5);c.quadraticCurveTo(-2,-16,19,-6);c.stroke();
    c.globalAlpha=alpha*.9;
    for(let i=0;i<4;i++){
      const q=i/3, px=-18+q*35, py=2-Math.sin(q*Math.PI)*13;
      box(c,px-1,py-1,i%2?2:1.5,i%2?2:1.5,i%2?'#d9c2ff':'#ffffff');
    }
    c.restore();
  }
  function drawVoidDaggerStrikes(c,heroX,enemyX,swing){
    if(state.class!=='voidmushroom'||swing<=0)return;
    const scale=enemyRenderScale();
    // Incoming crescent waves: left hand, then right hand.
    const travel=(start,end,t)=>{
      if(swing<start||swing>end)return null;
      const p=Math.max(0,Math.min(1,(swing-start)/(end-start)));
      return {p};
    };
    const drawWave=(info,fromY,toY,scaleMul)=>{
      if(!info)return;
      const sx=heroX+18,ex=enemyX-10;
      const x=sx+(ex-sx)*info.p;
      const y=fromY+(toY-fromY)*info.p-Math.sin(info.p*Math.PI)*(8*scaleMul);
      const alpha=Math.min(1,info.p*5)*Math.min(1,(1-info.p)*5+.35);
      paintVoidSlashCrescent(c,x,y,scale*.85*scaleMul,-.15,alpha);
    };
    drawWave(travel(0,.3,swing),142,136,1);
    drawWave(travel(.5,.78,swing),150,146,1);
    // Left-hand slash lands on the enemy's left side, then the right-hand slash follows.
    const hitAlpha=(start,peak,end)=>{
      if(swing<=start||swing>=end)return 0;
      return swing<peak?(swing-start)/(peak-start):(end-swing)/(end-peak);
    };
    const lh=hitAlpha(.15,.29,.5);
    if(lh>0){
      const hx=enemyX-6*scale,hy=177-40*scale;
      paintVoidSlashCrescent(c,hx,hy,scale*1.08,-.62,lh);
      c.save();c.globalAlpha=lh*.7;c.strokeStyle='#d9c2ff';c.lineWidth=1.2;
      c.beginPath();c.arc(hx,hy,(6+lh*10)*scale,0,Math.PI*2);c.stroke();c.restore();
    }
    const rh=hitAlpha(.57,.72,.96);
    if(rh>0){
      const hx=enemyX+6*scale,hy=177-27*scale;
      paintVoidSlashCrescent(c,hx,hy,scale*1.02,.18,rh);
      c.save();c.globalAlpha=rh*.7;c.strokeStyle='#f1e4ff';c.lineWidth=1.2;
      c.beginPath();c.arc(hx,hy,(5+rh*9)*scale,0,Math.PI*2);c.stroke();c.restore();
    }
  }
  function drawPhoenixEffects(c,heroX,enemyX,swing){
    if(state.class!==PHOENIX_CLASS_ID)return;
    if(phoenixReviveAnim>0){
      const p=Math.max(0,Math.min(1,1-phoenixReviveAnim/1.1)), alpha=1-p;
      c.save();c.lineCap='round';
      c.globalAlpha=alpha*.85;c.strokeStyle='#ff7a24';c.lineWidth=3;
      c.beginPath();c.arc(heroX,146,10+p*38,0,Math.PI*2);c.stroke();
      c.globalAlpha=alpha*.9;c.strokeStyle='#ffd35b';c.lineWidth=1.4;
      c.beginPath();c.arc(heroX,146,15+p*30,0,Math.PI*2);c.stroke();
      for(let i=0;i<9;i++){
        const ang=i*Math.PI*2/9+p*.6, r1=16+p*22, r2=28+p*40;
        c.globalAlpha=alpha*.8;c.strokeStyle=i%2?'#fff4b8':'#ff9d2e';c.lineWidth=i%2?1:2;
        c.beginPath();c.moveTo(heroX+Math.cos(ang)*r1,146+Math.sin(ang)*r1);c.lineTo(heroX+Math.cos(ang)*r2,146+Math.sin(ang)*r2);c.stroke();
      }
      c.restore();
    }
    if(swing>0){
      const f=Math.max(0,Math.min(1,(swing-.16)/.80));
      if(f>0&&f<1){
        const alpha=Math.sin(f*Math.PI);
        c.save();c.translate(enemyX-2,146);c.rotate(-.22);c.lineCap='round';
        c.globalAlpha=alpha*.82;c.strokeStyle='#ff6a21';c.lineWidth=7;
        c.beginPath();c.arc(0,0,19+f*11,-2.35,.55);c.stroke();
        c.globalAlpha=alpha*.95;c.strokeStyle='#ffd35b';c.lineWidth=3;
        c.beginPath();c.arc(0,0,19+f*11,-2.32,.50);c.stroke();
        c.globalAlpha=alpha;c.strokeStyle='#fff4b8';c.lineWidth=1.1;
        c.beginPath();c.arc(0,0,17+f*11,-2.26,.44);c.stroke();
        for(let i=0;i<6;i++){
          const ang=-2.15+i*.46, r=23+f*12;
          c.globalAlpha=alpha*(.7+.3*(i%2));c.fillStyle=i%2?'#ffd35b':'#ff9d2e';
          c.fillRect(Math.round(Math.cos(ang)*r)-2,Math.round(Math.sin(ang)*r)-2,4,4);
        }
        c.restore();
      }
    }
  }
  function drawGrimReaperEffects(c,heroX,enemyX,swing){
    if(state.class!==GRIM_REAPER_CLASS_ID)return;
    if(reaperReapAnim>0){
      const p=Math.max(0,Math.min(1,1-reaperReapAnim/.48)), alpha=Math.sin(p*Math.PI);
      c.save();c.translate(enemyX-2,143);c.rotate(-.15);c.lineCap='round';
      c.globalAlpha=alpha*.80;c.strokeStyle='#dce9e2';c.lineWidth=6;
      c.beginPath();c.arc(0,0,21+p*11,-2.52,.62);c.stroke();
      c.globalAlpha=alpha*.95;c.strokeStyle='#96b3c2';c.lineWidth=2.2;
      c.beginPath();c.arc(0,0,19+p*11,-2.48,.56);c.stroke();
      c.globalAlpha=alpha;c.strokeStyle='#f8f2df';c.lineWidth=1;
      c.beginPath();c.arc(0,0,17+p*11,-2.42,.5);c.stroke();
      for(let i=0;i<5;i++){
        const ang=-2.3+i*.52,r=24+p*12;
        c.globalAlpha=alpha*(.65+.35*(i%2));c.fillStyle=i%2?'#d9c8a2':'#a9bfca';
        c.fillRect(Math.round(Math.cos(ang)*r)-2,Math.round(Math.sin(ang)*r)-2,4,4);
      }
      c.restore();
    }
  }
  function paintGrimReaperSeventhForm(c,t,swing,walking){
    // Seventh Form: a crowned reaper wreathed in tall teal spirit flames, with a
    // glowing green skull, spiked bone pauldron, strapped dark cloak, chain,
    // glowing skeletal hands, armored boots, and a tall crescent scythe.
    const ink='#080a0e', hood='#3e434c', hoodDark='#242830', hoodHi='#5a626e',
          robe='#2e323a', robeDark='#191c22', robeHi='#444b57', tatter='#14171d',
          scarf='#343a43', scarfHi='#4f5764', scarfDark='#1f232a',
          skull='#e9f1dd', skullShade='#b4c8b5', skullDeep='#8ba595',
          glow='#62f2d7', glowMid='#2acbb6', glowCore='#e9fff8',
          pauldron='#b3a58a', pauldronHi='#ddd0b5', pauldronDark='#726552',
          leather='#7a5134', leatherDark='#4c3321', leatherHi='#a4734a', chain='#9da9ad',
          wood='#8d5a36', woodDark='#573620', woodHi='#bb7e4c',
          metal='#a7b4bf', metalHi='#e6edf3', metalDark='#66727d';
    const bob=Math.sin(t*4.5)*1.1, hemSway=walking*.35;
    c.save();

    // Tall teal spirit-flame aura filling the silhouette behind the reaper.
    const auraPulse=.5+.5*Math.sin(t*4.2);
    c.save();
    const glowColumn=c.createRadialGradient(0,-36+bob,4,0,-36+bob,58);
    glowColumn.addColorStop(0,`rgba(84,244,220,${.34+.10*auraPulse})`);
    glowColumn.addColorStop(.48,`rgba(40,190,180,${.22+.06*auraPulse})`);
    glowColumn.addColorStop(1,'rgba(20,120,130,0)');
    c.fillStyle=glowColumn;c.fillRect(-62,-98+bob,124,108);
    c.globalAlpha=.30+.08*auraPulse;c.fillStyle='#4fe6d2';
    c.beginPath();c.ellipse(0,-34+bob,31+auraPulse*3,45+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.20+.08*auraPulse;c.fillStyle='#1f9d9b';
    c.beginPath();c.ellipse(0,-40+bob,38+auraPulse*4,53+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.restore();
    const flame=(x,y,rx,ry,phase,alpha=1)=>{
      const sway=Math.sin(t*2.2+phase)*5;
      c.save();
      c.globalAlpha=.24*alpha*(.72+.28*Math.sin(t*3.5+phase));
      c.fillStyle='#33c8be';
      c.beginPath();c.ellipse(x+sway*.4,y+Math.sin(t*2.8+phase)*2,rx,ry,.18+Math.sin(t*1.3+phase)*.2,0,Math.PI*2);c.fill();
      c.globalAlpha=.28*alpha*(.7+.3*Math.sin(t*4.1+phase*1.6));
      c.fillStyle='#6cf2dd';
      c.beginPath();c.ellipse(x+sway*.6-1,y-2+Math.cos(t*2.4+phase)*2,rx*.56,ry*.6,.32+Math.cos(t*1.5+phase)*.2,0,Math.PI*2);c.fill();
      c.globalAlpha=.22*alpha;c.fillStyle='#d8fff5';
      c.beginPath();c.ellipse(x+sway,y-5,rx*.24,ry*.34,.3,0,Math.PI*2);c.fill();
      c.restore();
    };
    flame(-28,-58+bob,11,18,.2,.95);
    flame(-33,-36+bob,12,17,1.4,.9);
    flame(-32,-13+bob,14,14,2.7,.85);
    flame(30,-56+bob,11,18,2.0,.95);
    flame(34,-33+bob,13,18,3.4,.9);
    flame(29,-11+bob,15,14,4.6,.85);
    for(let i=0;i<10;i++){
      const px=((i*37+t*8)%70)-35,py=((i*29-t*11)%80)-4+bob;
      if(Math.abs(px)>22||py>-60)continue;
      c.globalAlpha=.35+.25*Math.sin(t*4+i*1.5);
      c.fillStyle=i%2?'#8ff7e5':'#43d6c8';
      c.fillRect(Math.round(px),Math.round(py),2,3+(i%3));
    }

    // Armored boots, greaves, and bone knee plates.
    const boot=(x,dir)=>{
      box(c,x-3,-20+bob*.2,15,20,ink);
      box(c,x-2,-19+bob*.2,13,18,'#3b3936');
      box(c,x,-18+bob*.2,9,15,'#4d4a45');
      box(c,x-2,-13+bob*.2,13,3,'#2a2826');
      box(c,x-1,-8+bob*.2,11,2,'#242322');
      box(c,x-3,-5+bob*.2,15,5,ink);
      box(c,x-2,-4+bob*.2,13,4,'#34322f');
      box(c,x-1,-4+bob*.2,11,1,'#56524c');
      box(c,x+1,-17+bob*.2,7,5,ink);
      box(c,x+2,-16+bob*.2,5,4,skullShade);
      box(c,x+3,-15+bob*.2,2,2,skull);
      box(c,x+dir*2,-2,6,2,'#17191d');
    };
    boot(-8,1);boot(9,-1);

    // Back tattered cape layer and main dark robe.
    box(c,-25,-33+bob,51,26,ink);
    box(c,13,-30+bob,16,27,ink);
    box(c,-23,-31+bob,47,24,robeDark);
    box(c,15,-28+bob,12,24,tatter||robeDark);
    // Ragged trailing strips down the sides and hem.
    box(c,-25,-8+bob,10,6,ink);box(c,-22,-4+bob,10,4,ink);box(c,-14,-3+bob,11,4,ink);
    box(c,-4,-4+bob,12,5,ink);box(c,6,-3+bob,11,5,ink);box(c,14,-2+bob,14,5,ink);
    box(c,20,-9+bob,11,6,ink);box(c,23,-4+bob,10,4,robeDark);
    box(c,-18,-10+bob,8,7,robe);box(c,-10,-7+bob,9,5,robe);box(c,0,-8+bob,9,6,robeDark);
    box(c,9,-9+bob,9,6,robe);box(c,17,-8+bob,8,7,robeDark);

    // Robe torso with overlapping folds.
    box(c,-17,-38+bob,32,5,ink);
    box(c,-21,-34+bob,40,7,ink);
    box(c,-23,-28+bob,44,12,ink);
    box(c,-24,-17+bob,46,11,ink);
    box(c,-16,-35+bob,25,4,robe);
    box(c,-19,-31+bob,33,6,robe);
    box(c,-21,-25+bob,38,10,robe);
    box(c,-22,-16+bob,41,9,robe);
    box(c,-23,-9+bob,43,4,robeDark);
    box(c,-12,-30+bob,4,17,robeHi);
    box(c,-3,-28+bob,5,16,robeHi);
    box(c,8,-29+bob,4,18,robe);
    box(c,-18,-27+bob,3,19,robeDark);
    box(c,-8,-28+bob,3,20,robeDark);
    box(c,3,-30+bob,3,21,robeDark);
    box(c,14,-27+bob,4,18,robeDark);
    // Front opening and inner shadow.
    box(c,-6,-24+bob,12,18,ink);
    box(c,-4,-22+bob,8,16,robeDark);
    box(c,-1,-22+bob,2,15,robeHi);
    // Teal hem highlights.
    box(c,-20,-5+bob,12,2,'#277f83');box(c,5,-4+bob,10,2,'#23747a');box(c,17,-4+bob,8,2,'#26797e');

    // Hood with tall peak and pointed drape.
    box(c,-12,-77+bob,18,4,ink);
    box(c,-17,-74+bob,28,4,ink);
    box(c,-21,-70+bob,36,5,ink);
    box(c,-24,-64+bob,42,7,ink);
    box(c,-26,-56+bob,46,9,ink);
    box(c,-25,-48+bob,43,8,ink);
    box(c,-28,-68+bob,8,6,ink);
    box(c,-32,-64+bob,9,6,ink);
    box(c,-34,-59+bob,8,6,ink);
    box(c,-9,-76+bob,14,3,hoodHi);
    box(c,-16,-73+bob,26,4,hood);
    box(c,-20,-69+bob,34,4,hood);
    box(c,-23,-63+bob,40,7,hood);
    box(c,-25,-56+bob,43,8,hood);
    box(c,-24,-49+bob,40,7,hood);
    box(c,-30,-66+bob,7,4,hood);
    box(c,-33,-61+bob,8,5,hood);
    box(c,-33,-56+bob,7,4,hoodDark);
    box(c,-18,-72+bob,11,2,hoodHi);
    box(c,-12,-71+bob,3,12,hoodDark);
    box(c,7,-62+bob,6,11,hoodDark);
    box(c,-25,-56+bob,4,12,hoodDark);
    box(c,9,-60+bob,4,10,ink);

    // Deep hood opening and glowing green-tinted skull face.
    box(c,-14,-67+bob,26,5,ink);
    box(c,-18,-62+bob,33,6,ink);
    box(c,-20,-56+bob,36,11,ink);
    box(c,-18,-45+bob,32,9,ink);
    box(c,-14,-36+bob,24,4,ink);
    box(c,-10,-64+bob,18,2,skull);
    box(c,-15,-62+bob,26,3,skull);
    box(c,-17,-59+bob,30,4,skull);
    box(c,-18,-55+bob,31,10,skull);
    box(c,-17,-46+bob,30,8,skull);
    box(c,-14,-39+bob,23,4,skull);
    box(c,-10,-35+bob,15,2,skullShade);
    box(c,-18,-53+bob,3,8,skullShade);
    box(c,-17,-46+bob,5,5,skullShade);
    box(c,-11,-37+bob,17,2,skullShade);
    box(c,11,-53+bob,2,7,skullShade);
    // Socket and mouth glow.
    c.save();
    for(const [ex,ey] of [[-5,-49],[6,-49]]){
      const g=c.createRadialGradient(ex,ey,1,ex,ey,11);
      g.addColorStop(0,'rgba(130,255,229,0.85)');
      g.addColorStop(.5,'rgba(42,203,182,0.4)');
      g.addColorStop(1,'rgba(0,140,130,0)');
      c.fillStyle=g;c.fillRect(ex-12,ey-12,24,24);
    }
    const mg=c.createRadialGradient(0,-39+bob,1,0,-39+bob,10);
    mg.addColorStop(0,'rgba(120,255,225,0.55)');mg.addColorStop(1,'rgba(0,150,140,0)');
    c.fillStyle=mg;c.fillRect(-12,-51+bob,24,24);
    c.restore();
    // Eye sockets with bright green-teal orbs.
    box(c,-14,-57+bob,9,3,ink);box(c,-15,-54+bob,11,8,ink);box(c,-13,-46+bob,9,2,ink);
    box(c,3,-57+bob,9,3,ink);box(c,2,-54+bob,11,8,ink);box(c,4,-46+bob,9,2,ink);
    box(c,-10,-53+bob,6,5,glow);box(c,-9,-52+bob,4,3,glowCore);
    box(c,4,-53+bob,6,5,glow);box(c,5,-52+bob,4,3,glowCore);
    box(c,-3,-49+bob,5,2,ink);box(c,-2,-47+bob,3,3,ink);box(c,0,-45+bob,1,1,ink);
    // Teeth with glowing cyan-green seams.
    box(c,-10,-42+bob,21,7,ink);
    box(c,-9,-41+bob,19,2,glowMid);
    box(c,-9,-44+bob,19,1,glowMid);
    box(c,-8,-41+bob,3,2,skull);box(c,-4,-41+bob,3,2,skull);box(c,0,-41+bob,3,2,skull);box(c,4,-41+bob,3,2,skull);box(c,8,-41+bob,2,2,skull);
    box(c,-8,-38+bob,3,2,skullShade);box(c,-4,-38+bob,3,2,skullShade);box(c,0,-38+bob,3,2,skullShade);box(c,4,-38+bob,3,2,skullShade);box(c,8,-38+bob,2,2,skullShade);
    box(c,-11,-41+bob,2,3,skullDeep);box(c,9,-41+bob,2,3,skullDeep);

    // Layered dark scarf and ragged cowl wrapped over the shoulders.
    box(c,-24,-44+bob,44,5,ink);
    box(c,-27,-40+bob,52,8,ink);
    box(c,-22,-43+bob,40,4,scarfHi);
    box(c,-25,-40+bob,48,6,scarf);
    box(c,-21,-36+bob,34,4,scarfDark);
    box(c,-17,-42+bob,10,4,scarfHi);
    box(c,-10,-37+bob,14,4,scarf);
    box(c,0,-41+bob,12,4,scarfHi);
    box(c,7,-36+bob,13,5,scarfDark);
    // Scarf tail trailing on the viewer-left chest.
    box(c,-25,-38+bob,6,12,ink);box(c,-23,-36+bob,4,9,scarf);
    box(c,-22,-30+bob,4,6,scarfHi);box(c,-26,-29+bob,5,5,ink);

    // Spiked bone pauldron on the viewer-right shoulder.
    c.save();c.lineJoin='round';
    const spike=(pts)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]+bob);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]+bob);c.closePath();c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.fillStyle=pauldron;c.fill();};
    spike([[10,-39],[13,-51],[16,-39]]);
    spike([[16,-41],[20,-57],[23,-40]]);
    spike([[23,-40],[29,-51],[28,-37]]);
    c.restore();
    box(c,14,-49+bob,2,6,pauldronHi);box(c,20,-54+bob,2,9,pauldronHi);box(c,27,-47+bob,2,6,pauldronHi);
    box(c,8,-42+bob,23,11,ink);
    box(c,10,-41+bob,19,8,pauldron);
    box(c,12,-40+bob,15,4,pauldronHi);
    box(c,10,-35+bob,20,6,ink);
    box(c,12,-34+bob,16,4,pauldronDark);
    box(c,13,-33+bob,11,2,pauldron);
    box(c,18,-37+bob,4,4,ink);box(c,19,-36+bob,2,2,pauldronHi);
    box(c,15,-39+bob,2,2,pauldronDark);box(c,24,-38+bob,2,2,pauldronDark);

    // Diagonal leather chest strap and belt with metal buckles.
    c.save();c.lineCap='butt';
    c.strokeStyle=ink;c.lineWidth=7;c.beginPath();c.moveTo(12,-38+bob);c.lineTo(-10,-21+bob);c.stroke();
    c.strokeStyle=leather;c.lineWidth=4;c.beginPath();c.moveTo(12,-38+bob);c.lineTo(-10,-21+bob);c.stroke();
    c.strokeStyle=leatherHi;c.lineWidth=1.2;c.beginPath();c.moveTo(10,-37+bob);c.lineTo(-11,-22+bob);c.stroke();
    c.restore();
    box(c,2,-32+bob,7,6,ink);box(c,3,-31+bob,5,4,'#a9b3b7');box(c,4,-30+bob,3,2,ink);
    // Waist belt.
    box(c,-22,-22+bob,44,6,ink);
    box(c,-21,-20+bob,42,4,leather);
    box(c,-20,-20+bob,18,1,leatherHi);
    box(c,-4,-23+bob,11,8,ink);box(c,-3,-22+bob,9,6,'#aab4b8');box(c,-1,-20+bob,5,2,ink);
    // Hanging chain on the viewer-right hip.
    box(c,13,-16+bob,3,2,ink);box(c,14,-15+bob,1,1,chain);
    for(let i=0;i<5;i++){
      const cy=-13+i*3+bob,cx=14+(i%2?1:-1);
      box(c,cx-2,cy,4,4,ink);box(c,cx-1,cy+1,2,2,chain);
    }
    box(c,12,-1+bob,5,3,ink);box(c,13,0+bob,3,2,chain);

    // Sleeves: viewer-right tattered arm with glowing skeletal hand.
    box(c,14,-33+bob,11,12,ink);
    box(c,18,-24+bob,11,13,ink);
    box(c,16,-31+bob,8,9,robe);
    box(c,20,-23+bob,8,10,robeHi);
    box(c,23,-14+bob,6,5,robeDark);box(c,25,-10+bob,4,4,ink);
    c.save();
    const handX=22,handY=-19+bob;
    const handGlow=c.createRadialGradient(handX,handY,1,handX,handY,15);
    handGlow.addColorStop(0,`rgba(120,255,231,${.50+.12*Math.sin(t*5)})`);
    handGlow.addColorStop(.5,'rgba(45,210,190,0.24)');
    handGlow.addColorStop(1,'rgba(0,140,130,0)');
    c.fillStyle=handGlow;c.fillRect(handX-17,handY-17,34,34);
    c.restore();
    box(c,19,-22+bob,10,8,ink);
    box(c,20,-21+bob,8,6,'#b8f4e7');
    box(c,21,-20+bob,4,3,glowCore);
    box(c,20,-15+bob,2,8,ink);box(c,21,-15+bob,1,7,'#8cebd9');
    box(c,23,-14+bob,2,9,ink);box(c,24,-14+bob,1,8,'#8cebd9');
    box(c,26,-13+bob,2,8,ink);box(c,27,-13+bob,1,7,'#8cebd9');
    box(c,28,-11+bob,2,7,ink);box(c,29,-11+bob,1,6,'#b8f4e7');
    box(c,17,-17+bob,3,6,ink);box(c,18,-16+bob,1,5,glow);

    // Viewer-left arm reaching to grip the tall scythe.
    box(c,-27,-36+bob,11,11,ink);
    box(c,-30,-28+bob,11,14,ink);
    box(c,-25,-34+bob,8,8,robe);
    box(c,-28,-27+bob,8,11,robeHi);
    box(c,-27,-14+bob,6,5,robeDark);box(c,-29,-10+bob,4,4,ink);
    box(c,-19,-31+bob,10,8,ink);
    box(c,-14,-29+bob,7,6,robe);

    // Tall crescent scythe on the left, blade sweeping right overhead.
    const staffRot=-.07+(swing>0?Math.sin((1-swing)*Math.PI)*1.6:Math.sin(t*1.9)*.025);
    c.save();c.translate(-17,-31+bob);c.rotate(staffRot);
    box(c,-4,-50,9,86,ink);
    box(c,-3,-49,7,84,wood);
    box(c,-3,-49,3,84,woodHi);
    box(c,2,-49,2,84,woodDark);
    box(c,-4,-39,10,3,ink);box(c,-3,-38,8,2,leather);
    box(c,-4,-35,10,3,ink);box(c,-3,-34,8,2,leatherDark);
    box(c,-4,-31,10,2,ink);box(c,-3,-30,8,1,leather);
    box(c,-4,35,9,5,ink);box(c,-3,35,7,4,metalDark);box(c,-1,37,3,5,ink);box(c,0,37,1,4,metal);
    // Ornate socket at the top.
    box(c,-5,-55,11,16,ink);
    box(c,-4,-54,9,14,metal);
    box(c,-4,-54,3,14,metalHi);
    box(c,2,-54,3,14,metalDark);
    box(c,-4,-50,9,2,ink);box(c,-4,-44,9,2,ink);
    box(c,0,-53,2,4,metalDark);box(c,0,-48,2,2,metalDark);
    // Small back blade on the left.
    c.save();c.lineJoin='round';
    const backBlade=()=>{c.beginPath();c.moveTo(-2,-46);c.lineTo(-9,-52);c.lineTo(-17,-54);c.lineTo(-23,-51);c.lineTo(-17,-48);c.lineTo(-11,-46);c.lineTo(-13,-42);c.lineTo(-9,-39);c.lineTo(-3,-42);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=4;backBlade();c.stroke();
    backBlade();c.fillStyle=metal;c.fill();
    c.strokeStyle=metalHi;c.lineWidth=1.4;c.beginPath();c.moveTo(-4,-48);c.lineTo(-14,-51);c.lineTo(-20,-50);c.stroke();
    c.restore();
    // Main wide crescent blade with teal underside glow.
    c.save();c.lineJoin='round';
    const mainBlade=()=>{c.beginPath();c.moveTo(2,-50);c.lineTo(9,-55);c.lineTo(20,-57);c.lineTo(33,-55);c.lineTo(45,-50);c.lineTo(54,-42);c.lineTo(60,-33);c.lineTo(64,-23);c.lineTo(58,-29);c.lineTo(50,-35);c.lineTo(41,-40);c.lineTo(30,-43);c.lineTo(19,-44);c.lineTo(9,-43);c.lineTo(2,-41);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;mainBlade();c.stroke();
    mainBlade();c.fillStyle=metal;c.fill();
    c.strokeStyle=metalHi;c.lineWidth=2.4;c.lineCap='round';
    c.beginPath();c.moveTo(6,-53);c.quadraticCurveTo(25,-60,47,-46);c.quadraticCurveTo(57,-38,62,-26);c.stroke();
    c.strokeStyle=glow;c.lineWidth=1.4;
    c.beginPath();c.moveTo(7,-42);c.quadraticCurveTo(27,-49,45,-39);c.quadraticCurveTo(55,-32,61,-25);c.stroke();
    c.strokeStyle=metalDark;c.lineWidth=1.1;
    c.beginPath();c.moveTo(6,-44);c.quadraticCurveTo(26,-50,44,-40);c.stroke();
    c.restore();
    // Glowing bone fingers wrapped around the shaft.
    c.save();
    const ghx=-2,ghy=2;
    const gripGlow=c.createRadialGradient(ghx,ghy,1,ghx,ghy,13);
    gripGlow.addColorStop(0,`rgba(120,255,231,${.50+.12*Math.sin(t*5)})`);
    gripGlow.addColorStop(.5,'rgba(45,210,190,0.24)');
    gripGlow.addColorStop(1,'rgba(0,140,130,0)');
    c.fillStyle=gripGlow;c.fillRect(ghx-15,ghy-15,30,30);
    c.restore();
    box(c,-7,-3,12,11,ink);box(c,-6,-2,10,9,'#b8f4e7');box(c,-6,1,10,1,'#5cd8c1');
    box(c,-2,-2,1,9,'#5cd8c1');box(c,1,-2,1,9,'#5cd8c1');
    box(c,-6,5,10,1,glowCore);
    c.restore();
    c.restore();
  }
  function paintGrimReaperNinthForm(c,t,swing,walking){
    // Ninth Form: the final death sovereign — a horned skull crown, wide
    // skeletal bone wings, exposed glowing cyan ribs, spiked dark armor, a
    // massive cyan-edged scythe, and a soul flame held in the free hand.
    const ink='#06070b', hood='#262839', hoodDark='#131420', hoodHi='#464a68',
          robe='#232334', robeDark='#11111b', robeHi='#3c3b58', violet='#3a2548', violetHi='#5d3a70',
          bone='#e3d8b7', boneHi='#f6edd1', boneShade='#ada181', boneDeep='#756b52',
          cyan='#7df4ff', cyanMid='#33d4e8', cyanCore='#f1ffff', cyanDeep='#117f9c',
          metal='#242a38', metalHi='#596379', metalDark='#0f131b', metalEdge='#8490aa';
    const bob=Math.sin(t*4.4)*1.15, pulse=.5+.5*Math.sin(t*3.1);
    c.save();

    // Outer cyan soul glow behind the whole silhouette.
    c.save();
    const aura=c.createRadialGradient(0,-47+bob,6,0,-47+bob,86);
    aura.addColorStop(0,`rgba(110,246,255,${.32+.08*pulse})`);
    aura.addColorStop(.42,`rgba(33,170,205,${.20+.05*pulse})`);
    aura.addColorStop(.75,'rgba(62,43,108,0.12)');
    aura.addColorStop(1,'rgba(10,14,35,0)');
    c.fillStyle=aura;c.fillRect(-92,-134+bob,184,148);
    c.globalAlpha=.20+.06*pulse;c.fillStyle='#36d7eb';
    c.beginPath();c.ellipse(0,-40+bob,30+3*pulse,49+3*pulse,0,0,Math.PI*2);c.fill();
    c.restore();

    // Skeletal wings spreading behind the shoulders.
    const wing=(side,phase)=>{
      const beat=Math.sin(t*2.35+phase)*2.6;
      c.save();c.translate(side*9,-42+bob);c.scale(side,1);
      c.lineJoin='round';c.lineCap='round';
      // Tattered dark wing membranes.
      c.beginPath();
      c.moveTo(2,5);
      c.quadraticCurveTo(17,-18+beat,37,-27+beat);
      c.lineTo(53,-27+beat);
      c.lineTo(48,-17+beat);
      c.lineTo(57,-12+beat);
      c.lineTo(49,-5+beat);
      c.lineTo(58,3+beat);
      c.lineTo(49,7+beat);
      c.lineTo(56,17+beat);
      c.lineTo(45,17+beat);
      c.lineTo(48,29);
      c.lineTo(38,24);
      c.lineTo(35,38);
      c.lineTo(27,28);
      c.lineTo(20,36);
      c.lineTo(15,23);
      c.lineTo(7,25);
      c.closePath();
      c.fillStyle='#0b0c15';c.fill();
      c.strokeStyle=ink;c.lineWidth=2;c.stroke();
      c.beginPath();
      c.moveTo(8,-2);
      c.quadraticCurveTo(20,-14+beat,36,-19+beat);
      c.lineTo(46,-19+beat);c.lineTo(42,1+beat);c.lineTo(38,14);
      c.lineTo(27,18);c.lineTo(19,10);c.closePath();
      c.fillStyle=side<0?'#241d35':'#1b1a30';c.fill();
      c.strokeStyle=violet;c.globalAlpha=.55;c.lineWidth=.9;c.stroke();c.globalAlpha=1;
      // Beige skeletal wing arm and fingers.
      const boneStroke=(pts,lw=3.1,col=bone)=>{
        c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
        for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
        c.strokeStyle=ink;c.lineWidth=lw+2.8;c.stroke();
        c.strokeStyle=col;c.lineWidth=lw;c.stroke();
      };
      boneStroke([[1,3],[17,-13+beat*0.6],[37,-24+beat],[52,-25+beat]],3.5);
      boneStroke([[17,-13+beat*.6],[29,-16+beat],[47,-14+beat],[58,-11+beat]],2.6);
      boneStroke([[24,-18+beat],[33,-8+beat],[48,-3+beat],[58,4+beat]],2.6);
      boneStroke([[32,-22+beat],[39,-9+beat],[48,8+beat],[55,18+beat]],2.5);
      boneStroke([[41,-24+beat],[44,-8+beat],[41,9+beat],[37,24]],2.4);
      boneStroke([[48,-25+beat],[47,-9+beat],[41,10+beat],[33,30]],2.2,boneShade);
      // Joint knobs and bone spur.
      for(const [jx,jy,jr] of [[17,-13+beat*.6,2.6],[37,-24+beat,2.4],[52,-25+beat,2.1],[47,-14+beat,1.9],[48,-3+beat,1.8],[48,8+beat,1.7]]){
        c.fillStyle=ink;c.beginPath();c.arc(jx,jy,jr+1.2,0,Math.PI*2);c.fill();
        c.fillStyle=boneHi;c.beginPath();c.arc(jx,jy,jr,0,Math.PI*2);c.fill();
      }
      c.strokeStyle=ink;c.lineWidth=2.8;c.beginPath();c.moveTo(52,-25+beat);c.lineTo(58,-31+beat);c.stroke();
      c.strokeStyle=boneHi;c.lineWidth=1.3;c.beginPath();c.moveTo(52,-25+beat);c.lineTo(58,-31+beat);c.stroke();
      c.restore();
    };
    wing(-1,.4);wing(1,1.8);

    // Spirit flames licking up around the reaper.
    const flame=(x,y,rx,ry,phase,alpha=1)=>{
      const sway=Math.sin(t*2.3+phase)*4;
      c.save();
      c.globalAlpha=.26*alpha*(.72+.28*Math.sin(t*3.7+phase));
      c.fillStyle=cyanMid;
      c.beginPath();c.ellipse(x+sway*.4,y+Math.sin(t*2.9+phase)*2,rx,ry,.1+Math.sin(t*1.2+phase)*.2,0,Math.PI*2);c.fill();
      c.globalAlpha=.30*alpha*(.7+.3*Math.sin(t*4.4+phase*1.5));
      c.fillStyle=cyan;
      c.beginPath();c.ellipse(x+sway*.6,y-2+Math.cos(t*2.5+phase)*2,rx*.55,ry*.58,.2+Math.cos(t*1.4+phase)*.2,0,Math.PI*2);c.fill();
      c.globalAlpha=.25*alpha;c.fillStyle=cyanCore;
      c.beginPath();c.ellipse(x+sway,y-4,rx*.23,ry*.32,.2,0,Math.PI*2);c.fill();
      c.restore();
    };
    flame(-34,-25+bob,10,14,1.2,.75);
    flame(39,-36+bob,9,13,2.8,.7);
    for(let i=0;i<10;i++){
      const px=((i*41+t*9)%76)-38,py=((i*31-t*12)%86)-2+bob;
      if(Math.abs(px)>24||py>-62)continue;
      c.globalAlpha=.32+.25*Math.sin(t*4.2+i*1.5);
      c.fillStyle=i%2?cyan:'#a9f7ff';
      c.fillRect(Math.round(px),Math.round(py),2,3+(i%3));
    }

    // Long tattered violet-black cloak and jagged hem.
    box(c,-25,-34+bob,50,25,ink);
    box(c,13,-31+bob,17,27,ink);
    box(c,-23,-32+bob,46,23,robeDark);
    box(c,15,-29+bob,13,23,violet);
    box(c,-26,-9+bob,10,7,ink);box(c,-22,-3+bob,12,5,ink);box(c,-12,-4+bob,12,5,ink);
    box(c,-2,-3+bob,13,5,ink);box(c,9,-4+bob,12,5,ink);box(c,18,-2+bob,12,5,ink);
    box(c,22,-10+bob,11,6,ink);box(c,24,-4+bob,9,4,violet);
    box(c,-20,-11+bob,9,8,violet);box(c,-11,-8+bob,9,6,robe);box(c,-1,-9+bob,10,7,violet);
    box(c,9,-10+bob,10,7,robe);box(c,18,-9+bob,9,8,violet);
    box(c,-18,-5+bob,7,2,violetHi);box(c,6,-5+bob,6,2,violetHi);box(c,20,-6+bob,6,2,violetHi);

    // Armored skeletal boots with bone knee guards.
    const boot=(x,dir)=>{
      box(c,x-3,-21+bob*.2,15,21,ink);
      box(c,x-2,-20+bob*.2,13,18,metal);
      box(c,x,-19+bob*.2,8,15,metalHi);
      box(c,x-1,-16+bob*.2,11,2,metalDark);
      box(c,x-2,-11+bob*.2,13,3,metalDark);
      box(c,x+dir*1,-17+bob*.2,6,5,ink);
      box(c,x+dir*2,-16+bob*.2,4,4,boneShade);
      box(c,x+dir*2.5,-15+bob*.2,2,2,boneHi);
      box(c,x-3,-5+bob*.2,15,5,ink);
      box(c,x-2,-4+bob*.2,13,4,metal);
      box(c,x-1,-4+bob*.2,10,1,metalEdge);
      box(c,x+dir*3,-2,7,2,ink);
    };
    boot(-8,1);boot(9,-1);

    // Robe torso and layered hip plates.
    box(c,-17,-39+bob,33,5,ink);
    box(c,-21,-35+bob,41,7,ink);
    box(c,-23,-29+bob,45,12,ink);
    box(c,-24,-18+bob,46,13,ink);
    box(c,-16,-36+bob,25,4,robe);
    box(c,-19,-32+bob,34,6,robe);
    box(c,-21,-26+bob,39,10,robeDark);
    box(c,-22,-17+bob,42,10,robe);
    box(c,-12,-31+bob,4,18,robeHi);
    box(c,-3,-29+bob,5,17,robeHi);
    box(c,8,-30+bob,4,19,robe);
    box(c,-18,-28+bob,3,20,robeDark);
    box(c,-8,-29+bob,3,21,robeDark);
    box(c,3,-31+bob,3,22,robeDark);
    box(c,14,-28+bob,4,19,robeDark);
    // Front tabard with violet trim.
    box(c,-7,-24+bob,14,20,ink);
    box(c,-5,-23+bob,10,18,violet);
    box(c,-1,-23+bob,2,17,violetHi);
    box(c,-4,-6+bob,8,3,ink);box(c,-2,-5+bob,4,2,violetHi);
    // Hip armor plates.
    const hip=(side)=>{
      c.save();c.translate(side*14,-18+bob);c.scale(side,1);
      c.beginPath();c.moveTo(0,-5);c.lineTo(13,-2);c.lineTo(15,5);c.lineTo(8,12);c.lineTo(1,10);c.closePath();
      c.fillStyle=ink;c.lineWidth=2;c.strokeStyle=ink;c.stroke();c.fillStyle=metal;c.fill();
      c.strokeStyle=metalEdge;c.lineWidth=.9;c.beginPath();c.moveTo(3,-2);c.lineTo(11,0);c.lineTo(11,6);c.stroke();
      c.restore();
    };
    hip(-1);hip(1);
    // Skull belt buckle.
    box(c,-22,-23+bob,44,7,ink);
    box(c,-21,-21+bob,42,4,metalDark);
    box(c,-20,-21+bob,15,1,metalEdge);
    box(c,-5,-25+bob,15,11,ink);
    box(c,-4,-24+bob,13,9,bone);
    box(c,-3,-22+bob,4,3,ink);box(c,4,-22+bob,4,3,ink);
    box(c,-1,-19+bob,3,3,ink);
    box(c,-2,-15+bob,9,2,boneShade);
    box(c,-5,-16+bob,2,4,boneDeep);box(c,11,-16+bob,2,4,boneDeep);

    // Exposed glowing cyan ribcage and soul core.
    c.save();
    const chestGlow=c.createRadialGradient(0,-29+bob,2,0,-29+bob,23);
    chestGlow.addColorStop(0,`rgba(170,252,255,${.58+.10*pulse})`);
    chestGlow.addColorStop(.45,'rgba(48,210,230,0.34)');
    chestGlow.addColorStop(1,'rgba(10,120,150,0)');
    c.fillStyle=chestGlow;c.fillRect(-25,-53+bob,50,48);
    c.restore();
    box(c,-10,-35+bob,20,17,ink);
    box(c,-8,-34+bob,16,15,'#10212a');
    box(c,-1,-35+bob,2,17,cyanMid);
    box(c,-2,-36+bob,4,2,cyan);
    box(c,-2,-21+bob,4,2,cyanMid);
    for(let i=0;i<4;i++){
      const ry=-33+i*3.2+bob, span=7.5-i*.8;
      for(const side of [-1,1]){
        c.save();c.lineCap='round';
        c.strokeStyle=ink;c.lineWidth=4;
        c.beginPath();c.moveTo(side*1,ry);c.quadraticCurveTo(side*(span*.7),ry-1.5,side*span,ry+1.2);c.stroke();
        c.strokeStyle=i===0?cyanCore:cyan;c.lineWidth=2;
        c.beginPath();c.moveTo(side*1,ry);c.quadraticCurveTo(side*(span*.7),ry-1.5,side*span,ry+1.2);c.stroke();
        c.restore();
      }
    }
    // Cyan soul core at the sternum.
    c.save();
    const core=c.createRadialGradient(0,-31+bob,1,0,-31+bob,9);
    core.addColorStop(0,cyanCore);core.addColorStop(.42,cyan);core.addColorStop(1,'rgba(40,200,225,0)');
    c.fillStyle=core;c.beginPath();c.arc(0,-31+bob,9,0,Math.PI*2);c.fill();
    c.restore();
    box(c,-2,-35+bob,4,2,cyanCore);box(c,-3,-33+bob,6,4,cyan);box(c,-2,-29+bob,4,4,cyanMid);box(c,-1,-25+bob,2,3,cyanCore);

    // Dark jagged shoulder mantle and bone pauldrons.
    box(c,-25,-43+bob,50,5,ink);
    box(c,-29,-39+bob,58,8,ink);
    box(c,-23,-42+bob,44,4,hoodHi);
    box(c,-26,-39+bob,52,6,hood);
    box(c,-21,-35+bob,38,4,hoodDark);
    for(const side of [-1,1]){
      c.save();c.translate(side*22,-37+bob);c.scale(side,1);
      c.lineJoin='round';
      const pauldronSpikes=[
        [[-2,1],[-1,-12],[4,0]],
        [[3,0],[9,-16],[11,-1]],
        [[10,-1],[18,-12],[16,2]],
        [[15,3],[23,-2],[18,8]]
      ];
      for(const pts of pauldronSpikes){
        c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();
        c.strokeStyle=ink;c.lineWidth=4;c.stroke();
        c.fillStyle=metal;c.fill();
      }
      // Bone crest on top of the pauldron.
      c.beginPath();c.moveTo(2,2);c.lineTo(7,-10);c.lineTo(10,-1);c.lineTo(15,-7);c.lineTo(15,4);c.lineTo(8,8);c.closePath();
      c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
      c.fillStyle=metal;c.fill();
      c.strokeStyle=metalEdge;c.lineWidth=.9;c.beginPath();c.moveTo(5,0);c.lineTo(8,-5);c.lineTo(12,0);c.stroke();
      c.fillStyle=bone;c.beginPath();c.arc(7,4,2.4,0,Math.PI*2);c.fill();
      c.fillStyle=ink;c.beginPath();c.arc(6.4,4,1,0,Math.PI*2);c.fill();
      c.restore();
      box(c,side*14-2,-31+bob,12,6,ink);
      box(c,side*14,-30+bob,8,3,metal);
      box(c,side*14,-25+bob,7,3,metalDark);
    }

    // Hood and horned skull crown.
    box(c,-12,-80+bob,18,4,ink);
    box(c,-17,-77+bob,28,4,ink);
    box(c,-21,-73+bob,36,5,ink);
    box(c,-24,-67+bob,42,7,ink);
    box(c,-26,-59+bob,46,9,ink);
    box(c,-25,-51+bob,43,8,ink);
    box(c,-28,-71+bob,8,6,ink);
    box(c,-32,-67+bob,9,6,ink);
    box(c,-34,-62+bob,8,6,ink);
    box(c,-9,-79+bob,14,3,hoodHi);
    box(c,-16,-76+bob,26,4,hood);
    box(c,-20,-72+bob,34,4,hood);
    box(c,-23,-66+bob,40,7,hood);
    box(c,-25,-59+bob,43,8,hood);
    box(c,-24,-52+bob,40,7,hood);
    box(c,-30,-69+bob,7,4,hood);
    box(c,-33,-64+bob,8,5,hood);
    box(c,-33,-59+bob,7,4,hoodDark);
    box(c,-18,-75+bob,11,2,hoodHi);
    box(c,-12,-74+bob,3,12,hoodDark);
    box(c,7,-65+bob,6,11,hoodDark);
    box(c,-25,-59+bob,4,12,hoodDark);
    box(c,9,-63+bob,4,10,ink);

    // Bone horns crowning the hood.
    const horn=(side,off,len,curve)=>{
      c.save();c.translate(side*7+off,-74+bob);c.scale(side,1);
      c.beginPath();c.moveTo(0,4);
      c.quadraticCurveTo(curve,-len*.45,2,-len);
      c.quadraticCurveTo(7,-len*.45,5,2);c.closePath();
      c.strokeStyle=ink;c.lineWidth=4;c.lineJoin='round';c.stroke();
      c.fillStyle=bone;c.fill();
      c.strokeStyle=boneHi;c.lineWidth=1.4;c.beginPath();c.moveTo(1.5,0);c.quadraticCurveTo(curve*.55,-len*.42,1.8,-len*.82);c.stroke();
      c.strokeStyle=boneDeep;c.lineWidth=1;c.beginPath();c.moveTo(4,1);c.lineTo(4.2,-len*.5);c.stroke();
      c.restore();
    };
    horn(-1,0,19,7);horn(1,0,19,7);
    horn(-1,-7,13,4);horn(1,-7,13,4);
    // Center crown spike with cyan jewel.
    box(c,-4,-92+bob,8,19,ink);
    box(c,-2,-91+bob,4,17,bone);
    box(c,-1,-94+bob,2,5,boneHi);
    box(c,-5,-84+bob,10,5,ink);
    box(c,-4,-83+bob,8,3,metal);
    box(c,-2,-85+bob,4,6,cyanCore);
    box(c,-3,-83+bob,6,2,cyan);

    // Deep hood opening and ivory skull face.
    box(c,-14,-69+bob,26,5,ink);
    box(c,-18,-64+bob,33,6,ink);
    box(c,-20,-58+bob,36,11,ink);
    box(c,-18,-47+bob,32,9,ink);
    box(c,-14,-38+bob,24,4,ink);
    box(c,-10,-66+bob,18,2,boneHi);
    box(c,-15,-64+bob,26,3,bone);
    box(c,-17,-61+bob,30,4,bone);
    box(c,-18,-57+bob,31,10,bone);
    box(c,-17,-48+bob,30,8,bone);
    box(c,-14,-41+bob,23,4,bone);
    box(c,-10,-37+bob,15,2,boneShade);
    box(c,-18,-55+bob,3,8,boneShade);
    box(c,-17,-48+bob,5,5,boneShade);
    box(c,-11,-39+bob,17,2,boneShade);
    box(c,11,-55+bob,2,7,boneShade);
    // Cyan eye glow.
    c.save();
    for(const [ex,ey] of [[-5,-51],[6,-51]]){
      const g=c.createRadialGradient(ex,ey+bob,1,ex,ey+bob,11);
      g.addColorStop(0,'rgba(175,252,255,0.92)');
      g.addColorStop(.45,'rgba(43,205,230,0.45)');
      g.addColorStop(1,'rgba(0,130,160,0)');
      c.fillStyle=g;c.fillRect(ex-12,ey+bob-12,24,24);
    }
    c.restore();
    box(c,-14,-59+bob,9,3,ink);box(c,-15,-56+bob,11,8,ink);box(c,-13,-48+bob,9,2,ink);
    box(c,3,-59+bob,9,3,ink);box(c,2,-56+bob,11,8,ink);box(c,4,-48+bob,9,2,ink);
    box(c,-10,-55+bob,6,5,cyan);box(c,-9,-54+bob,4,3,cyanCore);
    box(c,4,-55+bob,6,5,cyan);box(c,5,-54+bob,4,3,cyanCore);
    box(c,-3,-51+bob,5,2,ink);box(c,-2,-49+bob,3,3,ink);box(c,0,-47+bob,1,1,ink);
    // Grinning teeth.
    box(c,-10,-44+bob,21,7,ink);
    box(c,-9,-43+bob,19,1,cyanMid);
    box(c,-8,-43+bob,3,2,boneHi);box(c,-4,-43+bob,3,2,bone);box(c,0,-43+bob,3,2,boneHi);box(c,4,-43+bob,3,2,bone);box(c,8,-43+bob,2,2,boneHi);
    box(c,-8,-40+bob,3,2,boneShade);box(c,-4,-40+bob,3,2,bone);box(c,0,-40+bob,3,2,boneShade);box(c,4,-40+bob,3,2,bone);box(c,8,-40+bob,2,2,boneShade);
    box(c,-11,-43+bob,2,3,boneDeep);box(c,9,-43+bob,2,3,boneDeep);

    // Layered cowl/scarf around the neck.
    box(c,-24,-45+bob,44,5,ink);
    box(c,-27,-41+bob,52,8,ink);
    box(c,-22,-44+bob,40,4,hoodHi);
    box(c,-25,-41+bob,48,6,hood);
    box(c,-21,-37+bob,34,4,hoodDark);
    box(c,-17,-43+bob,10,4,hoodHi);
    box(c,-10,-38+bob,14,4,hood);
    box(c,0,-42+bob,12,4,hoodHi);
    box(c,7,-37+bob,13,5,hoodDark);
    box(c,-25,-39+bob,6,12,ink);box(c,-23,-37+bob,4,9,hood);
    box(c,-22,-31+bob,4,6,hoodHi);box(c,-26,-30+bob,5,5,ink);

    // Viewer-left arm reaching to grip the scythe shaft.
    box(c,-27,-38+bob,11,11,ink);
    box(c,-30,-30+bob,11,14,ink);
    box(c,-25,-36+bob,8,8,robe);
    box(c,-28,-29+bob,8,11,robeHi);
    box(c,-27,-16+bob,6,5,robeDark);box(c,-29,-12+bob,4,4,ink);
    box(c,-19,-33+bob,10,8,ink);
    box(c,-14,-31+bob,7,6,robe);

    // Viewer-right arm and glowing skeletal hand holding a soul flame.
    box(c,14,-35+bob,11,12,ink);
    box(c,18,-26+bob,11,13,ink);
    box(c,16,-33+bob,8,9,robe);
    box(c,20,-25+bob,8,10,robeHi);
    box(c,23,-16+bob,6,5,robeDark);box(c,26,-12+bob,4,4,ink);
    c.save();
    const handX=29,handY=-20+bob;
    const handGlow=c.createRadialGradient(handX,handY,1,handX,handY,18);
    handGlow.addColorStop(0,`rgba(145,250,255,${.56+.12*Math.sin(t*5)})`);
    handGlow.addColorStop(.5,'rgba(45,210,230,0.26)');
    handGlow.addColorStop(1,'rgba(0,140,170,0)');
    c.fillStyle=handGlow;c.fillRect(handX-20,handY-20,40,40);
    c.restore();
    box(c,27,-25+bob,10,8,ink);
    box(c,28,-24+bob,8,6,'#b9f7ff');
    box(c,29,-23+bob,4,3,cyanCore);
    box(c,28,-18+bob,2,8,ink);box(c,29,-18+bob,1,7,cyan);
    box(c,31,-17+bob,2,9,ink);box(c,32,-17+bob,1,8,cyan);
    box(c,34,-16+bob,2,8,ink);box(c,35,-16+bob,1,7,'#9af5ff');
    box(c,37,-14+bob,2,7,ink);box(c,38,-14+bob,1,6,'#c8fbff');

    // Floating cyan soul flame above the open hand.
    c.save();
    c.translate(43,-34+bob);
    const flick=Math.sin(t*6.2)*1.5;
    const fg=c.createRadialGradient(0,0,1,0,0,18);
    fg.addColorStop(0,'rgba(190,253,255,0.58)');fg.addColorStop(.45,'rgba(42,210,235,0.30)');fg.addColorStop(1,'rgba(0,120,160,0)');
    c.fillStyle=fg;c.fillRect(-20,-20,40,40);
    c.globalAlpha=.85;
    c.fillStyle=cyanMid;c.beginPath();c.moveTo(0,9);c.quadraticCurveTo(-8,5,-6,-2);c.quadraticCurveTo(-4,-9,-1+flick,-15);c.quadraticCurveTo(1,-8,4,-11+flick);c.quadraticCurveTo(8,-4,6,2);c.quadraticCurveTo(5,7,0,9);c.fill();
    c.fillStyle=cyan;c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(-5,4,-3,-2);c.quadraticCurveTo(-1,-7,0+flick*.5,-11);c.quadraticCurveTo(2,-6,4,-7);c.quadraticCurveTo(6,-2,4,3);c.quadraticCurveTo(3,6,0,8);c.fill();
    c.fillStyle=cyanCore;c.beginPath();c.moveTo(0,7);c.quadraticCurveTo(-2,3,-1,-2);c.quadraticCurveTo(0+flick*.3,-4,1,-6);c.quadraticCurveTo(3,-2,1,3);c.quadraticCurveTo(1,5,0,7);c.fill();
    c.restore();

    // Massive cyan-edged scythe held on the viewer-left, sweeping overhead.
    const staffRot=-.08+(swing>0?Math.sin((1-swing)*Math.PI)*1.6:Math.sin(t*1.9)*.025);
    c.save();c.translate(-19,-31+bob);c.rotate(staffRot);
    // Shaft.
    box(c,-4,-64,9,106,ink);
    box(c,-3,-63,7,104,metal);
    box(c,-3,-63,2,104,metalHi);
    box(c,2,-63,2,104,metalDark);
    // Bone/metal wrappings.
    for(const wy of [-48,-43,-38,-8,-2,4]){
      box(c,-5,wy,11,3,ink);box(c,-4,wy+1,9,1,boneShade);box(c,-4,wy+1,3,1,boneHi);
    }
    box(c,-5,33,11,6,ink);box(c,-4,34,9,4,metalDark);box(c,-2,38,3,6,ink);box(c,-1,38,1,5,metalEdge);
    // Ornate scythe head socket with cyan gem.
    box(c,-6,-71,13,18,ink);
    box(c,-5,-70,11,16,metal);
    box(c,-5,-70,3,16,metalHi);
    box(c,2,-70,3,16,metalDark);
    box(c,-6,-65,13,2,ink);box(c,-6,-58,13,2,ink);
    box(c,-2,-68,5,7,cyanCore);box(c,-3,-66,7,3,cyan);box(c,-1,-61,3,3,cyanDeep);
    // Swept-back secondary prong.
    c.save();c.lineJoin='round';
    const backProng=()=>{c.beginPath();c.moveTo(-2,-59);c.lineTo(-10,-66);c.lineTo(-20,-69);c.lineTo(-29,-65);c.lineTo(-21,-61);c.lineTo(-14,-58);c.lineTo(-17,-53);c.lineTo(-11,-49);c.lineTo(-3,-53);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;backProng();c.stroke();
    backProng();c.fillStyle=metal;c.fill();
    c.strokeStyle=metalEdge;c.lineWidth=1.2;c.beginPath();c.moveTo(-5,-61);c.lineTo(-17,-66);c.lineTo(-26,-64);c.stroke();
    c.strokeStyle=cyan;c.lineWidth=1;c.beginPath();c.moveTo(-7,-56);c.lineTo(-16,-62);c.stroke();
    c.restore();
    // Huge dark crescent blade with glowing cyan edge and runes.
    c.save();c.lineJoin='round';
    const mainBlade=()=>{c.beginPath();c.moveTo(3,-63);c.lineTo(11,-69);c.lineTo(25,-72);c.lineTo(41,-70);c.lineTo(56,-64);c.lineTo(69,-55);c.lineTo(79,-42);c.lineTo(72,-48);c.lineTo(63,-52);c.lineTo(54,-53);c.lineTo(45,-55);c.lineTo(35,-59);c.lineTo(23,-60);c.lineTo(12,-58);c.lineTo(4,-54);c.closePath()};
    c.shadowColor='rgba(80,230,255,0.8)';c.shadowBlur=7;
    c.strokeStyle=ink;c.lineWidth=5.5;mainBlade();c.stroke();
    c.shadowBlur=0;
    mainBlade();c.fillStyle='#1a2230';c.fill();
    c.strokeStyle=metalEdge;c.lineWidth=2;c.lineCap='round';
    c.beginPath();c.moveTo(8,-65);c.quadraticCurveTo(30,-74,55,-61);c.quadraticCurveTo(70,-52,77,-43);c.stroke();
    c.strokeStyle=cyanMid;c.lineWidth=1.6;
    c.beginPath();c.moveTo(10,-55);c.quadraticCurveTo(30,-64,52,-54);c.quadraticCurveTo(65,-48,74,-44);c.stroke();
    c.strokeStyle=cyan;c.lineWidth=.9;c.globalAlpha=.8;
    c.beginPath();c.moveTo(13,-59);c.quadraticCurveTo(34,-67,55,-57);c.quadraticCurveTo(67,-50,75,-43);c.stroke();
    // Cyan lightning cracks across the blade.
    c.strokeStyle=cyanCore;c.lineWidth=1.1;c.globalAlpha=.85;c.beginPath();
    c.moveTo(18,-61);c.lineTo(24,-65);c.lineTo(27,-61);c.lineTo(35,-65);c.lineTo(40,-61);c.lineTo(49,-62);c.stroke();
    c.globalAlpha=.55;c.beginPath();c.moveTo(29,-57);c.lineTo(35,-60);c.lineTo(39,-56);c.lineTo(47,-58);c.stroke();
    c.restore();
    // Grip hand around the shaft.
    c.save();
    const ghx=-2,ghy=0;
    const gripGlow=c.createRadialGradient(ghx,ghy,1,ghx,ghy,15);
    gripGlow.addColorStop(0,`rgba(145,250,255,${.54+.12*Math.sin(t*5)})`);
    gripGlow.addColorStop(.5,'rgba(45,210,230,0.26)');
    gripGlow.addColorStop(1,'rgba(0,140,170,0)');
    c.fillStyle=gripGlow;c.fillRect(ghx-17,ghy-17,34,34);
    c.restore();
    box(c,-7,-5,12,12,ink);box(c,-6,-4,10,10,'#b9f7ff');box(c,-6,-1,10,1,cyanMid);
    box(c,-2,-4,1,10,cyanMid);box(c,1,-4,1,10,cyanMid);
    box(c,-6,3,10,1,cyanCore);
    c.restore();
    c.restore();
  }
  function paintGrimReaperTenthForm(c,t,swing,walking){
    // Tenth Form: death eternal — the photo-matched sovereign of the Ninth Form
    // crowned in a blazing turquoise soul-fire storm, with spectral wing flames,
    // lightning-laced scythe, and burning soul wisps orbiting the whole figure.
    const bob=Math.sin(t*4.4)*1.15, pulse=.5+.5*Math.sin(t*3.8);
    c.save();
    // Wide turquoise soul-fire halo filling the backdrop behind the silhouette.
    const outer=c.createRadialGradient(-4,-52+bob,8,-4,-52+bob,112);
    outer.addColorStop(0,`rgba(155,251,255,${.34+.08*pulse})`);
    outer.addColorStop(.36,`rgba(49,207,235,${.25+.06*pulse})`);
    outer.addColorStop(.72,'rgba(35,98,162,0.14)');
    outer.addColorStop(1,'rgba(5,10,25,0)');
    c.fillStyle=outer;c.fillRect(-116,-150+bob,232,176);
    // Roiling spiritual fire clouds around the blade and wing tips.
    const cloud=(x,y,rx,ry,phase,alpha=1)=>{
      const wobble=Math.sin(t*2.6+phase)*3.2;
      c.save();
      c.globalAlpha=(.22+.10*Math.sin(t*4.1+phase))*alpha;
      c.fillStyle='#27b9d6';
      c.beginPath();c.ellipse(x+wobble,y+Math.sin(t*3.3+phase)*2,rx,ry,.12*Math.sin(t*1.5+phase),0,Math.PI*2);c.fill();
      c.globalAlpha=(.26+.10*Math.sin(t*5.2+phase*1.7))*alpha;
      c.fillStyle='#60e7f7';
      c.beginPath();c.ellipse(x-wobble*.5,y-2+Math.cos(t*3.7+phase)*2,rx*.62,ry*.66,-.16,0,Math.PI*2);c.fill();
      c.globalAlpha=(.25+.12*Math.sin(t*6+phase))*alpha;
      c.fillStyle='#c5fcff';
      c.beginPath();c.ellipse(x+wobble*.3,y-3,rx*.30,ry*.38,0,0,Math.PI*2);c.fill();
      c.restore();
    };
    cloud(-40,-76+bob,34,20,.3,.9);
    cloud(14,-90+bob,27,15,1.4,.75);
    cloud(-58,-34+bob,20,26,2.1,.8);
    cloud(60,-32+bob,20,25,3.2,.8);
    cloud(-49,0+bob,16,18,4.4,.6);
    cloud(54,4+bob,17,19,5.3,.65);
    cloud(72,-17+bob,13,15,1.8,.75);
    // Leaping soul-fire tongues behind the shoulders and scythe.
    for(let i=0;i<12;i++){
      const side=i%2?-1:1, baseX=side*(34+(i*7)%25);
      const baseY=[-24,-47,-12,-62][i%4]+bob;
      const height=13+(i*5)%15, sway=Math.sin(t*3.4+i*1.9)*4;
      c.save();
      c.globalAlpha=.23+.12*Math.sin(t*4.6+i);
      c.fillStyle=i%3===0?'#c7fdff':i%3===1?'#5fe7f8':'#2dbfda';
      c.beginPath();
      c.moveTo(baseX-4,baseY);
      c.quadraticCurveTo(baseX-5+sway*.4,baseY-height*.45,baseX+sway,baseY-height);
      c.quadraticCurveTo(baseX+4+sway*.5,baseY-height*.48,baseX+4,baseY);
      c.closePath();c.fill();
      c.restore();
    }
    c.restore();

    paintGrimReaperNinthForm(c,t,swing,walking);

    c.save();
    // Burning crown halo and flickering rays above the horned skull.
    c.save();
    c.globalAlpha=.48+.22*pulse;
    c.strokeStyle='#b7fbff';c.lineWidth=1.6;
    c.beginPath();c.ellipse(0,-96+bob,20,5.5,0,Math.PI*1.04,Math.PI*1.96);c.stroke();
    c.globalAlpha=.30+.16*pulse;c.strokeStyle='#48d8ee';c.lineWidth=1;
    c.beginPath();c.ellipse(0,-96+bob,27,9,0,Math.PI*1.08,Math.PI*1.92);c.stroke();
    for(let i=0;i<5;i++){
      const a=Math.PI*(1.18+i*.16),len=8+(i%2)*4+Math.sin(t*5+i)*2;
      const x1=Math.cos(a)*20,y1=-96+bob+Math.sin(a)*5.5;
      const x2=Math.cos(a)*(20+len),y2=-96+bob+Math.sin(a)*(5.5+len*.5);
      c.globalAlpha=.38+.22*Math.sin(t*6+i);c.strokeStyle=i%2?'#8ff4ff':'#efffff';c.lineWidth=1.1;
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    }
    c.restore();
    // Radiant cyan core and eye flares over the photo-matched skeletal armor.
    const flare=(x,y,r,phase,alpha)=>{
      const g=c.createRadialGradient(x,y+bob,1,x,y+bob,r);
      g.addColorStop(0,`rgba(215,254,255,${(alpha+.15*Math.sin(t*5+phase))})`);
      g.addColorStop(.45,`rgba(67,222,241,${alpha*.52})`);
      g.addColorStop(1,'rgba(0,130,175,0)');
      c.fillStyle=g;c.fillRect(x-r,y+bob-r,r*2,r*2);
    };
    flare(-4,-52,12,.4,.55);
    flare(6,-52,12,1.7,.55);
    flare(0,-31,15,.9,.48);
    flare(0,-84,11,2.4,.5);
    flare(43,-34,17,1.2,.42);
    // Crackling cyan lightning weaving across the great scythe blade.
    c.save();
    c.globalAlpha=.55+.30*pulse;c.strokeStyle='#d9feff';c.lineWidth=1.15;c.lineCap='round';
    c.beginPath();
    c.moveTo(-6,-56+bob);c.lineTo(4,-64+bob);c.lineTo(12,-60+bob);c.lineTo(23,-69+bob);
    c.lineTo(32,-64+bob);c.lineTo(44,-68+bob);c.lineTo(53,-62+bob);c.lineTo(65,-57+bob);
    c.stroke();
    c.globalAlpha=.40+.20*Math.sin(t*7.3);c.strokeStyle='#7eeeff';c.lineWidth=.9;
    c.beginPath();
    c.moveTo(1,-52+bob);c.lineTo(15,-60+bob);c.lineTo(24,-55+bob);c.lineTo(37,-62+bob);
    c.lineTo(47,-56+bob);c.lineTo(58,-51+bob);
    c.stroke();
    c.restore();
    // Bright skeletal wing rim embers and drifting soul wisps.
    for(let i=0;i<10;i++){
      const phase=i*1.37, life=(t*.55+i*.17)%1;
      const side=i%2?-1:1;
      const startX=side*(38+(i*9)%20), startY=-34-((i*7)%30)+bob;
      const x=startX+Math.sin(t*1.8+phase)*7;
      const y=startY-life*28+Math.cos(t*2.2+phase)*4;
      c.globalAlpha=(1-life)*(.55+.35*Math.sin(t*6+phase));
      c.fillStyle=i%3===0?'#efffff':i%3===1?'#9cf6ff':'#48d8ee';
      c.beginPath();c.arc(x,y,1.3+(i%3)*.55,0,Math.PI*2);c.fill();
    }
    // Flame crown at the free skeletal hand and tiny cyan embers rising from it.
    for(let i=0;i<8;i++){
      const px=41+Math.sin(t*4+i*1.8)*8, py=-42-bob-((t*15+i*9)%34);
      c.globalAlpha=.28+.30*Math.abs(Math.sin(t*4.5+i));
      c.fillStyle=i%2?'#9ff8ff':'#43d5ee';
      c.fillRect(Math.round(px),Math.round(py),2,3+(i%3));
    }
    c.restore();
  }
  function paintGrimReaperEighthForm(c,t,swing,walking){
    // Eighth Form: the crowned reaper is wrapped in a brighter celestial void,
    // with an orbital halo and drifting star shards beyond the teal spirit flame.
    const pulse=.5+.5*Math.sin(t*3.4);
    c.save();
    const celestial=c.createRadialGradient(0,-38,5,0,-38,76);
    celestial.addColorStop(0,`rgba(187,151,255,${.22+.08*pulse})`);
    celestial.addColorStop(.52,`rgba(87,111,225,${.15+.05*pulse})`);
    celestial.addColorStop(1,'rgba(35,42,112,0)');
    c.fillStyle=celestial;c.fillRect(-82,-118,164,158);
    c.globalAlpha=.48+.16*pulse;c.strokeStyle='#c9b8ff';c.lineWidth=1.5;
    c.beginPath();c.ellipse(0,-48,42,58,-.16+Math.sin(t*1.1)*.08,0,Math.PI*2);c.stroke();
    c.globalAlpha=.30+.12*pulse;c.strokeStyle='#77e8ff';c.lineWidth=1;
    c.beginPath();c.ellipse(0,-48,51,30,.28+Math.sin(t*.8)*.06,0,Math.PI*2);c.stroke();
    for(let i=0;i<8;i++){
      const a=t*.55+i*Math.PI/4,r=43+(i%3)*7,x=Math.cos(a)*r,y=-48+Math.sin(a)*r*.72;
      const twinkle=.55+.45*Math.sin(t*4+i*1.7);
      c.globalAlpha=.35+.55*twinkle;c.fillStyle=i%2?'#8feaff':'#f1ddff';
      c.beginPath();c.moveTo(x,y-2.8);c.lineTo(x+1.4,y);c.lineTo(x,y+2.8);c.lineTo(x-1.4,y);c.closePath();c.fill();
    }
    c.restore();
    paintGrimReaperSeventhForm(c,t,swing,walking);
    c.save();
    c.globalAlpha=.7+.2*pulse;c.strokeStyle='#e2d7ff';c.lineWidth=1.6;
    c.beginPath();c.ellipse(0,-91+Math.sin(t*2)*1.5,19,6,-.08,Math.PI*.08,Math.PI*.92);c.stroke();
    c.fillStyle='#f6e8ff';c.globalAlpha=.75+.2*pulse;
    c.beginPath();c.moveTo(0,-101);c.lineTo(3,-94);c.lineTo(0,-87);c.lineTo(-3,-94);c.closePath();c.fill();
    c.restore();
  }
  function paintGrimReaperSixthForm(c,t,swing,walking){
    // Sixth Form: a radiant-eyed reaper with an exposed ribcage, tattered black
    // cloak, rope belt, a towering double-bladed scythe on the left, and a
    // cyan-glowing lantern held on the right, wreathed in spectral blue flames.
    const ink='#080a0f', hood='#3e4651', hoodDark='#242a33', hoodHi='#5b6674',
          robe='#2e343d', robeDark='#1a1e25', robeHi='#454f5c', tatter='#14171d',
          bone='#f2e8cc', boneShade='#c9bd9c', boneDeep='#9d9072',
          eyeGlow='#49d8ff', eyeCore='#e8fdff',
          wood='#8d5a36', woodDark='#573620', woodHi='#bb7e4c',
          metal='#8a96a3', metalHi='#c7d1da', metalDark='#56616d',
          rope='#996a42', ropeDark='#67452c', ropeHi='#c18d5e',
          frame='#61798b', frameHi='#92adc0';
    const bob=Math.sin(t*4.7)*1.15, hemSway=walking*.35;
    c.save();
    // Dark aura base ringed with swirling cyan spirit flames.
    const auraPulse=.5+.5*Math.sin(t*4.5);
    c.save();
    c.globalAlpha=.58+.14*auraPulse;c.fillStyle='#010203';
    c.beginPath();c.ellipse(0,-36+bob,49+auraPulse*5,58+auraPulse*4,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.28+.10*auraPulse;c.fillStyle='#06131d';
    c.beginPath();c.ellipse(0,-36+bob,56+auraPulse*4,65+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.restore();
    const flameWisp=(x,y,rx,ry,phase,alpha=1)=>{
      const sway=Math.sin(t*2.1+phase)*4;
      c.save();
      c.globalAlpha=.23*alpha*(.75+.25*Math.sin(t*3.6+phase));
      c.fillStyle='#27bdf5';
      c.beginPath();c.ellipse(x+sway*.4,y+Math.sin(t*2.7+phase)*2,rx,ry,.25+Math.sin(t*1.3+phase)*.18,0,Math.PI*2);c.fill();
      c.globalAlpha=.30*alpha*(.7+.3*Math.sin(t*4.3+phase*1.7));
      c.fillStyle='#63dfff';
      c.beginPath();c.ellipse(x+sway*.6-1,y-2+Math.cos(t*2.3+phase)*2,rx*.58,ry*.62,.4+Math.cos(t*1.5+phase)*.2,0,Math.PI*2);c.fill();
      c.globalAlpha=.26*alpha;
      c.fillStyle='#c7f6ff';
      c.beginPath();c.ellipse(x+sway,y-4,rx*.24,ry*.35,.35,0,Math.PI*2);c.fill();
      c.restore();
    };
    // Spirit flames behind the reaper, on both shoulders and along the trail.
    flameWisp(-31,-52+bob,12,17,.4,.95);
    flameWisp(-25,-30+bob,13,16,1.8,.9);
    flameWisp(-34,-12+bob,15,14,3.1,.85);
    flameWisp(30,-46+bob,12,18,2.4,.95);
    flameWisp(33,-24+bob,15,17,4.2,.9);
    flameWisp(14,-3+bob,16,9,5.0,.7);

    // Trailing tattered black cloak tendrils streaming to the left.
    box(c,-36,-9+bob*.2,17,4,ink);box(c,-31,-7+bob*.2,13,4,tatter);
    box(c,-30,-13+bob*.3,16,5,ink);box(c,-25,-11+bob*.3,12,4,tatter);
    box(c,-23,-5+bob*.2,24,4,ink);box(c,-19,-3+bob*.2,18,3,tatter);
    box(c,-15,-16+bob*.4,12,5,ink);
    box(c,-30,-4+bob*.2,9,2,'#1f6f8d');
    box(c,-21,-2+bob*.2,8,2,'#1b5e79');

    // Tattered robe and torso.
    box(c,-18,-37+bob,30,4,ink);
    box(c,-22,-33+bob,38,6,ink);
    box(c,-24,-27+bob,43,10,ink);
    box(c,-26,-17+bob,47,9,ink);
    box(c,-28,-8+bob,52,7,ink);
    box(c,-16,-35+bob,25,4,robe);
    box(c,-19,-31+bob,33,6,robe);
    box(c,-21,-25+bob,37,10,robe);
    box(c,-24,-15+bob,42,8,robe);
    box(c,-26,-8+bob,46,5,robeDark);
    box(c,-12,-30+bob,4,16,robeHi);
    box(c,-3,-28+bob,5,15,robeHi);
    box(c,8,-29+bob,4,17,robeHi);
    box(c,-18,-27+bob,3,18,robeDark);
    box(c,-8,-28+bob,3,19,robeDark);
    box(c,3,-30+bob,3,20,robeDark);
    box(c,15,-27+bob,4,17,robeDark);
    // Long ragged hem points.
    box(c,-27,-5+bob,8,4,ink);box(c,-36,-2+bob,12,3,ink);
    box(c,-17,-4+bob,8,4,ink);box(c,-22,-1+bob,11,3,tatter);
    box(c,-8,-4+bob,8,4,ink);box(c,-11,-1+bob,12,3,tatter);
    box(c,1,-4+bob,7,4,ink);box(c,-2,-1+bob,10,3,robeDark);
    box(c,9,-4+bob,7,5,ink);box(c,7,-1+bob,9,3,tatter);
    box(c,16,-4+bob,9,5,ink);box(c,13,-1+bob,12,3,robeDark);
    box(c,-21,-6+bob,12,2,'#226f8d');box(c,-3,-5+bob,10,2,'#1c5f7a');box(c,9,-5+bob,8,2,'#1d6482');

    // Drooping hood with pointed tip sweeping left.
    box(c,-15,-75+bob,22,4,ink);
    box(c,-20,-72+bob,33,4,ink);
    box(c,-24,-68+bob,43,5,ink);
    box(c,-27,-62+bob,47,8,ink);
    box(c,-27,-54+bob,46,10,ink);
    box(c,-25,-46+bob,42,8,ink);
    box(c,-29,-67+bob,8,6,ink);
    box(c,-34,-63+bob,10,6,ink);
    box(c,-38,-58+bob,9,6,ink);
    box(c,-36,-53+bob,7,5,ink);
    box(c,-11,-72+bob,18,3,hoodHi);
    box(c,-19,-69+bob,27,4,hood);
    box(c,-23,-65+bob,38,4,hood);
    box(c,-26,-61+bob,43,7,hood);
    box(c,-26,-54+bob,43,8,hood);
    box(c,-24,-47+bob,38,7,hood);
    box(c,-31,-64+bob,8,4,hood);
    box(c,-35,-60+bob,10,5,hood);
    box(c,-37,-56+bob,8,4,hood);
    box(c,-33,-51+bob,7,3,hoodDark);
    box(c,-20,-70+bob,12,2,hoodHi);
    box(c,-13,-69+bob,3,12,hoodDark);
    box(c,7,-62+bob,6,11,hoodDark);
    box(c,-26,-54+bob,4,12,hoodDark);
    box(c,10,-60+bob,4,10,ink);

    // Deep hood opening and round skull face with radiant cyan eyes.
    box(c,-14,-66+bob,26,5,ink);
    box(c,-18,-61+bob,33,6,ink);
    box(c,-20,-55+bob,36,11,ink);
    box(c,-18,-44+bob,32,9,ink);
    box(c,-14,-35+bob,24,4,ink);
    box(c,-10,-63+bob,18,2,bone);
    box(c,-15,-61+bob,26,3,bone);
    box(c,-17,-58+bob,30,4,bone);
    box(c,-18,-54+bob,31,10,bone);
    box(c,-17,-45+bob,30,8,bone);
    box(c,-14,-38+bob,23,4,bone);
    box(c,-10,-34+bob,15,2,boneShade);
    box(c,-18,-52+bob,3,8,boneShade);
    box(c,-17,-45+bob,5,5,boneShade);
    box(c,-11,-36+bob,17,2,boneShade);
    box(c,11,-52+bob,2,7,boneShade);
    // Eye sockets with cyan glow.
    c.save();
    for(const [ex,ey] of [[-5,-48],[6,-48]]){
      const g=c.createRadialGradient(ex,ey,1,ex,ey,13);
      g.addColorStop(0,'rgba(130,236,255,0.85)');
      g.addColorStop(.5,'rgba(45,190,255,0.38)');
      g.addColorStop(1,'rgba(0,130,255,0)');
      c.fillStyle=g;c.fillRect(ex-14,ey-14,28,28);
    }
    c.restore();
    box(c,-14,-56+bob,9,3,ink);box(c,-15,-53+bob,11,8,ink);box(c,-13,-45+bob,9,2,ink);
    box(c,3,-56+bob,9,3,ink);box(c,2,-53+bob,11,8,ink);box(c,4,-45+bob,9,2,ink);
    box(c,-10,-52+bob,6,5,eyeGlow);box(c,-9,-51+bob,4,3,eyeCore);
    box(c,4,-52+bob,6,5,eyeGlow);box(c,5,-51+bob,4,3,eyeCore);
    box(c,-3,-48+bob,5,2,ink);box(c,-2,-46+bob,3,3,ink);box(c,0,-44+bob,1,1,ink);
    box(c,-10,-41+bob,21,6,ink);
    box(c,-8,-40+bob,3,2,bone);box(c,-4,-40+bob,3,2,bone);box(c,0,-40+bob,3,2,bone);box(c,4,-40+bob,3,2,bone);box(c,8,-40+bob,2,2,bone);
    box(c,-8,-37+bob,3,2,boneShade);box(c,-4,-37+bob,3,2,boneShade);box(c,0,-37+bob,3,2,boneShade);box(c,4,-37+bob,3,2,boneShade);box(c,8,-37+bob,2,2,boneShade);
    box(c,-11,-40+bob,2,3,boneDeep);box(c,9,-40+bob,2,3,boneDeep);

    // Jagged shoulder mantle.
    box(c,-28,-44+bob,56,5,ink);
    box(c,-30,-39+bob,60,7,ink);
    box(c,-27,-43+bob,54,4,hoodHi);
    box(c,-29,-39+bob,58,6,hood);
    box(c,-30,-33+bob,60,3,ink);
    box(c,-26,-36+bob,12,5,hood);box(c,-28,-32+bob,8,5,ink);
    box(c,-12,-36+bob,14,4,hoodHi);box(c,-10,-33+bob,8,5,ink);
    box(c,3,-36+bob,13,4,hood);box(c,5,-33+bob,8,5,ink);
    box(c,16,-36+bob,11,5,hood);box(c,18,-32+bob,8,5,ink);
    box(c,-23,-42+bob,3,8,hoodDark);box(c,-4,-42+bob,3,9,hoodDark);box(c,14,-42+bob,3,8,hoodDark);

    // Open chest revealing glowing ribs and sternum.
    box(c,-11,-41+bob,22,21,'#11141a');
    box(c,-9,-39+bob,18,17,'#0b1820');
    c.save();c.globalAlpha=.35+.12*Math.sin(t*3.3);c.fillStyle='#2bb9e8';
    c.beginPath();c.ellipse(0,-30+bob,8,9,0,0,Math.PI*2);c.fill();c.restore();
    box(c,-1,-40+bob,3,19,bone);
    box(c,-1,-40+bob,3,19,boneShade);
    const ribRow=(y,w)=>{box(c,-w,y+bob,Math.max(2,w-1),2,bone);box(c,1,y+bob,Math.max(2,w-1),2,bone);box(c,-w,y+1+bob,Math.max(2,w-1),1,boneShade);box(c,1,y+1+bob,Math.max(2,w-1),1,boneShade)};
    ribRow(-39,8);ribRow(-35,9);ribRow(-31,9);ribRow(-27,8);ribRow(-23,6);

    // Rope belt with knot and hanging cord.
    box(c,-23,-22+bob,46,5,ink);
    box(c,-22,-21+bob,44,3,rope);
    box(c,-21,-21+bob,18,1,ropeHi);
    box(c,-3,-22+bob,9,5,ink);box(c,-2,-21+bob,7,3,ropeHi);
    box(c,1,-18+bob,3,11,ink);box(c,2,-17+bob,1,9,rope);
    box(c,-3,-17+bob,3,8,ink);box(c,-2,-16+bob,1,7,ropeDark);
    box(c,2,-8+bob,2,2,ropeHi);

    // Left arm reaching across to grip the tall scythe.
    box(c,-27,-35+bob,12,11,ink);
    box(c,-30,-28+bob,12,12,ink);
    box(c,-25,-33+bob,9,8,robe);
    box(c,-27,-26+bob,8,9,robeHi);
    box(c,-17,-31+bob,10,9,ink);
    box(c,-12,-29+bob,8,7,robe);
    box(c,-12,-26+bob,8,6,robeHi);

    // Right arm extended to hold the lantern.
    box(c,6,-36+bob,12,10,ink);
    box(c,13,-33+bob,13,10,ink);
    box(c,8,-34+bob,10,8,robe);
    box(c,16,-31+bob,9,8,robeHi);
    box(c,22,-29+bob,8,7,ink);
    box(c,23,-28+bob,6,5,robe);

    // Cyan lantern with a bright flame and wide halo on the right.
    const lanternX=23, lanternY=-11+bob;
    c.save();
    const flicker=.86+.14*Math.sin(t*8.8);
    const halo=c.createRadialGradient(lanternX,lanternY,1,lanternX,lanternY,31);
    halo.addColorStop(0,`rgba(130,240,255,${.55*flicker})`);
    halo.addColorStop(.42,`rgba(45,196,255,${.30*flicker})`);
    halo.addColorStop(1,'rgba(20,130,255,0)');
    c.fillStyle=halo;c.fillRect(lanternX-33,lanternY-33,66,66);
    c.restore();
    // Hand and ring.
    box(c,20,-30+bob,10,7,ink);
    box(c,21,-29+bob,8,5,bone);
    box(c,22,-30+bob,1,4,boneShade);box(c,26,-30+bob,1,4,boneShade);
    box(c,23,-26+bob,5,4,ink);box(c,24,-25+bob,2,3,frameHi);
    // Lantern cap, glass, flame, and base.
    box(c,16,-22+bob,15,4,ink);
    box(c,18,-22+bob,11,3,frame);
    box(c,20,-23+bob,7,2,frameHi);
    box(c,15,-18+bob,17,14,ink);
    box(c,17,-19+bob,13,15,ink);
    box(c,19,-18+bob,9,13,'#56cdf5');
    box(c,21,-17+bob,5,11,'#9feaff');
    box(c,22,-15+bob,3,6,'#f4feff');
    box(c,19,-13+bob,9,1,'#2c8fc2');
    box(c,16,-15+bob,1,10,frame);box(c,30,-15+bob,1,10,frame);
    box(c,19,-6+bob,9,2,frameHi);
    box(c,16,-4+bob,15,3,ink);
    box(c,18,-3+bob,11,2,frame);

    // Tall double-bladed scythe on the left, blade sweeping right overhead.
    const staffRot=-.08+(swing>0?Math.sin((1-swing)*Math.PI)*1.65:Math.sin(t*1.9)*.025);
    c.save();c.translate(-14,-32+bob);c.rotate(staffRot);
    box(c,-4,-50,9,86,ink);
    box(c,-3,-49,7,84,wood);
    box(c,-3,-49,3,84,woodHi);
    box(c,2,-49,2,84,woodDark);
    box(c,-4,-38,10,3,ink);box(c,-3,-37,8,2,rope);box(c,-4,-34,10,3,ink);box(c,-3,-33,8,2,ropeDark);
    box(c,-4,-30,10,2,ink);box(c,-3,-29,8,1,rope);
    // Metal butt spike at the bottom.
    box(c,-4,34,9,6,ink);box(c,-3,34,7,5,metal);box(c,-1,36,3,8,ink);box(c,0,36,1,6,metalHi);
    // Ornate metal socket near the top.
    box(c,-5,-55,11,16,ink);
    box(c,-4,-54,9,14,metal);
    box(c,-4,-54,3,14,metalHi);
    box(c,2,-54,3,14,metalDark);
    box(c,-4,-50,9,2,ink);box(c,-4,-44,9,2,ink);
    box(c,0,-53,2,4,metalDark);box(c,0,-48,2,2,metalDark);
    // Small counter-blade on the left.
    c.save();c.lineJoin='round';
    const backBlade=()=>{c.beginPath();c.moveTo(-2,-46);c.lineTo(-9,-52);c.lineTo(-17,-54);c.lineTo(-22,-51);c.lineTo(-17,-48);c.lineTo(-11,-46);c.lineTo(-13,-42);c.lineTo(-9,-39);c.lineTo(-3,-42);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=4;backBlade();c.stroke();
    backBlade();c.fillStyle=metal;c.fill();
    c.strokeStyle=metalHi;c.lineWidth=1.4;c.beginPath();c.moveTo(-4,-48);c.lineTo(-14,-51);c.lineTo(-19,-50);c.stroke();
    c.restore();
    // Main crescent blade sweeping wide to the right.
    c.save();c.lineJoin='round';
    const mainBlade=()=>{c.beginPath();c.moveTo(2,-50);c.lineTo(9,-55);c.lineTo(20,-57);c.lineTo(32,-55);c.lineTo(44,-50);c.lineTo(53,-42);c.lineTo(59,-33);c.lineTo(63,-23);c.lineTo(57,-29);c.lineTo(49,-35);c.lineTo(40,-40);c.lineTo(29,-43);c.lineTo(18,-44);c.lineTo(9,-43);c.lineTo(2,-41);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;mainBlade();c.stroke();
    mainBlade();c.fillStyle=metal;c.fill();
    c.strokeStyle=metalHi;c.lineWidth=2.4;c.lineCap='round';
    c.beginPath();c.moveTo(6,-53);c.quadraticCurveTo(24,-60,46,-46);c.quadraticCurveTo(56,-38,61,-26);c.stroke();
    c.strokeStyle=metalDark;c.lineWidth=1.4;
    c.beginPath();c.moveTo(6,-44);c.quadraticCurveTo(26,-50,44,-40);c.stroke();
    c.beginPath();c.moveTo(16,-48);c.lineTo(22,-52);c.moveTo(27,-48);c.lineTo(31,-53);c.moveTo(37,-44);c.lineTo(43,-47);c.stroke();
    c.restore();
    // Bone fingers wrapped around the shaft.
    box(c,-7,-2,12,11,ink);box(c,-6,-1,10,9,bone);box(c,-6,2,10,1,boneShade);box(c,-2,-1,1,9,boneShade);box(c,1,-1,1,9,boneShade);
    c.restore();
    c.restore();
  }
  function paintGrimReaperFifthForm(c,t,swing,walking){
    // Fifth Form: skull-visaged reaper in a dark ragged cloak and shoulder mantle,
    // wearing a chest strap, belt and pouch, carrying a glowing lantern in one hand
    // and a tall upright wooden scythe with a broad crescent blade overhead.
    const ink='#0b0d12', hood='#454c57', hoodDark='#292e37', hoodHi='#66707d',
          robe='#383e47', robeDark='#22262e', robeHi='#505966',
          mantle='#323842', mantleHi='#4c5562', mantleDark='#1f232a',
          strap='#8b5d39', strapDark='#5b3b23', strapHi='#b98251',
          bone='#f3e8cb', boneShade='#d0c3a1', boneDeep='#a69675', eye='#090b10',
          wood='#905c35', woodDark='#5a3821', woodHi='#bb7e4c',
          blade='#aebac6', bladeHi='#f2f7fb', bladeDark='#6d7a87';
    const bob=Math.sin(t*4.5)*1.15, hemSway=walking*.35;
    c.save();
    c.scale(-1,1);
    // Deep black aura with drifting cold motes.
    const auraPulse=.5+.5*Math.sin(t*4.4);
    c.save();
    box(c,-32+hemSway,1,65,4,'#0a0f0dcc');
    c.globalAlpha=.74+.14*auraPulse;c.fillStyle='#010203';
    c.beginPath();c.ellipse(-1,-37+bob,51+auraPulse*5,59+auraPulse*4,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.48+.10*auraPulse;c.fillStyle='#07090e';
    c.beginPath();c.ellipse(-1,-37+bob,57+auraPulse*4,65+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.35+.10*auraPulse;c.strokeStyle='#020306';c.lineWidth=6;
    c.beginPath();c.ellipse(-1,-36+bob,53+auraPulse*6,62+auraPulse*5,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<22;i++){
      const ang=t*(.62+(i%3)*.14)+i*Math.PI*2/22;
      const rx=49+((i*7)%15)+Math.sin(t*2.5+i)*3,ry=58+((i*5)%13)+Math.cos(t*2.1+i)*3;
      const px=-1+Math.cos(ang)*rx,py=-37+bob+Math.sin(ang)*ry;
      c.globalAlpha=.44+.24*Math.sin(t*4.2+i*1.7);
      c.fillStyle=i%5===0?'#4b3210':i%3===0?'#05060b':'#010203';
      const sz=i%5===0?3:i%4===0?9:i%2===0?6:4;
      c.fillRect(Math.round(px-sz/2),Math.round(py-sz/2),sz,sz);
    }
    c.globalAlpha=.42+.12*auraPulse;c.fillStyle='#030508';
    c.beginPath();c.ellipse(-1,-2+bob*.2,43+auraPulse*3,8,0,0,Math.PI*2);c.fill();
    c.restore();

    // Ragged dark robe and torso.
    box(c,-18,-36+bob,30,4,ink);
    box(c,-22,-32+bob,38,6,ink);
    box(c,-24,-26+bob,43,10,ink);
    box(c,-27,-16+bob,49,9,ink);
    box(c,-31,-7+bob,58,7,ink);
    box(c,-16,-34+bob,25,4,robe);
    box(c,-19,-30+bob,33,6,robe);
    box(c,-21,-24+bob,37,10,robe);
    box(c,-24,-14+bob,42,8,robe);
    box(c,-28,-7+bob,50,5,robeDark);
    box(c,-12,-29+bob,4,16,robeHi);
    box(c,-3,-27+bob,5,15,robeHi);
    box(c,8,-28+bob,4,17,robeHi);
    box(c,-18,-26+bob,3,18,robeDark);
    box(c,-8,-27+bob,3,19,robeDark);
    box(c,3,-29+bob,3,20,robeDark);
    box(c,15,-26+bob,4,17,robeDark);
    // Tattered hem points.
    box(c,-29,-3+bob,8,3,ink);box(c,-26,-5+bob,5,3,robeDark);
    box(c,-19,-3+bob,7,3,ink);box(c,-17,-6+bob,4,4,robeDark);
    box(c,-10,-3+bob,8,3,ink);box(c,-8,-6+bob,5,4,robe);
    box(c,0,-3+bob,7,3,ink);box(c,2,-5+bob,4,3,robeDark);
    box(c,9,-3+bob,7,4,ink);box(c,11,-7+bob,4,5,robeDark);
    box(c,18,-3+bob,9,3,ink);box(c,20,-6+bob,5,4,robeDark);

    // Bare bone feet with toes.
    box(c,-18,-3+bob*.2,16,5,ink);box(c,-16,-2,12,4,bone);
    box(c,-15,-2,1,4,boneShade);box(c,-12,-2,1,4,boneShade);box(c,-9,-2,1,4,boneShade);box(c,-6,-2,1,3,boneShade);
    box(c,4,-3+bob*.2,17,5,ink);box(c,6,-2,13,4,bone);
    box(c,8,-2,1,4,boneShade);box(c,11,-2,1,4,boneShade);box(c,14,-2,1,4,boneShade);box(c,17,-2,1,3,boneShade);

    // Drooping hood with pointed tip sweeping left.
    box(c,-15,-74+bob,22,4,ink);
    box(c,-20,-71+bob,33,4,ink);
    box(c,-24,-67+bob,43,5,ink);
    box(c,-27,-61+bob,47,8,ink);
    box(c,-27,-53+bob,46,10,ink);
    box(c,-25,-45+bob,42,8,ink);
    box(c,-29,-66+bob,8,6,ink);
    box(c,-34,-62+bob,10,6,ink);
    box(c,-38,-57+bob,9,6,ink);
    box(c,-36,-52+bob,7,5,ink);
    box(c,-11,-71+bob,18,3,hoodHi);
    box(c,-19,-68+bob,27,4,hood);
    box(c,-23,-64+bob,38,4,hood);
    box(c,-26,-60+bob,43,7,hood);
    box(c,-26,-53+bob,43,8,hood);
    box(c,-24,-46+bob,38,7,hood);
    box(c,-31,-63+bob,8,4,hood);
    box(c,-35,-59+bob,10,5,hood);
    box(c,-37,-55+bob,8,4,hood);
    box(c,-33,-50+bob,7,3,hoodDark);
    box(c,-20,-69+bob,12,2,hoodHi);
    box(c,-13,-68+bob,3,12,hoodDark);
    box(c,7,-61+bob,6,11,hoodDark);
    box(c,-26,-53+bob,4,12,hoodDark);
    box(c,10,-59+bob,4,10,ink);

    // Deep hood opening and round ivory skull face.
    box(c,-14,-65+bob,26,5,ink);
    box(c,-18,-60+bob,33,6,ink);
    box(c,-20,-54+bob,36,11,ink);
    box(c,-18,-43+bob,32,9,ink);
    box(c,-14,-34+bob,24,4,ink);
    box(c,-10,-62+bob,18,2,bone);
    box(c,-15,-60+bob,26,3,bone);
    box(c,-17,-57+bob,30,4,bone);
    box(c,-18,-53+bob,31,10,bone);
    box(c,-17,-44+bob,30,8,bone);
    box(c,-14,-37+bob,23,4,bone);
    box(c,-10,-33+bob,15,2,boneShade);
    box(c,-18,-51+bob,3,8,boneShade);
    box(c,-17,-44+bob,5,5,boneShade);
    box(c,-11,-35+bob,17,2,boneShade);
    box(c,11,-51+bob,2,7,boneShade);
    // Hollow sockets, nose and grin.
    box(c,-14,-55+bob,9,3,eye);
    box(c,-15,-52+bob,11,9,eye);
    box(c,-13,-43+bob,9,3,eye);
    box(c,3,-55+bob,9,3,eye);
    box(c,2,-52+bob,11,9,eye);
    box(c,4,-43+bob,9,3,eye);
    box(c,-3,-47+bob,5,2,ink);
    box(c,-2,-45+bob,3,3,ink);
    box(c,0,-43+bob,1,1,ink);
    box(c,-10,-40+bob,21,6,ink);
    box(c,-8,-39+bob,3,2,bone);box(c,-4,-39+bob,3,2,bone);box(c,0,-39+bob,3,2,bone);box(c,4,-39+bob,3,2,bone);box(c,8,-39+bob,2,2,bone);
    box(c,-8,-36+bob,3,2,boneShade);box(c,-4,-36+bob,3,2,boneShade);box(c,0,-36+bob,3,2,boneShade);box(c,4,-36+bob,3,2,boneShade);box(c,8,-36+bob,2,2,boneShade);
    box(c,-11,-39+bob,2,3,boneDeep);box(c,9,-39+bob,2,3,boneDeep);

    // Jagged shoulder mantle draped over the cloak.
    box(c,-28,-43+bob,56,5,ink);
    box(c,-30,-38+bob,60,7,ink);
    box(c,-27,-42+bob,54,4,mantleHi);
    box(c,-29,-38+bob,58,6,mantle);
    box(c,-30,-32+bob,60,3,ink);
    box(c,-26,-35+bob,12,5,mantle);box(c,-28,-31+bob,8,5,ink);
    box(c,-12,-35+bob,14,4,mantleHi);box(c,-10,-32+bob,8,5,ink);
    box(c,3,-35+bob,13,4,mantle);box(c,5,-32+bob,8,5,ink);
    box(c,16,-35+bob,11,5,mantle);box(c,18,-31+bob,8,5,ink);
    box(c,-23,-41+bob,3,8,mantleDark);box(c,-4,-41+bob,3,9,mantleDark);box(c,14,-41+bob,3,8,mantleDark);

    // Diagonal chest strap with metal buckle.
    c.save();c.lineCap='butt';
    c.strokeStyle=ink;c.lineWidth=7;c.beginPath();c.moveTo(11,-38+bob);c.lineTo(-13,-17+bob);c.stroke();
    c.strokeStyle=strap;c.lineWidth=4;c.beginPath();c.moveTo(11,-38+bob);c.lineTo(-13,-17+bob);c.stroke();
    c.strokeStyle=strapHi;c.lineWidth=1.2;c.beginPath();c.moveTo(9,-38+bob);c.lineTo(-14,-18+bob);c.stroke();
    c.restore();
    box(c,-1,-30+bob,8,8,ink);box(c,0,-29+bob,6,6,'#9aa2a8');box(c,2,-27+bob,2,2,ink);

    // Belt with square buckle and side pouch.
    box(c,-23,-21+bob,46,5,ink);
    box(c,-22,-20+bob,44,3,strap);
    box(c,-21,-20+bob,18,1,strapHi);
    box(c,-2,-22+bob,11,8,ink);box(c,-1,-21+bob,9,6,'#a7aeb2');box(c,1,-19+bob,5,2,ink);
    box(c,-17,-22+bob,14,13,ink);
    box(c,-15,-20+bob,11,10,strap);
    box(c,-14,-18+bob,9,2,strapHi);
    box(c,-13,-16+bob,8,5,strapDark);
    box(c,-10,-15+bob,3,4,'#c9a16b');

    // Left arm hanging at the side, bone hand holding a glowing lantern.
    box(c,-27,-34+bob,11,11,ink);
    box(c,-29,-25+bob,12,12,ink);
    box(c,-25,-32+bob,8,8,robe);
    box(c,-27,-24+bob,9,10,robeHi);
    box(c,-17,-28+bob,8,7,ink);
    box(c,-15,-26+bob,5,6,robe);
    const lanternX=-24, lanternY=-11+bob;
    // Warm lantern halo.
    c.save();
    const flicker=.85+.15*Math.sin(t*8.4);
    const halo=c.createRadialGradient(lanternX,lanternY,1,lanternX,lanternY,23);
    halo.addColorStop(0,`rgba(255,190,88,${.42*flicker})`);
    halo.addColorStop(.45,`rgba(255,150,48,${.20*flicker})`);
    halo.addColorStop(1,'rgba(255,120,30,0)');
    c.fillStyle=halo;c.fillRect(lanternX-26,lanternY-26,52,52);
    c.restore();
    // Hand and ring.
    box(c,-27,-29+bob,9,6,ink);
    box(c,-26,-28+bob,7,4,bone);
    box(c,-26,-30+bob,1,3,boneShade);
    box(c,-22,-30+bob,1,3,boneShade);
    box(c,-19,-29+bob,1,4,boneShade);
    box(c,-25,-25+bob,5,4,ink);
    box(c,-23,-24+bob,1,3,'#7e858d');
    // Lantern cap, glass, flame, and base.
    box(c,-31,-21+bob,17,4,ink);
    box(c,-29,-21+bob,13,3,'#6c727a');
    box(c,-27,-22+bob,9,2,'#9aa1a8');
    box(c,-30,-17+bob,15,13,ink);
    box(c,-28,-18+bob,11,14,ink);
    box(c,-26,-17+bob,7,12,'#ffb347');
    box(c,-24,-16+bob,3,10,'#ffdf7e');
    box(c,-23,-15+bob,2,5,'#fff6cf');
    box(c,-26,-15+bob,7,1,'#c9781e');
    box(c,-28,-13+bob,1,9,'#6c727a');box(c,-16,-13+bob,1,9,'#6c727a');
    box(c,-28,-6+bob,11,2,'#8a9198');
    box(c,-31,-4+bob,17,3,ink);
    box(c,-29,-3+bob,13,2,'#5f656c');

    // Right sleeve reaching to grip the tall scythe.
    box(c,6,-35+bob,12,11,ink);
    box(c,12,-32+bob,11,12,ink);
    box(c,8,-33+bob,10,8,robe);
    box(c,14,-30+bob,8,9,robeHi);
    box(c,17,-26+bob,8,7,ink);
    box(c,18,-25+bob,6,5,robe);

    // Tall upright staff with a broad overhead crescent blade.
    const staffRot=swing>0?(.08-Math.sin((1-swing)*Math.PI)*1.45):-Math.sin(t*1.9)*.025;
    c.save();c.translate(18,-29+bob);c.rotate(staffRot);
    box(c,-4,-51,9,84,ink);
    box(c,-3,-50,7,82,wood);
    box(c,-3,-50,3,82,woodHi);
    box(c,2,-50,2,82,woodDark);
    box(c,-4,31,9,4,ink);box(c,-3,32,7,3,woodDark);
    box(c,-4,-43,10,3,ink);box(c,-3,-42,8,2,woodHi);
    box(c,-4,-8,10,3,ink);box(c,-3,-7,8,2,woodHi);
    // Metal ferrule and socket near the top.
    box(c,-5,-53,11,15,ink);
    box(c,-4,-52,9,13,'#b6c0c9');
    box(c,-4,-52,3,13,'#e5ecf1');
    box(c,2,-52,3,13,'#7c8792');
    box(c,-4,-43,9,2,ink);
    // Overhead curved blade sweeping left over the hood.
    c.save();c.lineJoin='round';
    const bladePath=()=>{c.beginPath();c.moveTo(0,-48);c.lineTo(-2,-55);c.lineTo(-10,-60);c.lineTo(-22,-62);c.lineTo(-35,-60);c.lineTo(-47,-55);c.lineTo(-58,-45);c.lineTo(-52,-49);c.lineTo(-42,-53);c.lineTo(-31,-55);c.lineTo(-20,-55);c.lineTo(-10,-52);c.lineTo(-3,-47);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;bladePath();c.stroke();
    bladePath();c.fillStyle=blade;c.fill();
    c.strokeStyle=bladeHi;c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(-2,-54);c.quadraticCurveTo(-25,-65,-52,-48);c.stroke();
    c.strokeStyle=bladeDark;c.lineWidth=1.4;
    c.beginPath();c.moveTo(-6,-52);c.quadraticCurveTo(-27,-58,-49,-49);c.stroke();
    c.restore();
    // Bone fingers wrapped around the upright shaft.
    box(c,-6,-5,11,10,ink);box(c,-5,-4,9,8,bone);box(c,-5,-1,9,1,boneShade);box(c,-2,-4,1,8,boneShade);box(c,1,-4,1,8,boneShade);
    c.restore();
    c.restore();
  }
  function paintGrimReaperFourthForm(c,t,swing,walking){
    // Fourth Form: a hooded specter whose face is a black void lit by two
    // glowing cyan eyes, wearing a ragged dark cloak, shoulder mantle, and rope belt.
    const ink='#0b0d12', hood='#454c57', hoodDark='#282d36', hoodHi='#646e7b',
          robe='#3a404a', robeDark='#232830', robeHi='#515a66',
          mantle='#333942', mantleHi='#4c5562', mantleDark='#21252c',
          rope='#8b5d39', ropeDark='#5d3c24', ropeHi='#b47e52',
          bone='#f0e7cd', boneShade='#c9be9f', boneDeep='#a3967a',
          wood='#8f5a34', woodDark='#5b3922', woodHi='#bc7f4d',
          blade='#a5b5c4', bladeHi='#eef4fa', bladeDark='#6d7d8c';
    const bob=Math.sin(t*4.6)*1.15, hemSway=walking*.35;
    c.save();
    // Pitch-black aura with cold motes.
    const auraPulse=.5+.5*Math.sin(t*4.3);
    c.save();
    box(c,-31+hemSway,1,63,4,'#0a0f0dcc');
    c.globalAlpha=.72+.14*auraPulse;c.fillStyle='#010203';
    c.beginPath();c.ellipse(-1,-37+bob,50+auraPulse*5,58+auraPulse*4,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.46+.10*auraPulse;c.fillStyle='#07090e';
    c.beginPath();c.ellipse(-1,-37+bob,56+auraPulse*4,64+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.34+.10*auraPulse;c.strokeStyle='#020306';c.lineWidth=6;
    c.beginPath();c.ellipse(-1,-36+bob,52+auraPulse*6,61+auraPulse*5,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<20;i++){
      const ang=t*(.66+(i%3)*.15)+i*Math.PI*2/20;
      const rx=48+((i*7)%15)+Math.sin(t*2.4+i)*3,ry=57+((i*5)%13)+Math.cos(t*2.0+i)*3;
      const px=-1+Math.cos(ang)*rx,py=-36+bob+Math.sin(ang)*ry;
      c.globalAlpha=.44+.24*Math.sin(t*4.1+i*1.7);
      c.fillStyle=i%4===0?'#0c3a5a':i%3===0?'#05060b':'#010203';
      const sz=i%4===0?3:i%7===0?9:i%2===0?6:4;
      c.fillRect(Math.round(px-sz/2),Math.round(py-sz/2),sz,sz);
    }
    c.globalAlpha=.40+.12*auraPulse;c.fillStyle='#030508';
    c.beginPath();c.ellipse(-1,-2+bob*.2,42+auraPulse*3,8,0,0,Math.PI*2);c.fill();
    c.restore();

    // Ragged robe skirt and torso.
    box(c,-18,-35+bob,30,4,ink);
    box(c,-22,-31+bob,38,6,ink);
    box(c,-24,-25+bob,43,10,ink);
    box(c,-27,-15+bob,49,9,ink);
    box(c,-31,-6+bob,58,7,ink);
    box(c,-16,-33+bob,25,4,robe);
    box(c,-19,-29+bob,33,6,robe);
    box(c,-21,-23+bob,37,10,robe);
    box(c,-24,-13+bob,42,8,robe);
    box(c,-28,-6+bob,50,5,robeDark);
    box(c,-12,-28+bob,4,16,robeHi);
    box(c,-3,-26+bob,5,15,robeHi);
    box(c,8,-27+bob,4,17,robeHi);
    box(c,-18,-25+bob,3,18,robeDark);
    box(c,-8,-26+bob,3,19,robeDark);
    box(c,3,-28+bob,3,20,robeDark);
    box(c,15,-25+bob,4,17,robeDark);
    // Tattered triangular hem points.
    box(c,-29,-2+bob,8,3,ink);box(c,-26,-4+bob,5,3,robeDark);
    box(c,-19,-2+bob,7,3,ink);box(c,-17,-5+bob,4,4,robeDark);
    box(c,-10,-2+bob,8,3,ink);box(c,-8,-5+bob,5,4,robe);
    box(c,0,-2+bob,7,3,ink);box(c,2,-4+bob,4,3,robeDark);
    box(c,9,-2+bob,7,4,ink);box(c,11,-6+bob,4,5,robeDark);
    box(c,18,-2+bob,9,3,ink);box(c,20,-5+bob,5,4,robeDark);

    // Drooping hood with pointed tip sweeping left.
    box(c,-15,-73+bob,22,4,ink);
    box(c,-20,-70+bob,33,4,ink);
    box(c,-24,-66+bob,43,5,ink);
    box(c,-27,-60+bob,47,8,ink);
    box(c,-27,-52+bob,46,10,ink);
    box(c,-25,-44+bob,42,8,ink);
    box(c,-29,-65+bob,8,6,ink);
    box(c,-34,-61+bob,10,6,ink);
    box(c,-38,-56+bob,9,6,ink);
    box(c,-36,-51+bob,7,5,ink);
    box(c,-11,-70+bob,18,3,hoodHi);
    box(c,-19,-67+bob,27,4,hood);
    box(c,-23,-63+bob,38,4,hood);
    box(c,-26,-59+bob,43,7,hood);
    box(c,-26,-52+bob,43,8,hood);
    box(c,-24,-45+bob,38,7,hood);
    box(c,-31,-62+bob,8,4,hood);
    box(c,-35,-58+bob,10,5,hood);
    box(c,-37,-54+bob,8,4,hood);
    box(c,-33,-49+bob,7,3,hoodDark);
    box(c,-20,-68+bob,12,2,hoodHi);
    box(c,-13,-67+bob,3,12,hoodDark);
    box(c,7,-60+bob,6,11,hoodDark);
    box(c,-26,-52+bob,4,12,hoodDark);
    box(c,10,-58+bob,4,10,ink);
    // Inner hood rim around the void.
    box(c,-16,-63+bob,28,3,hoodDark);
    box(c,10,-60+bob,3,14,hoodDark);
    box(c,-19,-52+bob,3,12,hoodDark);

    // Black void face with two glowing cyan eyes.
    box(c,-14,-64+bob,26,5,ink);
    box(c,-18,-59+bob,33,6,ink);
    box(c,-20,-53+bob,36,11,ink);
    box(c,-18,-42+bob,32,9,ink);
    box(c,-14,-33+bob,24,4,ink);
    c.save();
    for(const [ex,ey] of [[-5,-47],[6,-47]]){
      const g=c.createRadialGradient(ex,ey,1,ex,ey,15);
      g.addColorStop(0,'rgba(120,224,255,0.75)');
      g.addColorStop(.45,'rgba(50,170,255,0.35)');
      g.addColorStop(1,'rgba(0,110,255,0)');
      c.fillStyle=g;c.fillRect(ex-16,ey-16,32,32);
    }
    c.restore();
    box(c,-10,-53+bob,8,3,'#35b2ff');
    box(c,-11,-50+bob,10,8,'#2f9ff2');
    box(c,-9,-42+bob,7,2,'#35b2ff');
    box(c,-9,-51+bob,6,6,'#79dcff');
    box(c,-8,-49+bob,4,4,'#e6fbff');
    box(c,2,-53+bob,8,3,'#35b2ff');
    box(c,1,-50+bob,10,8,'#2f9ff2');
    box(c,3,-42+bob,7,2,'#35b2ff');
    box(c,3,-51+bob,6,6,'#79dcff');
    box(c,4,-49+bob,4,4,'#e6fbff');

    // Jagged shoulder mantle draped over the cloak.
    box(c,-28,-42+bob,56,5,ink);
    box(c,-30,-37+bob,60,7,ink);
    box(c,-27,-41+bob,54,4,mantleHi);
    box(c,-29,-37+bob,58,6,mantle);
    box(c,-30,-31+bob,60,3,ink);
    box(c,-26,-34+bob,12,5,mantle);box(c,-28,-30+bob,8,5,ink);
    box(c,-12,-34+bob,14,4,mantleHi);box(c,-10,-31+bob,8,5,ink);
    box(c,3,-34+bob,13,4,mantle);box(c,5,-31+bob,8,5,ink);
    box(c,16,-34+bob,11,5,mantle);box(c,18,-30+bob,8,5,ink);
    box(c,-23,-40+bob,3,8,mantleDark);box(c,-4,-40+bob,3,9,mantleDark);box(c,14,-40+bob,3,8,mantleDark);

    // Rope belt with a tied knot and two hanging ends.
    box(c,-23,-23+bob,46,4,ink);
    box(c,-22,-22+bob,44,3,rope);
    box(c,-21,-22+bob,20,1,ropeHi);
    box(c,7,-23+bob,7,5,ink);box(c,8,-22+bob,5,4,ropeHi);
    box(c,11,-19+bob,3,13,ink);box(c,12,-18+bob,2,11,rope);
    box(c,8,-18+bob,3,10,ink);box(c,9,-17+bob,1,8,ropeDark);
    box(c,12,-8+bob,2,2,ropeHi);

    // Sleeves wrapped around the scythe shaft.
    box(c,-26,-34+bob,11,10,ink);
    box(c,-26,-25+bob,10,15,ink);
    box(c,-24,-32+bob,8,7,robe);
    box(c,-24,-25+bob,7,12,robeHi);
    box(c,6,-40+bob,12,13,ink);
    box(c,12,-35+bob,10,11,ink);
    box(c,8,-37+bob,9,9,robe);
    box(c,14,-32+bob,7,8,robe);

    // Bare bone feet with individual toes.
    box(c,-18,-3+bob*.2,16,5,ink);box(c,-16,-2,12,4,bone);
    box(c,-15,-2,1,4,boneShade);box(c,-12,-2,1,4,boneShade);box(c,-9,-2,1,4,boneShade);box(c,-6,-2,1,3,boneShade);
    box(c,4,-3+bob*.2,17,5,ink);box(c,6,-2,13,4,bone);
    box(c,8,-2,1,4,boneShade);box(c,11,-2,1,4,boneShade);box(c,14,-2,1,4,boneShade);box(c,17,-2,1,3,boneShade);

    // Long diagonal wooden scythe with a broad silver-blue blade.
    const scytheRot=.78+(swing>0?Math.sin((1-swing)*Math.PI)*1.20:Math.sin(t*1.9)*.03);
    c.save();c.translate(0,-34+bob);c.rotate(scytheRot);
    box(c,-4,-51,9,96,ink);
    box(c,-3,-50,7,94,wood);
    box(c,-3,-50,3,94,woodHi);
    box(c,2,-50,2,94,woodDark);
    box(c,-4,38,9,4,ink);box(c,-3,39,7,3,woodDark);
    box(c,-4,-51,9,4,ink);box(c,-3,-50,7,3,woodHi);
    box(c,-4,-44,10,3,ink);box(c,-3,-43,8,2,woodHi);
    box(c,-4,-14,10,2,ink);box(c,-3,-13,8,1,woodHi);
    c.save();c.lineJoin='round';
    const bladePath=()=>{c.beginPath();c.moveTo(1,-48);c.lineTo(10,-51);c.lineTo(21,-48);c.lineTo(31,-41);c.lineTo(37,-31);c.lineTo(40,-19);c.lineTo(40,-7);c.lineTo(37,1);c.lineTo(35,-10);c.lineTo(30,-22);c.lineTo(23,-31);c.lineTo(14,-37);c.lineTo(6,-40);c.lineTo(1,-39);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;bladePath();c.stroke();
    bladePath();c.fillStyle=blade;c.fill();
    c.strokeStyle=bladeHi;c.lineWidth=2.6;c.lineCap='round';
    c.beginPath();c.moveTo(5,-48);c.quadraticCurveTo(23,-49,34,-28);c.quadraticCurveTo(39,-16,39,-3);c.stroke();
    c.strokeStyle=bladeDark;c.lineWidth=1.5;
    c.beginPath();c.moveTo(4,-41);c.quadraticCurveTo(21,-43,31,-24);c.quadraticCurveTo(36,-13,37,-5);c.stroke();
    c.restore();
    // Bone fingers wrapped around the diagonal shaft.
    box(c,-6,16,11,10,ink);box(c,-5,17,9,8,bone);box(c,-5,20,9,1,boneShade);box(c,-2,17,1,8,boneShade);box(c,1,17,1,8,boneShade);
    box(c,-6,-14,11,10,ink);box(c,-5,-13,9,8,bone);box(c,-5,-10,9,1,boneShade);box(c,-2,-13,1,8,boneShade);box(c,1,-13,1,8,boneShade);
    c.restore();
    c.restore();
  }
  function paintGrimReaperAscendedForm(c,t,swing,walking){
    // Third Form: a taller charcoal-robed reaper with a wide grinning skull,
    // bone hands gripping a long diagonal scythe with a broad silver-blue blade.
    const ink='#0d0f14', hood='#3f444d', hoodDark='#282c34', hoodHi='#5b626d',
          robe='#383d46', robeDark='#23272f', robeHi='#4e5661',
          bone='#f5ebd0', boneShade='#d3c6a6', boneDeep='#a99b7c', eye='#090b10',
          wood='#8f5a34', woodDark='#5b3922', woodHi='#bc7f4d',
          blade='#aeb8c3', bladeHi='#eff4f8', bladeDark='#727d89';
    const bob=Math.sin(t*4.4)*1.15, hemSway=walking*.35;
    c.save();
    // Heavy black aura with drifting shadow motes.
    const auraPulse=.5+.5*Math.sin(t*4.1);
    c.save();
    box(c,-30+hemSway,1,61,4,'#0b100dcc');
    c.globalAlpha=.68+.14*auraPulse;c.fillStyle='#010203';
    c.beginPath();c.ellipse(-1,-36+bob,47+auraPulse*5,55+auraPulse*4,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.42+.10*auraPulse;c.fillStyle='#07090e';
    c.beginPath();c.ellipse(-1,-36+bob,53+auraPulse*4,61+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.32+.10*auraPulse;c.strokeStyle='#020306';c.lineWidth=6;
    c.beginPath();c.ellipse(-1,-35+bob,49+auraPulse*6,58+auraPulse*5,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<18;i++){
      const ang=t*(.64+(i%3)*.14)+i*Math.PI*2/18;
      const rx=45+((i*7)%15)+Math.sin(t*2.3+i)*3,ry=54+((i*5)%13)+Math.cos(t*1.9+i)*3;
      const px=-1+Math.cos(ang)*rx,py=-35+bob+Math.sin(ang)*ry;
      c.globalAlpha=.44+.24*Math.sin(t*3.9+i*1.7);
      c.fillStyle=i%3===0?'#05060b':'#010203';
      const s=i%4===0?9:i%2===0?6:4;
      c.fillRect(Math.round(px-s/2),Math.round(py-s/2),s,s);
      if(i%2===0){c.globalAlpha*=.6;c.fillRect(Math.round(px-s),Math.round(py+s/2),s,2);}
    }
    c.globalAlpha=.38+.12*auraPulse;c.fillStyle='#030508';
    c.beginPath();c.ellipse(-1,-2+bob*.2,40+auraPulse*3,8,0,0,Math.PI*2);c.fill();
    c.restore();

    // Drooping charcoal hood with pointed tip sweeping left.
    box(c,-15,-72+bob,22,4,ink);
    box(c,-20,-69+bob,33,4,ink);
    box(c,-24,-65+bob,43,5,ink);
    box(c,-27,-59+bob,47,8,ink);
    box(c,-27,-51+bob,46,10,ink);
    box(c,-25,-43+bob,42,8,ink);
    box(c,-29,-64+bob,8,6,ink);
    box(c,-34,-60+bob,10,6,ink);
    box(c,-38,-55+bob,9,6,ink);
    box(c,-36,-50+bob,7,5,ink);
    box(c,-11,-69+bob,18,3,hoodHi);
    box(c,-19,-66+bob,27,4,hood);
    box(c,-23,-62+bob,38,4,hood);
    box(c,-26,-58+bob,43,7,hood);
    box(c,-26,-51+bob,43,8,hood);
    box(c,-24,-44+bob,38,7,hood);
    box(c,-31,-61+bob,8,4,hood);
    box(c,-35,-57+bob,10,5,hood);
    box(c,-37,-53+bob,8,4,hood);
    box(c,-33,-48+bob,7,3,hoodDark);
    box(c,-20,-67+bob,12,2,hoodHi);
    box(c,-13,-66+bob,3,12,hoodDark);
    box(c,7,-59+bob,6,11,hoodDark);
    box(c,-26,-51+bob,4,12,hoodDark);
    box(c,10,-57+bob,4,10,ink);

    // Deep hood opening and larger skull face with a wide toothy grin.
    box(c,-14,-64+bob,26,4,ink);
    box(c,-18,-59+bob,33,5,ink);
    box(c,-20,-53+bob,36,11,ink);
    box(c,-18,-42+bob,32,8,ink);
    box(c,-14,-36+bob,24,4,ink);
    box(c,-10,-61+bob,18,2,bone);
    box(c,-15,-59+bob,26,3,bone);
    box(c,-17,-56+bob,30,4,bone);
    box(c,-18,-52+bob,31,10,bone);
    box(c,-17,-43+bob,30,8,bone);
    box(c,-14,-36+bob,23,4,bone);
    box(c,-10,-32+bob,15,2,boneShade);
    box(c,-18,-50+bob,3,8,boneShade);
    box(c,-17,-43+bob,5,5,boneShade);
    box(c,-11,-34+bob,17,2,boneShade);
    box(c,11,-50+bob,2,7,boneShade);

    // Large hollow black eyes, nasal cavity, and grinning teeth.
    box(c,-14,-54+bob,9,3,eye);
    box(c,-15,-51+bob,11,9,eye);
    box(c,-13,-42+bob,9,3,eye);
    box(c,3,-54+bob,9,3,eye);
    box(c,2,-51+bob,11,9,eye);
    box(c,4,-42+bob,9,3,eye);
    box(c,-3,-46+bob,5,2,ink);
    box(c,-2,-44+bob,3,3,ink);
    box(c,0,-42+bob,1,1,ink);
    box(c,-10,-40+bob,21,6,ink);
    box(c,-8,-39+bob,3,2,bone);box(c,-4,-39+bob,3,2,bone);box(c,0,-39+bob,3,2,bone);box(c,4,-39+bob,3,2,bone);box(c,8,-39+bob,2,2,bone);
    box(c,-8,-36+bob,3,2,boneShade);box(c,-4,-36+bob,3,2,boneShade);box(c,0,-36+bob,3,2,boneShade);box(c,4,-36+bob,3,2,boneShade);box(c,8,-36+bob,2,2,boneShade);
    box(c,-11,-38+bob,2,3,boneDeep);box(c,9,-38+bob,2,3,boneDeep);

    // Long charcoal robe flaring to a tattered hem.
    box(c,-18,-35+bob,30,4,ink);
    box(c,-22,-31+bob,38,6,ink);
    box(c,-24,-25+bob,43,10,ink);
    box(c,-27,-15+bob,49,9,ink);
    box(c,-30,-6+bob,56,6,ink);
    box(c,-29,-2+bob,12,2,ink);
    box(c,-12,-2+bob,17,2,ink);
    box(c,7,-2+bob,14,2,ink);
    box(c,-16,-33+bob,25,4,robe);
    box(c,-19,-29+bob,33,6,robe);
    box(c,-21,-23+bob,37,10,robe);
    box(c,-24,-13+bob,42,8,robe);
    box(c,-27,-6+bob,48,5,robeDark);
    box(c,-12,-28+bob,4,16,robeHi);
    box(c,-3,-26+bob,5,15,robeHi);
    box(c,8,-27+bob,4,17,robe);
    box(c,-18,-25+bob,3,18,robeDark);
    box(c,-8,-26+bob,3,19,robeDark);
    box(c,3,-28+bob,3,20,robeDark);
    box(c,15,-25+bob,4,17,robeDark);
    box(c,-26,-4+bob,9,2,robeDark);
    box(c,-8,-4+bob,10,2,robeDark);
    box(c,5,-4+bob,9,2,robeDark);

    // Sleeves wrapped around the shaft, with both bone hands gripping it.
    box(c,-25,-33+bob,11,10,ink);
    box(c,-25,-24+bob,10,15,ink);
    box(c,-23,-31+bob,8,7,robe);
    box(c,-23,-24+bob,7,12,robe);
    box(c,5,-39+bob,12,13,ink);
    box(c,11,-34+bob,10,11,ink);
    box(c,7,-36+bob,9,9,robe);
    box(c,13,-31+bob,7,8,robe);

    // Bone feet peeking from the hem with separate toes.
    box(c,-17,-2+bob*.2,14,4,ink);box(c,-15,-1,10,3,bone);box(c,-14,-1,1,3,boneShade);box(c,-11,-1,1,3,boneShade);box(c,-8,-1,1,2,boneShade);
    box(c,5,-2+bob*.2,15,4,ink);box(c,7,-1,11,3,bone);box(c,8,-1,1,3,boneShade);box(c,11,-1,1,3,boneShade);box(c,14,-1,1,2,boneShade);

    // Long diagonal wooden scythe with a broad silver-blue blade.
    const scytheRot=.78+(swing>0?Math.sin((1-swing)*Math.PI)*1.20:Math.sin(t*1.9)*.03);
    c.save();c.translate(0,-34+bob);c.rotate(scytheRot);
    box(c,-4,-51,9,94,ink);
    box(c,-3,-50,7,92,wood);
    box(c,-3,-50,3,92,woodHi);
    box(c,2,-50,2,92,woodDark);
    box(c,-4,37,9,4,ink);box(c,-3,38,7,3,woodDark);
    box(c,-4,-51,9,4,ink);box(c,-3,-50,7,3,woodHi);
    box(c,-4,-44,10,3,ink);box(c,-3,-43,8,2,woodHi);
    box(c,-4,-14,10,2,ink);box(c,-3,-13,8,1,woodHi);
    c.save();c.lineJoin='round';
    const bladePath=()=>{c.beginPath();c.moveTo(1,-48);c.lineTo(10,-50);c.lineTo(20,-47);c.lineTo(29,-41);c.lineTo(35,-31);c.lineTo(38,-19);c.lineTo(38,-8);c.lineTo(35,-1);c.lineTo(33,-10);c.lineTo(29,-21);c.lineTo(22,-30);c.lineTo(14,-36);c.lineTo(6,-39);c.lineTo(1,-38);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=5;bladePath();c.stroke();
    bladePath();c.fillStyle=blade;c.fill();
    c.strokeStyle=bladeHi;c.lineWidth=2.6;c.lineCap='round';
    c.beginPath();c.moveTo(5,-47);c.quadraticCurveTo(22,-48,32,-28);c.quadraticCurveTo(37,-17,37,-4);c.stroke();
    c.strokeStyle=bladeDark;c.lineWidth=1.5;
    c.beginPath();c.moveTo(4,-40);c.quadraticCurveTo(20,-42,29,-24);c.quadraticCurveTo(34,-14,35,-5);c.stroke();
    c.restore();
    // Bone fingers wrapped around the diagonal shaft.
    box(c,-6,16,11,10,ink);box(c,-5,17,9,8,bone);box(c,-5,20,9,1,boneShade);box(c,-2,17,1,8,boneShade);box(c,1,17,1,8,boneShade);
    box(c,-6,-14,11,10,ink);box(c,-5,-13,9,8,bone);box(c,-5,-10,9,1,boneShade);box(c,-2,-13,1,8,boneShade);box(c,1,-13,1,8,boneShade);
    c.restore();
    c.restore();
  }
  function paintGrimReaperEvolvedForm(c,t,swing,walking){
    // Second Form: patched ash-grey robe, drooping hood, round ivory skull, and a
    // short-handled soul-forged sickle, wrapped in a stronger black aura.
    const ink='#121318', hood='#626a74', hoodDark='#434a55', hoodHi='#87909c',
          robe='#565e69', robeDark='#3a414b', robeHi='#7b8491',
          patch='#7b5b47', patchDark='#5a4031', stitch='#c8bc9f',
          bone='#f6ebcf', boneShade='#d2c5a4', boneDeep='#a99b7c',
          eye='#0b0d13',
          wood='#8f5b36', woodDark='#5a3621', woodHi='#ba7e4e',
          blade='#c7d0d5', bladeHi='#f5f8f8', bladeDark='#7b858c';
    const bob=Math.sin(t*4.2)*1.1, hemSway=walking*.35;
    c.save();
    // Intense coiling black aura around the evolved reaper.
    const auraPulse=.5+.5*Math.sin(t*3.8);
    c.save();
    box(c,-29+hemSway,1,59,4,'#0c110ecc');
    c.globalAlpha=.60+.14*auraPulse;c.fillStyle='#010204';
    c.beginPath();c.ellipse(-1,-35+bob,43+auraPulse*5,50+auraPulse*4,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.36+.10*auraPulse;c.fillStyle='#080a10';
    c.beginPath();c.ellipse(-1,-35+bob,49+auraPulse*4,56+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.28+.10*auraPulse;c.strokeStyle='#030408';c.lineWidth=5;
    c.beginPath();c.ellipse(-1,-34+bob,45+auraPulse*6,53+auraPulse*5,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<14;i++){
      const ang=t*(.60+(i%3)*.14)+i*Math.PI*2/14;
      const rx=41+((i*7)%13)+Math.sin(t*2.2+i)*3,ry=49+((i*5)%11)+Math.cos(t*1.8+i)*3;
      const px=-1+Math.cos(ang)*rx,py=-34+bob+Math.sin(ang)*ry;
      c.globalAlpha=.40+.22*Math.sin(t*3.6+i*1.7);
      c.fillStyle=i%3===0?'#06070d':'#010204';
      const s=i%4===0?8:i%2===0?5:4;
      c.fillRect(Math.round(px-s/2),Math.round(py-s/2),s,s);
      if(i%2===0){c.globalAlpha*=.6;c.fillRect(Math.round(px-s),Math.round(py+s/2),s,2);}
    }
    c.globalAlpha=.34+.12*auraPulse;c.fillStyle='#04060a';
    c.beginPath();c.ellipse(-1,-2+bob*.2,37+auraPulse*3,7,0,0,Math.PI*2);c.fill();
    c.restore();

    // Drooping hood with long pointed tip sweeping to the left.
    box(c,-15,-71+bob,21,4,ink);
    box(c,-20,-68+bob,32,4,ink);
    box(c,-24,-64+bob,42,5,ink);
    box(c,-27,-58+bob,47,8,ink);
    box(c,-27,-50+bob,46,10,ink);
    box(c,-25,-42+bob,42,8,ink);
    box(c,-29,-63+bob,8,6,ink);
    box(c,-34,-59+bob,10,6,ink);
    box(c,-38,-54+bob,9,6,ink);
    box(c,-36,-49+bob,7,5,ink);
    box(c,-11,-68+bob,17,3,hoodHi);
    box(c,-19,-65+bob,26,4,hood);
    box(c,-23,-61+bob,37,4,hood);
    box(c,-26,-57+bob,43,7,hood);
    box(c,-26,-50+bob,43,8,hood);
    box(c,-24,-43+bob,38,7,hood);
    box(c,-31,-60+bob,8,4,hood);
    box(c,-35,-56+bob,10,5,hood);
    box(c,-37,-52+bob,8,4,hood);
    box(c,-33,-47+bob,7,3,hoodDark);
    box(c,-20,-66+bob,12,2,hoodHi);
    box(c,-13,-65+bob,3,12,hoodDark);
    box(c,7,-58+bob,6,11,hoodDark);
    box(c,-26,-50+bob,4,12,hoodDark);
    box(c,10,-56+bob,4,10,ink);

    // Deep hood opening and round ivory skull face.
    box(c,-14,-63+bob,25,4,ink);
    box(c,-17,-58+bob,32,5,ink);
    box(c,-19,-52+bob,35,11,ink);
    box(c,-17,-41+bob,31,8,ink);
    box(c,-13,-35+bob,23,4,ink);
    box(c,-10,-60+bob,17,2,bone);
    box(c,-14,-58+bob,25,3,bone);
    box(c,-16,-55+bob,29,4,bone);
    box(c,-17,-51+bob,30,10,bone);
    box(c,-16,-42+bob,28,8,bone);
    box(c,-13,-35+bob,22,4,bone);
    box(c,-9,-31+bob,14,2,boneShade);
    box(c,-17,-49+bob,3,8,boneShade);
    box(c,-16,-42+bob,5,5,boneShade);
    box(c,-10,-33+bob,16,2,boneShade);
    box(c,10,-49+bob,2,7,boneShade);

    // Large hollow black eyes and a tiny nose.
    box(c,-13,-53+bob,8,3,eye);
    box(c,-14,-50+bob,10,8,eye);
    box(c,-12,-42+bob,8,3,eye);
    box(c,2,-53+bob,8,3,eye);
    box(c,1,-50+bob,10,8,eye);
    box(c,3,-42+bob,8,3,eye);
    box(c,-3,-42+bob,4,2,'#b3a586');
    box(c,-2,-40+bob,3,2,boneDeep);

    // Wide patched robe flaring into a tattered hem.
    box(c,-18,-34+bob,30,4,ink);
    box(c,-22,-30+bob,38,6,ink);
    box(c,-24,-24+bob,43,10,ink);
    box(c,-27,-14+bob,49,9,ink);
    box(c,-30,-5+bob,56,5,ink);
    box(c,-29,-2+bob,12,2,ink);
    box(c,-13,-2+bob,18,2,ink);
    box(c,8,-2+bob,13,2,ink);
    box(c,-16,-32+bob,25,4,robe);
    box(c,-19,-28+bob,33,6,robe);
    box(c,-21,-22+bob,37,10,robe);
    box(c,-24,-12+bob,42,8,robe);
    box(c,-27,-5+bob,48,4,robeDark);
    box(c,-12,-27+bob,4,16,robeHi);
    box(c,-3,-25+bob,5,15,robeHi);
    box(c,8,-26+bob,4,17,robe);
    box(c,-18,-24+bob,3,18,robeDark);
    box(c,-8,-25+bob,3,19,robeDark);
    box(c,3,-27+bob,3,20,robeDark);
    box(c,15,-24+bob,4,17,robeDark);
    box(c,-25,-3+bob,8,2,robeDark);
    box(c,-7,-3+bob,9,2,robeDark);
    box(c,5,-3+bob,8,2,robeDark);

    // Stitched brown patches on the hanging sleeve and lower front.
    box(c,-27,-27+bob,9,11,ink);
    box(c,-26,-26+bob,7,9,patch);
    box(c,-25,-22+bob,2,5,patchDark);
    box(c,-27,-25+bob,2,1,stitch);box(c,-26,-26+bob,4,1,stitch);box(c,-20,-22+bob,1,4,stitch);box(c,-25,-17+bob,5,1,stitch);
    box(c,-18,-23+bob,14,15,ink);
    box(c,-17,-22+bob,12,13,patch);
    box(c,-13,-20+bob,3,9,patchDark);
    box(c,-18,-21+bob,2,3,stitch);box(c,-16,-23+bob,6,1,stitch);box(c,-5,-20+bob,1,4,stitch);box(c,-16,-9+bob,4,1,stitch);box(c,-9,-15+bob,1,2,stitch);

    // Left sleeve with a small bone hand peeking out.
    box(c,-24,-29+bob,8,4,ink);
    box(c,-25,-25+bob,8,10,ink);
    box(c,-23,-27+bob,6,11,robe);
    box(c,-22,-17+bob,6,3,robeDark);
    box(c,-19,-14+bob,6,5,bone);
    box(c,-20,-14+bob,1,4,boneShade);
    box(c,-17,-12+bob,2,2,boneShade);

    // Bone foot peeking from under the hem.
    box(c,10,-2+bob*.2,11,3,ink);
    box(c,11,-1,8,2,bone);
    box(c,11,-1,2,2,boneShade);
    box(c,16,-1,3,2,boneShade);
    box(c,-7,-2+bob*.2,8,2,ink);
    box(c,-5,-1,5,1,boneShade);

    // Right sleeve reaching out to grip the short-handled sickle.
    box(c,5,-29+bob,10,8,ink);
    box(c,12,-27+bob,8,7,ink);
    box(c,7,-27+bob,8,6,robe);
    box(c,13,-25+bob,6,5,robeHi);

    // Short wooden handle with a curved soul-forged silver-blue blade.
    const scytheRot=swing>0?(-.15+Math.sin((1-swing)*Math.PI)*1.65):Math.sin(t*1.9)*.035;
    c.save();c.translate(18,-25+bob);c.rotate(scytheRot);
    box(c,-4,-17,9,36,ink);
    box(c,-3,-16,7,34,wood);
    box(c,-3,-16,3,34,woodHi);
    box(c,2,-16,2,34,woodDark);
    box(c,-4,-19,9,4,ink);box(c,-3,-18,7,3,woodHi);
    box(c,-3,-12,7,3,woodDark);box(c,-3,2,7,3,woodDark);
    box(c,-4,-8,10,3,ink);box(c,-3,-7,8,2,woodHi);
    box(c,-5,-6,4,2,wood);box(c,3,-10,3,2,wood);
    c.save();c.lineJoin='round';
    const bladePath=()=>{c.beginPath();c.moveTo(0,-16);c.lineTo(8,-22);c.lineTo(17,-23);c.lineTo(25,-19);c.lineTo(30,-11);c.lineTo(32,-2);c.lineTo(30,2);c.lineTo(26,-6);c.lineTo(20,-12);c.lineTo(12,-14);c.lineTo(4,-12);c.lineTo(0,-9);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=4;bladePath();c.stroke();
    bladePath();c.fillStyle=blade;c.fill();
    c.strokeStyle=bladeHi;c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(5,-15);c.quadraticCurveTo(18,-22,28,-9);c.quadraticCurveTo(31,-4,31,-1);c.stroke();
    c.strokeStyle=bladeDark;c.lineWidth=1.3;
    c.beginPath();c.moveTo(4,-10);c.quadraticCurveTo(17,-16,27,-4);c.stroke();
    c.restore();
    c.restore();

    // Bone fingers wrapped around the handle.
    box(c,15,-28+bob,8,7,ink);
    box(c,16,-27+bob,6,5,bone);
    box(c,17,-27+bob,2,4,boneShade);
    box(c,15,-25+bob,7,2,bone);
    box(c,16,-22+bob,6,1,boneShade);
    c.restore();
  }
  function paintGrimReaperHeroForm(c,t,swing,walking){
    // Chibi reaper modeled on the reference: a drooping slate hood, round ivory skull face
    // with oversized hollow eyes, a pleated cloak, and a tall wooden scythe with a bone blade.
    const ink='#12151c', hood='#3c4453', hoodDark='#272d39', hoodHi='#596278',
          robe='#373e4c', robeDark='#242a35', robeHi='#4a5265',
          bone='#f4e9cb', boneShade='#d2c5a4', boneDeep='#a99b7c',
          eye='#0c0f16', glint='#ffffff',
          wood='#9d633b', woodDark='#5f3922', woodHi='#c2824e',
          blade='#d9bf8b', bladeHi='#f6e6c0', bladeDark='#8d7049';
    const bob=Math.sin(t*4.2)*1.1, hemSway=walking*.35;
    c.save();
    // Soft ground shadow and faint grave mist behind the tiny specter.
    box(c,-25+hemSway,1,51,4,'#10150ccc');
    // Coiling black aura around the reaper.
    const auraPulse=.5+.5*Math.sin(t*3.2);
    c.save();
    c.globalAlpha=.52+.12*auraPulse;c.fillStyle='#030408';
    c.beginPath();c.ellipse(-2,-36+bob,36+auraPulse*4,43+auraPulse*3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.30+.08*auraPulse;c.fillStyle='#090b11';
    c.beginPath();c.ellipse(-2,-36+bob,42+auraPulse*3,49+auraPulse*2,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.22+.08*auraPulse;c.strokeStyle='#05070c';c.lineWidth=4;
    c.beginPath();c.ellipse(-2,-35+bob,39+auraPulse*5,46+auraPulse*4,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<10;i++){
      const ang=t*(.55+(i%3)*.12)+i*Math.PI*2/10;
      const rx=34+((i*7)%11)+Math.sin(t*2.1+i)*3,ry=42+((i*5)%9)+Math.cos(t*1.7+i)*3;
      const px=-2+Math.cos(ang)*rx,py=-35+bob+Math.sin(ang)*ry;
      c.globalAlpha=.34+.20*Math.sin(t*3.4+i*1.7);
      c.fillStyle=i%3===0?'#07080e':'#020306';
      const s=i%4===0?7:i%2===0?5:4;
      c.fillRect(Math.round(px-s/2),Math.round(py-s/2),s,s);
      if(i%2===0){c.globalAlpha*=.6;c.fillRect(Math.round(px-s),Math.round(py+s/2),s,2);}
    }
    c.globalAlpha=.28+.10*auraPulse;c.fillStyle='#05070b';
    c.beginPath();c.ellipse(-2,-2+bob*.2,32+auraPulse*3,6,0,0,Math.PI*2);c.fill();
    c.restore();
    c.save();c.globalAlpha=.10+.03*Math.sin(t*2.4);c.fillStyle='#b8c4cf';
    c.beginPath();c.ellipse(-5,-36+bob,31,35,0,0,Math.PI*2);c.fill();c.restore();

    // Hood silhouette with the long pointed tip drooping to the left.
    box(c,-14,-71+bob,20,4,ink);
    box(c,-19,-68+bob,30,4,ink);
    box(c,-23,-64+bob,38,5,ink);
    box(c,-25,-58+bob,42,8,ink);
    box(c,-25,-50+bob,42,10,ink);
    box(c,-24,-42+bob,38,8,ink);
    box(c,-27,-63+bob,8,6,ink);
    box(c,-31,-59+bob,9,6,ink);
    box(c,-34,-54+bob,8,6,ink);
    box(c,-36,-49+bob,6,5,ink);
    box(c,-10,-69+bob,16,3,hoodHi);
    box(c,-18,-66+bob,24,4,hood);
    box(c,-22,-62+bob,34,4,hood);
    box(c,-24,-58+bob,38,7,hood);
    box(c,-24,-51+bob,38,8,hood);
    box(c,-24,-43+bob,35,7,hood);
    box(c,-30,-61+bob,7,4,hood);
    box(c,-34,-56+bob,8,5,hood);
    box(c,-35,-51+bob,6,4,hoodDark);
    box(c,-32,-47+bob,6,3,hoodDark);
    box(c,-19,-67+bob,13,2,hoodHi);
    box(c,7,-58+bob,5,11,hoodDark);
    box(c,-24,-50+bob,4,12,hoodDark);

    // Deep hood opening and the large round ivory face.
    box(c,-14,-63+bob,24,4,ink);
    box(c,-17,-58+bob,32,5,ink);
    box(c,-18,-52+bob,34,11,ink);
    box(c,-16,-41+bob,30,7,ink);
    box(c,-12,-35+bob,22,4,ink);
    box(c,-10,-60+bob,16,2,bone);
    box(c,-14,-58+bob,24,3,bone);
    box(c,-16,-55+bob,28,4,bone);
    box(c,-17,-51+bob,30,10,bone);
    box(c,-16,-42+bob,28,8,bone);
    box(c,-13,-35+bob,22,4,bone);
    box(c,-9,-31+bob,14,2,boneShade);
    box(c,-17,-49+bob,3,8,boneShade);
    box(c,-16,-42+bob,5,5,boneShade);
    box(c,-10,-33+bob,16,2,boneShade);
    box(c,10,-49+bob,2,7,boneShade);

    // Enormous black eyes with a tiny white glint and a small stitched grimace.
    box(c,-12,-53+bob,7,2,eye);box(c,-13,-51+bob,9,8,eye);box(c,-12,-43+bob,7,2,eye);
    box(c,2,-53+bob,7,2,eye);box(c,1,-51+bob,9,8,eye);box(c,2,-43+bob,7,2,eye);
    box(c,-10,-50+bob,2,2,glint);box(c,4,-50+bob,2,2,glint);
    box(c,-2,-43+bob,4,2,ink);box(c,0,-41+bob,3,2,ink);
    box(c,-3,-39+bob,2,1,boneDeep);box(c,3,-39+bob,2,1,boneDeep);

    // Cloak body, flaring toward a jagged pleated hem.
    box(c,-17,-34+bob,28,4,ink);
    box(c,-20,-30+bob,35,6,ink);
    box(c,-21,-24+bob,38,10,ink);
    box(c,-23,-14+bob,43,9,ink);
    box(c,-26,-5+bob,49,5,ink);
    box(c,-15,-32+bob,24,4,robe);
    box(c,-18,-28+bob,31,6,robe);
    box(c,-19,-22+bob,34,10,robe);
    box(c,-21,-12+bob,38,8,robe);
    box(c,-23,-5+bob,43,4,robeDark);
    box(c,-11,-28+bob,4,17,robeHi);
    box(c,-3,-26+bob,5,16,robeHi);
    box(c,7,-27+bob,4,18,robe);
    box(c,-17,-24+bob,3,18,robeDark);
    box(c,-7,-25+bob,3,19,robeDark);
    box(c,3,-27+bob,3,20,robeDark);
    box(c,13,-24+bob,4,17,robeDark);
    box(c,-24,-2+bob,7,2,ink);box(c,-15,-1+bob,8,2,ink);
    box(c,-3,-2+bob,9,2,ink);box(c,9,-1+bob,10,2,ink);

    // Left sleeve hangs at the side with one small bone hand peeking out.
    box(c,-23,-29+bob,8,4,ink);
    box(c,-24,-25+bob,8,10,ink);
    box(c,-22,-27+bob,6,11,robe);
    box(c,-21,-17+bob,6,3,robeDark);
    box(c,-19,-14+bob,5,4,bone);
    box(c,-20,-14+bob,1,4,boneShade);

    // Right sleeve reaches out to grip the scythe.
    box(c,5,-29+bob,10,8,ink);
    box(c,12,-27+bob,8,7,ink);
    box(c,7,-27+bob,8,6,robe);
    box(c,13,-25+bob,6,5,robeHi);

    // Tall wooden scythe with a curved bone-coloured blade, swung from the grip.
    const scytheRot=swing>0?(-.12+Math.sin((1-swing)*Math.PI)*1.55):Math.sin(t*1.9)*.025;
    c.save();c.translate(19,-25+bob);c.rotate(scytheRot);
    box(c,-4,-47+bob*0,9,76,ink);
    box(c,-3,-46,7,74,wood);
    box(c,-3,-46,3,74,woodHi);
    box(c,2,-46,2,74,woodDark);
    box(c,-4,-50,9,4,ink);box(c,-3,-49,7,3,woodHi);
    box(c,-2,-34,5,3,woodDark);box(c,-2,-15,5,2,woodDark);box(c,-1,-4,4,3,woodDark);
    box(c,-4,-41,10,3,ink);box(c,-3,-40,8,2,woodHi);
    box(c,-5,-39,4,2,wood);box(c,3,-43,3,2,wood);
    c.save();c.lineJoin='round';
    const bladePath=()=>{c.beginPath();c.moveTo(4,-42);c.lineTo(13,-44);c.lineTo(22,-40);c.lineTo(29,-32);c.lineTo(32,-19);c.lineTo(25,-26);c.lineTo(18,-32);c.lineTo(11,-36);c.lineTo(4,-35);c.closePath()};
    c.strokeStyle=ink;c.lineWidth=4;bladePath();c.stroke();
    bladePath();c.fillStyle=blade;c.fill();
    c.strokeStyle=bladeHi;c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(8,-40);c.quadraticCurveTo(20,-42,27,-29);c.stroke();
    c.strokeStyle=bladeDark;c.lineWidth=1.3;
    c.beginPath();c.moveTo(7,-36);c.quadraticCurveTo(19,-37,28,-23);c.stroke();
    c.restore();
    c.restore();

    // Bone fingers wrapped around the scythe shaft.
    box(c,16,-28+bob,8,7,ink);
    box(c,17,-27+bob,6,5,bone);
    box(c,18,-27+bob,2,4,boneShade);
    box(c,16,-25+bob,7,2,bone);
    c.restore();
  }
  function paintBerserkerHeroForm(c,t,swing,walking){
    const skin='#d59a70',shade='#9b5c4d',hair='#9f1f27',hairLight='#e04438',metal='#b9c5c6';
    const bob=Math.sin(t*5)*1.2;
    box(c,-20,1,39,4,'#10180f99');
    // Bare-chested, long-haired warrior with a pair of battle axes.
    box(c,-12+walking,-10,10,9,'#393b3b');box(c,3-walking,-10,10,9,'#393b3b');
    box(c,-10,-34+bob,20,23,shade);box(c,-9,-33+bob,18,18,skin);
    box(c,-7,-29+bob,5,8,'#e7b08a');box(c,2,-30+bob,6,9,'#e7b08a');
    box(c,-11,-16,22,4,'#654438');box(c,-12,-13,24,3,'#49362e');
    box(c,-17,-32+bob,7,15,shade);box(c,-20,-19+bob,8,7,skin);
    box(c,10,-32+bob,7,15,skin);box(c,13,-20+bob,8,7,skin);
    box(c,-5,-48+bob,10,8,skin);box(c,-10,-62+bob,20,16,'#dca77c');
    // Flowing red hair frames the face and reaches the waist.
    box(c,-13,-69+bob,26,10,hair);box(c,-11,-73+bob,22,7,hairLight);
    box(c,-15,-62+bob,6,25,hair);box(c,9,-62+bob,6,25,hair);
    box(c,-14,-42+bob,5,12,hair);box(c,9,-43+bob,5,13,hair);
    box(c,-7,-57+bob,3,3,'#30211e');box(c,4,-57+bob,3,3,'#30211e');box(c,-1,-51+bob,4,2,'#75483b');
    const axe=(x,y,angle)=>{c.save();c.translate(x,y);c.rotate(angle);box(c,-1,-2,3,22,'#674b35');box(c,-5,-6,11,7,metal);box(c,2,-8,5,12,'#d6dddd');box(c,-5,-6,5,7,'#8e9b9e');c.restore()};
    axe(-23,-24+bob,-.38+Math.sin(swing*7)*.16);axe(22,-24+bob,.38-Math.sin(swing*7)*.16);
  }
  function paintPrimalTitanHeroForm(c,t,swing,walking){
    const bob=Math.sin(t*4)*1.1;
    const shell='#c58a68',shellLight='#e1a47f',shellShade='#986547',bark='#704b38',moss='#a86e4e',seam='#754e3c',bone='#f1c69c';
    c.save();c.scale(1.48,1.48);
    box(c,-24,1,48,5,'#10180f99');
    // Human-toned, naturally armored skin: broad muscular plates with warm flesh highlights.
    box(c,-17,-20+bob,34,23,shellShade);box(c,-14,-18+bob,28,19,shell);
    box(c,-12,-22+bob,8,16,shellLight);box(c,4,-22+bob,8,16,shellLight);
    box(c,-13,-20+bob,26,4,bark);box(c,-11,-16+bob,22,3,seam);
    box(c,-25,-13+bob,12,12,shellShade);box(c,13,-13+bob,12,12,shellShade);
    box(c,-10,-48+bob,20,29,shellShade);box(c,-8,-46+bob,16,25,shell);
    box(c,-12,-43+bob,24,5,shellLight);box(c,-10,-37+bob,20,3,bark);
    box(c,-15,-64+bob,30,19,shell);box(c,-17,-68+bob,34,8,shellShade);
    box(c,-20,-75+bob,40,10,moss);box(c,-16,-82+bob,32,10,moss);
    box(c,-23,-62+bob,8,24,moss);box(c,15,-62+bob,8,24,moss);
    box(c,-21,-40+bob,6,24,bark);box(c,15,-40+bob,6,24,bark);
    box(c,-8,-57+bob,4,4,'#2c241d');box(c,4,-57+bob,4,4,'#2c241d');
    box(c,-7,-50+bob,14,3,'#5f3a2d');box(c,-3,-49+bob,6,2,bone);
    // Thick bark/armored plates frame the shoulder, arms, and shins.
    box(c,-29,-30+bob,19,8,bark);box(c,10,-30+bob,19,8,bark);
    box(c,-16,-24+bob,13,7,bark);box(c,3,-24+bob,13,7,bark);

    // Alternating armored punches. The attack count selects which arm leads;
    // swing advances it from wind-up to a forward impact and back.
    const leftPunch=(primalTitanAttackCount%2===1);
    const rightPunch=!leftPunch;
    const punch=Math.sin(Math.max(0,swing)*Math.PI);
    const idleWalk=walking;
    const leftReach=leftPunch?punch*20:0;
    const rightReach=rightPunch?punch*20:0;
    const leftLift=leftPunch?-punch*7:idleWalk*.35;
    const rightLift=rightPunch?-punch*7:-idleWalk*.35;

    c.save();
    c.translate(-28,-22+bob);c.rotate((-18+leftLift)*Math.PI/180);
    box(c,-10,-8,17,25,shellShade);box(c,-8,-6,13,18,shell);
    box(c,-12-leftReach*.28,-1,17,9,shellLight);
    box(c,-15-leftReach*.48,-3,9,12,shellLight);
    c.restore();

    c.save();
    c.translate(28,-22+bob);
    c.rotate((-leftPunch?5:2)*Math.PI/180);
    const rightBaseY=-rightLift;
    box(c,-7,-8+rightBaseY,17,25,shellShade);
    box(c,-5,-6+rightBaseY,13,18,shell);

    // Right arm punches directly toward the enemy (positive X), using a
    // shoulder reach, short upper arm, and a large forward fist.
    if(rightPunch){
      c.translate(rightReach*.18,-punch*2);
      box(c,2,-1,17+rightReach*.45,10,shellLight);
      box(c,13+rightReach*.45,-4,11,15,shellShade);
      box(c,18+rightReach*.55,-6,14,13,shellLight);
    }else{
      box(c,2,-1,17,9,shellLight);
      box(c,14,-3,10,12,shellShade);
    }
    c.restore();

    box(c,-15,-12+bob,11,15,shellShade);box(c,4,-12+bob,11,15,shellShade);
    box(c,-15,-10+bob,11,4,bark);box(c,4,-10+bob,11,4,bark);
    // Keep the straight Titan stack counter visible over the transformed form.
    c.strokeStyle='#8c5a40';c.globalAlpha=.72;c.lineWidth=1;
    c.beginPath();c.moveTo(-18,-91);c.lineTo(18,-91);c.stroke();c.globalAlpha=1;
    for(let i=0;i<10;i++)dot(c,-18+i*4,-91,i<primalTitanStacks?'#f0c298':'#694a3b',i<primalTitanStacks?2:1.25);
    c.restore();
  }
  function groundSprite(c,x,y,kind,scale=1,gear=state.gear,t=sceneTick,swing=0,doubleShot=false){
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
    const walking=Math.sin(t*7)*1.5;const head=gear.Head, chest=gear.Chest, hands=gear.Hands, boots=gear.Boots, weapon=gear.Weapon;
    if(kind==='hero'){
      const secretClass=SECRET_CLASS_IDS.includes(state.class)?state.class:null;
      if(secretClass===PHOENIX_CLASS_ID){
        paintPhoenixHeroForm(c,t,swing,walking);
        c.restore();
        return;
      }
      if(secretClass===GRIM_REAPER_CLASS_ID){
        if(reaperTenthReady())paintGrimReaperTenthForm(c,t,swing,walking);
        else if(reaperNinthReady())paintGrimReaperNinthForm(c,t,swing,walking);
        else if(reaperEighthReady())paintGrimReaperEighthForm(c,t,swing,walking);
        else if(reaperCrownedReady())paintGrimReaperSeventhForm(c,t,swing,walking);
        else if(reaperPerfectedReady())paintGrimReaperSixthForm(c,t,swing,walking);
        else if(reaperMasteredReady())paintGrimReaperFifthForm(c,t,swing,walking);
        else if(reaperTranscendedReady())paintGrimReaperFourthForm(c,t,swing,walking);
        else if(reaperAscensionReady())paintGrimReaperAscendedForm(c,t,swing,walking);
        else if(reaperEvolutionReady())paintGrimReaperEvolvedForm(c,t,swing,walking);
        else paintGrimReaperHeroForm(c,t,swing,walking);
        c.restore();
        return;
      }
      if(secretClass==='demonicmushroom'&&demonHellForm){
        // Awakened Crimson Hunger: pure demonic silhouette — no weapon or gear cosmetics.
        paintDemonicHeroForm(c,t,swing,walking);
        c.restore();
        return;
      }
      if(state.class==='berserker'&&berserkerTransformed){
        paintBerserkerHeroForm(c,t,swing,walking);
        c.restore();
        return;
      }
      if(state.class==='primaltitan'&&primalTitanTransformed){
        paintPrimalTitanHeroForm(c,t,swing,walking);
        c.restore();
        return;
      }
      const weaponRoot=classes[state.class]?.root||state.class;
      const skinCostumes={classic:{cap:'#be674e',shade:'#75413a',body:'#d6c49a',bodyShade:'#7b765c',boot:'#554437',glove:'#ae8351',trim:'#d4bd79'},ember:{cap:'#c45f45',shade:'#71392f',body:'#6f4a45',bodyShade:'#403130',boot:'#3a2927',glove:'#b55c43',trim:'#e8a06c'},moss:{cap:'#66884c',shade:'#3e5a35',body:'#75864f',bodyShade:'#46533a',boot:'#3d4a32',glove:'#73834b',trim:'#b5c76b'},frost:{cap:'#6e91a5',shade:'#405e70',body:'#9ebec4',bodyShade:'#58717a',boot:'#455761',glove:'#91abb2',trim:'#d2edf0'},void:{cap:'#685179',shade:'#3e3151',body:'#51475d',bodyShade:'#302d39',boot:'#292832',glove:'#755d77',trim:'#c6a0d4'},royal:{cap:'#b79543',shade:'#67552f',body:'#7b7048',bodyShade:'#494633',boot:'#554437',glove:'#9d8141',trim:'#f0d789'}};
      const secretCostumes={godmushroom:{cap:'#fff0c4',shade:'#d7a94e',body:'#f2e7c5',bodyShade:'#b9a36b',boot:'#8a6d3e',glove:'#f7e8b0',trim:'#ffd66e'},demonicmushroom:{cap:'#8f2f2f',shade:'#421c22',body:'#5d2428',bodyShade:'#34151b',boot:'#231417',glove:'#b74438',trim:'#ff8c5a'},voidmushroom:{cap:'#2d2348',shade:'#171426',body:'#3f3459',bodyShade:'#241d35',boot:'#17131f',glove:'#6f5897',trim:'#b897ff'},cosmicmushroom:{cap:'#2f4f8f',shade:'#1e2a58',body:'#4d5fa0',bodyShade:'#2b3266',boot:'#1e2545',glove:'#7d8fe0',trim:'#9fe4ff'}};
      const classCostume={warrior:{cap:'#9c493e',shade:'#552e2c',body:'#768895',bodyShade:'#394851',boot:'#393b3b',glove:'#a7654f',trim:'#e0b86a'},mage:{cap:'#64528c',shade:'#392f5b',body:'#536b91',bodyShade:'#303950',boot:'#343448',glove:'#8976b1',trim:'#d4c0ed'},archer:{cap:'#587748',shade:'#344a32',body:'#74824c',bodyShade:'#424d32',boot:'#3a4430',glove:'#8a7046',trim:'#d4c77c'},assassin:{cap:'#4c4058',shade:'#292733',body:'#51475d',bodyShade:'#302d39',boot:'#292832',glove:'#755d77',trim:'#bc8ac5'}}[weaponRoot];
      const costume=secretCostumes[secretClass]||skinCostumes[state.equippedSkin]||classCostume||{cap:'#be674e',shade:'#75413a',body:'#d6c49a',bodyShade:'#7b765c',boot:'#554437',glove:'#ae8351',trim:'#d4bd79'};
      const cap=secretClass?costume.cap:(head?.cap||costume.cap), capShade=secretClass?costume.shade:(head?'#6a4535':costume.shade), body=chest?.armor||costume.body, bodyShade=chest?'#514c3b':costume.bodyShade, boot=boots?.armor||costume.boot, glove=hands?.armor||costume.glove;
      // Character presence grows with each class milestone.
      const milestoneTier=state.advances[1000]?7:state.advances[500]?6:state.advances[200]?5:state.advances[100]?4:state.advances[60]?3:state.advances[40]?2:state.advances[20]?1:0;
      const secretAuras={godmushroom:['#ffe9a1','#e7b85e'],demonicmushroom:['#ff8263','#7c2b2b'],voidmushroom:['#c69dff','#4e3278'],cosmicmushroom:['#9fd9ff','#6e78d6']};
      const auraColors=secretAuras[secretClass]||{warrior:['#e9bd69','#a95f3f'],mage:['#d4c0ed','#9e82cf'],archer:['#d4c77c','#78945c'],assassin:['#bc8ac5','#72577d']}[weaponRoot]||['#d4bd79','#9a7951'];
      // Secret class back adornments: wings, tendrils, or a starry mantle.
      if(secretClass==='godmushroom'){
        c.globalAlpha=.95;box(c,-25,-43,10,8,'#fff3ce');box(c,-31,-49,13,8,'#ffe5a0');box(c,-28,-56,9,8,'#fff8e3');box(c,15,-43,10,8,'#fff3ce');box(c,18,-49,13,8,'#ffe5a0');box(c,19,-56,9,8,'#fff8e3');
        c.globalAlpha=.55;box(c,-35,-37,9,5,'#ffe9b5');box(c,26,-37,9,5,'#ffe9b5');c.globalAlpha=1;
      }else if(secretClass==='demonicmushroom'){
        box(c,-25,-42,10,6,'#5a1e25');box(c,-32,-49,12,7,'#7a2630');box(c,-34,-38,14,5,'#3a161c');box(c,15,-42,10,6,'#5a1e25');box(c,20,-49,12,7,'#7a2630');box(c,20,-38,14,5,'#3a161c');
        box(c,-29,-35,8,10,'#34151b');box(c,21,-35,8,10,'#34151b');
      }else if(secretClass==='voidmushroom'){
        c.globalAlpha=.8;box(c,-21,-38,5,20,'#1b1730');box(c,-26,-22,6,12,'#2c2148');box(c,-29,-11,5,9,'#46356b');box(c,16,-38,5,20,'#1b1730');box(c,20,-22,6,12,'#2c2148');box(c,24,-11,5,9,'#46356b');c.globalAlpha=1;
      }else if(secretClass==='cosmicmushroom'){
        c.globalAlpha=.82;box(c,-20,-46,40,36,'#1c2652');box(c,-16,-42,32,34,'#2d3d7a');c.globalAlpha=1;
        for(let i=0;i<8;i++){const sx=-15+((i*13)%31),sy=-40+((i*17)%27);dot(c,sx,sy,i%3===0?'#9fe4ff':'#f5e6a6',1+(i%2))}
      }
      // cast shadow
      box(c,-20,1,39,4,'#10180f99');
      // stride and boots
      box(c,-13+walking,-10,10,9,boot);box(c,3-walking,-10,10,9,boot);box(c,-15+walking,-3,13,3,'#211d19');box(c,2-walking,-3,13,3,'#211d19');box(c,-12+walking,-10,7,2,boots?'#d4b77c':'#897057');box(c,4-walking,-10,7,2,boots?'#d4b77c':'#897057');
      // stalk body, layered tunic and armor
      box(c,-12,-35,24,27,bodyShade);box(c,-10,-34,20,24,body);box(c,-8,-31,5,16,chest?.trim||'#99885f');box(c,4,-32,7,17,bodyShade);box(c,-10,-14,20,4,bodyShade);
      if(chest){box(c,-12,-34,5,12,chest.trim||'#c39a62');box(c,7,-34,5,12,chest.trim||'#c39a62');box(c,-2,-28,5,4,'#d7c68c');}else{box(c,-8,-28,3,3,'#c7af79');box(c,4,-24,3,3,'#b49767')}
      // Milestone armor escalates in size and menace.
      if(milestoneTier>=1){
        box(c,-19,-37,7,12,bodyShade);box(c,12,-37,7,12,bodyShade);
        box(c,-19-milestoneTier,-40,9,5,chest?.trim||costume.trim);
        box(c,10+milestoneTier,-40,9,5,chest?.trim||costume.trim);
      }
      if(milestoneTier>=2){
        box(c,-24,-44,9,8,bodyShade);box(c,15,-44,9,8,bodyShade);
        box(c,-22,-47,5,5,costume.trim);box(c,17,-47,5,5,costume.trim);
      }
      if(milestoneTier>=3){
        box(c,-27,-52,6,13,bodyShade);box(c,21,-52,6,13,bodyShade);
        box(c,-27,-55,8,5,auraColors[0]);box(c,19,-55,8,5,auraColors[0]);
        c.strokeStyle=auraColors[0];c.globalAlpha=.65;c.lineWidth=1;
        c.beginPath();c.moveTo(-20,-68);c.lineTo(-28,-79);c.lineTo(-31,-91);c.moveTo(20,-68);c.lineTo(28,-79);c.lineTo(31,-91);c.stroke();c.globalAlpha=1;
      }
      // arms and articulated cuffs (Void Mushroom gets animated dual-dagger arms below)
      if(secretClass!=='voidmushroom'){
        box(c,-18,-32,7,17,bodyShade);box(c,-20,-16,9,7,glove);box(c,12,-32,7,16,body);box(c,13,-17,9,8,glove);box(c,-19,-16,7,2,hands?.trim||'#d0ad67');box(c,14,-17,7,2,hands?.trim||'#d0ad67');
      }
      // neck + mushroom cap silhouette
      box(c,-5,-42,10,10,'#d3c09a');box(c,-10,-52,20,14,'#dbcba6');box(c,-15,-62,30,13,capShade);box(c,-12,-67,24,7,cap);box(c,-7,-70,14,4,cap);box(c,-20,-61,7,5,capShade);box(c,13,-61,7,5,capShade);box(c,-12,-57,24,4,head?.trim||'#e4bd70');
      // spots / face
      dot(c,-6,-64,head?.trim||'#e8cf8e',3);dot(c,7,-62,head?.trim||'#e8cf8e',2);dot(c,-2,-59,'#eee0bd',2);box(c,-5,-48,3,3,'#282b22');box(c,4,-48,3,3,'#282b22');box(c,-1,-43,4,2,'#94765d');
      // Headwear tells and branch-specific intimidation.
      if(head){box(c,-2,-76,4,7,head.trim||'#e8d095');box(c,-1,-80,2,5,head.trim||'#e8d095');}
      if(milestoneTier>=1){
        if(weaponRoot==='warrior'){
          box(c,-18,-69,7,4,costume.trim);box(c,11,-69,7,4,costume.trim);box(c,-22,-74,5,3,costume.trim);box(c,17,-74,5,3,costume.trim);
        }else if(weaponRoot==='mage'){
          box(c,-12,-74,24,4,auraColors[0]);dot(c,-15,-70,auraColors[0],3);dot(c,15,-70,auraColors[0],3);
        }else if(weaponRoot==='archer'){
          box(c,-17,-72,34,3,costume.trim);box(c,-20,-75,6,5,costume.trim);box(c,14,-75,6,5,costume.trim);
        }else{
          box(c,-16,-69,5,9,capShade);box(c,11,-69,5,9,capShade);box(c,-19,-75,8,4,costume.trim);box(c,11,-75,8,4,costume.trim);
        }
      }
      if(milestoneTier>=2){
        box(c,-5,-84,10,12,costume.trim);
        box(c,-8,-87,16,4,costume.trim);
        dot(c,-2,-81,auraColors[0],3);dot(c,5,-81,auraColors[0],3);
      }
      if(milestoneTier>=3){
        box(c,-10,-92,20,5,auraColors[0]);box(c,-6,-99,12,8,auraColors[0]);
        box(c,-11,-101,4,10,auraColors[0]);box(c,7,-101,4,10,auraColors[0]);box(c,-2,-105,4,11,auraColors[0]);
        dot(c,-3,-72,auraColors[0],2);dot(c,7,-69,auraColors[0],2);
      }
      // Iron Resolve: a resolute shield crest at the very top of the Warrior's head.
      if(!secretClass&&state.class==='primaltitan'&&primalTitanStacks>0){
        const titanPulse=.5+.5*Math.sin(t*5);
        c.save();
        c.globalAlpha=.25+.12*titanPulse;
        c.strokeStyle=primalTitanTransformed?'#d1dfbd':'#aabd91';
        c.lineWidth=1.2;
        c.beginPath();c.moveTo(-18,-113);c.lineTo(18,-113);c.stroke();
        c.restore();
        for(let i=0;i<10;i++){
          const stackX=-18+i*4;
          const stackY=-113;
          dot(c,stackX,stackY,i<primalTitanStacks?(primalTitanTransformed?'#dce9b6':'#b7ca93'):'#52644c',i<primalTitanStacks?2:1.25);
        }
      }
      if(!secretClass&&state.class==='warrior'&&warriorShieldStacks>0){
        const resolvePulse=.5+.5*Math.sin(t*5);
        c.save();
        c.globalAlpha=.25+resolvePulse*.15;
        c.fillStyle='#b9dfd2';
        c.beginPath();c.arc(0,-96,12,0,Math.PI*2);c.fill();
        c.restore();
        c.save();
        c.strokeStyle='#c8ede1';c.lineWidth=1.5;c.globalAlpha=.82;
        c.beginPath();
        c.moveTo(-9,-96);c.lineTo(-9,-104);c.quadraticCurveTo(-4,-108,0,-112);
        c.quadraticCurveTo(4,-108,9,-104);c.lineTo(9,-96);
        c.quadraticCurveTo(0,-86, -9,-96);c.stroke();
        c.restore();
        box(c,-3,-105,6,2,'#eef4db');
        box(c,-1,-108,2,10,'#a4c9b7');
        dot(c,-6,-99,'#e9f4dc',1);dot(c,6,-99,'#e9f4dc',1);
        // Draw the actual shield-stack count around the crest, atop the head.
        for(let i=0;i<8;i++){
          const angle=-Math.PI*.82+i*(Math.PI*1.64/7);
          const stackX=Math.cos(angle)*13;
          const stackY=-99+Math.sin(angle)*8;
          dot(c,stackX,stackY,i<warriorShieldStacks?'#d9fff1':'#52665d',i<warriorShieldStacks?1.7:1);
        }
      }
      // Secret mushroom forms: each replaces the ordinary Wayfarer silhouette with a distinct calling.
      if(secretClass==='godmushroom'){
        const pulse=.75+.25*Math.sin(t*4);
        c.save();c.globalAlpha=.16*pulse;c.fillStyle='#ffe28a';c.beginPath();c.arc(0,-82,15,0,Math.PI*2);c.fill();c.restore();
        box(c,-15,-82,30,3,'#ffe28a');box(c,-11,-85,22,3,'#fff7d6');box(c,-18,-79,5,2,'#ffd66e');box(c,13,-79,5,2,'#ffd66e');
        box(c,-1,-92,2,5,'#fff7d6');box(c,-8,-89,2,3,'#ffe28a');box(c,6,-89,2,3,'#ffe28a');
        box(c,-2,-66,5,2,'#fff9e6');box(c,0,-69,2,7,'#fff9e6');
        box(c,-5,-48,3,3,'#fffae0');box(c,4,-48,3,3,'#fffae0');dot(c,-4,-47,'#b58a3c',2);dot(c,5,-47,'#b58a3c',2);
        dot(c,-27,-51,'#fff7d6',2);dot(c,25,-51,'#fff7d6',2);
      }else if(secretClass==='demonicmushroom'){
        box(c,-17,-69,5,11,'#2a1419');box(c,-21,-77,5,9,'#3a1c20');box(c,-24,-82,4,7,'#241116');
        box(c,12,-69,5,11,'#2a1419');box(c,16,-77,5,9,'#3a1c20');box(c,20,-82,4,7,'#241116');
        dot(c,-10,-65,'#ff8a5c',2);dot(c,9,-64,'#ff8a5c',2);box(c,-2,-68,4,2,'#ff6c54');
        c.globalAlpha=.28;box(c,-8,-51,9,9,'#ff5a3c');box(c,1,-51,9,9,'#ff5a3c');c.globalAlpha=1;
        box(c,-5,-48,3,3,'#ff8a5c');box(c,4,-48,3,3,'#ff8a5c');dot(c,-4,-47,'#ffe0a0',1);dot(c,5,-47,'#ffe0a0',1);
        box(c,-3,-43,2,3,'#f5e2c0');box(c,2,-43,2,3,'#f5e2c0');box(c,-13,-58,2,4,'#ff6c54');box(c,12,-60,2,3,'#ff9a5c');
      }else if(secretClass==='voidmushroom'){
        c.save();c.globalAlpha=.2+.05*Math.sin(t*4);c.fillStyle='#b98cff';c.beginPath();c.arc(0,-72,12,0,Math.PI*2);c.fill();c.restore();
        box(c,-11,-78,22,2,'#6b4aa0');box(c,-7,-82,14,2,'#3d2b66');box(c,10,-76,3,3,'#a58ce0');
        c.globalAlpha=.26;box(c,-8,-51,9,9,'#a578ff');box(c,1,-51,9,9,'#a578ff');c.globalAlpha=1;
        box(c,-5,-48,3,3,'#c7a8ff');box(c,4,-48,3,3,'#c7a8ff');dot(c,-4,-47,'#ffffff',1);dot(c,5,-47,'#ffffff',1);
        for(let i=0;i<5;i++){const ang=t*1.25+i*1.257,px=Math.cos(ang)*24,py=-39+Math.sin(ang)*29;dot(c,px-2,py-2,i%2?'#a78ce0':'#5d4794',4);dot(c,px-1,py-1,'#e2d2ff',1)}
        box(c,-2,-43,5,2,'#2b2140');
      }else if(secretClass==='cosmicmushroom'){
        paintStar(c,0,-84,8,2.6,4,-Math.PI/2+Math.sin(t*1.5)*.15,'#fff1a8');
        c.save();c.strokeStyle='#9fe4ff';c.lineWidth=1.2;c.globalAlpha=.8;c.beginPath();c.arc(0,-70,17,Math.PI*.12,Math.PI*.88);c.stroke();c.restore();
        dot(c,-8,-65,'#fff7d6',2);dot(c,8,-63,'#fff7d6',2);dot(c,0,-69,'#9fe4ff',2);
        c.save();c.globalAlpha=.55;c.strokeStyle='#bcd8ff';c.lineWidth=.7;c.beginPath();c.moveTo(-8,-65);c.lineTo(0,-69);c.lineTo(8,-63);c.stroke();c.restore();
        box(c,-5,-48,3,3,'#c9f1ff');box(c,4,-48,3,3,'#c9f1ff');dot(c,-4,-47,'#ffffff',1);dot(c,5,-47,'#ffffff',1);
        for(let i=0;i<4;i++){const ang=t*1.1+i*Math.PI/2,px=Math.cos(ang)*27,py=-52+Math.sin(ang)*25;paintStar(c,px,py,2.8,1,4,-Math.PI/2+ang,i%2?'#fff1a8':'#9fd9ff')}
      }
      // Class-specific held weapon, tinted by the equipped weapon rarity
      const blade=weapon?.blade||'#c9bd8c', grip=weapon?.trim||'#8a5c3c', gem=weapon?.trim||costume.trim;
      const weaponClass=classes[state.class]?.root||state.class;
      const isCosmicRanged=secretClass==='cosmicmushroom';
      const rangedClass=isCosmicRanged||['archer','ranger','sniper','hunter','warden','bard','sharpshooter','grandwarden'].includes(weaponClass);
      const paintArrow=(x,y)=>{box(c,x,y,14,2,blade);box(c,x+14,y-2,4,5,gem);box(c,x-3,y-2,4,3,grip);box(c,x-3,y+1,4,3,grip)};
      if(rangedClass){
        // Bow held at elbow height, with one hand gripping it and the other drawing and releasing the string.
        const pull=swing<=0?0:swing<.30?Math.min(1,swing/.28):Math.max(0,1-(swing-.30)/.08);
        const nockX=20-12*pull;
        const handX=Math.round(nockX-2);
        box(c,14,-30,7,6,body);box(c,19,-27,7,5,body);
        box(c,9,-30,6,6,bodyShade);
        box(c,Math.min(14,handX),-24,Math.max(3,Math.abs(14-handX)+2),5,bodyShade);
        if(isCosmicRanged){
          // Cosmic bow: a crescent of starlight with a nebula string, constellation studs and a star core.
          c.save();
          c.globalAlpha=.3;c.strokeStyle='#7fd8ff';c.lineWidth=2.4;
          c.beginPath();c.moveTo(21,-40);c.lineTo(nockX,-21);c.lineTo(21,-2);c.stroke();
          c.globalAlpha=.95;c.strokeStyle='#fff1a8';c.lineWidth=.9;
          c.beginPath();c.moveTo(21,-40);c.lineTo(nockX,-21);c.lineTo(21,-2);c.stroke();
          c.restore();
          if(swing<.30){
            if(doubleShot){
              paintCosmicStarArrow(c,nockX+2,-27,heroCosmicShot+2,.88,t*2);
              paintCosmicStarArrow(c,nockX+2,-17,heroCosmicShot,.88,-t*2);
            }else paintCosmicStarArrow(c,nockX+2,-22,heroCosmicShot,.95,t*2);
          }
          c.save();
          c.lineCap='round';
          c.globalAlpha=.25;c.strokeStyle='#8fd0ff';c.lineWidth=7.5;
          c.beginPath();c.moveTo(21,-41);c.quadraticCurveTo(42,-21,21,-1);c.stroke();
          c.globalAlpha=.22;c.strokeStyle='#c3a1ff';c.lineWidth=5;
          c.beginPath();c.moveTo(21,-41);c.quadraticCurveTo(42,-21,21,-1);c.stroke();
          c.globalAlpha=1;c.strokeStyle='#15214f';c.lineWidth=4.4;
          c.beginPath();c.moveTo(21,-41);c.quadraticCurveTo(42,-21,21,-1);c.stroke();
          c.strokeStyle='#63b9ff';c.lineWidth=2.6;
          c.beginPath();c.moveTo(21,-41);c.quadraticCurveTo(42,-21,21,-1);c.stroke();
          c.strokeStyle='#dcf6ff';c.lineWidth=1;
          c.beginPath();c.moveTo(22,-39);c.quadraticCurveTo(39,-22,22,-4);c.stroke();
          c.globalAlpha=.9;c.strokeStyle='#ffe28a';c.lineWidth=.9;
          c.beginPath();c.moveTo(26,-33);c.quadraticCurveTo(35,-22,26,-11);c.stroke();
          c.restore();
          paintStar(c,21,-43,4.8,1.4,4,-Math.PI/2+Math.sin(t*3)*.2,'#fff1a8');
          paintStar(c,21,0,4.4,1.3,4,-Math.PI/2-Math.sin(t*3)*.2,'#9fe4ff');
          paintStar(c,34,-30,2.4,.8,4,t*2,'#cfefff');
          paintStar(c,35,-13,2.4,.8,4,-t*2,'#ffe7a1');
          c.save();
          c.globalAlpha=.32;c.fillStyle='#9fe4ff';c.beginPath();c.arc(32,-21,5.6,0,Math.PI*2);c.fill();
          c.globalAlpha=.85;c.strokeStyle='#ffe28a';c.lineWidth=.8;
          c.beginPath();c.ellipse(32,-21,6.8,3.1,t*.8,0,Math.PI*2);c.stroke();
          c.restore();
          dot(c,30,-23,'#26418b',4);dot(c,31,-22,'#fff1a8',2);dot(c,32,-21,'#ffffff',1);
          box(c,25,-25,5,8,'#334b92');
          box(c,24,-25,7,6,glove);
          box(c,handX,-24,6,6,glove);
          for(let i=0;i<3;i++){
            const ang=t*2+i*Math.PI*2/3,px=29+Math.cos(ang)*11,py=-21+Math.sin(ang)*15;
            paintStar(c,px,py,1.7+(i%2)*.4,.5,4,-Math.PI/2+ang,i%2?'#9fe4ff':'#fff1a8');
          }
        }else{
          c.strokeStyle=gem;c.lineWidth=.9;c.beginPath();c.moveTo(21,-37);c.lineTo(nockX,-21);c.lineTo(21,-5);c.stroke();
          if(swing<.30){if(doubleShot){paintArrow(nockX,-26);paintArrow(nockX,-18)}else paintArrow(nockX,-22)}
          c.strokeStyle=blade;c.lineWidth=2;c.beginPath();c.moveTo(21,-37);c.quadraticCurveTo(35,-21,21,-5);c.stroke();
          box(c,25,-25,5,8,grip);
          box(c,24,-25,7,6,glove);
          box(c,handX,-24,6,6,glove);
        }
      }else if(secretClass==='voidmushroom'||weaponClass==='assassin'){
        // Dual sharp curved daggers in both arms, swinging left hand then right hand.
        paintVoidMushroomArms(c,t,swing,body,bodyShade,glove,blade,grip,gem);
      }else{
        c.save();c.translate(16,-28);c.rotate(swing>0?(-1.05+Math.sin((1-swing)*Math.PI)*1.8):0);
        box(c,-1,0,7,13,body);box(c,1,9,8,7,glove);
        if(secretClass==='demonicmushroom'){
          // Demonic hell trident: a three-pronged infernal weapon.
          c.save();
          c.globalAlpha=.42;c.strokeStyle='#ff4b32';c.lineWidth=2;c.beginPath();c.arc(5,-49,22,0,Math.PI*2);c.stroke();c.globalAlpha=1;
          box(c,3,-48,5,62,'#321016'); // black-iron shaft
          box(c,2,-44,7,6,'#8f2523');box(c,1,-39,9,4,'#c43a28');
          box(c,-6,-58,23,5,'#5f171b'); // trident crown
          box(c,-8,-60,5,18,'#b52f26');box(c,-10,-74,7,16,'#e84a32');
          box(c,13,-60,5,18,'#b52f26');box(c,12,-74,7,16,'#e84a32');
          box(c,2,-64,6,24,'#c43a28');box(c,0,-84,10,18,'#ff5a38');
          c.fillStyle='#ff8a4d';c.beginPath();c.moveTo(-10,-74);c.lineTo(-11,-86);c.lineTo(-6,-78);c.closePath();c.fill();
          c.beginPath();c.moveTo(19,-74);c.lineTo(20,-86);c.lineTo(15,-78);c.closePath();c.fill();
          c.beginPath();c.moveTo(0,-84);c.lineTo(5,-96);c.lineTo(10,-84);c.closePath();c.fill();
          c.strokeStyle='#ffb06a';c.lineWidth=1;c.beginPath();c.moveTo(-7,-70);c.lineTo(-7,-62);c.moveTo(15,-70);c.lineTo(15,-62);c.moveTo(5,-82);c.lineTo(5,-68);c.stroke();
          dot(c,5,-58,'#ffe0a0',2);dot(c,-7,-66,'#ff9a5c',1);dot(c,15,-66,'#ff9a5c',1);
          c.restore();
        }else if(secretClass==='godmushroom'){
          // Radiant spore scepter: a divine mushroom crown encasing a living golden core.
          c.save();
          c.globalAlpha=.65;
          c.strokeStyle='#ffe8a1';c.lineWidth=1;
          c.beginPath();c.arc(5,-64,10,0,Math.PI*2);c.stroke();
          c.globalAlpha=1;
          box(c,3,-51,3,56,grip); // living spore staff
          box(c,1,-48,7,4,'#fff1ad');box(c,0,-42,9,3,'#d9b85d');
          box(c,-5,-62,20,5,'#fff7cf'); // mushroom cap rim
          box(c,-8,-67,26,6,'#d8b75d');
          box(c,-4,-73,18,8,'#fff0bd');box(c,-1,-78,12,7,'#fff9dc');
          box(c,-10,-64,5,4,'#e9c96f');box(c,9,-64,5,4,'#e9c96f');
          box(c,-6,-70,4,3,'#d7ad4e');box(c,7,-72,4,3,'#d7ad4e'); // golden spores
          box(c,2,-70,6,13,'#f1cf70'); // scepter stem beneath the crown
          dot(c,5,-63,'#fffbe7',3);dot(c,5,-69,'#ffe98b',2);
          c.restore();
        }else if(['mage','paladin','cleric','druid','shaman','warlock','magus','spellblade','druid','archmage'].includes(weaponClass)){
          // focused staff
          box(c,3,-52,3,57,grip);box(c,0,-58,9,9,blade);box(c,-4,-55,17,3,gem);box(c,2,-63,5,7,blade);
          box(c,-8,-60,5,5,gem);box(c,9,-60,5,5,gem);box(c,3,-68,3,5,blade);
        }else if(['assassin','rogue','shadow','ninja','stalker','blademaster','nightblade','shadowlord'].includes(weaponClass)){
          // paired daggers, one in each hand
          c.save();c.translate(-36,-1);c.rotate(.12);
          box(c,0,-14,3,19,grip);box(c,-3,-30,9,17,blade);box(c,-6,-13,15,3,gem);c.restore();
          c.save();c.translate(0,-1);c.rotate(-.12);
          box(c,0,-14,3,19,grip);box(c,-3,-30,9,17,blade);box(c,-6,-13,15,3,gem);c.restore();
        }else{
          // sword for warrior and other frontline classes
          box(c,3,-14,3,20,grip);box(c,0,-31,9,18,blade);box(c,3,-37,3,7,'#eee1bc');box(c,-3,-12,14,3,gem);box(c,3,5,3,9,grip);box(c,2,12,5,3,'#d1b875');
        }
        c.restore();
      }
      if(rangedClass&&swing>=.30){
        const launch=Math.max(0,Math.min(1,(swing-.30)/.55));
        if(launch<1){
          const arrowX=25+launch*135;
          if(isCosmicRanged){
            const paintCosmicFlight=(x,y,variant)=>{
              c.save();
              for(let i=0;i<6;i++){
                const tw=.55+.45*Math.sin(t*14+i*1.3+variant);
                c.globalAlpha=.38*tw*(1-i*.12);
                dot(c,x-5-i*5.6,y-1+Math.sin(t*9+i*1.4+variant)*1.8,['#9fe4ff','#fff1a8','#c8a5ff'][i%3],Math.max(1,3-i*.35));
              }
              c.globalAlpha=.18;box(c,x-27,y,25,1,'#9fd9ff');
              c.restore();
              paintCosmicStarArrow(c,x,y,variant,1,t*4);
            };
            paintCosmicFlight(arrowX,-22,heroCosmicShot);
            if(doubleShot){
              paintCosmicFlight(arrowX,-27,heroCosmicShot+2);
              paintCosmicFlight(Math.max(25,arrowX-9),-17,heroCosmicShot+4);
            }
          }else{
            const paintFlight=(x,y)=>{
              c.globalAlpha=.35;box(c,x-17,y+1,14,1,blade);
              c.globalAlpha=.16;box(c,x-27,y+1,8,1,gem);
              c.globalAlpha=1;
              paintArrow(x,y);
            };
            paintFlight(arrowX,-22);
            if(doubleShot){
              paintFlight(arrowX,-26);
              paintFlight(Math.max(25,arrowX-8),-18);
            }
          }
        }
      }
    } else {
      // Ground shadow beneath the pixel sprite.
      box(c,-19,1,38,4,'#10180f99');
      drawEnemyPixelSprite(c,kind,gear||enemy.gear,enemy,swing);
    }
    c.restore();
  }
  function drawCosmicBackground(c,w,h,t,pal){
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#04020f');g.addColorStop(.46,pal.mid);g.addColorStop(.80,'#15103f');g.addColorStop(1,'#08061d');
    c.fillStyle=g;c.fillRect(0,0,w,h);

    // Drifting nebula clouds.
    c.save();
    for(let i=0;i<5;i++){
      const x=((i*113+t*(4+i%2))%(w+150))-70,y=38+(i*37%112);
      const neb=c.createRadialGradient(x,y,4,x,y,46+(i%3)*12);
      neb.addColorStop(0,i%2?'rgba(128,94,255,0.26)':'rgba(84,176,255,0.22)');
      neb.addColorStop(.55,i%2?'rgba(198,92,255,0.11)':'rgba(103,238,255,0.08)');
      neb.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=neb;c.fillRect(x-72,y-72,144,144);
    }
    c.restore();

    // Spiral galaxy with a luminous core and pixel-arm stars.
    const gx=205,gy=58;
    c.save();
    c.translate(gx,gy);c.rotate(-.34);
    const core=c.createRadialGradient(0,0,2,0,0,60);
    core.addColorStop(0,'rgba(255,247,214,0.88)');core.addColorStop(.24,'rgba(255,199,240,0.44)');
    core.addColorStop(.55,'rgba(129,104,255,0.21)');core.addColorStop(1,'rgba(20,12,60,0)');
    c.fillStyle=core;c.beginPath();c.ellipse(0,0,80,40,0,0,Math.PI*2);c.fill();
    for(let arm=0;arm<2;arm++){
      for(let i=0;i<54;i++){
        const r=5+i*1.45,a=(arm?Math.PI:0)+i*.205+t*(.10+i*.0012);
        const x=Math.cos(a)*r*1.28,y=Math.sin(a)*r*.56;
        const size=i<8?3:i<24?2:1;
        c.globalAlpha=Math.max(.06,.78-i*.013);
        c.fillStyle=i<9?'#fff6d4':i<24?(arm?'#ff9fe6':'#9fd8ff'):(arm?'#b79cff':'#6d9cff');
        c.fillRect(Math.round(x),Math.round(y),size,size);
      }
    }
    c.globalAlpha=.85;c.fillStyle='#fff9e8';c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.fill();
    c.globalAlpha=.48;c.fillStyle='#ffd6f4';c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();
    c.restore();

    // Ringed alien planet in the distance.
    c.save();
    c.translate(344,42);
    c.globalAlpha=.9;
    c.strokeStyle='rgba(150,196,255,0.42)';c.lineWidth=2.4;
    c.beginPath();c.ellipse(0,2,22,6,-.35,0,Math.PI*2);c.stroke();
    c.fillStyle='#37518f';c.beginPath();c.arc(0,0,11,0,Math.PI*2);c.fill();
    c.fillStyle='#547bc4';c.beginPath();c.arc(-2.5,-2.5,8,0,Math.PI*2);c.fill();
    c.globalAlpha=.55;c.fillStyle='#9fd8ff';c.beginPath();c.arc(-4.5,-4.5,3.5,0,Math.PI*2);c.fill();
    c.globalAlpha=.72;c.strokeStyle='rgba(208,228,255,0.62)';c.lineWidth=2;
    c.beginPath();c.ellipse(0,2,22,6,-.35,0,Math.PI);c.stroke();
    c.restore();

    // Layered starfield with twinkle and four-point glints.
    for(let i=0;i<96;i++){
      const sx=(i*97+13)%w,sy=(i*53+7)%158;
      const tw=.35+.65*Math.abs(Math.sin(t*(.7+(i%5)*.17)+i*1.31));
      const size=i%17===0?3:i%7===0?2:1;
      c.globalAlpha=tw*(size===1?.55:.9);
      c.fillStyle=i%9===0?'#ffd6f4':i%11===0?'#a8efff':i%13===0?'#ffe9a8':'#ffffff';
      c.fillRect(sx,sy,size,size);
      if(i%17===0){c.globalAlpha=tw*.32;c.fillRect(sx-3,sy+1,3,1);c.fillRect(sx+size,sy+1,3,1);c.fillRect(sx+1,sy-3,1,3);c.fillRect(sx+1,sy+size,1,3);}
    }

    // Occasional shooting stars.
    for(let i=0;i<3;i++){
      const cycle=(t*.11+i*.37)%1;
      if(cycle<.82)continue;
      const p=(cycle-.82)/.18;
      const sx=55+i*108+p*124,sy=18+i*23+p*34;
      c.globalAlpha=(1-p)*.85;
      c.strokeStyle='#cfe8ff';c.lineWidth=1.6;
      c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-18,sy-8);c.stroke();
      c.fillStyle='#ffffff';c.fillRect(sx-1,sy-1,2,2);
    }

    // Cosmic horizon and star-dusted platform.
    const floor=c.createLinearGradient(0,156,0,h);
    floor.addColorStop(0,'rgba(27,20,72,0)');floor.addColorStop(.35,'rgba(22,15,62,0.88)');floor.addColorStop(1,'#070516');
    c.fillStyle=floor;c.fillRect(0,156,w,h-156);
    c.globalAlpha=.75;box(c,0,166,w,2,'#6d5cff');box(c,0,168,w,1,'#9fe4ff55');
    for(let i=0;i<26;i++){
      const x=(i*37-(t*10)%37+w)%w,y=172+(i*17%30);
      c.globalAlpha=.35+.25*Math.sin(t*2+i);
      box(c,x,y,1+(i%3),1,i%4===0?'#9fe4ff':i%4===1?'#ffd6f4':'#8f86ff');
    }
    c.globalAlpha=.2;c.strokeStyle='#8f7dff';c.lineWidth=1;
    c.beginPath();c.ellipse(210,186,150,16,0,0,Math.PI*2);c.stroke();
    c.globalAlpha=1;
  }
  function drawBackground(c,w,h,t,map){
    const cosmic=state.wave>=COSMIC_WAVE;
    const doom=state.wave>=1000&&!cosmic;
    if(cosmic){drawCosmicBackground(c,w,h,t,cosmicPalette);return}
    const pal=doom?doomPalette:palettes[map];
    c.clearRect(0,0,w,h);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,pal.sky);g.addColorStop(.64,pal.mid);g.addColorStop(1,pal.ground);c.fillStyle=g;c.fillRect(0,0,w,h);
    // halo / moon
    c.globalAlpha=.7;box(c,310,24,46,46,pal.glow);box(c,318,16,30,8,pal.glow);box(c,306,32,8,28,pal.glow);c.globalAlpha=.13;box(c,294,8,78,78,pal.glow);c.globalAlpha=1;
    // distant canopy silhouettes
    for(let i=0;i<15;i++){let x=i*31-12+Math.sin(t*.12+i)*2,height=45+(i*29%55);box(c,x,96-height,20,height+48,pal.far);box(c,x-7,112-height,34,18,pal.far);box(c,x-4,125-height,27,15,pal.mid)}
    // luminous trunks and leafy clumps
    for(let i=0;i<8;i++){let x=i*59-22+Math.sin(t*.15+i)*2, y=84+(i%3)*13;box(c,x,y,9,117,pal.far);box(c,x+2,y,3,96,pal.accent+'44');box(c,x-11,y+20,29,11,pal.far);box(c,x-15,y+5,35,11,pal.mid)}
    // ground layers
    box(c,0,167,w,43,pal.ground);box(c,0,165,w,4,pal.accent+'66');for(let i=0;i<30;i++){let x=(i*37-(t*8)%37+w)%w, y=173+(i*17%32);box(c,x,y,2+(i%4),1,pal.accent+'88');if(i%4===0)box(c,x+4,y-4,2,4,pal.accent)}
    // root arcs and grass silhouettes
    for(let i=0;i<6;i++){let x=i*81-25;box(c,x,175,3,16,pal.far);box(c,x-7,184,15,3,pal.far);box(c,x+3,180,11,3,pal.far)}
    // layers of drifting atmosphere
    c.globalAlpha=.14;for(let i=0;i<5;i++){let x=((i*105+t*9)%(w+110))-55;box(c,x,112+i*7,95,11,pal.fog)}c.globalAlpha=1;
    // tiny spores and motes
    for(let i=0;i<18;i++){let x=(i*67+t*(2+i%3)*.65)%w,y=38+(i*41%117)+Math.sin(t*.8+i)*5;box(c,x,y,i%5===0?2:1,i%5===0?2:1,i%3===0?pal.glow:'#becb93')}
    if(doom){for(let i=0;i<18;i++){let x=(i*43+t*15)%w,y=(i*31+t*9)%155;box(c,x,y,2+(i%3),2,'#ff4a32')}c.globalAlpha=.2;for(let i=0;i<4;i++){let x=(i*119+t*7)%w;box(c,x,149,13,3,'#ff5338')}c.globalAlpha=1}else{if(map===1){for(let i=0;i<11;i++){let x=(i*43+t*18)%w,y=(i*31+t*12)%150;box(c,x,y,2,2,'#e49a5e')}}if(map===2){for(let i=0;i<20;i++){let x=(i*53+t*5)%w,y=(i*37+t*8)%175;box(c,x,y,2,2,'#d7e5df')}}}
  }
  function drawWeatherEffect(c,enemyX){if(!weatherEffect)return;const remaining=weatherEffect.life/weatherEffect.duration,progress=1-remaining;const g=c;
    if(weatherEffect.kind==='Lightning'){g.globalAlpha=Math.sin(progress*Math.PI)*.95;g.strokeStyle='#fff7a8';g.lineWidth=2;g.beginPath();g.moveTo(enemyX-12,0);g.lineTo(enemyX-5,38);g.lineTo(enemyX+7,72);g.lineTo(enemyX-2,112);g.lineTo(enemyX+8,177);g.stroke();g.strokeStyle='#a9b7ff';g.lineWidth=.7;g.strokeRect(enemyX-24,155,48,18);g.globalAlpha=1}
    else if(weatherEffect.kind==='Heavy Rain'){g.strokeStyle='#8fcbe2';g.lineWidth=1;g.globalAlpha=.7;for(let i=0;i<18;i++){let x=((i*31+sceneTick*85)%330)-15,y=(i*29+sceneTick*150)%205;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+10);g.stroke()}g.globalAlpha=1}
    else if(weatherEffect.kind==='Sun Ray'){let beam=g.createLinearGradient(enemyX,0,enemyX,178);beam.addColorStop(0,'#fff1a4');beam.addColorStop(1,'#e9a95f55');g.globalAlpha=.75*Math.sin(progress*Math.PI);g.fillStyle=beam;g.beginPath();g.moveTo(enemyX-28,0);g.lineTo(enemyX+28,0);g.lineTo(enemyX+11,177);g.lineTo(enemyX-11,177);g.fill();g.globalAlpha=1}
    else if(weatherEffect.kind==='Meteor Shower'){for(let i=0;i<5;i++){let age=(progress+i*.12)%1,x=enemyX-50+i*28+age*18,y=age*145-20;g.globalAlpha=1-age*.35;g.fillStyle='#ed9b5a';g.beginPath();g.arc(x,y,4-age*.5,0,Math.PI*2);g.fill();g.strokeStyle='#f3cf7a';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x-13,y-18);g.stroke()}g.fillStyle='#d88958';g.globalAlpha=.45*Math.sin(progress*Math.PI);g.fillRect(enemyX-55,171,110,8);g.globalAlpha=1}
  }
  function drawArcaneMarks(c,x,y,count){
    const spacing=7,startX=x-(5-1)*spacing/2;
    c.save();c.textAlign='center';c.font='bold 6px monospace';c.fillStyle='#dfc8ff';c.fillText(`ARCANE ${count}/5`,x,y-8);
    for(let i=0;i<5;i++){
      const px=startX+i*spacing,filled=i<count;
      if(filled){
        c.globalAlpha=.28;c.fillStyle='#9b6cff';c.beginPath();c.arc(px,y,4.5,0,Math.PI*2);c.fill();c.globalAlpha=1;
        c.fillStyle=i===4?'#ffd0f4':'#b591ff';
        c.beginPath();c.moveTo(px,y-4);c.lineTo(px+3,y);c.lineTo(px,y+4);c.lineTo(px-3,y);c.closePath();c.fill();
        box(c,px-1,y-1,2,2,'#fff4ff');
      }else{
        c.strokeStyle='#584a78';c.lineWidth=1;
        c.beginPath();c.moveTo(px,y-4);c.lineTo(px+3,y);c.lineTo(px,y+4);c.lineTo(px-3,y);c.closePath();c.stroke();
      }
    }
    c.restore();
  }
  function drawArcaneBurst(c,enemyX){
    if(arcaneBurstAnim<=0)return;
    const duration=.65,progress=Math.max(0,Math.min(1,1-arcaneBurstAnim/duration)),fade=Math.sin(progress*Math.PI);
    const cy=132,reach=10+progress*46;
    c.save();
    c.globalAlpha=fade*.78;c.fillStyle='#7550cf';
    c.beginPath();c.moveTo(enemyX-10,cy);c.lineTo(enemyX+reach,cy-34);c.lineTo(enemyX+reach,cy+34);c.closePath();c.fill();
    c.globalAlpha=fade;c.fillStyle='#dcb8ff';
    c.beginPath();c.moveTo(enemyX-4,cy);c.lineTo(enemyX+reach*.78,cy-19);c.lineTo(enemyX+reach*.78,cy+19);c.closePath();c.fill();
    c.fillStyle='#fff3ff';
    c.beginPath();c.moveTo(enemyX,cy);c.lineTo(enemyX+reach*.5,cy-8);c.lineTo(enemyX+reach*.5,cy+8);c.closePath();c.fill();
    c.strokeStyle='#ff9ce6';c.lineWidth=2;c.globalAlpha=fade;
    c.beginPath();c.arc(enemyX,cy,8+progress*27,-1.05,1.05);c.stroke();
    c.strokeStyle='#a77dff';c.lineWidth=1.5;
    c.beginPath();c.arc(enemyX,cy,12+progress*20,Math.PI-1.05,Math.PI+1.05);c.stroke();
    for(let i=0;i<6;i++){
      const ang=-1+ i*.4, dist=14+progress*36;
      c.globalAlpha=fade*(1-progress*.5);box(c,enemyX+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,2,2,i%2?'#ffd0f4':'#b591ff');
    }
    c.restore();
  }
  function drawTrueSightWeakPoint(c,enemyX){
    if(trueSightTimer<=0||fatalGazeAnim>0)return;
    const cx=enemyX,cy=132,pulse=.7+.3*Math.sin(sceneTick*8);
    c.save();
    c.globalAlpha=pulse;c.strokeStyle='#ffe6a6';c.lineWidth=1;
    c.beginPath();c.moveTo(cx,cy-6);c.lineTo(cx+8,cy);c.lineTo(cx,cy+6);c.lineTo(cx-8,cy);c.closePath();c.stroke();
    box(c,cx-1,cy-1,2,2,'#fff6d6');
    c.globalAlpha=pulse*.85;box(c,cx-13,cy,5,1,'#a9e6f5');box(c,cx+9,cy,5,1,'#a9e6f5');
    c.restore();
  }
  function drawTrueSightMark(c,x,y,hits){
    c.save();
    const pulse=.78+.22*Math.sin(sceneTick*7);
    c.textAlign='center';c.font='bold 6px monospace';c.fillStyle='#ffe9af';c.globalAlpha=pulse;
    c.fillText(`TRUE SIGHT ${hits}/3`,x,y-11);
    c.strokeStyle='#ffe1a0';c.lineWidth=1.2;
    c.beginPath();c.moveTo(x-8,y);c.quadraticCurveTo(x,y-7,x+8,y);c.quadraticCurveTo(x,y+7,x-8,y);c.stroke();
    c.fillStyle='#ffd36a';c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fill();
    c.fillStyle='#fffaf0';c.beginPath();c.arc(x,y,1,0,Math.PI*2);c.fill();
    c.restore();
  }
  function drawBurnMark(c,x,y){
    c.save();
    const pulse=.78+.22*Math.sin(sceneTick*8),flicker=Math.sin(sceneTick*12)>0?1:0;
    c.textAlign='center';c.font='bold 6px monospace';c.fillStyle='#ffb066';c.globalAlpha=pulse;
    c.fillText(`BURN ${Math.max(1,Math.ceil(meteorBurn))}s`,x,y-11);
    c.globalAlpha=.24*pulse;c.fillStyle='#ff7a3d';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();
    c.globalAlpha=1;
    box(c,x-3,y+1,6,5,'#c24725');
    box(c,x-2,y-2,4,7,'#f07f3c');
    box(c,x-1,y-4-flicker,2,5,'#ffb04a');
    box(c,x-1,y+2,2,3,'#ffe39a');
    box(c,x-6,y-1,2,2,'#f07f3c');box(c,x+4,y-2,2,2,'#ffb04a');
    c.restore();
  }
  function drawPoisonEffect(c,x,y,enemyScale){
    if(poisonStacks<=0||!enemy.alive)return;
    c.save();
    const cy=177-42*enemyScale;
    const pulse=.72+.28*Math.sin(sceneTick*7+poisonStacks);
    c.globalAlpha=.10+.035*poisonStacks*pulse;
    c.fillStyle='#74d65d';
    c.beginPath();c.ellipse(x,cy,21*enemyScale,31*enemyScale,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.30+.08*poisonStacks*pulse;c.strokeStyle='#91df69';c.lineWidth=1;
    c.beginPath();c.ellipse(x,cy,18*enemyScale,29*enemyScale,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<poisonStacks;i++){
      const angle=sceneTick*(.9+i*.08)+i*Math.PI*2/poisonStacks;
      const rx=(15+i%2*5)*enemyScale,ry=(13+i%3*7)*enemyScale;
      const px=x+Math.cos(angle)*rx,py=cy+Math.sin(angle)*ry;
      c.globalAlpha=.55+.25*pulse;c.fillStyle=i%2?'#b6ed72':'#69c66a';
      c.beginPath();c.arc(px,py,i%3===0?1.8:1.25,0,Math.PI*2);c.fill();
      c.globalAlpha=.20;c.fillStyle='#5d3770';c.fillRect(px-1,py-1,2,2);
    }
    c.restore();
  }
  function drawPoisonMark(c,x,y){
    if(poisonStacks<=0)return;
    c.save();
    const pulse=.78+.22*Math.sin(sceneTick*9);
    c.textAlign='center';c.font='bold 6px monospace';c.fillStyle='#a6df72';c.globalAlpha=pulse;
    c.fillText(`POISON ${poisonStacks}/5`,x,y-11);
    c.globalAlpha=1;
    for(let i=0;i<5;i++){
      const px=x-8+i*4,filled=i<poisonStacks;
      box(c,px,y-3,3,3,filled?'#79ca61':'#293127');
      if(filled){c.globalAlpha=.42;pulse>0&&(c.fillStyle='#b6ed72',c.beginPath(),c.arc(px+1,y-4,2.4,0,Math.PI*2),c.fill());c.globalAlpha=1}
    }
    c.restore();
  }
  function drawStunMark(c,x,y){
    c.save();
    const pulse=.78+.22*Math.sin(sceneTick*10);
    c.textAlign='center';c.font='bold 6px monospace';c.fillStyle='#bfe9ff';c.globalAlpha=pulse;
    c.fillText(`STUNNED ${Math.max(1,Math.ceil(tempestStun))}s`,x,y-11);
    c.globalAlpha=.24*pulse;c.fillStyle='#8fd8ff';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();
    c.globalAlpha=1;
    box(c,x-1,y-5,2,6,'#d6f4ff');
    box(c,x+2,y-2,3,2,'#d6f4ff');box(c,x+3,y+2,2,2,'#8fd8ff');
    box(c,x-4,y-1,3,2,'#8fd8ff');box(c,x-5,y+2,2,2,'#d6f4ff');
    box(c,x-2,y+2,2,2,'#9fe4ff');box(c,x-2,y+5,2,1,'#d6f4ff');
    box(c,x+2,y+1,2,2,'#fff1a8');
    c.restore();
  }
  function paintStar(c,x,y,outer,inner,points,rotation,color){
    c.beginPath();
    for(let i=0;i<points*2;i++){
      const radius=i%2===0?outer:inner,angle=rotation+i*Math.PI/points;
      const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius;
      if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
    }
    c.closePath();c.fillStyle=color;c.fill();
  }
  function paintCosmicStarArrow(c,x,y,variant=0,size=1,rotation=0){
    const kind=((variant%5)+5)%5,spin=rotation+(kind%2?sceneTick*1.8:-sceneTick*1.8);
    c.save();
    if(kind===0){
      // Solar starburst: layered four-point sun with diagonal rays.
      c.globalAlpha=.25;c.fillStyle='#ffcf5f';c.beginPath();c.arc(x,y,8.6*size,0,Math.PI*2);c.fill();c.globalAlpha=1;
      paintStar(c,x,y,8.2*size,2.8*size,4,spin,'#ffd76e');
      paintStar(c,x,y,5.5*size,1.5*size,4,spin+Math.PI/4,'#fff3ad');
      paintStar(c,x,y,2.7*size,1*size,4,spin,'#fffdf0');
    }else if(kind===1){
      // Azure nova: classic five-point sapphire star.
      c.globalAlpha=.25;c.fillStyle='#6fd4ff';c.beginPath();c.arc(x,y,8*size,0,Math.PI*2);c.fill();c.globalAlpha=1;
      paintStar(c,x,y,7.4*size,3.1*size,5,spin,'#73cbff');
      paintStar(c,x,y,4.4*size,1.8*size,5,spin,'#dff8ff');
      paintStar(c,x,y,2.2*size,.9*size,5,spin,'#ffffff');
    }else if(kind===2){
      // Amethyst pulsar: six-point violet star with a counter-rotated core.
      c.globalAlpha=.24;c.fillStyle='#b978ff';c.beginPath();c.arc(x,y,8*size,0,Math.PI*2);c.fill();c.globalAlpha=1;
      paintStar(c,x,y,7.2*size,3*size,6,spin,'#b978ff');
      paintStar(c,x,y,4.5*size,1.8*size,6,spin+Math.PI/6,'#f2d9ff');
      paintStar(c,x,y,2.2*size,.8*size,6,spin,'#ffffff');
    }else if(kind===3){
      // Rose prism: elongated diamond star with icy facets.
      c.globalAlpha=.24;c.fillStyle='#ff9fd8';c.beginPath();c.arc(x,y,8*size,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.save();c.translate(x,y);c.rotate(spin);c.scale(.82,1.35);
      paintStar(c,0,0,6.1*size,2*size,4,0,'#ff9fd8');
      c.restore();
      c.save();c.translate(x,y);c.rotate(spin+Math.PI/4);c.scale(1.22,.72);
      paintStar(c,0,0,4.7*size,1.4*size,4,0,'#91e6ff');
      c.restore();
      paintStar(c,x,y,2.8*size,1*size,4,spin,'#fff5fb');
    }else{
      // Verdant comet: rare seven-point mint star with a golden heart.
      c.globalAlpha=.25;c.fillStyle='#7dffd2';c.beginPath();c.arc(x,y,8.2*size,0,Math.PI*2);c.fill();c.globalAlpha=1;
      paintStar(c,x,y,7.6*size,3.2*size,7,spin,'#7dffd2');
      paintStar(c,x,y,4.4*size,1.8*size,7,spin,'#dffff3');
      paintStar(c,x,y,2.4*size,.9*size,4,spin,'#fff1a8');
    }
    c.restore();
  }
  function drawAstralStars(c,enemyX){
    const stacks=activeAstralStacks();
    if(stacks<=0||!enemy.alive)return;
    const maxed=stacks>=10,pulse=.78+.22*Math.sin(sceneTick*8),cy=136,scale=enemy.boss?1.24:enemy.elite?1.08:1;
    const rx=29*scale,ry=36*scale;
    c.save();
    if(maxed){
      c.globalAlpha=.12+.07*pulse;c.fillStyle='#ffd76e';c.beginPath();c.arc(enemyX,cy,34*scale,0,Math.PI*2);c.fill();
      c.globalAlpha=.42+.18*pulse;c.strokeStyle='#f6dc8f';c.lineWidth=1.4;c.beginPath();c.arc(enemyX,cy,35*scale,0,Math.PI*2);c.stroke();
      c.globalAlpha=.25;c.strokeStyle='#ffe6a1';c.lineWidth=.8;c.beginPath();
      for(let i=0;i<stacks;i++){
        const angle=sceneTick*1.35+i*Math.PI*2/stacks,px=enemyX+Math.cos(angle)*rx,py=cy+Math.sin(angle)*ry;
        if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();c.stroke();
    }
    for(let i=0;i<stacks;i++){
      const angle=sceneTick*1.35+i*Math.PI*2/stacks;
      const px=enemyX+Math.cos(angle)*rx,py=cy+Math.sin(angle)*ry;
      const size=(maxed?4.6:3.6)+(i%2?1:0)+Math.sin(sceneTick*6+i)*.45;
      c.globalAlpha=.24+.14*pulse;c.fillStyle=maxed?'#ffd76e':'#bcd8ff';
      c.beginPath();c.arc(px,py,size*1.9,0,Math.PI*2);c.fill();
      c.globalAlpha=.96;paintStar(c,px,py,size,size*.34,4,-Math.PI/2,i%2?'#fff7d6':'#cfe4ff');
      c.globalAlpha=.7;box(c,px-1,py-size-4,2,2,maxed?'#ffe6a1':'#e7f1ff');
    }
    c.restore();
  }
  function drawAstralMark(c,x,y,count){
    c.save();
    const pulse=.82+.18*Math.sin(sceneTick*8),maxed=count>=10;
    c.textAlign='center';c.font='bold 6px monospace';c.fillStyle=maxed?'#fff1a8':'#f0d89a';c.globalAlpha=pulse;
    c.fillText(`STARFALL ${count}/10`,x,y-11);
    const spacing=4.8,startX=x-9*spacing/2;
    for(let i=0;i<10;i++){
      const px=startX+i*spacing,filled=i<count;
      if(filled){
        c.globalAlpha=.95;paintStar(c,px,y,3.1,1.1,4,-Math.PI/2,i===9?'#fff7cf':'#f5d580');
      }else{
        c.globalAlpha=.6;c.strokeStyle='#5e5a4a';c.lineWidth=.8;c.beginPath();
        c.moveTo(px,y-3);c.lineTo(px+2.2,y);c.lineTo(px,y+3);c.lineTo(px-2.2,y);c.closePath();c.stroke();
      }
    }
    c.restore();
  }
  function drawAstralStarDrop(c,enemyX){
    if(astralStarAnim<=0)return;
    const duration=.7,progress=Math.max(0,Math.min(1,1-astralStarAnim/duration)),cx=enemyX,cy=132;
    c.save();
    if(progress<.42){
      const fall=progress/.42,ease=fall*fall,sx=cx+88*(1-ease),sy=-44+(cy+44)*ease;
      c.globalAlpha=.32+.35*fall;c.strokeStyle='#ffd76e';c.lineWidth=7;c.beginPath();c.moveTo(sx+38,sy-56);c.lineTo(sx,sy);c.stroke();
      c.strokeStyle='#fff7d6';c.lineWidth=2.5;c.beginPath();c.moveTo(sx+31,sy-47);c.lineTo(sx,sy);c.stroke();
      c.globalAlpha=.32;c.fillStyle='#ffe28a';c.beginPath();c.arc(sx,sy,18+fall*14,0,Math.PI*2);c.fill();
      c.globalAlpha=1;paintStar(c,sx,sy,13+fall*7,4.5+fall*2,4,-Math.PI/2+sceneTick*5,'#ffd76e');
      paintStar(c,sx,sy,8+fall*4,2.4,4,-Math.PI/2+sceneTick*5,'#fffbe8');
    }else{
      const impact=(progress-.42)/.58,fade=Math.max(0,1-impact);
      c.globalAlpha=fade*.5;c.fillStyle='#ffe7a1';c.beginPath();c.arc(cx,cy,10+impact*46,0,Math.PI*2);c.fill();
      c.globalAlpha=fade*.85;c.strokeStyle='#ffe7a1';c.lineWidth=2;c.beginPath();c.arc(cx,cy,8+impact*35,0,Math.PI*2);c.stroke();
      c.strokeStyle='#bcd8ff';c.lineWidth=1;c.beginPath();c.arc(cx,cy,14+impact*48,0,Math.PI*2);c.stroke();
      c.globalAlpha=Math.min(1,(1-impact)*2.2);
      paintStar(c,cx,cy,31*(1-impact*.3),11,4,-Math.PI/2+progress*.9,'#ffcf5f');
      paintStar(c,cx,cy,21*(1-impact*.22),6.5,4,-Math.PI/2+progress*.9,'#fff3b0');
      paintStar(c,cx,cy,11.5,3,4,-Math.PI/2+progress*.9,'#ffffff');
      for(let i=0;i<8;i++){
        const ang=i*Math.PI/4+progress*.6,len=(i%2?14:24)+impact*18;
        c.globalAlpha=fade*.8;c.strokeStyle=i%2?'#bcd8ff':'#ffe6a1';c.lineWidth=i%2?1:1.6;
        c.beginPath();c.moveTo(cx+Math.cos(ang)*(10+impact*10),cy+Math.sin(ang)*(10+impact*10));c.lineTo(cx+Math.cos(ang)*(len+12),cy+Math.sin(ang)*(len+12));c.stroke();
      }
      for(let i=0;i<10;i++){
        const ang=i*.628+.3,dist=12+impact*44+(i%3)*5;
        c.globalAlpha=fade*(1-impact*.4);box(c,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,2,2,i%2?'#fff3b0':'#bcd8ff');
      }
    }
    c.restore();
  }
  function drawBurnAura(c,enemyX){
    if(meteorBurn<=0||!enemy.alive)return;
    c.save();
    c.globalAlpha=.16+.06*Math.sin(sceneTick*9);
    box(c,enemyX-19,171,38,5,'#e36a2f');
    const flames=[[-17,154,3,7],[-13,162,4,9],[12,158,4,8],[16,166,3,6],[0,149,4,7]];
    for(let i=0;i<flames.length;i++){
      const [ox,oy,fw,fh]=flames[i],flick=Math.sin(sceneTick*11+i*1.7);
      const x=enemyX+ox+Math.round(flick*1.5),h=fh+(flick>.2?2:0),top=oy+(fh-h);
      c.globalAlpha=.72+.18*Math.sin(sceneTick*13+i);
      box(c,x,top,fw,h,i%2?'#e36a2f':'#f08b3f');
      box(c,x+1,top+1,Math.max(1,fw-2),Math.max(2,h-3),'#ffd27a');
    }
    for(let i=0;i<6;i++){
      const life=(sceneTick*1.3+i*.37)%1,x=enemyX-16+((i*13)%33)+Math.sin(life*6+i)*3,y=163-life*40;
      c.globalAlpha=(1-life)*.85;
      box(c,x,y,2,2,i%2?'#ffd27a':'#ff9b4b');
    }
    c.restore();
  }
  function drawCosmicAura(c,enemyX,enemyScale=1){
    if(!enemy.alive||!enemy.cosmic)return;
    c.save();
    const cx=enemyX,cy=134;
    c.globalAlpha=.16+.05*Math.sin(sceneTick*2.4);
    const glow=c.createRadialGradient(cx,cy,4,cx,cy,36*enemyScale);
    glow.addColorStop(0,'rgba(159,216,255,0.8)');glow.addColorStop(.45,'rgba(118,92,255,0.45)');glow.addColorStop(1,'rgba(118,92,255,0)');
    c.fillStyle=glow;c.beginPath();c.ellipse(cx,cy,31*enemyScale,40*enemyScale,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.24+.06*Math.sin(sceneTick*2);
    c.strokeStyle='#8fd8ff';c.lineWidth=1;
    c.beginPath();c.ellipse(cx,cy+24,29*enemyScale,10*enemyScale,-.12,0,Math.PI*2);c.stroke();
    c.strokeStyle='#c6a8ff';
    c.beginPath();c.ellipse(cx,cy+18,22*enemyScale,8*enemyScale,.3,0,Math.PI*2);c.stroke();
    for(let i=0;i<7;i++){
      const a=sceneTick*(.7+i*.08)+i*Math.PI*2/7;
      const rx=(23+i%2*6)*enemyScale,ry=(9+i%3*3)*enemyScale;
      const x=cx+Math.cos(a)*rx,y=cy+24+Math.sin(a)*ry;
      c.globalAlpha=.55+.35*Math.sin(sceneTick*4+i);
      box(c,x-1,y-1,i%3===0?3:2,i%3===0?3:2,i%2?'#9fe4ff':'#ffd9f4');
    }
    c.restore();
  }
  function drawFatalGaze(c,enemyX){
    if(fatalGazeAnim<=0)return;
    const duration=.68,progress=Math.max(0,Math.min(1,1-fatalGazeAnim/duration)),fade=Math.sin(progress*Math.PI);
    const cx=enemyX,cy=132;
    const reticle=28-12*Math.min(1,progress/.3)+22*Math.max(0,progress-.3);
    c.save();
    c.globalAlpha=fade*.36;c.fillStyle='#ffe6a6';
    c.beginPath();c.moveTo(cx-2,0);c.lineTo(cx+2,0);c.lineTo(cx+11,cy);c.lineTo(cx-11,cy);c.closePath();c.fill();
    c.globalAlpha=fade*.95;c.strokeStyle='#ffe6a6';c.lineWidth=1.4;
    c.beginPath();c.arc(cx,cy,reticle,0,Math.PI*2);c.stroke();
    c.strokeStyle='#9fe4ff';c.lineWidth=1;
    c.beginPath();c.arc(cx,cy,reticle+6,-.55,.55);c.stroke();
    c.beginPath();c.arc(cx,cy,reticle+6,Math.PI-.55,Math.PI+.55);c.stroke();
    box(c,cx-reticle-5,cy,5,1,'#ffe6a6');box(c,cx+reticle,cy,5,1,'#ffe6a6');
    box(c,cx,cy-reticle-5,1,5,'#ffe6a6');box(c,cx,cy+reticle,1,5,'#ffe6a6');
    const slash=Math.min(1,progress/.48),sx=cx-34+slash*10,sy=cy-34+slash*10;
    c.globalAlpha=fade;c.strokeStyle='#ffcf6b';c.lineWidth=4;
    c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+52*slash,sy+52*slash);c.stroke();
    c.strokeStyle='#fff9e6';c.lineWidth=1.6;
    c.beginPath();c.moveTo(sx+3,sy+3);c.lineTo(sx+3+44*slash,sy+3+44*slash);c.stroke();
    const flare=Math.sin(Math.min(1,progress/.6)*Math.PI);
    c.globalAlpha=fade*flare;box(c,cx-12,cy-2,24,4,'#fff7d6');box(c,cx-2,cy-12,4,24,'#fff7d6');box(c,cx-5,cy-5,10,10,'#ffffff');
    for(let i=0;i<8;i++){
      const ang=i*.785+progress*.5,dist=16+progress*38;
      c.globalAlpha=fade*(1-progress*.45);box(c,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,2,2,i%2?'#ffe6a6':'#9fe4ff');
    }
    c.restore();
  }
  function drawGodMushroomEffects(c,heroX,enemyX){
    if(!classHasPassive('Absolute Decay'))return;
    const heroAura=godTempoTimer>0?'#fff1a1':'#ffe7a2';
    c.save();

    // Radiant passive aura around the God Mushroom.
    c.globalAlpha=godTempoTimer>0?.36:.18+Math.min(.12,godEntropyMarks*.004);
    c.fillStyle=heroAura;
    c.beginPath();c.ellipse(heroX-1,142,18+Math.min(8,godEntropyMarks*.15),38+Math.min(10,godEntropyMarks*.18),0,0,Math.PI*2);c.fill();

    // Echo: a pale afterimage strikes in overlapping echoes.
    if(godEchoAnim>0){
      const p=Math.max(0,1-godEchoAnim/.55);
      c.globalAlpha=(1-p)*.72;
      c.strokeStyle='#caffd8';c.lineWidth=2;
      for(let i=0;i<3;i++){
        const ex=heroX+(enemyX-heroX)*(p+i*.04), ey=145-Math.sin(Math.PI*Math.min(1,p+i*.04))*22;
        c.beginPath();c.moveTo(ex-30,ey+i*3);c.lineTo(ex+15,ey-i*2);c.stroke();
      }
    }

    // Ascendant Tempo: fast orbiting spores and a gold speed ring.
    if(godTempoTimer>0){
      c.globalAlpha=.72;c.strokeStyle='#ffe38a';c.lineWidth=1;
      c.beginPath();c.ellipse(heroX,137,24,43,0,0,Math.PI*2);c.stroke();
      for(let i=0;i<6;i++){
        const a=sceneTick*4+i*Math.PI/3;
        dot(c,heroX+Math.cos(a)*24,137+Math.sin(a)*38,i%2?'#fff7ba':'#dff6ad',2);
      }
    }

    // Sovereign Tithe: a healing fan of spores on every fifth hit.
    if(godTitheAnim>0){
      const p=Math.max(0,1-godTitheAnim/.55);
      c.globalAlpha=(1-p)*.85;c.fillStyle='#c8f0bc';
      for(let i=0;i<7;i++){
        const ang=-1.15+i*.38,pulse=p*34;
        dot(c,heroX+Math.cos(ang)*pulse,137+Math.sin(ang)*pulse,'#c9f2bc',2+(i%2));
      }
    }

    // Immortal Veil: a rotating shield while armed and a reflection burst on consumption.
    if(godVeilActive){
      c.globalAlpha=.30+.18*Math.sin(sceneTick*8);c.strokeStyle='#effff0';c.lineWidth=3;
      c.beginPath();c.ellipse(heroX,137,27,43,0,0,Math.PI*2);c.stroke();
      c.globalAlpha=.18;c.fillStyle='#d9ffd7';c.beginPath();c.ellipse(heroX,137,24,40,0,0,Math.PI*2);c.fill();
    }
    if(godVeilAnim>0){
      const p=Math.max(0,1-godVeilAnim/.8);
      c.globalAlpha=(1-p)*.75;c.strokeStyle='#eaffec';c.lineWidth=2;
      c.beginPath();c.ellipse(heroX,137,10+p*28,17+p*42,0,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }
  function drawHellsporeMark(c,x,y){
    if(demonScorchStacks<=0&&demonCurseStacks<=0)return;
    c.save();
    const pulse=.78+.22*Math.sin(sceneTick*8);
    c.textAlign='center';c.font='bold 6px monospace';c.globalAlpha=pulse;
    c.fillStyle='#ff9a5c';c.fillText(`SCORCH ${demonScorchStacks}`,x-25,y-11);
    c.fillStyle='#c79aff';c.fillText(`CURSE ${demonCurseStacks}`,x+25,y-11);
    if(demonScorchStacks>0){
      c.globalAlpha=.22*pulse;c.fillStyle='#ff5a32';c.beginPath();c.arc(x-25,y,6,0,Math.PI*2);c.fill();c.globalAlpha=1;
      box(c,x-27,y-3,4,6,'#e84a32');box(c,x-26,y-5,2,7,'#ffb066');
    }
    if(demonCurseStacks>0){
      c.globalAlpha=.24*pulse;c.fillStyle='#8f5bc7';c.beginPath();c.arc(x+25,y,6,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.strokeStyle='#d6b0ff';c.lineWidth=1;
      c.beginPath();c.moveTo(x+25,y-4);c.lineTo(x+29,y);c.lineTo(x+25,y+4);c.lineTo(x+21,y);c.closePath();c.stroke();
      box(c,x+24,y-1,2,2,'#f4e4ff');
    }
    c.restore();
  }
  function drawDemonicMushroomEffects(c,heroX,enemyX){
    if(!classHasPassive('Crimson Hunger'))return;
    const maxHp=calc().maxHp,missingHp=maxHp>0?Math.max(0,Math.min(1,1-state.hp/maxHp)):0;
    c.save();
    // Infernal aura grows sharper in God of Hell form and at low vitality.
    c.globalAlpha=(demonHellForm?.26:.12)+missingHp*.10;
    c.fillStyle=demonHellForm?'#ff4b32':'#8f2f2f';
    c.beginPath();c.ellipse(heroX-1,142,18+Math.min(10,demonHellSpeedStacks*.15)+missingHp*4,38+Math.min(12,demonHellSpeedStacks*.18)+missingHp*5,0,0,Math.PI*2);c.fill();
    if(demonHellForm){
      c.globalAlpha=.78;c.strokeStyle='#ff7a4d';c.lineWidth=1.3;
      c.beginPath();c.ellipse(heroX,137,24,43,0,0,Math.PI*2);c.stroke();
      for(let i=0;i<5;i++){
        const ang=sceneTick*2.6+i*Math.PI*2/5;
        dot(c,heroX+Math.cos(ang)*22,137+Math.sin(ang)*39,i%2?'#ffb066':'#ff4b32',2);
      }
    }
    // Transformation burst: God of Hell awakens.
    if(demonTransformAnim>0){
      const p=Math.max(0,1-demonTransformAnim/.8);
      c.globalAlpha=(1-p)*.85;c.strokeStyle='#ff6a45';c.lineWidth=2;
      c.beginPath();c.arc(heroX,132,12+p*48,0,Math.PI*2);c.stroke();
      c.globalAlpha=(1-p)*.4;c.fillStyle='#ff4b32';c.beginPath();c.arc(heroX,132,10+p*30,0,Math.PI*2);c.fill();
    }
    // Readiness and trigger feedback on the arena canvas.
    c.globalAlpha=1;c.textAlign='center';c.font='bold 6px monospace';
    if(!demonHellForm){
      c.fillStyle='#e7a08a';c.fillText(`GOD OF HELL ${demonBasicHits}/10`,heroX,73);
      for(let i=0;i<10;i++){
        const px=heroX-18+i*4;
        box(c,px,78,3,2,i<demonBasicHits?'#ff5a38':'#3a1c20');
      }
    }else{
      const hellBonus=Math.round(demonHellHasteBonus()*100);
      c.fillStyle='#ffb06a';c.fillText(`GOD OF HELL +${hellBonus}% AS${hellBonus>=100?' MAX':''}`,heroX,72);
      if(demonSlashActive){
        c.fillStyle='#ffd0a0';c.fillText('DEMONIC SLASH ACTIVE',heroX,80);
        for(let i=0;i<4;i++)dot(c,heroX-9+i*5,84,i<3?'#ff5a38':'#ffb066',2);
      }else{
        c.fillStyle='#ff9a7a';c.fillText(`SLASH ${demonHellAttackCount}/4`,heroX,80);
        for(let i=0;i<4;i++){
          const px=heroX-10+i*5;
          box(c,px,84,3,3,i<demonHellAttackCount?'#ff8a5c':'#3a1c20');
        }
      }
    }
    if(classHasPassive('Hellspore Frenzy')){
      const bonus=Math.round(demonFrenzyHasteBonus()*100);
      c.fillStyle=missingHp>.5?'#ffcf8a':'#d9a990';
      c.fillText(`FRENZY ${demonFrenzyStacks} · +${bonus}% AS${bonus>=100?' MAX':''}`,heroX,92);
    }
    c.restore();
  }
  function drawDemonicSlashMarks(c,enemyX,enemyScale){
    if(!demonSlashMarks.length)return;
    c.save();
    for(const mark of demonSlashMarks){
      const t=1-Math.max(0,Math.min(1,mark.life/mark.duration));
      const fade=Math.max(0,Math.min(1,mark.life/mark.duration));
      const alpha=Math.min(1,t*14)*Math.min(1,fade*2.1);
      if(alpha<=0)continue;
      const cx=enemyX+mark.x*enemyScale, cy=177+mark.y*enemyScale;
      c.save();
      c.translate(cx,cy);c.rotate(mark.angle);c.scale(enemyScale,enemyScale);
      const len=mark.len;
      // Charred wound shadow beneath the cut.
      c.globalAlpha=alpha*.5;c.strokeStyle='#24080b';c.lineWidth=4.2;c.lineCap='round';
      c.beginPath();c.moveTo(-len*.5,0);c.quadraticCurveTo(0,-3,len*.5,0);c.stroke();
      // Crimson slash tearing across the struck body part.
      c.globalAlpha=alpha*.95;c.strokeStyle=mark.hot?'#ff2f1f':'#ff4729';c.lineWidth=2.5;
      c.beginPath();c.moveTo(-len*.48,0);c.quadraticCurveTo(0,-2.5,len*.48,0);c.stroke();
      // Molten inner edge.
      c.globalAlpha=alpha;c.strokeStyle='#ffa56e';c.lineWidth=1.1;
      c.beginPath();c.moveTo(-len*.38,-.2);c.quadraticCurveTo(0,-1.8,len*.38,-.2);c.stroke();
      // White-hot center flash that recedes quickly.
      if(t<.55){
        c.globalAlpha=(1-t/.55)*alpha;c.strokeStyle='#fff1d6';c.lineWidth=.85;
        c.beginPath();c.moveTo(-len*.3,-.4);c.quadraticCurveTo(0,-1.5,len*.3,-.4);c.stroke();
      }
      // Scattering embers and pixel blood flecks.
      c.globalAlpha=alpha;
      for(let i=0;i<5;i++){
        const q=(i/4-.5)*len*.9;
        const spread=Math.sin(mark.seed+i*2.4)*4;
        const px=q+(t-.5)*spread*2.2, py=Math.cos(mark.seed+i*1.7)*3+t*spread;
        box(c,px-1,py-1,2,2,i%2?'#ff7a52':'#ffd0a8');
      }
      c.restore();
      // Impact shock ring centered on the struck body part.
      if(t<.32){
        const rp=t/.32;
        c.globalAlpha=(1-rp)*.8;c.strokeStyle='#ff7a4d';c.lineWidth=1.4;
        c.beginPath();c.arc(cx,cy,(5+rp*22)*enemyScale,0,Math.PI*2);c.stroke();
        c.globalAlpha=(1-rp)*.35;c.fillStyle='#ff3b24';
        c.beginPath();c.arc(cx,cy,(3+rp*10)*enemyScale,0,Math.PI*2);c.fill();
      }
    }
    c.restore();
  }
  function drawWindArrow(c,heroX,enemyX){
    if(windArrowAnim<=0)return;
    const duration=.48,progress=Math.max(0,Math.min(1,1-windArrowAnim/duration));
    const sx=heroX+24,ex=enemyX-13,x=sx+(ex-sx)*progress,y=145-27*progress-Math.sin(progress*Math.PI)*9;
    const fade=Math.min(1,windArrowAnim/.10,progress/.08+0.35);
    c.save();c.translate(x,y);c.rotate(-.11);c.globalAlpha=fade;
    c.strokeStyle='#8fe9db';c.lineWidth=2;c.beginPath();c.moveTo(-48,-5);c.lineTo(-27,-3);c.moveTo(-43,2);c.lineTo(-25,1);c.stroke();
    c.strokeStyle='#d5fff2';c.lineWidth=1;c.beginPath();c.moveTo(-42,-9);c.lineTo(-25,-5);c.stroke();
    c.fillStyle='#267b76';c.fillRect(-28,-3,34,7);c.fillStyle='#a5fff0';c.fillRect(-27,-2,31,3);
    c.fillStyle='#e4fff5';c.beginPath();c.moveTo(20,0);c.lineTo(5,-11);c.lineTo(8,-3);c.lineTo(-2,-3);c.lineTo(-2,3);c.lineTo(8,3);c.lineTo(5,11);c.closePath();c.fill();
    c.fillStyle='#59cfc0';c.beginPath();c.moveTo(-27,-3);c.lineTo(-39,-11);c.lineTo(-35,-2);c.lineTo(-39,7);c.closePath();c.fill();
    c.globalAlpha=fade*.75;c.strokeStyle='#effff9';c.lineWidth=1;c.beginPath();c.moveTo(-22,0);c.lineTo(13,0);c.stroke();c.restore();
  }
  const THANOS_SPRITE_ROWS=[
    '............dggggd..........',
    '..........ddGGGGGGdd........',
    '.........dGGBBBBBBGGd.......',
    '.........dBBBBLLBBBBd.......',
    '.........bBBBLLLLBBBd.......',
    '.........bBBGddddGGBd.......',
    '.........bbpPqQqPPpBd.......',
    '.........bdPRRPPQPGgd.......',
    '.........bdPPPQPPpGgd.......',
    '..........ddPpvvpPdd........',
    '......ddddddgGGGGgdddddd....',
    '....ddGGGGGGgHHHHHgGGGGGGd..',
    '..dGGHHHHGGGgGGGGgGGGHHHHGd.',
    '...dGGGGGGGGddgGGgddGGGGGGd.',
    '...dggggggbbBGGGBBBggggggd..',
    '....ddbbBBBbGGGGGGbBBBBdd...',
    '....dbBBLLBbGGHHGGbBLLBBd...',
    '....dbBLLLLbGGGGGGbBLLLBd...',
    '....sdbBBBBbGGGGGGbBBBBds...',
    '....sdbBBBBbbGGGGbbBBBBds...',
    '....sSdbBBBbbGGGGbbBBBdsS...',
    '.....ssdbbbbGggggGbbbbdss...',
    '......sddggGGGGGGGGggdds....',
    '.......dGGGGGGGGGGGGGd......',
    '.......gggggddddgggggg......',
    '......dbBBBbb....bbBBBbd....',
    '......dbBBBBb....bBBBBbd....',
    '......dbBLLBb....bBLLBbd....',
    '......dbbBBbb....bbBBbbd....',
    '......ddggg......gggdd......',
    '.....dGGGGGd....dGGGGGGd....',
    '....dGGHHGGGd..dGGGHHGGGd...',
    '....dggggggg....ggggggggd...'
  ];
  const THANOS_SPRITE_PALETTE={b:'#1b4f7a',B:'#267eb5',L:'#4fa9d6',d:'#8a5700',g:'#d99700',G:'#ffcb2e',H:'#fff1a3',p:'#4b2f72',P:'#8055ad',q:'#b88ad9',Q:'#ae86d2',R:'#e83228',v:'#191120',s:'#20252f',S:'#3d4756'};
  function drawThanos(c,heroX,enemyX){
    if(!hasInfinitySet())return;
    const x=Math.round(heroX-68),y=177,size=1.3;
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    c.globalAlpha=.38;c.fillStyle='#05071a';c.beginPath();c.ellipse(0,2,28,5,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
    for(let row=0;row<THANOS_SPRITE_ROWS.length;row++){
      const line=THANOS_SPRITE_ROWS[row];let col=0;
      while(col<line.length){
        const ch=line[col];let end=col+1;
        while(end<line.length&&line[end]===ch)end++;
        if(ch!=='.'&&THANOS_SPRITE_PALETTE[ch])box(c,-28+col*2,-64+row*2,(end-col)*2,2,THANOS_SPRITE_PALETTE[ch]);
        col=end;
      }
    }
    c.restore();
  }
  function drawThanosLaser(c,heroX,enemyX){
    if(!hasInfinitySet()||thanosLaserAnim<=0)return;
    const attack=1-thanosLaserAnim/.48,x=heroX-68,progress=attack,gloveX=x+(attack<.5?20:25),gloveY=147;
    c.save();c.globalAlpha=Math.sin(progress*Math.PI)*.95;c.strokeStyle='#fff5a8';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(gloveX,gloveY);c.lineTo(enemyX-10,132);c.stroke();
    c.strokeStyle='#ffd43b';c.lineWidth=3;c.beginPath();c.moveTo(gloveX,gloveY);c.lineTo(enemyX-8,132);c.stroke();
    c.fillStyle='#fff082';c.beginPath();c.arc(enemyX-8,132,5+Math.sin(progress*Math.PI*2)*3,0,Math.PI*2);c.fill();c.restore();
  }
  function drawDruidBear(c,heroX,enemyX){
    if(state.class!=='druid')return;
    const attack=druidBearAnim>0?1-druidBearAnim/.72:0;
    const lunge=druidBearAnim>0?Math.sin(attack*Math.PI)*18:0;
    const x=heroX+45+lunge,y=177;
    c.save();c.translate(Math.round(x),Math.round(y));
    c.scale(1.18,1.18);
    c.globalAlpha=.30;c.fillStyle='#2a2418';c.beginPath();c.ellipse(0,2,31,5,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
    c.fillStyle='#4a3524';c.beginPath();c.ellipse(-8,-21,21,24,-.12,0,Math.PI*2);c.fill();
    c.fillStyle='#6a4b30';c.beginPath();c.ellipse(13,-19,18,18,.08,0,Math.PI*2);c.fill();
    c.fillStyle='#4a3524';c.beginPath();c.ellipse(29,-25,10,9,.12,0,Math.PI*2);c.fill();
    c.fillStyle='#795638';c.beginPath();c.arc(24,-31,5,0,Math.PI*2);c.arc(37,-31,5,0,Math.PI*2);c.fill();
    c.fillStyle='#241b14';c.beginPath();c.arc(33,-24,3,0,Math.PI*2);c.fill();c.fillStyle='#e0b995';c.beginPath();c.ellipse(40,-20,6,4,0,0,Math.PI*2);c.fill();
    c.fillStyle='#3a2a1d';c.beginPath();c.arc(39,-24,2,0,Math.PI*2);c.fill();
    c.fillStyle='#33271b';c.beginPath();c.ellipse(-24,-5,8,6,0,0,Math.PI*2);c.ellipse(12,-5,8,6,0,0,Math.PI*2);c.fill();
    c.fillStyle='#b9a37a';c.fillRect(-10,-40,3,5);c.fillRect(7,-43,3,5);
    c.strokeStyle='#2f2418';c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(-20,-22);c.lineTo(-31,-12);c.stroke();
    c.beginPath();c.moveTo(4,-23);c.lineTo(18,-12);c.stroke();
    c.restore();
    if(druidBearAnim<=0)return;
    const duration=.72,progress=Math.max(0,Math.min(1,1-druidBearAnim/duration));
    const reach=Math.sin(Math.min(1,progress*1.7)*Math.PI)*40;
    const slashY=132-progress*8,alpha=Math.sin(progress*Math.PI);
    c.save();c.globalAlpha=alpha*.90;c.strokeStyle='#d9c18b';c.lineWidth=5;c.lineCap='round';
    c.beginPath();c.moveTo(x-12,slashY+18);c.quadraticCurveTo(x+10+reach*.30,slashY-20,x+18+reach*.55,slashY-34);c.stroke();
    c.beginPath();c.moveTo(x+8,slashY+22);c.quadraticCurveTo(x+24+reach*.30,slashY-15,x+26+reach*.55,slashY-29);c.stroke();
    c.strokeStyle='#fff1b8';c.lineWidth=2;c.beginPath();c.moveTo(x+1,slashY+12);c.quadraticCurveTo(x+13+reach*.35,slashY-18,x+22+reach*.55,slashY-31);c.stroke();
    c.strokeStyle='#a9875d';c.lineWidth=3;c.beginPath();c.moveTo(enemyX-25,enemyX>x?slashY:slashY+12);c.lineTo(enemyX-5,slashY-14);c.moveTo(enemyX-18,slashY+8);c.lineTo(enemyX+2,slashY-20);c.stroke();
    c.restore();
  }
  function resizeScene(){const rect=canvas.getBoundingClientRect();const dpr=Math.min(2,window.devicePixelRatio||1);const width=Math.max(1,Math.round(rect.width*dpr));const height=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}}
  function drawScene(){resizeScene();const scale=canvas.width/400;const yScale=canvas.height/210;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(scale,0,0,yScale,0,0);drawBackground(ctx,400,210,sceneTick,mapIndex());let bossScale=enemy.boss?1.32:enemy.elite?1.08:1;bossScale*=1+Math.min(.24,Math.floor((state.wave-1)/100)*.06);let walkX=enemy.alive?Math.min(38,(1-enemy.hp/enemy.max)*22):18;
    let heroAttack=heroAttackAnim>0?1-heroAttackAnim/.34:0, enemyAttack=enemyAttackAnim>0?1-enemyAttackAnim/.32:0;
    let heroLunge=heroAttackAnim>0?Math.sin(heroAttack*Math.PI)*15:0, enemyLunge=enemyAttackAnim>0?Math.sin(enemyAttack*Math.PI)*10:0;
    let recoil=heroAttackAnim>0?Math.sin(heroAttack*Math.PI)*5:0;
    let heroX=105+walkX+heroLunge, enemyX=294-walkX*.5-enemyLunge+recoil;
    drawThanos(ctx,heroX,enemyX);
    groundSprite(ctx,heroX,177-(heroAttackAnim>0?Math.sin(heroAttack*Math.PI)*3:0),'hero',1.22,state.gear,sceneTick,heroAttackAnim>0?heroAttack:0,heroDoubleShot>0&&heroAttackAnim>0);
    drawThanosLaser(ctx,heroX,enemyX);
    drawDruidBear(ctx,heroX,enemyX);
    drawGodMushroomEffects(ctx,heroX,enemyX);
    drawDemonicMushroomEffects(ctx,heroX,enemyX);
    drawWindArrow(ctx,heroX,enemyX);
    if(fireballAnim>0){
      const duration=.55, progress=Math.max(0,Math.min(1,1-fireballAnim/duration));
      const firePoint=p=>{
        const px=heroX+24+(enemyX-10-(heroX+24))*p;
        const py=177-58+(132-(177-58))*p-Math.sin(p*Math.PI)*16;
        return [px,py];
      };
      for(let i=5;i>=1;i--){
        const q=Math.max(0,progress-i*.035), [tx,ty]=firePoint(q);
        ctx.globalAlpha=.10+(5-i)*.05;
        box(ctx,tx-3,ty-3,6,6,i>2?'#b84227':'#e9783a');
      }
      ctx.globalAlpha=1;
      const [fx,fy]=firePoint(progress);
      box(ctx,fx-5,fy-5,10,10,'#9c3521');
      box(ctx,fx-4,fy-5,8,10,'#e36a2f');
      box(ctx,fx-3,fy-4,6,8,'#ffab45');
      box(ctx,fx-1,fy-2,3,4,'#fff0a8');
      box(ctx,fx-7,fy-2,2,4,'#e36a2f');
      box(ctx,fx+5,fy-3,3,2,'#ffab45');
    }
    if(enemy.alive){
      if(enemy.cosmic)drawCosmicAura(ctx,enemyX,1.18*bossScale);
      groundSprite(ctx,enemyX,177-(enemyAttackAnim>0?Math.sin(enemyAttack*Math.PI)*2:0),enemy.kind,1.18*bossScale,enemy.gear,sceneTick,enemyAttackAnim>0?enemyAttack:0);
      drawPoisonEffect(ctx,enemyX,177,1.18*bossScale);
      drawWeatherEffect(ctx,enemyX);
      drawBurnAura(ctx,enemyX);
      drawAstralStars(ctx,enemyX);
      drawTrueSightWeakPoint(ctx,enemyX);
      drawArcaneBurst(ctx,enemyX);
      drawAstralStarDrop(ctx,enemyX);
      drawFatalGaze(ctx,enemyX);
      drawDemonicSlashMarks(ctx,enemyX,1.18*bossScale);
      drawVoidDaggerStrikes(ctx,heroX,enemyX,heroAttack);
      drawPhoenixEffects(ctx,heroX,enemyX,heroAttack);
      drawGrimReaperEffects(ctx,heroX,enemyX,heroAttack);
      const barY=75-(enemy.boss?12:enemy.elite?6:0), barW=enemy.boss?56:44, pct=Math.max(0,enemy.hp/enemy.max);
      box(ctx,enemyX-barW/2,barY,barW,3,'#171a14');outline(ctx,enemyX-barW/2,barY,barW,3,'#6f7658');box(ctx,enemyX-barW/2+1,barY+1,(barW-2)*pct,1,pct>.35?'#b77a62':'#d89a76');
      let nextMarkY=barY-3;
      if(tempestStun>0){drawStunMark(ctx,enemyX,nextMarkY);nextMarkY-=12}
      if(meteorBurn>0){drawBurnMark(ctx,enemyX,nextMarkY);nextMarkY-=12}
      if(trueSightHits>0){drawTrueSightMark(ctx,enemyX,nextMarkY,trueSightHits);nextMarkY-=12}
      if(astralStacks>0){drawAstralMark(ctx,enemyX,nextMarkY,activeAstralStacks());nextMarkY-=12}
      if(demonScorchStacks>0||demonCurseStacks>0){drawHellsporeMark(ctx,enemyX,nextMarkY);nextMarkY-=12}
      if(poisonStacks>0){drawPoisonMark(ctx,enemyX,nextMarkY);nextMarkY-=12}
      if(arcaneStacks>0){drawArcaneMarks(ctx,enemyX,nextMarkY,arcaneStacks)}
    }
    if(enemy.elite||enemy.boss||enemy.cosmic){ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillStyle=enemy.cosmic?'#bfe9ff':enemy.boss?'#f0d687':'#dec58f';ctx.fillText(enemy.cosmic?(enemy.boss?'✦ COSMIC GUARDIAN ✦':'✦ COSMIC ENTITY ✦'):enemy.dragon?'✦ ANCIENT DRAGON ✦':enemy.boss?'✦ CHAPTER GUARDIAN ✦':'ELITE',enemyX,65)}
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/(p.duration||1.1));ctx.font=`${p.size||8}px monospace`;ctx.textAlign='center';ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y)}ctx.globalAlpha=1;
  }
  function floatText(text,x,y,color){particles.push({text,x,y,color,life:1.1,size:9})}
  function passiveFloatText(key,text,x,y,color){
    if(particles.some(p=>p.passive&&p.key===key))return;
    particles.push({text,x,y,color,life:.62,duration:.62,size:7,passive:true,key});
  }
  function clearWindrangerProgress(){windrangerStacks=0;windArrowAnim=0}
  function clearGodMushroomProgress(){godEntropyMarks=0;godEchoCounter=0;godBloomHits=0;godBloomReady=false;godTempoTimer=0;godTitheCounter=0;godVeilCounter=0;godVeilActive=false;godEnemyWindupDelay=0;godPillarAnim=0;godEchoAnim=0;godVeilAnim=0;godTitheAnim=0}
  function clearDemonicMushroomProgress(){demonBasicHits=0;demonHellForm=false;demonHellSpeedStacks=0;demonHellAttackCount=0;demonSlashActive=false;demonSlashClock=0;demonSlashAnim=0;demonScorchStacks=0;demonCurseStacks=0;demonFrenzyStacks=0;demonScorchClock=0;demonTransformAnim=0;demonSlashMarks=[];demonSlashPartIndex=0}
  function clearGrimReaperProgress(){reaperAttackCount=0;reaperReapAnim=0}
  function clearAssassinPoison(){poisonStacks=0;poisonTick=0}
  function clearVoidMushroomProgress(){
    if(enemy&&(voidNullAtkStolen||voidNullCritStolen)){enemy.attack+=voidNullAtkStolen;enemy.critRate=(enemy.critRate||0)+voidNullCritStolen}
    voidPhaseTimer=0;voidPhaseCooldown=0;voidPhaseDodgeNext=false;voidPhaseAnim=0;voidShadowAnim=0;
    voidRiftMarks=0;voidBlindNext=false;
    voidAttackCount=0;voidEchoQueue=[];voidEchoAnim=0;
    voidSilenceHits=0;
    voidNullTimer=0;voidNullCritBonus=0;voidNullAtkStolen=0;voidNullCritStolen=0;
  }
  function demonHellHasteBonus(){return Math.min(1,demonHellSpeedStacks*.03)}
  function demonFrenzyHasteBonus(stats){if(!classHasPassive('Hellspore Frenzy'))return 0;const maxHp=stats?.maxHp??calc().maxHp;const missingHp=maxHp>0?Math.max(0,Math.min(1,1-state.hp/maxHp)):0;return Math.min(1,demonFrenzyStacks*(.008+missingHp*.032))}
  function enemyRenderScale(){
    let bossScale=enemy.boss?1.32:enemy.elite?1.08:1;
    bossScale*=1+Math.min(.24,Math.floor((state.wave-1)/100)*.06);
    return 1.18*bossScale;
  }
  function spawnDemonSlashMarks(part){
    const duration=.52;
    const cuts=[{dx:0,dy:0,len:1,angle:0,hot:true},{dx:(Math.random()-.5)*4,dy:(Math.random()-.5)*4,len:.58,angle:1.02,hot:false}];
    for(const cut of cuts){
      demonSlashMarks.push({
        x:part.x+cut.dx,y:part.y+cut.dy,
        len:part.len*cut.len*(.92+Math.random()*.18),
        angle:part.angle+cut.angle+(Math.random()-.5)*.16,
        life:duration,duration,hot:cut.hot,seed:Math.random()*Math.PI*2
      });
    }
  }
  function triggerDemonSlash(stats){
    if(!enemy.alive||enemy.hp<=0)return 0;
    demonSlashAnim=.42;
    const part=DEMON_SLASH_PARTS[demonSlashPartIndex%DEMON_SLASH_PARTS.length];
    demonSlashPartIndex=(demonSlashPartIndex+1)%DEMON_SLASH_PARTS.length;
    spawnDemonSlashMarks(part);
    const slashHit=mitigateEnemyDamage(enemy,stats.damage*1.50);
    enemy.hp=Math.max(0,enemy.hp-slashHit);updateEnemyHP();
    const scale=enemyRenderScale(),walkX=enemy.alive?Math.min(38,(1-enemy.hp/enemy.max)*22):18;
    const fx=Math.max(32,Math.min(368,294-walkX*.5+part.x*scale));
    const fy=Math.max(22,177+part.y*scale-4);
    return slashHit;
  }
  function combatPace(stats){
    const astralHaste=1+(stats.astralStacks||0)*.05;
    const windHaste=classHasPassive('Gale Rhythm')?1+Math.min(20,windrangerStacks)*.02:1;
    const godTempo=classHasPassive('Ascendant Tempo')&&godTempoTimer>0?1.65:1;
    const hellFormHaste=classHasPassive('Crimson Hunger')&&demonHellForm?1+demonHellHasteBonus():1;
    const hellsporeHaste=1+demonFrenzyHasteBonus(stats);
    const berserkerHaste=state.class==='berserker'&&berserkerTransformed?1+Math.min(200,berserkerHitStacks)*.01:1;
    return Math.min(2.25,stats.speed/astralHaste)*astralHaste*windHaste*godTempo*hellFormHaste*hellsporeHaste*berserkerHaste;
  }
  function sceneStep(dt){
    dt=Math.max(0,Math.min(.05,dt||0));
    let remaining=dt*Math.max(1,Math.min(2000,Number(state.speedMode)||1));
    while(remaining>0){
      const step=Math.min(.05,remaining);
      sceneSubStep(step);
      remaining-=step;
    }
  }
  function sceneSubStep(dt){
    let stats=calc();
    refreshBerserkerThresholds();
    sceneTick+=dt;elapsed+=dt;
    tempestStun=Math.max(0,tempestStun-dt);tempestHaste=Math.max(0,tempestHaste-dt);meteorBurn=Math.max(0,meteorBurn-dt);meteorBurnTick-=dt;
    if(weatherEffect){weatherEffect.life-=dt;if(weatherEffect.life<=0)weatherEffect=null}
    combatClock+=dt*combatPace(stats)*(tempestHaste>0?1.50:1);
    particleClock+=dt;
    heroAttackAnim=Math.max(0,heroAttackAnim-dt);heroDoubleShot=Math.max(0,heroDoubleShot-dt);fireballAnim=Math.max(0,fireballAnim-dt);windArrowAnim=Math.max(0,windArrowAnim-dt);arcaneBurstAnim=Math.max(0,arcaneBurstAnim-dt);fatalGazeAnim=Math.max(0,fatalGazeAnim-dt);enemyAttackAnim=Math.max(0,enemyAttackAnim-dt);astralStarAnim=Math.max(0,astralStarAnim-dt);reaperReapAnim=Math.max(0,reaperReapAnim-dt);
    godTempoTimer=Math.max(0,godTempoTimer-dt);godEnemyWindupDelay=Math.max(0,godEnemyWindupDelay-dt);godPillarAnim=Math.max(0,godPillarAnim-dt);godEchoAnim=Math.max(0,godEchoAnim-dt);godVeilAnim=Math.max(0,godVeilAnim-dt);godTitheAnim=Math.max(0,godTitheAnim-dt);
    demonSlashAnim=Math.max(0,demonSlashAnim-dt);demonTransformAnim=Math.max(0,demonTransformAnim-dt);
    phoenixReviveAnim=Math.max(0,phoenixReviveAnim-dt);
    if(state.class!==PHOENIX_CLASS_ID&&(phoenixReviveUsed||phoenixReviveAnim)){phoenixReviveUsed=false;phoenixReviveAnim=0}
    druidBearAnim=Math.max(0,druidBearAnim-dt);
    thanosLaserAnim=Math.max(0,thanosLaserAnim-dt);
    voidPhaseTimer=Math.max(0,voidPhaseTimer-dt);voidPhaseCooldown=Math.max(0,voidPhaseCooldown-dt);voidPhaseAnim=Math.max(0,voidPhaseAnim-dt);voidShadowAnim=Math.max(0,voidShadowAnim-dt);voidEchoAnim=Math.max(0,voidEchoAnim-dt);
    if(voidNullTimer>0){voidNullTimer-=dt;if(voidNullTimer<=0){if(enemy&&(voidNullAtkStolen||voidNullCritStolen)){enemy.attack+=voidNullAtkStolen;enemy.critRate=(enemy.critRate||0)+voidNullCritStolen}voidNullAtkStolen=0;voidNullCritStolen=0;voidNullCritBonus=0;voidNullTimer=0}}
    if(demonSlashMarks.length){for(const mark of demonSlashMarks)mark.life-=dt;demonSlashMarks=demonSlashMarks.filter(mark=>mark.life>0)}
    if(!classHasPassive('Crimson Hunger')&&(demonBasicHits||demonHellForm||demonHellSpeedStacks||demonHellAttackCount||demonSlashActive||demonSlashAnim||demonTransformAnim||demonSlashMarks.length))clearDemonicMushroomProgress();
    if(!classHasPassive('Phase Rend')&&(voidPhaseTimer||voidPhaseCooldown||voidPhaseDodgeNext||voidPhaseAnim||voidShadowAnim||voidRiftMarks||voidBlindNext||voidAttackCount||voidEchoQueue.length||voidEchoAnim||voidSilenceHits||voidNullTimer||voidEchoAnim))clearVoidMushroomProgress();
    if(!classHasPassive('Hellspore Frenzy')&&(demonScorchStacks||demonCurseStacks||demonFrenzyStacks||demonScorchClock)){demonScorchStacks=0;demonCurseStacks=0;demonFrenzyStacks=0;demonScorchClock=0}
    if(!classHasPassive('Arcane Resonance')&&!classHasPassive('Omniscient Strike')){arcaneStacks=0;arcaneTimer=0}
    if(arcaneStacks>0){arcaneTimer-=dt;if(arcaneTimer<=0){arcaneStacks=0;arcaneTimer=0}}
    if(!classHasPassive('Omniscient Strike')){trueSightTimer=0;trueSightHits=0}
    if(!classHasPassive('Bear Companion'))clearDruidBearProgress();
    if(!classHasPassive('Venom Edge')&&poisonStacks>0)clearAssassinPoison();
    if(state.class!=='primaltitan'&&(primalTitanStacks>0||primalTitanTransformed))clearPrimalTitanProgress();
    if(state.class!=='warrior'&&(warriorShieldStacks>0||warriorShieldHp>0)){warriorShieldStacks=0;warriorShieldHp=0}
    if(trueSightTimer>0){trueSightTimer-=dt;if(trueSightTimer<=0){trueSightTimer=0;trueSightHits=0}}
    if(!classHasPassive('Starfall Constellation')){astralStacks=0;astralStarAnim=0}
    particles.forEach(p=>{p.life-=dt;p.y-=dt*13});particles=particles.filter(p=>p.life>0);
    if(deadTimer>0){
      deadTimer-=dt;
      if(deadTimer<=0){
        const rewind=Math.max(1,Math.floor(state.highestWave*.90));
        state.wave=rewind;clearAssassinPoison();warriorShieldStacks=0;warriorShieldHp=0;clearDruidBearProgress();clearBerserkerProgress();clearPrimalTitanProgress();clearWindrangerProgress();clearGodMushroomProgress();clearDemonicMushroomProgress();clearVoidMushroomProgress();phoenixReviveUsed=false;phoenixReviveAnim=0;clearGrimReaperProgress();enemy=makeEnemy(state.wave);enemyIdentity++;updateEnemyHP();combatClock=0;spawnClock=0;enemyAttackClock=0;victoryTimer=0;heroAttackAnim=0;heroDoubleShot=0;fireballAnim=0;arcaneStacks=0;arcaneTimer=0;arcaneBurstAnim=0;trueSightTimer=0;trueSightHits=0;fatalGazeAnim=0;astralStacks=0;astralStarAnim=0;enemyAttackAnim=0;tempestStun=0;tempestHaste=0;meteorBurn=0;meteorBurnTick=0;tempestCounter=0;weatherEffect=null;
        state.hp=0;
        const fullVitality=calc().maxHp;
        state.hp=fullVitality;
        $('#sceneCaption').textContent='The trail bends backward, but your journey continues.';toast(deathData.count===GRIM_REAPER_DEATH_REQUIREMENT?'Death 150 — the Grim Reaper awakens as a level 10 secret calling!':`Fall back to wave ${rewind}. Highest wave retained: ${state.highestWave}. Vitality restored: ${fullVitality}/${fullVitality}.`);updateUI();if(currentTab==='class')renderTab();save();
      }
      return;
    }
    if(enemy.alive){
      if(voidEchoQueue.length){
        for(const echo of voidEchoQueue)echo.timer-=dt;
        const readyEchoes=voidEchoQueue.filter(echo=>echo.timer<=0);
        if(readyEchoes.length)voidEchoQueue=voidEchoQueue.filter(echo=>echo.timer>0);
        for(const echo of readyEchoes){
          if(!enemy.alive||enemy.hp<=0||echo.enemyIdentity!==enemyIdentity)continue;
          const echoHit=echo.damage;enemy.hp=Math.max(0,enemy.hp-echoHit);updateEnemyHP();voidEchoAnim=.4;passiveFloatText('void-echo','ECHO',286,86,'#aaa0dd');
          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();return;}
        }
      }
      if(meteorBurnTick<=0&&meteorBurn>0&&enemy.alive){
        meteorBurnTick=1;const burnHit=mitigateEnemyDamage(enemy,stats.damage*.10);enemy.hp-=burnHit;updateEnemyHP();
        if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;awardKill();return}
      }
      if(enemy.alive&&enemy.hp>0&&classHasPassive('Venom Edge')&&poisonStacks>0){
        poisonTick+=dt;
        if(poisonTick>=1){
          poisonTick=Math.max(0,poisonTick-1);
          const poisonHit=mitigateEnemyDamage(enemy,stats.damage*.15);
          enemy.hp=Math.max(0,enemy.hp-poisonHit);updateEnemyHP();
          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;clearAssassinPoison();awardKill();return}
        }
      }
      if(enemy.alive&&enemy.hp>0&&classHasPassive('Hellspore Frenzy')&&demonScorchStacks>0){
        demonScorchClock+=dt;
        if(demonScorchClock>=1){
          demonScorchClock=Math.max(0,demonScorchClock-1);
          const scorchHit=mitigateEnemyDamage(enemy,stats.damage*.06*Math.min(30,demonScorchStacks));
          enemy.hp=Math.max(0,enemy.hp-scorchHit);updateEnemyHP();

          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();return}
        }
      }
      const attackInterval=Math.max(.36,.95/Math.max(.65,combatPace(stats)*(tempestHaste>0?1.50:1)));
      if(combatClock>=attackInterval){
        combatClock=Math.max(0,combatClock-attackInterval);
        let cls=classes[state.class]||{};let conditionalDamage=1;
        if(cls.passive==='Blood Fury'&&state.hp<=stats.maxHp*.5)conditionalDamage=1.18;
        if((cls.passive==='Veilstrike'||cls.passive==='Event Horizon'||cls.passive==='Final Eclipse')&&(enemy.elite||enemy.boss)){conditionalDamage=cls.passive==='Veilstrike'?1.12:cls.passive==='Event Horizon'?1.18:1.20}
        const passiveNames=classPassiveList(cls).map(p=>p.name);
        const windrangerAttack=passiveNames.includes('Gale Rhythm');
        if(windrangerAttack)windrangerStacks=Math.min(20,windrangerStacks+1);
        const windDamage=windrangerAttack?1+windrangerStacks*1.5:1;
        const windCritDamage=0;
        const windArrowTriggered=windrangerAttack&&windrangerStacks%4===0;
        const voidTwinFangs=passiveNames.includes('Twin Abyssal Fangs');
        const doubleChance=voidTwinFangs?1:passiveNames.includes('Dawn Volley')?.70:passiveNames.includes('Double Volley')?.25:passiveNames.includes('Double Shot')?.15:0;
        const doubleTriggered=voidTwinFangs||(doubleChance>0&&Math.random()<doubleChance);
        const omniscientStrike=passiveNames.includes('Omniscient Strike');
        let defenseIgnore=0,fatalGazeTriggered=false;
        if(omniscientStrike){
          trueSightTimer=5;trueSightHits++;defenseIgnore=.25;
          if(trueSightHits>=3){trueSightHits=0;fatalGazeTriggered=true}
        }
        const voidKit=passiveNames.includes('Phase Rend');
        let voidAttackNumber=0;
        if(voidKit){voidAttackCount++;voidAttackNumber=voidAttackCount;}
        const voidBackstab=voidKit&&voidSilenceHits<3;
        if(voidBackstab){voidSilenceHits++;passiveFloatText('void-silence','SILENT',286,86,'#aaa0dd')}
        const attackCritDamage=stats.critDamage+windCritDamage+(voidNullTimer>0?voidNullCritBonus:0);
        const titanTransformedAttack=state.class==='primaltitan'&&primalTitanTransformed;
        const titanHardPunch=titanTransformedAttack&&(primalTitanAttackCount+1)%4===0;
        if(titanTransformedAttack)primalTitanAttackCount++;
        if(titanHardPunch)passiveFloatText('titan-punch','HARD PUNCH',286,76,'#d7e5b4');
        const baseHitDamage=stats.damage*conditionalDamage*windDamage*(titanHardPunch?1.8:1);
        let crit=false,bothCrit=false,rawHit=0;
        if(voidKit){
          const crit1=voidBackstab||fatalGazeTriggered||Math.random()*100<stats.critRate;
          const crit2=voidBackstab||fatalGazeTriggered||Math.random()*100<stats.critRate;
          bothCrit=crit1&&crit2;crit=crit1||crit2;
          const mult1=crit1?1+attackCritDamage/100:1;
          const mult2=crit2?1+attackCritDamage/100:1;
          rawHit=doubleTriggered?baseHitDamage*(mult1+mult2):baseHitDamage*mult1;
        }else{
          crit=Math.random()*100<stats.critRate||fatalGazeTriggered;
          rawHit=baseHitDamage*(crit?1+attackCritDamage/100:1)*(doubleTriggered?2:1);
        }
        let hit=mitigateEnemyDamage(enemy,rawHit,defenseIgnore);
        let fatalGazeHit=0;
        if(fatalGazeTriggered)fatalGazeHit=mitigateEnemyDamage(enemy,stats.damage*1.5,0,true);
        let windArrowHit=0;
        if(windArrowTriggered){
          windArrowAnim=.48;
          const arrowDamage=stats.damage*1.25*(1+attackCritDamage/100);
          windArrowHit=mitigateEnemyDamage(enemy,arrowDamage);
        }
        let voidBackstabHit=0,voidRiftHit=0;
        if(voidKit){
          if(voidBackstab)voidBackstabHit=Math.max(1,Math.round(enemy.max*.01))*(doubleTriggered?2:1);
          if(voidRiftMarks>=6){
            voidRiftMarks=0;
            voidRiftHit=mitigateEnemyDamage(enemy,stats.damage*2.5,0,true);
            voidBlindNext=true;
            passiveFloatText('void-rift','RIFT',286,76,'#b3a5e8');
          }
        }
        let reaperReapHit=0;
        if(passiveNames.includes('Soul Reap')){
          reaperAttackCount++;
          if(reaperAttackCount%4===0){
            reaperReapAnim=.48;
            reaperReapHit=mitigateEnemyDamage(enemy,stats.damage*2.0);
            const remaining=enemy.hp-hit-fatalGazeHit-windArrowHit-voidBackstabHit-voidRiftHit-reaperReapHit;
            const executed=remaining>0&&remaining<=enemy.max*(reaperTenthReady()?.98:reaperNinthReady()?.95:reaperEighthReady()?.90:reaperCrownedReady()?.80:reaperPerfectedReady()?.70:reaperMasteredReady()?.60:reaperTranscendedReady()?.50:reaperAscensionReady()?.40:reaperEvolutionReady()?.25:.15);
            if(executed)reaperReapHit+=remaining;
            state.hp=Math.min(stats.maxHp,state.hp+Math.round(stats.maxHp*(reaperTenthReady()?.35:reaperNinthReady()?.30:reaperEighthReady()?.25:reaperCrownedReady()?.20:reaperPerfectedReady()?.15:reaperMasteredReady()?.12:reaperTranscendedReady()?.10:reaperAscensionReady()?.08:.05)));
            passiveFloatText('reaper-reap',executed?'EXECUTE':'REAP',286,76,'#d9f2df');
          }
        }
        enemy.hp=Math.max(0,enemy.hp-hit-fatalGazeHit-windArrowHit-voidBackstabHit-voidRiftHit-reaperReapHit);updateEnemyHP();heroAttackAnim=.34;heroDoubleShot=doubleTriggered?.34:0;heroCosmicShot++;
        if(state.class==='berserker'&&berserkerTransformed&&hit>0)berserkerHitStacks=Math.min(200,berserkerHitStacks+(doubleTriggered?2:1));
        if(state.class==='primaltitan'&&hit>0){
          primalTitanStacks=Math.min(10,primalTitanStacks+(doubleTriggered?2:1));
          if(primalTitanStacks>=10&&!primalTitanTransformed){
            primalTitanTransformed=true;
            passiveFloatText('titan-form','ASCEND',286,76,'#a4be9a');
          }
        }
        if(passiveNames.includes('Bear Companion')&&enemy.alive&&enemy.hp>0&&hit>0){
          druidBearAttackCount++;
          if(druidBearAttackCount>=3){
            druidBearAttackCount=0;
            druidBearAnim=.72;
            druidBearClock=0;
            const bearHit=mitigateEnemyDamage(enemy,stats.damage*.20);
            enemy.hp=Math.max(0,enemy.hp-bearHit);updateEnemyHP();
            passiveFloatText('druid-bear','BEAR',286,76,'#b79a66');
            if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
          }
        }
        if(passiveNames.includes('Venom Edge')&&enemy.alive&&enemy.hp>0){
          poisonStacks=Math.min(5,poisonStacks+1);
        }
        if(voidKit)voidRiftMarks=Math.min(6,voidRiftMarks+(doubleTriggered?2:1));


        if(voidKit&&enemy.hp>0&&enemy.alive){
          if(voidAttackNumber%4===0){
            const echoDamage=hit+voidBackstabHit;
            if(echoDamage>0)voidEchoQueue.push({timer:.5,damage:echoDamage,enemyIdentity});
          }
          if(voidAttackNumber%5===0){
            const requestedAtkSteal=Math.max(1,Math.round(enemy.attack*.03));
            const actualAtkSteal=Math.min(requestedAtkSteal,Math.max(0,enemy.attack-1));
            enemy.attack-=actualAtkSteal;
            const critSteal=Math.min(3,enemy.critRate||0);
            if(critSteal>0)enemy.critRate=Math.max(0,enemy.critRate-critSteal);
            voidNullAtkStolen+=actualAtkSteal;voidNullCritStolen+=critSteal;
            voidNullCritBonus+=10+critSteal*3;voidNullTimer=3;
            passiveFloatText('void-null','SIPHON',286,76,'#b3a5e8');
          }
          if(voidPhaseCooldown<=0&&(bothCrit||voidAttackNumber%3===0)){
            voidPhaseTimer=.6;voidPhaseCooldown=2;voidPhaseDodgeNext=true;voidPhaseAnim=.6;voidShadowAnim=.6;
            passiveFloatText('void-phase','PHASE',286,76,'#aaa0dd');
          }
        }
        const demonMushroom=classHasPassive('Crimson Hunger');
        if(demonMushroom&&enemy.alive&&enemy.hp>0){
          if(!demonHellForm){
            demonBasicHits=Math.min(10,demonBasicHits+1);
            if(demonBasicHits>=10){
              demonHellForm=true;
              demonHellAttackCount=0;
              demonSlashActive=false;
              demonSlashClock=0;
              demonTransformAnim=.8;
              passiveFloatText('demon-form','HELLFORM',286,76,'#e58c58');
            }
          }else{
            demonHellSpeedStacks=Math.min(34,demonHellSpeedStacks+1);
            demonHellAttackCount++;
            if(demonHellAttackCount>=4){
              demonHellAttackCount=0;
              demonSlashActive=true;
              demonSlashClock=0;
              triggerDemonSlash(stats);
              passiveFloatText('demon-slash','SLASH',286,86,'#e58c58');
            }
          }
          if(classHasPassive('Hellspore Frenzy')&&enemy.hp>0){
            demonScorchStacks=Math.min(30,demonScorchStacks+1);
            demonCurseStacks=Math.min(20,demonCurseStacks+1);
            demonFrenzyStacks=Math.min(30,demonFrenzyStacks+1);

          }
        }
        const godMushroom=classHasPassive('Absolute Decay');
        if(godMushroom&&enemy.alive){
          godEntropyMarks++;
          godEchoCounter++;godBloomHits++;
          godVeilCounter++;
          godTitheCounter++;

          const entropyMultiplier=1+godEntropyMarks*(.01+Math.random()*.01);
          const entropyHit=mitigateEnemyDamage(enemy,stats.damage*(entropyMultiplier-1),0,true);
          enemy.hp=Math.max(0,enemy.hp-entropyHit);updateEnemyHP();

          const echoTriggered=godEchoCounter>=4;
          const bloomPillar=godBloomReady||godBloomHits>=6;
          const titheTriggered=godTitheCounter>=5;

          if(echoTriggered){
            godEchoCounter=0;godEchoAnim=.55;
            const echoHit=mitigateEnemyDamage(enemy,stats.damage*.80);
            enemy.hp=Math.max(0,enemy.hp-echoHit);updateEnemyHP();passiveFloatText('god-echo','ECHO',286,86,'#d9b8e4');

          }
          if(bloomPillar){
            godBloomHits=0;godBloomReady=false;
            godTempoTimer=2.5;godPillarAnim=.7;godEnemyWindupDelay=1.1;
            passiveFloatText('god-bloom','BLOOM',286,76,'#d9b8e4');
            const executeBonus=enemy.max>=stats.damage*8?stats.damage*.35:stats.damage*.15;
            const pillarHit=mitigateEnemyDamage(enemy,stats.damage*1.35+executeBonus,0,true);
            enemy.hp=Math.max(0,enemy.hp-pillarHit);updateEnemyHP();

          }
          if(titheTriggered){
            godTitheCounter=0;godTitheAnim=.55;
            passiveFloatText('god-tithe','TITHE',108,91,'#b4d58c');
            const bossStrength=enemy.boss?1.75:enemy.elite?1.25:1;
            const tithe=Math.round((stats.maxHp*.025+(enemy.attack||0)*.18)*bossStrength);
            state.hp=Math.min(stats.maxHp,state.hp+tithe);updateUI();

          }
          if(godVeilCounter>=9){
            godVeilCounter=0;godVeilActive=true;godVeilAnim=.8;

          }
        }
        if(fatalGazeTriggered){fatalGazeAnim=.68;passiveFloatText('fatal-gaze','GAZE',286,76,'#c9b8e4')}
        if(windArrowTriggered)passiveFloatText('wind-arrow','GALE',286,86,'#a8cdd8');

        floatText(`${crit?'CRIT ':''}${doubleTriggered?'×2 ':''}-${hit}`,292,105,crit?'#efcf73':'#f1d8ae');

        const effectiveLifesteal=Math.max(0,stats.lifesteal-(enemy.abyss&&enemy.boss?enemy.lifestealReduction:0));
        if(effectiveLifesteal>0){let healed=Math.max(0,Math.ceil(hit*effectiveLifesteal/100));if(healed>0){state.hp=Math.min(stats.maxHp,Math.max(0,state.hp)+healed);updateUI();floatText(`+${healed}`,109,92,'#a7c77a')}}
        if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
        if(enemy.alive&&passiveNames.includes('Starfall Constellation')&&astralStacks<10){
          astralStacks++;
          if(astralStacks===10){
            astralStarAnim=.7;passiveFloatText('starfall','STARFALL',286,76,'#e3d58c');
            const starHit=mitigateEnemyDamage(enemy,calc().damage*1.2);
            enemy.hp=Math.max(0,enemy.hp-starHit);updateEnemyHP();

            if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
          }
          if(enemy.alive)updateUI();
        }
        if(enemy.alive&&(omniscientStrike||passiveNames.includes('Arcane Resonance'))){
          if(arcaneStacks>=5){
            arcaneStacks=0;arcaneTimer=0;arcaneBurstAnim=.65;
            passiveFloatText('arcane-burst','BURST',286,76,'#b7a5dc');
            const magicPower=stats.damage;
            const severHit=mitigateEnemyDamage(enemy,stats.damage*1.2+magicPower*.8);
            enemy.hp=Math.max(0,enemy.hp-severHit);updateEnemyHP();

            if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
          }else{
            arcaneStacks=Math.min(5,arcaneStacks+1);arcaneTimer=4;
          }
        }
        if(enemy.alive&&passiveNames.includes('Fireball')&&Math.random()<.15){
          const fireHit=mitigateEnemyDamage(enemy,stats.damage*.60);
          enemy.hp=Math.max(0,enemy.hp-fireHit);updateEnemyHP();fireballAnim=.55;passiveFloatText('fireball','SPARK',286,86,'#e8a56e');

          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
        }
        if(enemy.alive&&cls.passive==='Tempest Fury'){
          tempestCounter++;
          if(tempestCounter>=5){
            tempestCounter=0;
            const weatherRoll=Math.floor(Math.random()*4),weather=[['Lightning',1.80,'#f4e38c'],['Heavy Rain',.20,'#9fc6d7'],['Sun Ray',1.00,'#f1b76b'],['Meteor Shower',.50,'#df7b5f']][weatherRoll];
            const weatherCrit=weatherRoll===0;
            const weatherHit=mitigateEnemyDamage(enemy,stats.damage*weather[1]);enemy.hp=Math.max(0,enemy.hp-weatherHit);updateEnemyHP();
            weatherEffect={kind:weather[0],life:weather[0]==='Heavy Rain'?1.25:.9,duration:weather[0]==='Heavy Rain'?1.25:.9};passiveFloatText('tempest','TEMPEST',286,76,'#b9d1dc');
            if(weatherRoll===0)tempestStun=3;if(weatherRoll===1)tempestHaste=8;if(weatherRoll===3){meteorBurn=30;meteorBurnTick=1}particleClock=.25;
            if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill()}
          }
        }
      }
      if(enemy.alive&&enemy.hp>0&&classHasPassive('Bear Companion')){
        const bearPace=Math.max(.65,stats.speed*.40);
        const bearInterval=Math.max(.36,.95/bearPace);
        druidBearClock+=dt;
        if(druidBearClock>=bearInterval){
          druidBearClock=Math.max(0,druidBearClock-bearInterval);
          druidBearAnim=.72;
          const bearHit=mitigateEnemyDamage(enemy,stats.damage*.20);
          enemy.hp=Math.max(0,enemy.hp-bearHit);updateEnemyHP();
          passiveFloatText('druid-bear','CLAWS',286,86,'#b79a66');
          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
        }
      }
      if(enemy.alive&&enemy.hp>0&&hasInfinitySet()){
        const thanosPace=stats.speed*3;
        const thanosInterval=Math.max(.18,.95/Math.max(.65,thanosPace));
        thanosClock+=dt;
        if(thanosClock>=thanosInterval){
          thanosClock=Math.max(0,thanosClock-thanosInterval);
          thanosLaserAnim=.48;
          const infinityCritDamage=1+10;
          const thanosHit=mitigateEnemyDamage(enemy,stats.damage*5*infinityCritDamage);
          enemy.hp=Math.max(0,enemy.hp-thanosHit);updateEnemyHP();
          passiveFloatText('infinity-laser','INFINITY LASER',286,68,'#ffd84a');
          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
        }
      }else{
        thanosClock=0;thanosLaserAnim=0;
      }
      if(enemy.alive&&enemy.hp>0&&classHasPassive('Crimson Hunger')&&demonHellForm&&demonSlashActive){
        const slashPace=combatPace(stats)*(tempestHaste>0?1.50:1);
        const slashInterval=Math.max(.18,Math.max(.36,.95/Math.max(.65,slashPace))*.5);
        demonSlashClock+=dt;
        if(demonSlashClock>=slashInterval){
          demonSlashClock=Math.max(0,demonSlashClock-slashInterval);
          triggerDemonSlash(stats);
          if(enemy.hp<=0){enemy.hp=0;enemy.alive=false;meteorBurn=0;meteorBurnTick=0;weatherEffect=null;awardKill();}
        }
      }
      if(enemy.alive){
        if(tempestStun<=0)enemyAttackClock+=dt;
        if(tempestStun<=0&&enemyAttackClock>=enemy.attackSpeed){
          enemyAttackClock=Math.max(0,enemyAttackClock-enemy.attackSpeed);
          const phaseDodge=classHasPassive('Phase Rend')&&(voidPhaseDodgeNext||voidPhaseTimer>0);
          const blindMiss=classHasPassive('Phase Rend')&&voidBlindNext;
          enemyAttackAnim=.32;
          if(phaseDodge||blindMiss){
            if(phaseDodge){voidPhaseDodgeNext=false;voidSilenceHits=0;voidShadowAnim=.6;passiveFloatText('void-dodge','DODGE',108,91,'#aaa0dd')}
            if(blindMiss){voidBlindNext=false;passiveFloatText('void-blind','BLIND',108,91,'#b3a5e8')}
          }else{
            const doomBossCrit=enemy.critRate>0&&Math.random()*100<enemy.critRate;
            const poisonDamageReduction=classHasPassive('Venom Edge')?poisonStacks*.02:0;
            const incoming=doomBossCrit?enemy.attack*(1+enemy.critDamage/100):enemy.attack;
            const poisonAdjustedIncoming=incoming*(1-poisonDamageReduction);
            const titanDamageReduction=state.class==='primaltitan'&&primalTitanTransformed?0.30:0;
            let damage=Math.max(1,Math.round(poisonAdjustedIncoming*(1-guardMitigation(stats.defense)/100)*(1-titanDamageReduction)));
            if(classHasPassive('Immortal Veil')&&godVeilActive){
              godVeilActive=false;godVeilAnim=.8;
              passiveFloatText('god-veil','VEIL',108,91,'#b4d58c');
              const reflected=mitigateEnemyDamage(enemy,stats.damage*.45,0,true);
              enemy.hp=Math.max(0,enemy.hp-reflected);updateEnemyHP();
              damage=Math.max(1,Math.round(damage*.20));

            }
            if(godEnemyWindupDelay>0&&enemyAttackClock>enemy.attackSpeed*.55)enemyAttackClock=Math.max(0,enemyAttackClock-enemy.attackSpeed*.25);
            if(state.class==='warrior'){
              warriorShieldStacks=Math.min(8,warriorShieldStacks+1);
              refreshWarriorShield();
            }
            let shieldAbsorbed=0;
            if(warriorShieldHp>0){
              const absorbed=Math.min(warriorShieldHp,damage);
              warriorShieldHp-=absorbed;shieldAbsorbed+=absorbed;damage-=absorbed;
            }
            if(berserkerShieldHp>0){
              const absorbed=Math.min(berserkerShieldHp,damage);
              berserkerShieldHp-=absorbed;shieldAbsorbed+=absorbed;damage-=absorbed;
            }
            state.hp=Math.max(0,state.hp-damage);refreshBerserkerThresholds();floatText(`${doomBossCrit?'CRIT ':''}-${shieldAbsorbed>0?shieldAbsorbed+' shield'+(damage>0?' + ':''):''}${damage>0?damage:''}${shieldAbsorbed>0&&damage<=0?' blocked':''}`,109,112,shieldAbsorbed>0?'#a9d6c9':'#e68469');
            if(state.hp<=0){
              if(classHasPassive('Phoenix Ascension')&&!phoenixReviveUsed){
                phoenixReviveUsed=true;phoenixReviveAnim=1.1;
                state.hp=Math.max(1,Math.round(stats.maxHp*.5));
                passiveFloatText('phoenix-revive','ASCENDED',108,91,'#ffd35b');
                floatText('REBORN',108,102,'#ffb347');
                toast('Phoenix Ascension — revived at 50% vitality · +300% damage · +400% Defense!');
              }else{
                clearBerserkerProgress();recordMainCharacterDeath();clearGrimReaperProgress();state.hp=0;deadTimer=1.35;enemyAttackAnim=0;combatClock=0;victoryTimer=0;toast(deathData.count===GRIM_REAPER_DEATH_REQUIREMENT?'Death 150 — the Grim Reaper awakens as a level 10 secret calling!':'Thimblecap falls — gathering strength…');
              }
            }
            updateUI();save();
          }
        }
      }
    }else{
      victoryTimer=Math.max(0,victoryTimer-dt);
      if(victoryTimer<=0){
        victoryTimer=0;state.wave++;state.highestWave=Math.max(state.highestWave||1,state.wave);clearAssassinPoison();clearDruidBearProgress();clearWindrangerProgress();clearPrimalTitanProgress();clearGodMushroomProgress();clearDemonicMushroomProgress();clearVoidMushroomProgress();phoenixReviveUsed=false;phoenixReviveAnim=0;clearGrimReaperProgress();enemy=makeEnemy(state.wave);enemyIdentity++;updateEnemyHP();combatClock=0;enemyAttackClock=0;spawnClock=0;heroAttackAnim=0;heroDoubleShot=0;fireballAnim=0;arcaneStacks=0;arcaneTimer=0;arcaneBurstAnim=0;trueSightTimer=0;trueSightHits=0;fatalGazeAnim=0;astralStacks=0;astralStarAnim=0;enemyAttackAnim=0;tempestStun=0;meteorBurn=0;meteorBurnTick=0;
        $('#sceneCaption').textContent=enemy.cosmic?(enemy.boss?'The galaxy shudders. A cosmic guardian takes form.':enemy.elite?'A star-born elite descends from the void.':'Stardust swirls around a cosmic entity.'):enemy.boss?'A heavy silence. The chapter guardian stirs.':enemy.elite?'The air turns cold. An elite approaches.':'Bootsteps disturb the fern-dark.';
        updateUI();save();
        if(state.wave===COSMIC_WAVE)toast('Wave 3000 reached — Cosmic Space opens. The galaxy stirs.');
      }
    }
  }
  function loop(now){let dt=Math.min(.05,(now-last)/1000);last=now;sceneStep(dt);drawScene();requestAnimationFrame(loop)}
  function rebirth(){warriorShieldStacks=0;warriorShieldHp=0;if(state.highestWave<100){toast('Rebirth requires Wave 100 or higher.');return}const reward=rebirthPointsForWave(state.highestWave);if(!confirm(`REBIRTH: award ${reward} Rebirth Stats point${reward===1?'':'s'} for reaching wave ${state.highestWave} and reset this run? Rebirth Stats, gems, and skins persist.`))return;clearDruidBearProgress();clearBerserkerProgress();clearPrimalTitanProgress();rebirthData.points+=reward;rebirthData.count++;const preservedGems=state.gems, preservedOwnedSkins=[...state.ownedSkins], preservedEquippedSkin=state.equippedSkin;localStorage.removeItem(STORE);state=structuredClone(base);state.gems=preservedGems;state.ownedSkins=preservedOwnedSkins;state.equippedSkin=preservedOwnedSkins.includes(preservedEquippedSkin)?preservedEquippedSkin:'classic';state.gold=Math.max(state.gold,120);state.hp=calc().maxHp;clearAssassinPoison();clearDruidBearProgress();clearWindrangerProgress();clearPrimalTitanProgress();clearGodMushroomProgress();clearDemonicMushroomProgress();clearVoidMushroomProgress();phoenixReviveUsed=false;phoenixReviveAnim=0;clearGrimReaperProgress();currentTab='inventory';state.tab='inventory';inventoryFilter=null;enemy=makeEnemy(1);enemyIdentity++;elapsed=0;combatClock=0;spawnClock=0;enemyAttackClock=0;victoryTimer=0;particleClock=0;heroAttackAnim=0;heroDoubleShot=0;fireballAnim=0;arcaneStacks=0;arcaneTimer=0;arcaneBurstAnim=0;trueSightTimer=0;trueSightHits=0;fatalGazeAnim=0;astralStacks=0;astralStarAnim=0;enemyAttackAnim=0;deadTimer=0;sceneTick=0;tempestStun=0;tempestHaste=0;meteorBurn=0;meteorBurnTick=0;tempestCounter=0;weatherEffect=null;particles=[];updateEnemyHP();updateUI();renderTab();save();toast(`Rebirth ${rebirthData.count} complete — +${reward} Rebirth Stat points. Gold gains increased.`)}
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.tab==='codex')return;if(btn.dataset.tab==='rebirth'&&rebirthData.count<=0)return;if(btn.dataset.tab==='class'&&state.level<10){toast('Reach level 10 to choose a class.');return}currentTab=btn.dataset.tab;state.tab=currentTab;renderTab();save()}));
  $('#contentPanel').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.skinAction){buyOrEquipSkin(b.dataset.skinAction);return}if(b.dataset.inventoryFilter){inventoryFilter=b.dataset.inventoryFilter==='all'?null:b.dataset.inventoryFilter;state.inventoryPage=0;renderTab();return}if(b.dataset.rebirthUpgrade){buyRebirthUpgrade(b.dataset.rebirthUpgrade,Number(b.dataset.rebirthCount||1));return}if(b.dataset.inventoryPage){const filtered=inventoryFilter?state.bag.filter(it=>it.slot===inventoryFilter):state.bag;const pageCount=Math.max(1,Math.ceil(filtered.length/25));state.inventoryPage=Math.max(0,Math.min(pageCount-1,state.inventoryPage+(b.dataset.inventoryPage==='next'?1:-1)));renderTab();save();return}if(b.dataset.allocate)allocate(b.dataset.allocate,Number(b.dataset.allocateCount||1));if(b.dataset.upgrade)buyUpgrade(b.dataset.upgrade,Number(b.dataset.upgradeCount||1));if(b.dataset.equip)equipItem(Number(b.dataset.equip));if(b.dataset.sellAll!==undefined)sellAllUnequipped();else if(b.dataset.sell)sellItem(Number(b.dataset.sell));if(b.dataset.class)selectClass(b.dataset.class)});
  function updateCombatSpeedLabel(){
    $('#speedBtn').textContent=`×${state.speedMode}`;
  }
  $('#speedBtn').addEventListener('click',()=>{
    const index=COMBAT_SPEED_PRESETS.indexOf(Number(state.speedMode));
    state.speedMode=COMBAT_SPEED_PRESETS[(index<0?0:index+1)%COMBAT_SPEED_PRESETS.length];
    updateCombatSpeedLabel();
    save();
    toast(`Combat speed ×${state.speedMode}`);
  });
  $('#resetBtn').addEventListener('click',rebirth);
  $('#soundBtn').addEventListener('click',()=>toast('The forest keeps its own music.'));
  updateCombatSpeedLabel();updateUI();renderTab();resizeScene();drawScene();requestAnimationFrame(loop);
})();
