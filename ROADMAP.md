# Pies vs Zombies — Development Roadmap

## Phase 1: Core Gameplay Loop (World 1) ✅ MOSTLY BUILT
All code exists. Needs testing and bug fixes.

### Done
- [x] Game engine (loop, canvas, DPI scaling, input)
- [x] Config system (all plant/zombie/level data)
- [x] Renderer (background, bakery, grid, particles, effects)
- [x] Procedural sprites (8 plants, 5 zombies, pie projectile, boost orbs, demo cars)
- [x] Entity classes (Plant, Zombie, Projectile, DemoCar, BoostOrb)
- [x] Game state (grid, economy, wave director, combat)
- [x] UI (menu, seed selection, HUD, victory/defeat screens)
- [x] Audio (procedural placeholder sounds via Web Audio API)
- [x] Main entry point with state machine
- [x] Menu screen with ORDER UP
- [x] Dynamic grid layout (adapts to row count per level)
- [x] Bakery storefront (compact, proportional)

### Needs Testing & Bug Fixing
- [ ] Plant placement (click seed → click grid cell)
- [ ] Pie Slinger shooting mechanics
- [ ] Doubling David double-shot
- [ ] Ocean Blaster frozen pie + slow effect
- [ ] Boost Flower production cycle
- [ ] Freedom Burgers (Wall-nut) damage states + visual cracks
- [ ] The Burier arming timer + mine detonation
- [ ] The Mixer grab + 42-second chew
- [ ] Kronovi Spikes 3x3 explosion
- [ ] Pie-zombie collision detection
- [ ] Pie splat particle effect on impact
- [ ] Zombie-plant collision (eating)
- [ ] Pole Vaulter vault-over mechanic
- [ ] Buckethead/Conehead armor damage + visual degradation
- [ ] Boost orb collection (click to collect)
- [ ] Demo car triggering on zombie breach
- [ ] Win condition (all waves cleared + all zombies dead)
- [ ] Lose condition (zombie reaches bakery)
- [ ] Level progression (1-1 → 1-2 → ... → 1-10)
- [ ] Seed selection screen (levels 1-8, 1-9)
- [ ] Conveyor belt mode (level 1-10)
- [ ] Shovel tool
- [ ] Cooldown overlay on seed cards
- [ ] Zombie note display (level 1-9)
- [ ] Pause menu (P key)

### QA Features Needed
- [ ] Pause overlay with resume/quit buttons
- [ ] FPS counter toggle (F key — exists but needs testing)
- [ ] Debug info panel (wave number, entity counts)
- [ ] Skip-to-level for testing

---

## Phase 2: Polish & Juice
- [ ] Pie impact — bigger splat, more satisfying particles
- [ ] Screen shake tuning (explosions, demo car)
- [ ] Zombie walk animation smoothness
- [ ] Plant idle animations (bobbing, breathing)
- [ ] Boost Flower pulse animation on produce
- [ ] Freedom Burgers dance animation polish
- [ ] Death animations (zombie poof, plant wilt)
- [ ] Wave announcement text ("ORDER UP!", "THE OVEN IS HOT!")
- [ ] Victory/defeat screen polish
- [ ] Sound effect tuning
- [ ] Music integration (user's original tracks)
- [ ] Loading screen / splash

---

## Phase 3: World 2 — Midnight Tourneys (Night)
- [ ] Night environment (dark, neon-lit)
- [ ] No sky boost drops — gravestone boost pads instead
- [ ] Gravestone spawning + ambush mechanic
- [ ] Nightmare Mine (Puff-shroom) — free, short range, night only
- [ ] Tarv's Tree (Torchwood) — pie passthrough buff
- [ ] Tarv's Shell (Tall-nut) — blocks vaulters
- [ ] Grave Buster equivalent
- [ ] Hypno-shroom equivalent (Blackmail File)
- [ ] Night-specific zombies (Tourney Flaggers, Boost Chasers)
- [ ] Newspaper Zombie equivalent (Don the Sniper)
- [ ] New wave director rules for night

---

## Phase 4: World 3 — Get Ocean'd (Pool)
- [ ] 6-lane grid (4 grass + 2 water)
- [ ] Water lane rendering
- [ ] Lily Pad equivalent (Boost Pad Rafts)
- [ ] Aquatic zombie variants
- [ ] Tangle Kelp equivalent
- [ ] Squash equivalent (Wild Man)
- [ ] Threepeater equivalent
- [ ] Snorkel/Dolphin Rider zombies

---

## Phase 5: World 4 — The Dark Winter (Fog)
- [ ] Fog visibility system (obscure right columns)
- [ ] Plantern equivalent (Stadium Lights)
- [ ] Blover equivalent
- [ ] Split Pea / Starfruit equivalents
- [ ] Magnet-shroom equivalent (Rumble Gandhi)
- [ ] Balloon Zombie equivalent (Boost Chaser)
- [ ] Digger Zombie equivalent

---

## Phase 6: World 5 — Old Town Rat Tunnels (Roof)
- [ ] Sloped roof grid (lobbed projectiles required)
- [ ] Flower Pot equivalent
- [ ] Catapult plants (KBM Jerry, Cabbage-pult, Melon-pult)
- [ ] Bungee Zombie, Ladder Zombie, Catapult Zombie equivalents
- [ ] Gargantuar equivalent (GaySecs Tank)
- [ ] Boss fight: Mt. Kronovi

---

## Phase 7: Meta Systems
- [ ] The Museum (Crazy Dave's shop)
- [ ] Salt currency + persistent progression
- [ ] Upgrade plants (Human L as Gatling Pea, etc.)
- [ ] Upgrade cost inflation in Survival
- [ ] Freedom Tarvers Lounge (Zen Garden)
- [ ] Almanac
- [ ] Second playthrough with increased difficulty

---

## Phase 8: Bonus Modes
- [ ] Rat Dubs (stealth survival)
- [ ] Rumble Roulette (random seeds)
- [ ] Banner or Bust (timed rescue)
- [ ] The Warden's Arena (build + defend)
- [ ] Survival: Endless equivalent

---

## Phase 9: Discord Activity Integration
- [ ] Discord Embedded App SDK integration
- [ ] OAuth2 authentication
- [ ] Activity manifest
- [ ] HTTPS serving
- [ ] Bundler setup (Vite)
- [ ] Testing in Discord client

---

## Music & Audio
Music files go in `assets/audio/`. The game loads them via `audio.playMusic(url)`.

### Expected files:
- `assets/audio/world1.mp3` — World 1: The Bakery Lawn
- `assets/audio/world2.mp3` — World 2: Midnight Tourneys
- `assets/audio/world3.mp3` — World 3: Get Ocean'd
- `assets/audio/world4.mp3` — World 4: The Dark Winter
- `assets/audio/world5.mp3` — World 5: Old Town Rat Tunnels
- `assets/audio/boss.mp3` — Final World: Mt. Kronovi
- `assets/audio/menu.mp3` — Menu theme
- `assets/audio/victory.mp3` — Victory jingle (optional, we have procedural)
- `assets/audio/defeat.mp3` — Defeat jingle (optional)

Sound effects are procedurally generated (Web Audio API) and can be swapped for real files later.
