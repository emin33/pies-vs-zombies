// ============================================================
// PIES VS ZOMBIES — GAME STATE & SYSTEMS
// Grid, economy, wave director, combat, demo cars.
// Owns all entity lists and orchestrates the per-tick update.
// ============================================================

import {
    GAME, GRID, ECONOMY, DMG, PLANTS, ZOMBIES, PROJ,
    DEMO_CAR, LEVELS, getWaveBudget, recalcLayout,
    cellToPixel, laneY, rand, randInt, clamp, dist, weightedRandom,
} from './config.js';

import { Plant, Zombie, Projectile, DemoCar, BoostOrb } from './entities.js';

import {
    pieSplat, explosion, boostCollect, zombieDeath,
    plantPlace, floatingText, demoCarTrail, screenShake,
    invalidateBg,
} from './renderer.js';

// ────────────────────────────────────────────────────────────
// Game State
// ────────────────────────────────────────────────────────────

export class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        // Grid: grid[row][col] = Plant | null
        this.grid = Array.from({ length: GRID.ROWS }, () =>
            new Array(GRID.COLS).fill(null)
        );

        // Entity lists
        this.plants      = [];
        this.zombies     = [];
        this.projectiles = [];
        this.boostOrbs   = [];
        this.demoCars    = [];

        // Economy
        this.boost      = 0;
        this.salt       = 0;   // meta-currency (earned per kill)

        // Level / Wave
        this.level       = null;   // current LEVELS[n] object
        this.levelIdx    = 0;
        this.wave        = 0;      // current internal wave index (0-based)
        this.waveTimer   = 0;      // ms since last wave spawned
        this.waveHpTotal = 0;      // total HP of zombies in current wave
        this.waveDmgDone = 0;      // damage dealt to current-wave zombies
        this.wavesDone   = false;
        this.hugeWaveMsg = false;

        // Status
        this.playing     = false;
        this.won         = false;
        this.lost        = false;
        this.lostLane    = -1;     // which lane the breach happened in

        // Timing
        this.elapsed     = 0;

        // Sky drop timer
        this.skyTimer    = 5000;   // first drop a bit early

        // Selected seed / shovel
        this.selectedSeed = null;  // plant id string or null
        this.shovelActive = false;
        this.hasShovel    = false;

        // Seeds available this level
        this.seeds       = [];     // array of plant id strings
        this.seedCooldowns = {};   // { plantId: msRemaining }

        // Conveyor belt
        this.conveyor    = null;   // array of plant ids if active
        this.conveyorTimer = 0;
        this.conveyorQueue = [];   // available cards on belt
    }

    // ────────────────────────────────────────────────────────
    // Level Setup
    // ────────────────────────────────────────────────────────

    initLevel(levelIdx, chosenSeeds = null) {
        // Recalculate grid BEFORE reset so grid array gets the right dimensions
        const lv = LEVELS[levelIdx];
        const rowCount = Math.max(...lv.lanes) + 1;
        recalcLayout(rowCount);
        invalidateBg();

        this.reset();
        this.levelIdx = levelIdx;
        this.level    = lv;
        this.boost    = lv.boost0;
        this.playing  = true;
        this.elapsed  = 0;

        // Shovel (unlocked from level 1-4 onward)
        this.hasShovel = levelIdx >= 3;

        // Determine seeds
        if (this.level.conveyor) {
            this.conveyor = this.level.conveyor;
            this.seeds    = [];
            this.conveyorTimer = 3000; // first card in 3s
        } else if (chosenSeeds) {
            this.seeds = chosenSeeds;
        } else if (this.level.seeds) {
            this.seeds = [...this.level.seeds];
        }

        // Init cooldowns (all start ready)
        for (const sid of this.seeds) {
            this.seedCooldowns[sid] = 0;
        }

        // Demo cars (one per active lane)
        for (const row of this.level.lanes) {
            this.demoCars.push(new DemoCar(row));
        }

        // Start first wave after a brief delay
        this.waveTimer = -3000; // 3 second grace period before wave 1
    }

    // ────────────────────────────────────────────────────────
    // Main Update  (called every fixed tick, dt in ms)
    // ────────────────────────────────────────────────────────

    update(dt) {
        if (!this.playing) return;
        this.elapsed += dt;

        this._updateEconomy(dt);
        this._updatePlants(dt);
        this._updateProjectiles(dt);
        this._updateCombatProjectiles();
        this._updateZombies(dt);
        this._updateCombatZombies();
        this._updateDemoCars(dt);
        this._updateWaveDirector(dt);
        this._updateConveyor(dt);
        this._updateBoostOrbs(dt);
        this._cleanup();
    }

    // ────────────────────────────────────────────────────────
    // Economy — sky drops, boost orb spawning
    // ────────────────────────────────────────────────────────

    _updateEconomy(dt) {
        if (!this.level.skyDrops) return;

        this.skyTimer -= dt;
        if (this.skyTimer <= 0) {
            this.skyTimer = ECONOMY.SKY_DROP_INTERVAL;
            // Drop from random x within the grid area
            const x = rand(GRID.OFFSET_X + 40, GRID.RIGHT - 40);
            const y = rand(GRID.OFFSET_Y + 30, GRID.BOTTOM - 30);
            this.boostOrbs.push(new BoostOrb(x, y, ECONOMY.SKY_DROP_VALUE, true));
        }
    }

    _updateBoostOrbs(dt) {
        for (const orb of this.boostOrbs) orb.update(dt);
    }

    /** Collect orbs via click (legacy) or hover. */
    tryCollectOrb(px, py) {
        for (const orb of this.boostOrbs) {
            if (!orb.alive || orb.collecting) continue;
            if (dist(px, py, orb.x, orb.y) < ECONOMY.ORB_COLLECT_RADIUS) {
                orb.collect(60, 45);
                this.boost = clamp(this.boost + orb.value, 0, ECONOMY.MAX_BOOST);
                boostCollect(orb.x, orb.y);
                return true;
            }
        }
        return false;
    }

    /** Called every frame with current mouse position — hover to collect. */
    hoverCollectOrbs(mx, my) {
        for (const orb of this.boostOrbs) {
            if (!orb.alive || orb.collecting) continue;
            if (dist(mx, my, orb.x, orb.y) < ECONOMY.ORB_COLLECT_RADIUS * 0.7) {
                orb.collect(60, 45);
                this.boost = clamp(this.boost + orb.value, 0, ECONOMY.MAX_BOOST);
                boostCollect(orb.x, orb.y);
            }
        }
    }

    // ────────────────────────────────────────────────────────
    // Plants — update all plants, process events
    // ────────────────────────────────────────────────────────

    _updatePlants(dt) {
        // Update seed cooldowns
        for (const sid in this.seedCooldowns) {
            if (this.seedCooldowns[sid] > 0) {
                this.seedCooldowns[sid] -= dt;
                if (this.seedCooldowns[sid] < 0) this.seedCooldowns[sid] = 0;
            }
        }

        for (const plant of this.plants) {
            if (!plant.alive) continue;

            // Gather zombies ahead of this plant (to the right, approaching)
            const halfCell = GRID.CELL_W * 0.5;
            const ahead = this.zombies.filter(z =>
                z.alive && z.row === plant.row && z.x > plant.x - halfCell
            );

            const event = plant.update(dt, ahead);
            if (!event) continue;

            if (event.kind === 'shoot') {
                for (const pd of event.projs) {
                    this.projectiles.push(
                        new Projectile(pd.type, pd.x, pd.y, pd.row, pd.damage)
                    );
                }
            } else if (event.kind === 'produce') {
                this.boostOrbs.push(
                    new BoostOrb(event.x, event.y, event.value, false)
                );
            } else if (event.kind === 'melee') {
                // Instant kill target (Mixer)
                const z = event.target;
                if (z && z.alive) {
                    const died = z.takeDamage(DMG.INSTANT_KILL);
                    if (died) {
                        zombieDeath(z.x, z.y);
                        this.salt += 1;
                        this.waveDmgDone += z.maxHp + z.maxArmor;
                    }
                }
            } else if (event.kind === 'lunge') {
                // Wild Man — jump to target, instant kill, self-destruct after N uses
                const z = event.target;
                if (z && z.alive) {
                    const died = z.takeDamage(DMG.INSTANT_KILL);
                    this.waveDmgDone += Math.min(DMG.INSTANT_KILL, z.totalHp + DMG.INSTANT_KILL);
                    screenShake(6);
                    floatingText(z.x, z.y - 20, 'TRUCKED!', '#FFD700', 18);
                    if (died) { zombieDeath(z.x, z.y); this.salt += 2; }
                }
                if (event.used) {
                    plant.alive = false;
                    this._removeFromGrid(plant);
                }
            } else if (event.kind === 'stripArmor') {
                // Rumble Gandhi — strip metal armor from zombies in range
                const range = event.range * GRID.CELL_W;
                for (const z of this.zombies) {
                    if (!z.alive || z.row !== plant.row) continue;
                    if (Math.abs(z.x - plant.x) > range) continue;
                    if (z.armorHp > 0 && z.def.armor?.material === 'metal') {
                        z.armorHp = 0;
                        floatingText(z.x, z.y - 20, 'STRIPPED!', '#FF8800', 14);
                    }
                }
            }
        }
    }

    // ────────────────────────────────────────────────────────
    // Projectiles — move
    // ────────────────────────────────────────────────────────

    _updateProjectiles(dt) {
        for (const p of this.projectiles) p.update(dt);
    }

    // ────────────────────────────────────────────────────────
    // Combat: Projectile → Zombie
    // ────────────────────────────────────────────────────────

    _updateCombatProjectiles() {
        // Tarv's Tree: upgrade pies passing through to fire pies
        for (const p of this.projectiles) {
            if (!p.alive || p.projType === 'fire') continue;
            for (const plant of this.plants) {
                if (!plant.alive || plant.def.type !== 'passive') continue;
                if (plant.row !== p.row) continue;
                if (Math.abs(p.x - plant.x) < GRID.CELL_W * 0.5) {
                    p.projType = 'fire';
                    p.type = 'firePie';
                    p.damage = DMG.FIRE_PIE;
                    p.radius = 15;
                }
            }
        }

        for (const p of this.projectiles) {
            if (!p.alive) continue;

            for (const z of this.zombies) {
                if (!z.alive || z.row !== p.row) continue;

                // Hit check: projectile center within strike range of zombie
                const hitRange = p.radius + 16; // pie radius + zombie half-width
                if (dist(p.x, p.y, z.x, z.y) < hitRange) {
                    p.alive = false;

                    // Apply damage
                    const died = z.takeDamage(p.damage);
                    this.waveDmgDone += p.damage;

                    // Apply slow (frozen pie)
                    if (p.projType === 'frozen' && p.slowFact > 0) {
                        z.applySlow(p.slowFact, p.slowDur);
                    }

                    // Pie splat effect (THE STAR)
                    pieSplat(p.x, p.y, p.projType);

                    if (died) {
                        zombieDeath(z.x, z.y);
                        this.salt += 1;
                    }
                    break; // one projectile hits one zombie
                }
            }
        }
    }

    // ────────────────────────────────────────────────────────
    // Zombies — move
    // ────────────────────────────────────────────────────────

    _updateZombies(dt) {
        for (const z of this.zombies) z.update(dt);
    }

    // ────────────────────────────────────────────────────────
    // Combat: Zombie → Plant collision, mine triggers, vault
    // ────────────────────────────────────────────────────────

    _updateCombatZombies() {
        for (const z of this.zombies) {
            if (!z.alive || z.eating) continue;

            // Gargantuar imp throw check
            if (z.shouldThrowImp) {
                z.markImpSpawned();
                this._spawnImp(z);
            }

            // Check if zombie reached the demo car line
            if (z.x < DEMO_CAR.OFFSET_X + DEMO_CAR.WIDTH / 2) {
                this._zombieReachedEnd(z);
                continue;
            }

            // Balloon zombies float over ground plants entirely
            if (z.bypasses) continue;

            // Find first plant in this row that the zombie overlaps
            const plant = this._firstPlantInPath(z);
            if (!plant) continue;

            // Mine check — triggers on any zombie that reaches it
            if (plant.def.type === 'mine' && plant.armed) {
                plant.alive = false;
                this._removeFromGrid(plant);

                if (plant.def.stunDuration) {
                    // Jolt Mine Rat Trap — stun AoE, no damage
                    const stunR = (plant.def.stunRadius ?? 1) * GRID.CELL_W;
                    for (const sz of this.zombies) {
                        if (!sz.alive) continue;
                        if (Math.abs(sz.x - plant.x) < stunR && Math.abs(sz.row - plant.row) <= 1) {
                            sz.applySlow(0.01, plant.def.stunDuration); // near-frozen
                        }
                    }
                    explosion(plant.x, plant.y, 40);
                    floatingText(plant.x, plant.y - 20, 'STUNNED!', '#66BBFF', 18);
                } else if (plant.def.hypnotize) {
                    // Blackmail File — convert the zombie
                    z.hp = z.maxHp; // heal it
                    z.eating = false;
                    z._baseSpeed = -z._baseSpeed; // reverse direction
                    z.speed = -Math.abs(z.speed);  // walk right (toward other zombies)
                    floatingText(z.x, z.y - 20, 'TURNED!', '#AA44FF', 18);
                } else {
                    // Normal mine — instant kill
                    const died = z.takeDamage(plant.def.dmg);
                    this.waveDmgDone += Math.min(plant.def.dmg, z.totalHp + plant.def.dmg);
                    explosion(plant.x, plant.y, 55);
                    floatingText(plant.x, plant.y - 20, 'BURIED!', '#FFD700', 20);
                    if (died) { zombieDeath(z.x, z.y); this.salt += 2; }
                }
                continue;
            }

            // Vault check (Pole Vaulter) — jumps over non-wall plants
            if (z.def.special === 'vault' && !z.hasVaulted && plant.def.type !== 'wall') {
                z.tryVault(plant.x);
                continue;
            }

            // Crusher check (Gargantuar, Vehicle Fairy) — instant-kills the plant
            if (z.canCrush) {
                plant.alive = false;
                this._removeFromGrid(plant);
                floatingText(plant.x, plant.y - 15, 'CRUSHED!', '#FF4444', 16);
                screenShake(6);
                continue; // keeps walking, doesn't stop to eat
            }

            // Normal — start eating
            z.startEating(plant);
        }
    }

    /** Spawn an Imp thrown by a Gargantuar, landing ~5 cells ahead */
    _spawnImp(garg) {
        const impDef = ZOMBIES.imp;
        if (!impDef) return;
        const landX = garg.x - GRID.CELL_W * 5 - rand(0, GRID.CELL_W);
        const imp = new Zombie('imp', garg.row, Math.max(landX, GRID.OFFSET_X + 40), impDef);
        this.zombies.push(imp);
        floatingText(garg.x, garg.y - 30, 'IMP!', '#FF8800', 16);
    }

    _firstPlantInPath(zombie) {
        // Find the rightmost plant in this row that the zombie has reached.
        // Zombie "reaches" a plant when its center enters the plant's cell.
        const halfCell = GRID.CELL_W * 0.5;
        let best = null;
        let bestX = -Infinity;
        for (const plant of this.plants) {
            if (!plant.alive || plant.row !== zombie.row) continue;
            if (zombie.x <= plant.x + halfCell && zombie.x >= plant.x - halfCell) {
                if (plant.x > bestX) {
                    best  = plant;
                    bestX = plant.x;
                }
            }
        }
        return best;
    }

    _zombieReachedEnd(zombie) {
        // Try to trigger demo car
        const car = this.demoCars.find(c => c.row === zombie.row && c.available);
        if (car) {
            car.trigger();
            screenShake(8);
        } else {
            // No car — game over
            this.lost = true;
            this.lostLane = zombie.row;
            this.playing = false;
        }
    }

    // ────────────────────────────────────────────────────────
    // Demo Cars — rush across lane, kill everything
    // ────────────────────────────────────────────────────────

    _updateDemoCars(dt) {
        for (const car of this.demoCars) {
            if (!car.triggered) continue;
            car.update(dt);
            demoCarTrail(car.x - 20, car.y);

            // Kill all zombies the car passes
            for (const z of this.zombies) {
                if (!z.alive || z.row !== car.row) continue;
                if (z.x < car.x + 25 && z.x > car.x - 10) {
                    z.takeDamage(Infinity);
                    zombieDeath(z.x, z.y);
                }
            }
        }
    }

    // ────────────────────────────────────────────────────────
    // Wave Director — PvZ point-budget spawning algorithm
    // ────────────────────────────────────────────────────────

    _updateWaveDirector(dt) {
        if (this.wavesDone) {
            // Check if all zombies are dead → victory
            if (this.zombies.every(z => !z.alive)) {
                this.won     = true;
                this.playing = false;
            }
            return;
        }

        this.waveTimer += dt;

        // Wave trigger: 50% HP threshold OR 20-second timer
        const hpTrigger  = this.waveHpTotal > 0 &&
                           this.waveDmgDone >= this.waveHpTotal * 0.5;
        const timeTrigger = this.waveTimer >= 20000;

        if (this.wave === 0 && this.waveTimer >= 0) {
            // Spawn first wave
            this._spawnWave();
        } else if (this.wave > 0 && this.wave < this.level.waves && (hpTrigger || timeTrigger)) {
            this._spawnWave();
        }
    }

    _spawnWave() {
        const lv   = this.level;
        const wIdx = this.wave;
        const total = lv.waves;

        // Huge wave check (every 10th wave, 1-indexed → wIdx 9, 19, 29…)
        const isHuge  = total > 3 && (wIdx + 1) % 10 === 0;
        const isFinal = wIdx === total - 1;

        if (isHuge) {
            this.hugeWaveMsg = true;
            setTimeout(() => { this.hugeWaveMsg = false; }, 3000);
        }

        // Calculate budget
        const budget = getWaveBudget(wIdx, total);

        // Build eligible zombie pool
        const eligible = lv.types
            .map(id => ZOMBIES[id])
            .filter(zd => zd && zd.wt > 0 && zd.minWave <= wIdx + 1);

        // Spend budget via weighted random selection
        let remaining = budget;
        const toSpawn = [];

        // Add flag zombie on huge waves
        if (isHuge && ZOMBIES.flag) {
            toSpawn.push(ZOMBIES.flag);
        }

        while (remaining > 0 && eligible.length > 0) {
            // Filter to affordable
            const affordable = eligible.filter(zd => zd.pts <= remaining);
            if (affordable.length === 0) break;

            const chosen = weightedRandom(affordable);
            toSpawn.push(chosen);
            remaining -= chosen.pts;
        }

        // Actually spawn them with slight stagger
        let totalHp = 0;
        const activeLanes = lv.lanes;
        for (let i = 0; i < toSpawn.length; i++) {
            const zd  = toSpawn[i];
            const row = activeLanes[randInt(0, activeLanes.length - 1)];
            const spawnX = GAME.WIDTH + rand(30, 150) + i * rand(25, 60);
            const zombie = new Zombie(zd.id, row, spawnX, zd);
            this.zombies.push(zombie);
            totalHp += zombie.totalHp;
        }

        // Reset wave tracking
        this.waveHpTotal = totalHp;
        this.waveDmgDone = 0;
        this.waveTimer   = 0;
        this.wave++;

        if (this.wave >= total) {
            this.wavesDone = true;
        }
    }

    // ────────────────────────────────────────────────────────
    // Conveyor Belt (Level 1-10 style)
    // ────────────────────────────────────────────────────────

    _updateConveyor(dt) {
        if (!this.conveyor) return;

        this.conveyorTimer -= dt;
        if (this.conveyorTimer <= 0 && this.conveyorQueue.length < 8) {
            // Deal a random card from the conveyor pool
            const id = this.conveyor[randInt(0, this.conveyor.length - 1)];
            this.conveyorQueue.push(id);
            this.conveyorTimer = rand(3000, 5500);
        }
    }

    // ────────────────────────────────────────────────────────
    // Cleanup — remove dead entities
    // ────────────────────────────────────────────────────────

    _cleanup() {
        // Plants
        for (let i = this.plants.length - 1; i >= 0; i--) {
            if (!this.plants[i].alive) {
                const p = this.plants[i];
                this._removeFromGrid(p);
                floatingText(p.x, p.y - 10, 'OOPSY!', '#FF4444', 14);
                this.plants.splice(i, 1);
            }
        }

        // Zombies
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const z = this.zombies[i];
            if (!z.alive) {
                // Jack-in-the-box: AoE stun on death
                if (z.def.special === 'jackInBox') {
                    explosion(z.x, z.y, 50);
                    // Stun nearby plants in 3x3 area
                    for (const p of this.plants) {
                        if (!p.alive) continue;
                        if (Math.abs(p.x - z.x) < GRID.CELL_W * 1.5 &&
                            Math.abs(p.y - z.y) < GRID.CELL_H * 1.5) {
                            // Stun: set fire timer to a long delay
                            if (p.fireTimer !== undefined) p.fireTimer = 3000;
                        }
                    }
                }
                this.zombies.splice(i, 1);
            }
        }

        // Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            if (!this.projectiles[i].alive) this.projectiles.splice(i, 1);
        }

        // Boost orbs
        for (let i = this.boostOrbs.length - 1; i >= 0; i--) {
            if (!this.boostOrbs[i].alive) this.boostOrbs.splice(i, 1);
        }
    }

    // ────────────────────────────────────────────────────────
    // Player Actions
    // ────────────────────────────────────────────────────────

    /** Place a plant on the grid. Returns true on success. */
    placePlant(plantId, col, row) {
        const def = PLANTS[plantId];
        if (!def) return false;

        // Check lane is active
        if (!this.level.lanes.includes(row)) return false;

        // Check cell is empty
        if (this.grid[row][col] !== null) return false;

        // Check cost (skip for conveyor)
        if (!this.conveyor) {
            if (this.boost < def.cost) return false;
            if (this.seedCooldowns[plantId] > 0) return false;
            this.boost -= def.cost;
            this.seedCooldowns[plantId] = def.recharge;
        }

        // Create plant
        const plant = new Plant(plantId, col, row, def);
        plant.placedAt = this.elapsed;
        this.plants.push(plant);
        this.grid[row][col] = plant;

        // Placement effect
        plantPlace(plant.x, plant.y);

        // Instant type: detonate immediately (Kronovi Spikes)
        if (def.type === 'instant') {
            this._detonateInstant(plant);
        }

        return true;
    }

    _detonateInstant(plant) {
        const isLaneClear = plant.def.laneClear; // Descent of a Malder (Jalapeno)
        const aoe = plant.def.aoe ?? 1;

        for (const z of this.zombies) {
            if (!z.alive) continue;
            let hit = false;
            if (isLaneClear) {
                // Full lane clear — hit everything in the same row
                hit = z.row === plant.row;
            } else {
                // AoE grid radius (Kronovi Spikes)
                const zCol = Math.floor((z.x - GRID.OFFSET_X) / GRID.CELL_W);
                hit = Math.abs(zCol - plant.col) <= aoe && Math.abs(z.row - plant.row) <= aoe;
            }
            if (hit) {
                const died = z.takeDamage(plant.def.dmg);
                this.waveDmgDone += Math.min(plant.def.dmg, z.totalHp + plant.def.dmg);
                if (died) { zombieDeath(z.x, z.y); this.salt += 2; }
            }
        }

        if (isLaneClear) {
            // Red shockwave across the lane
            const ly = plant.y;
            for (let fx = GRID.OFFSET_X; fx < GRID.RIGHT; fx += 60) {
                explosion(fx, ly, 30);
            }
            screenShake(10);
            floatingText(plant.x, plant.y - 30, 'RAGE!', '#FF4444', 24);
        } else {
            explosion(plant.x, plant.y, 70);
            floatingText(plant.x, plant.y - 30, "KRONOVI!", '#FFD700', 22);
        }

        plant.alive = false;
        this._removeFromGrid(plant);
    }

    /** Remove plant using the shovel. */
    shovelPlant(col, row) {
        const plant = this.grid[row]?.[col];
        if (!plant) return false;
        // Refund 0 sun (consistent with PvZ — no refund)
        plant.alive = false;
        this._removeFromGrid(plant);
        return true;
    }

    _removeFromGrid(plant) {
        if (plant.row >= 0 && plant.row < GRID.ROWS &&
            plant.col >= 0 && plant.col < GRID.COLS) {
            if (this.grid[plant.row][plant.col] === plant) {
                this.grid[plant.row][plant.col] = null;
            }
        }
    }

    /** Use a conveyor card. Returns the plant id or null. */
    useConveyorCard(index) {
        if (!this.conveyor || index < 0 || index >= this.conveyorQueue.length) {
            return null;
        }
        return this.conveyorQueue.splice(index, 1)[0];
    }

    // ────────────────────────────────────────────────────────
    // Queries
    // ────────────────────────────────────────────────────────

    canPlace(plantId, col, row) {
        if (!this.level.lanes.includes(row)) return false;
        if (this.grid[row][col] !== null) return false;
        const def = PLANTS[plantId];
        if (!def) return false;
        if (!this.conveyor) {
            if (this.boost < def.cost) return false;
            if (this.seedCooldowns[plantId] > 0) return false;
        }
        return true;
    }

    getWaveProgress() {
        if (!this.level) return 0;
        return clamp(this.wave / this.level.waves, 0, 1);
    }
}
