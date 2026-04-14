// ============================================================
// PIES VS ZOMBIES — CONFIGURATION & GAME DATA
// All constants, stats, level definitions, and color palettes.
// Single source of truth for every number in the game.
// ============================================================

// ── Core Settings ──────────────────────────────────────────

export const GAME = {
    WIDTH: 1280,
    HEIGHT: 720,
    TICK_RATE: 1000 / 60, // ~16.67ms fixed timestep (60 updates/s)
};

// ── Grid Layout ────────────────────────────────────────────
// 5 lanes (rows) x 9 columns. Each cell holds one plant.
// The grid is positioned with margins for the bakery (left),
// zombie approach zone (right), seed tray (top), and info bar (bottom).

export const GRID = {
    ROWS: 5,       // 5 for day/night, 6 for pool/fog (set per level)
    COLS: 9,
    CELL_W: 80,
    CELL_H: 100,
    OFFSET_X: 248, // bakery + demo car lane + one grid gap before playable area
    OFFSET_Y: 0,   // computed by recalcLayout()
    SEED_TRAY_H: 80,
    BOTTOM_BAR_H: 40,
};

/** Recompute derived grid values. Call when row count changes. */
export function recalcLayout(rows) {
    if (rows != null) GRID.ROWS = rows;
    // Center the grid vertically between seed tray and bottom bar
    const available = GAME.HEIGHT - GRID.SEED_TRAY_H - GRID.BOTTOM_BAR_H;
    GRID.CELL_H  = Math.min(120, Math.floor(available / GRID.ROWS));
    GRID.OFFSET_Y = GRID.SEED_TRAY_H + Math.floor((available - GRID.ROWS * GRID.CELL_H) / 2);
    GRID.WIDTH   = GRID.COLS * GRID.CELL_W;
    GRID.HEIGHT  = GRID.ROWS * GRID.CELL_H;
    GRID.RIGHT   = GRID.OFFSET_X + GRID.WIDTH;
    GRID.BOTTOM  = GRID.OFFSET_Y + GRID.HEIGHT;
}
// Initial layout for 5-row levels
recalcLayout(5);

// ── Economy ────────────────────────────────────────────────
// "Boost" replaces Sun. Orange orbs fall from sky and are
// produced by Boost Flowers. Players click to collect.

export const ECONOMY = {
    STARTING_BOOST: 50,
    SKY_DROP_INTERVAL: 10000,   // ms between falling boost orbs
    SKY_DROP_VALUE: 25,
    SKY_DROP_LIFETIME: 8000,    // ms before uncollected orb vanishes
    MAX_BOOST: 9990,
    ORB_COLLECT_RADIUS: 60,     // px click radius to collect
    ORB_FALL_SPEED: 80,         // px/s while falling from sky
    ORB_MAGNETIC_SPEED: 600,    // px/s when being collected (flies to HUD)
};

// ── Damage System ──────────────────────────────────────────
// 1 NDS (Normal Damage Shot) = 20 HP = one standard pie hit.
// All health pools and damage values derive from this unit.

export const DMG = {
    NDS: 20,                   // base pie damage
    INSTANT_KILL: 1800,        // Cherry Bomb / Potato Mine / etc.
    ZOMBIE_EAT_DPS: 100,      // HP/s zombies deal to plants
    ZOMBIE_EAT_CHILLED: 50,   // HP/s when slowed
    FIRE_PIE: 40,              // fire pie (through Tarv's Tree later)
    FIRE_SPLASH: 20,           // splash damage from fire pie
};

// ── Recharge Tiers ─────────────────────────────────────────

export const RECHARGE = {
    FAST: 7500,      // 7.5 seconds
    SLOW: 30000,     // 30 seconds
    VERY_SLOW: 50000, // 50 seconds
};

// ── Color Palette ──────────────────────────────────────────

export const CLR = {
    // Sky
    SKY_TOP:     '#87CEEB',
    SKY_BOTTOM:  '#C5E8F0',

    // Lawn rows alternate light/dark
    LAWN_A:      '#7EC850',
    LAWN_B:      '#6DB844',
    GRID_LINE:   'rgba(0,0,0,0.06)',
    GRID_HOVER:  'rgba(255,255,255,0.22)',
    GRID_VALID:  'rgba(255,200,50,0.30)',
    GRID_INVALID:'rgba(255,50,50,0.20)',

    // Bakery building (left side)
    BAKERY_WALL:   '#F5DEB3',
    BAKERY_ROOF:   '#8B4513',
    BAKERY_TRIM:   '#D2691E',
    BAKERY_DOOR:   '#654321',
    BAKERY_WINDOW: '#87CEEB',
    BAKERY_SIGN:   '#FFF8E7',
    BAKERY_SIGN_TEXT: '#8B4513',
    BAKERY_AWNING: '#CC3333',
    BAKERY_AWNING_STRIPE: '#FFFFFF',

    // Dirt / path along right side
    PATH_LIGHT: '#C4A46C',
    PATH_DARK:  '#A88A50',

    // ── PIE COLORS (THE STAR OF THE SHOW) ──
    PIE_CRUST:       '#D4A054',
    PIE_CRUST_DARK:  '#B87E3A',
    PIE_CRUST_LIGHT: '#E8C078',
    PIE_CRUST_RIM:   '#A0642A',
    PIE_FILLING:     '#FFF5E0',
    PIE_FILLING_SWIRL:'#F0E0C0',
    PIE_TIN:         '#C8C8C8',
    PIE_TIN_DARK:    '#A0A0A0',
    PIE_FROZEN:      '#6495ED',
    PIE_FROZEN_LIGHT:'#8FB8F0',
    PIE_FROZEN_FROST:'#D0E8FF',
    PIE_FIRE:        '#FF4500',
    PIE_FIRE_GLOW:   '#FFD700',
    PIE_SHADOW:      'rgba(139,90,43,0.30)',
    PIE_SPLAT_A:     '#D4A054',
    PIE_SPLAT_B:     '#FFF5E0',
    PIE_SPLAT_C:     '#B87E3A',

    // Boost orb (resource)
    BOOST_ORB:    '#FF6B00',
    BOOST_GLOW:   '#FFA040',
    BOOST_INNER:  '#FFD700',
    BOOST_BG:     '#3D2010',

    // Zombie palette
    Z_SKIN:       '#7BB062',
    Z_SKIN_DARK:  '#5A8A4A',
    Z_SKIN_LIGHT: '#9ACA84',
    Z_SHIRT:      '#554466',
    Z_PANTS:      '#445566',
    Z_SHOES:      '#3A3A3A',
    Z_EYES:       '#FF4444',
    Z_EYES_GLOW:  '#FF0000',
    Z_TIE:        '#884444',
    Z_HAIR:       '#3A3030',
    Z_CONE:       '#FF8C00',
    Z_CONE_STRIPE:'#FF6600',
    Z_CONE_TIP:   '#CC5500',
    Z_BUCKET:     '#8888AA',
    Z_BUCKET_SHINE:'#AAAABB',
    Z_BUCKET_DARK:'#666688',
    Z_FLAG:       '#DD4444',
    Z_FLAG_POLE:  '#8B6914',
    Z_POLE:       '#AA8844',  // pole-vaulter pole

    // Plant palette
    P_BAKER_HAT:    '#FFFFFF',
    P_BAKER_BAND:   '#CC3333',
    P_BAKER_APRON:  '#F5F5DC',
    P_BAKER_SKIN:   '#F0C8A0',
    P_BAKER_HAIR:   '#6B4226',
    P_FLOWER_ORANGE:'#FF6B00',
    P_FLOWER_CENTER:'#FFD700',
    P_FLOWER_PETAL: '#FF8C00',
    P_FLOWER_STEM:  '#228B22',
    P_FLOWER_LEAF:  '#2E8B30',
    P_WALL_BUN:     '#D4952A',
    P_WALL_BUN_TOP: '#E8AA3A',
    P_WALL_PATTY:   '#6B3A1A',
    P_WALL_CHEESE:  '#FFC107',
    P_BURIER_DIRT:  '#8B6914',
    P_BURIER_DIRT_L:'#AA8830',
    P_BURIER_LEAF:  '#228B22',
    P_OCEAN_BLUE:   '#4169E1',
    P_OCEAN_SPLASH: '#87CEEB',
    P_OCEAN_APRON:  '#4488CC',
    P_MIXER_STEEL:  '#C0C0C0',
    P_MIXER_BOWL:   '#A0A0B0',
    P_MIXER_BASE:   '#888888',
    P_MIXER_DOUGH:  '#F5DEB3',
    P_DAVID_HAT:    '#FFFFFF',
    P_DAVID_SKIN:   '#D4A574',
    P_DAVID_APRON:  '#CC3333',

    // Kronovi Spikes (Cherry Bomb)
    SPIKE_BALL:     '#FF4500',
    SPIKE_GLOW:     '#FFD700',
    SPIKE_SPIKE:    '#FFAA00',

    // Demo Car (Lawnmower)
    DEMO_BODY:      '#FF4500',
    DEMO_WINDOW:    '#87CEEB',
    DEMO_WHEEL:     '#333333',
    DEMO_ACCENT:    '#FFD700',
    DEMO_FLAME:     '#FF6347',
    DEMO_FLAME_IN:  '#FFFF00',

    // UI
    UI_BG:          '#2C1810',
    UI_BG_LIGHT:    '#3D2317',
    UI_BORDER:      '#8B4513',
    UI_TEXT:         '#FFF5E0',
    UI_TEXT_DARK:    '#2C1810',
    UI_HIGHLIGHT:    '#FF6B00',
    UI_COOLDOWN:     'rgba(0,0,0,0.55)',
    UI_SEED_BG:      '#4A3728',
    UI_SEED_BORDER:  '#8B6914',
    UI_SEED_READY:   '#6DB844',
    UI_SEED_LOCKED:  '#555555',
    UI_BUTTON:       '#8B4513',
    UI_BUTTON_HOVER: '#A0522D',
    UI_BUTTON_TEXT:  '#FFF5E0',
    UI_SHOVEL:       '#888888',
    UI_SHOVEL_HANDLE:'#8B6914',
    UI_WAVE_BG:      'rgba(0,0,0,0.35)',
    UI_WAVE_FILL:    '#FF6B00',
    UI_WAVE_FLAG:    '#CC3333',

    // Effects
    EXPLODE_INNER:  '#FFFF00',
    EXPLODE_MID:    '#FF8C00',
    EXPLODE_OUTER:  '#FF4500',
    FREEZE_BLUE:    '#ADD8E6',
    SCREEN_FLASH:   'rgba(255,255,255,0.30)',
    SHADOW:         'rgba(0,0,0,0.20)',
    CRIT_TEXT:      '#FFD700',
};

// ── Projectile Properties ──────────────────────────────────

export const PROJ = {
    pie: {
        speed: 400,       // px/s
        radius: 13,
        damage: DMG.NDS,
        type: 'normal',
    },
    frozenPie: {
        speed: 400,
        radius: 13,
        damage: DMG.NDS,
        type: 'frozen',
        slowFactor: 0.5,
        slowDuration: 10000,
    },
    firePie: {
        speed: 400,
        radius: 15,
        damage: DMG.FIRE_PIE,
        splashDamage: DMG.FIRE_SPLASH,
        type: 'fire',
    },
    tear: {
        speed: 250,        // slower — arcing lob
        radius: 11,
        damage: DMG.NDS * 2,
        splashRadius: 60,  // px splash radius
        splashDamage: DMG.NDS,
        type: 'lob',
    },
};

// ── Plant Definitions ──────────────────────────────────────
// All 8 World 1 (Bakery Lawn) plants with full mechanical stats.
// Types: shooter, producer, instant, wall, mine, melee

export const PLANTS = {
    pieSlinger: {
        id:       'pieSlinger',
        name:     'Pie Slinger',
        desc:     'Hurls freshly baked pies at anything that moves.',
        flavor:   'Order up!',
        cost:     100,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'shooter',
        dmg:      DMG.NDS,
        fireRate: 1425,       // ms between volleys
        range:    Infinity,   // full lane
        proj:     'pie',
        volleys:  1,          // pies per volley
        unlock:   '1-1',
        order:    0,
    },
    boostFlower: {
        id:       'boostFlower',
        name:     'Boost Flower',
        desc:     'Generates boost orbs for the player.',
        flavor:   'The Bakery runs on boost.',
        cost:     50,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'producer',
        prodInterval: 24000,  // ms between boost orb production
        prodFirst:    7000,   // ms before first orb
        prodValue:    25,     // boost per orb
        unlock:   '1-1',
        order:    1,
    },
    kronoviSpikes: {
        id:       'kronoviSpikes',
        name:     'Kronovi Spikes',
        desc:     'One-use explosive. Obliterates everything in a radius.',
        flavor:   "It's Kronovi baby!",
        cost:     150,
        recharge: RECHARGE.VERY_SLOW,
        hp:       Infinity,
        type:     'instant',
        dmg:      DMG.INSTANT_KILL,
        aoe:      1,          // grid-cell radius from center → 3x3
        unlock:   '1-2',
        order:    2,
    },
    freedomWall: {
        id:       'freedomWall',
        name:     'Freedom Burgers',
        desc:     "Can't aim, can't rotate, but god help you if you try to get past him.",
        flavor:   'The dance never stops.',
        cost:     50,
        recharge: RECHARGE.SLOW,
        hp:       4000,
        type:     'wall',
        cracks:   [1333, 2667], // damage taken thresholds for visual cracks
        unlock:   '1-3',
        order:    3,
    },
    burier: {
        id:       'burier',
        name:     'The Burier',
        desc:     'Buries explosive pies beneath the lawn. Arm time required.',
        flavor:   "Tarv couldn't bury a wolf, but he'll bury you.",
        cost:     25,
        recharge: RECHARGE.SLOW,
        hp:       300,
        type:     'mine',
        armTime:  15000,      // ms to arm (vulnerable while buried)
        dmg:      DMG.INSTANT_KILL,
        unlock:   '1-5',
        order:    4,
    },
    oceanBlaster: {
        id:       'oceanBlaster',
        name:     'Ocean Blaster',
        desc:     'Hurls water-logged pies that slow enemies on impact.',
        flavor:   "GET OCEAN'D!",
        cost:     175,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'shooter',
        dmg:      DMG.NDS,
        fireRate: 1425,
        range:    Infinity,
        proj:     'frozenPie',
        volleys:  1,
        slowFactor:   0.5,    // halves zombie speed
        slowDuration: 10000,  // ms
        unlock:   '1-6',
        order:    5,
    },
    theMixer: {
        id:       'theMixer',
        name:     'The Mixer',
        desc:     'Industrial mixer that grabs zombies whole. 42-second processing time.',
        flavor:   'Set to PUREE.',
        cost:     150,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'melee',
        dmg:      DMG.INSTANT_KILL,
        chewTime: 42000,      // ms spent processing (vulnerable)
        reach:    1.5,        // grid cells in front
        unlock:   '1-7',
        order:    6,
    },
    doublingDavid: {
        id:       'doublingDavid',
        name:     'Doubling David',
        desc:     'Chef Tarv fires two pies per volley.',
        flavor:   'Double the pies, double the damage.',
        cost:     200,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'shooter',
        dmg:      DMG.NDS,
        fireRate: 1425,
        range:    Infinity,
        proj:     'pie',
        volleys:  2,          // fires 2 pies per volley
        unlock:   '1-8',
        order:    7,
    },

    // ── World 2: Midnight Tourneys ────────────────────────

    humanL: {
        id:       'humanL',
        name:     'The Human L',
        desc:     'Fires pies at double speed. Mald Meter builds as nearby defenders die.',
        flavor:   'Three goals stand to his name, yet still somehow they lose the game.',
        cost:     200,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'shooter',
        dmg:      DMG.NDS,
        fireRate: 712,        // half of Pie Slinger = ~2x fire rate
        range:    Infinity,
        proj:     'pie',
        volleys:  1,
        maldMeter:     0,     // 0-100, builds when nearby plants die
        maldRadius:    2,     // grid-cell radius to detect deaths
        maldPerDeath:  25,    // meter gain per death
        carryDuration: 10000, // ms of triple-fire carry mode
        carryFireRate: 475,   // ~3x Pie Slinger fire rate
        exhaustDuration: 3000,// ms of exhaustion after carry mode
        exhaustFireRate: 2850,// very slow while exhausted
        unlock:   '2-1',
        order:    8,
    },
    kbmJerry: {
        id:       'kbmJerry',
        name:     'KBM Jerry',
        desc:     'Lobs tears in an arc. Splash damage hits groups.',
        flavor:   'Softer than most — he malds in a minute.',
        cost:     300,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'lobber',
        dmg:      DMG.NDS * 2,
        fireRate: 3000,       // slower than shooters
        range:    Infinity,
        proj:     'tear',
        splashRadius: 60,     // px splash
        splashDmg:    DMG.NDS,
        unlock:   '2-3',
        order:    9,
    },
    nightmareMine: {
        id:       'nightmareMine',
        name:     'Nightmare Mine',
        desc:     'Free. Short range. Disappears after one attack. Night-only.',
        flavor:   '"Are you Nightmare?" became our refrain.',
        cost:     0,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'mine',
        armTime:  1000,       // Puff-shroom arms fast
        dmg:      DMG.NDS,    // low damage (like Puff-shroom)
        range:    3,          // grid cells — short range
        nightOnly: true,
        vanishAfterAttack: true,
        unlock:   '2-2',
        order:    10,
    },

    // ── World 3: Get Ocean'd ──────────────────────────────

    tarvsTree: {
        id:       'tarvsTree',
        name:     "Tarv's Tree",
        desc:     'Pies passing through become fire pies (2x damage + burn DOT).',
        flavor:   'The tree man stands tall. The wolf does not.',
        cost:     175,
        recharge: RECHARGE.SLOW,
        hp:       300,
        type:     'passive',  // does not attack — buffs passing projectiles
        buffType: 'fire',     // converts pies to firePie
        dmgMultiplier: 2,
        burnDot:  DMG.NDS * 0.5,  // burn damage per tick
        burnDuration: 3000,       // ms burn lasts
        unlock:   '3-1',
        order:    11,
    },
    tarvsShell: {
        id:       'tarvsShell',
        name:     "Tarv's Shell",
        desc:     'Very high HP wall. Cannot be vaulted over.',
        flavor:   "Eighty hours last two weeks. That's way overboard.",
        cost:     125,
        recharge: RECHARGE.SLOW,
        hp:       8000,
        type:     'wall',
        cracks:   [2667, 5333],
        antiVault: true,      // pole vaulters cannot jump this
        unlock:   '3-3',
        order:    12,
    },

    // ── World 4: The Dark Winter ──────────────────────────

    descentOfAMalder: {
        id:       'descentOfAMalder',
        name:     'Descent of a Malder',
        desc:     'Full-lane rage explosion. Destroys all enemies in the lane.',
        flavor:   'So I rage, not just for fun. In every match, we\'re outdone.',
        cost:     125,
        recharge: RECHARGE.VERY_SLOW,
        hp:       Infinity,
        type:     'instant',
        dmg:      DMG.INSTANT_KILL,
        aoe:      'lane',     // full lane (different from Kronovi's radius)
        unlock:   '4-1',
        order:    13,
    },
    rumbleGandhi: {
        id:       'rumbleGandhi',
        name:     'Rumble Gandhi',
        desc:     'Strips metal armor from zombies in range.',
        flavor:   'What happened to my second amendment right?',
        cost:     100,
        recharge: RECHARGE.FAST,
        hp:       300,
        type:     'support',
        stripRange: 3,        // grid cells
        stripCooldown: 15000, // ms between pulls
        stripMaterial: 'metal',
        unlock:   '4-3',
        order:    14,
    },
    wildMan: {
        id:       'wildMan',
        name:     'Wild Man',
        desc:     'Jumps to nearest zombie and one-shots it. 2 uses.',
        flavor:   'Soon may the Wild Man come, to lay the wood and lurk some bum.',
        cost:     50,
        recharge: RECHARGE.SLOW,
        hp:       300,
        type:     'lunger',
        dmg:      DMG.INSTANT_KILL,
        maxJumps: 2,          // can hit two targets before retiring
        jumpSpeed: 600,       // px/s while leaping
        unlock:   '4-5',
        order:    15,
    },

    // ── World 5: Old Town Rat Tunnels ─────────────────────

    blackmailFile: {
        id:       'blackmailFile',
        name:     'Blackmail File',
        desc:     'Converts one zombie to fight for your side. Single use.',
        flavor:   'One by one we collect every fail.',
        cost:     75,
        recharge: RECHARGE.SLOW,
        hp:       300,
        type:     'mine',
        armTime:  1000,
        dmg:      0,
        hypnotize: true,      // converts zombie instead of damaging
        unlock:   '5-1',
        order:    16,
    },
    joltMineRatTrap: {
        id:       'joltMineRatTrap',
        name:     'Jolt Mine Rat Trap',
        desc:     'Stuns all enemies in small AoE for 3 seconds. No damage.',
        flavor:   'Straight from the Old Town Rats playbook.',
        cost:     75,
        recharge: RECHARGE.SLOW,
        hp:       300,
        type:     'mine',
        armTime:  5000,
        dmg:      0,
        stunDuration: 3000,   // ms stun
        stunRadius:   1,      // grid-cell radius AoE
        unlock:   '5-3',
        order:    17,
    },
};

// Sorted plant IDs by unlock order
export const PLANT_ORDER = Object.values(PLANTS)
    .sort((a, b) => a.order - b.order)
    .map(p => p.id);

// ── Zombie Definitions ─────────────────────────────────────
// All 5 World 1 zombie types with full mechanical stats.
// speed = seconds to cross one grid cell (lower = faster).
// armor = { type, hp, material, cracks[] } or null.

export const ZOMBIES = {
    basic: {
        id:      'basic',
        name:    'The Random Third',
        desc:    "Has no idea what's happening. Stumbles forward.",
        hp:      200,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     1,       // wave budget point cost
        wt:      4000,    // selection weight (higher = more likely)
        minWave: 1,
        special: null,
    },
    flag: {
        id:      'flag',
        name:    'The Tourney Flagger',
        desc:    'Sprints in with a tournament bracket flag. Signals huge waves.',
        hp:      200,
        speed:   3.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     0,       // not budget-selectable
        wt:      0,       // never randomly chosen
        minWave: 1,
        special: 'flag',
    },
    conehead: {
        id:      'conehead',
        name:    'Hardstuck Harry',
        desc:    'Diamond 3, cone for protection. Thinks he belongs in Champion.',
        hp:      200,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   {
            type: 'helmet',
            hp: 370,
            material: 'plastic',
            cracks: [130, 260],
        },
        pts:     2,
        wt:      3500,
        minWave: 3,
        special: null,
    },
    poleVaulter: {
        id:      'poleVaulter',
        name:    'The Prejumper',
        desc:    'Jumps BEFORE the ball is even hit. Vaults over the first defender.',
        hp:      340,
        speed:   2.5,           // fast before vault
        speedPost: 4.7,         // slow after vault
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     2,
        wt:      3000,
        minWave: 6,
        special: 'vault',       // jumps over first plant encountered
    },
    buckethead: {
        id:      'buckethead',
        name:    'The Meta Slave',
        desc:    'Copied every loadout. Bucket on head. 5x basic durability.',
        hp:      200,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   {
            type: 'helmet',
            hp: 1100,
            material: 'metal',
            cracks: [350, 700],
        },
        pts:     4,
        wt:      3500,
        minWave: 8,
        special: null,
    },

    // ── World 2+ Zombies ──────────────────────────────────────

    newspaper: {
        id:      'newspaper',
        name:    'Don the Sniper',
        desc:    'Hides behind a laptop shield. Rages when it breaks.',
        hp:      200,
        speed:   4.7,
        speedRaged: 1.8,         // doubles speed when shield breaks
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   {
            type: 'shield',
            hp: 150,
            material: 'plastic',
            cracks: [50, 100],
        },
        pts:     2,
        wt:      2500,
        minWave: 1,
        special: 'newspaper',    // triggers rage on armor break
    },
    dancer: {
        id:      'dancer',
        name:    'MJP BeanBurrito',
        desc:    'Fraud baker. Charges ahead recklessly and dies easily.',
        hp:      190,
        speed:   2.5,            // fast
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     1,
        wt:      2000,
        minWave: 4,
        special: null,
    },
    football: {
        id:      'football',
        name:    'The Vehicle Fairy',
        desc:    'Heavily armored. Crushes plants. Leaves a slowing trail.',
        hp:      200,
        speed:   2.5,            // fast
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   {
            type: 'helmet',
            hp: 1400,
            material: 'metal',
            cracks: [450, 900],
        },
        pts:     7,
        wt:      3000,
        minWave: 6,
        special: 'crush',
    },
    jackInBox: {
        id:      'jackInBox',
        name:    'TikTok Algorithm',
        desc:    'Erratic speed. Explodes on death, stunning nearby defenders.',
        hp:      340,
        speed:   2.2,            // base fast
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     3,
        wt:      2000,
        minWave: 4,
        special: 'jackInBox',
    },
    balloon: {
        id:      'balloon',
        name:    'The Boost Chaser',
        desc:    'Floats over ground defenses. Only hit by lobbed attacks.',
        hp:      200,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   { type: 'balloon', hp: 20, material: 'none', cracks: [] },
        pts:     2,
        wt:      3000,
        minWave: 3,
        special: 'balloon',
    },
    snitch: {
        id:      'snitch',
        name:    'Jded the Snitch',
        desc:    'Reveals and disables hidden/buried defenders.',
        hp:      340,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     3,
        wt:      1500,
        minWave: 5,
        special: 'snitch',
    },
    gargantuar: {
        id:      'gargantuar',
        name:    'The GaySecs Tank',
        desc:    'Massive HP. Crushes defenders. Throws an Imp at 50% HP.',
        hp:      3000,
        speed:   4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     10,
        wt:      1000,
        minWave: 10,
        special: 'gargantuar',
    },
    imp: {
        id:      'imp',
        name:    'The Imp-ostor',
        desc:    'Tiny fraud thrown deep into your defenses by the Tank.',
        hp:      200,
        speed:   2.5,            // fast
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     0,
        wt:      0,              // never randomly selected — thrown by gargantuar
        minWave: 1,
        special: null,
    },
    digger: {
        id:      'digger',
        name:    'The Rat',
        desc:    'Tunnels underground to the left edge, surfaces and eats backward.',
        hp:      300,
        speed:   2.5,            // fast underground
        speedPost: 4.7,          // slow after surfacing
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   { type: 'helmet', hp: 100, material: 'metal', cracks: [50] },
        pts:     4,
        wt:      2000,
        minWave: 1,
        special: 'digger',
    },
    pogo: {
        id:      'pogo',
        name:    'The Prejumper Pro',
        desc:    'Bounces continuously over ALL plants. Magnet steals the stick.',
        hp:      340,
        speed:   2.5,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   null,
        pts:     4,
        wt:      2000,
        minWave: 6,
        special: 'pogo',
    },
    bungee: {
        id:      'bungee',
        name:    'The Drop Shot',
        desc:    'Drops from the sky to steal a plant.',
        hp:      450,
        speed:   0,              // doesn't walk — drops vertically
        eatDps:  0,
        armor:   null,
        pts:     3,
        wt:      3000,
        minWave: 1,
        special: 'bungee',
    },
    ladder: {
        id:      'ladder',
        name:    'The Shortcut',
        desc:    'Places a ladder over the first wall, letting all zombies climb over.',
        hp:      340,
        speed:   2.5,
        speedPost: 4.7,
        eatDps:  DMG.ZOMBIE_EAT_DPS,
        armor:   { type: 'ladder', hp: 500, material: 'metal', cracks: [200, 400] },
        pts:     4,
        wt:      1500,
        minWave: 2,
        special: 'ladder',
    },
    catapultZ: {
        id:      'catapultZ',
        name:    'The Siege Engine',
        desc:    'Rolls in and lobs basketballs at the farthest-back plant.',
        hp:      660,
        speed:   4.7,
        eatDps:  0,
        armor:   null,
        pts:     5,
        wt:      1500,
        minWave: 4,
        special: 'catapult',
    },
};

// ── Level Definitions (World 1: The Bakery Lawn) ───────────
// 10 levels following PvZ's structure exactly.
// lanes: array of active row indices (0-4). Tutorial starts with fewer.
// seeds: forced seed list (null → player chooses from unlocked pool).
// chooseSeedCount: 0 = forced seeds; 6+ = player picks N seeds.
// conveyor: array of plant IDs dealt on a conveyor belt, or null.

export const LEVELS = [
    // 1-1: Tutorial — one lane, generous starting boost
    {
        id: '1-1', world: 1, num: 1,
        name: 'The Bakery Lawn', sub: 'Welcome to the Bakery!',
        lanes: [2],
        flags: 0, waves: 3,
        types: ['basic'],
        seeds: ['pieSlinger', 'boostFlower'],
        chooseSeedCount: 0,
        boost0: 150, skyDrops: true, conveyor: null,
    },
    // 1-2: Three lanes, introduces flag zombie
    {
        id: '1-2', world: 1, num: 2,
        name: 'The Bakery Lawn', sub: 'More lanes, more problems.',
        lanes: [1, 2, 3],
        flags: 1, waves: 10,
        types: ['basic', 'flag'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-3: Full five lanes, introduces conehead
    {
        id: '1-3', world: 1, num: 3,
        name: 'The Bakery Lawn', sub: 'Full yard.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes', 'freedomWall'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-4: Standard, unlocks the shovel
    {
        id: '1-4', world: 1, num: 4,
        name: 'The Bakery Lawn', sub: 'The oven heats up.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes', 'freedomWall'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
        reward: 'shovel',
    },
    // 1-5: Introduces The Burier (Potato Mine)
    {
        id: '1-5', world: 1, num: 5,
        name: 'The Bakery Lawn', sub: 'Dig deep.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes', 'freedomWall', 'burier'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-6: Introduces Pole Vaulter + Ocean Blaster (Snow Pea)
    {
        id: '1-6', world: 1, num: 6,
        name: 'The Bakery Lawn', sub: "They're jumping now.",
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'poleVaulter'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes', 'freedomWall', 'burier', 'oceanBlaster'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-7: Introduces The Mixer (Chomper)
    {
        id: '1-7', world: 1, num: 7,
        name: 'The Bakery Lawn', sub: 'Set to PUREE.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'poleVaulter'],
        seeds: ['pieSlinger', 'boostFlower', 'kronoviSpikes', 'freedomWall', 'burier', 'oceanBlaster', 'theMixer'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-8: First seed selection screen, introduces Buckethead + Doubling David
    {
        id: '1-8', world: 1, num: 8,
        name: 'The Bakery Lawn', sub: 'Choose your loadout.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'poleVaulter', 'buckethead'],
        seeds: null,
        chooseSeedCount: 6,
        boost0: 50, skyDrops: true, conveyor: null,
    },
    // 1-9: Zombie note, 2-flag level
    {
        id: '1-9', world: 1, num: 9,
        name: 'The Bakery Lawn', sub: 'A note from the horde.',
        lanes: [0, 1, 2, 3, 4],
        flags: 2, waves: 20,
        types: ['basic', 'flag', 'conehead', 'poleVaulter', 'buckethead'],
        seeds: null,
        chooseSeedCount: 6,
        boost0: 50, skyDrops: true, conveyor: null,
        note: "Dear Bakery Defenders,\n\nWe don't want your pies.\nWe want your BRAINS.\nOkay fine, also the pies.\n\n— The Random Thirds",
    },
    // 1-10: Conveyor-belt finale
    {
        id: '1-10', world: 1, num: 10,
        name: 'The Bakery Lawn', sub: 'ORDER UP!',
        lanes: [0, 1, 2, 3, 4],
        flags: 2, waves: 20,
        types: ['basic', 'flag', 'conehead', 'poleVaulter', 'buckethead'],
        seeds: null,
        chooseSeedCount: 0,
        boost0: 0, skyDrops: false,
        conveyor: ['pieSlinger', 'boostFlower', 'freedomWall', 'kronoviSpikes', 'burier', 'oceanBlaster'],
    },

    // ════════════════════════════════════════════════════════
    // WORLD 2: MIDNIGHT TOURNEYS (Night)
    // No sky boost drops. Graves spawn boost pads instead.
    // Mushroom/night plants are awake. Darker atmosphere.
    // ════════════════════════════════════════════════════════

    {
        id: '2-1', world: 2, num: 1,
        name: 'Midnight Tourneys', sub: 'No boost falls from the sky.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper'],
        seeds: ['pieSlinger', 'boostFlower', 'freedomWall', 'kronoviSpikes', 'burier', 'nightmareMine'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-2', world: 2, num: 2,
        name: 'Midnight Tourneys', sub: 'Round 2. It always goes badly.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper'],
        seeds: ['pieSlinger', 'boostFlower', 'freedomWall', 'kronoviSpikes', 'burier', 'nightmareMine', 'oceanBlaster'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-3', world: 2, num: 3,
        name: 'Midnight Tourneys', sub: 'Don holds angles.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer'],
        seeds: ['pieSlinger', 'boostFlower', 'freedomWall', 'kronoviSpikes', 'burier', 'nightmareMine', 'oceanBlaster', 'blackmailFile'],
        chooseSeedCount: 0,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-4', world: 2, num: 4,
        name: 'Midnight Tourneys', sub: 'The pressure mounts.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-5', world: 2, num: 5,
        name: 'Midnight Tourneys', sub: 'Overtime.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-6', world: 2, num: 6,
        name: 'Midnight Tourneys', sub: 'The Vehicle Fairy descends.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter', 'football'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-7', world: 2, num: 7,
        name: 'Midnight Tourneys', sub: 'TikTok has entered the chat.',
        lanes: [0, 1, 2, 3, 4],
        flags: 1, waves: 10,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter', 'jackInBox'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-8', world: 2, num: 8,
        name: 'Midnight Tourneys', sub: 'Full bracket.',
        lanes: [0, 1, 2, 3, 4],
        flags: 2, waves: 20,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter', 'football', 'jackInBox', 'buckethead'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
    },
    {
        id: '2-9', world: 2, num: 9,
        name: 'Midnight Tourneys', sub: 'A note from the horde.',
        lanes: [0, 1, 2, 3, 4],
        flags: 2, waves: 20,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter', 'football', 'jackInBox', 'buckethead'],
        seeds: null,
        chooseSeedCount: 7,
        boost0: 50, skyDrops: false, conveyor: null,
        isNight: true,
        note: "Dear Bakers,\n\nWe heard you have a night shift now.\nWe also have a night shift.\nOurs involves eating brains.\n\n— The Tourney Flaggers",
    },
    {
        id: '2-10', world: 2, num: 10,
        name: 'Midnight Tourneys', sub: 'LAST CALL!',
        lanes: [0, 1, 2, 3, 4],
        flags: 2, waves: 20,
        types: ['basic', 'flag', 'conehead', 'newspaper', 'dancer', 'poleVaulter', 'football', 'jackInBox', 'buckethead'],
        seeds: null,
        chooseSeedCount: 0,
        boost0: 0, skyDrops: false,
        conveyor: ['pieSlinger', 'nightmareMine', 'freedomWall', 'kronoviSpikes', 'oceanBlaster', 'blackmailFile', 'descentMalder'],
        isNight: true,
    },
];

// ── Wave Budget Computation ────────────────────────────────
// Determines point budget for each internal wave. Mirrors PvZ's
// algorithm: budgets ramp per 3 waves, huge waves (every 10th)
// get a large spike. Budget is spent by weighted-random zombie
// selection until exhausted.

export function getWaveBudget(waveIdx, totalWaves) {
    // Tutorial (0-flag) levels
    if (totalWaves <= 3) {
        return [1, 1, 2][waveIdx] || 2;
    }

    const FLAG_SIZE = 10;
    const flagNum  = Math.floor(waveIdx / FLAG_SIZE);
    const posInFlag = waveIdx % FLAG_SIZE;
    const isHuge   = posInFlag === FLAG_SIZE - 1;

    if (isHuge) {
        // Huge wave: flag 0→10 pts, flag 1→20 pts, etc.
        return (flagNum + 1) * 10;
    }

    // Normal waves ramp +1 every 3 waves within the flag period
    const base = flagNum * 3 + 1;
    const ramp = Math.floor(posInFlag / 3);
    return base + ramp;
}

// ── Seed Tray UI Layout ────────────────────────────────────

export const SEED_TRAY = {
    X: 120,
    Y: 8,
    SLOT_W: 55,
    SLOT_H: 70,
    GAP: 2,
    MAX_SLOTS: 8,
    SHOVEL_GAP: 12,
    SHOVEL_W: 50,
    SHOVEL_H: 68,
};
// Compute shovel X dynamically based on slot count
SEED_TRAY.shovelX = function(slotCount) {
    return this.X + slotCount * (this.SLOT_W + this.GAP) + this.SHOVEL_GAP;
};

// ── Demo Car (Lawnmower) Settings ──────────────────────────

export const DEMO_CAR = {
    OFFSET_X: 200,       // x position (in the gap between bakery and grid)
    WIDTH: 48,
    HEIGHT: 30,
    SPEED: 900,           // px/s when triggered (rushes across the lane)
    DMG: Infinity,
    END_BONUS: 50,        // gold value if unused at level end
};

// ── Flavor Text & Tips ─────────────────────────────────────

export const TIPS = [
    "Remember: boost management wins games. Unless you're Burgers.",
    "Tarv would like you to know that white oaks support over 500 species of caterpillar.",
    "If at first you don't succeed, blame your teammates.",
    "The oven is hot. Your gameplay is not.",
    "Fun fact: Freedom Burgers has never successfully rotated. Not once.",
    "Doubling David fires two pies because one was never enough for Tarv.",
    "Pro tip: Place Boost Flowers early. Economy wins games.",
    "The Random Thirds are coming. They have no plan. That's what makes them dangerous.",
    "Ocean Blaster tip: slow them down, then light them up.",
    "The Mixer doesn't negotiate. It purees.",
    "Freedom Burgers absorbs damage and vibes. That's his whole thing.",
    "Place The Burier in front — it's cheap and one-shots anything.",
    "The Meta Slave copied every loadout. The bucket stays on.",
    "Pies fly. Zombies die. That's the Bakery way.",
    "Hardstuck Harry thinks he belongs in Champion. He does not.",
];

export const MSG = {
    waveStart:   'ORDER UP!',
    hugeWave:    'THE OVEN IS HOT!',
    finalWave:   'LAST BATCH!',
    plantDown:   'OOPSY!',
    victory:     'Another batch of oopsy pies, freshly served.',
    defeat:      'The Bakery is closed.\n(Tarv went back to Rocket League.)',
    pauseTip:    'Paused. Unlike Burgers, who never pauses before prejumping.',
};

// ── Utility ────────────────────────────────────────────────

/** Convert grid cell (col, row) to pixel center coordinates */
export function cellToPixel(col, row) {
    return {
        x: GRID.OFFSET_X + col * GRID.CELL_W + GRID.CELL_W * 0.5,
        y: GRID.OFFSET_Y + row * GRID.CELL_H + GRID.CELL_H * 0.5,
    };
}

/** Convert pixel position to grid cell { col, row } or null if out-of-grid */
export function pixelToCell(px, py) {
    const col = Math.floor((px - GRID.OFFSET_X) / GRID.CELL_W);
    const row = Math.floor((py - GRID.OFFSET_Y) / GRID.CELL_H);
    if (col < 0 || col >= GRID.COLS || row < 0 || row >= GRID.ROWS) return null;
    return { col, row };
}

/** Get center-Y of a lane (row index) */
export function laneY(row) {
    return GRID.OFFSET_Y + row * GRID.CELL_H + GRID.CELL_H * 0.5;
}

/** Get left-X of a column */
export function colX(col) {
    return GRID.OFFSET_X + col * GRID.CELL_W;
}

/** Linear interpolation */
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

/** Clamp value between min and max */
export function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
}

/** Random float in [lo, hi) */
export function rand(lo, hi) {
    return lo + Math.random() * (hi - lo);
}

/** Random integer in [lo, hi] inclusive */
export function randInt(lo, hi) {
    return Math.floor(lo + Math.random() * (hi - lo + 1));
}

/** Distance between two points */
export function dist(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

/** Weighted random selection: items = [{...any, wt: number}] → returns one item */
export function weightedRandom(items) {
    let total = 0;
    for (const it of items) total += it.wt;
    if (total <= 0) return items[0];
    let roll = Math.random() * total;
    for (const it of items) {
        roll -= it.wt;
        if (roll <= 0) return it;
    }
    return items[items.length - 1];
}
