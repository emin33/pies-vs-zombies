// ============================================================
// PIES VS ZOMBIES — ENTITIES
// Plant, Zombie, Projectile, DemoCar classes.
// Each class owns its own state and per-tick update logic.
// Game-level orchestration (spawning, combat) is in game.js.
// ============================================================

import {
    GAME, GRID, DMG, PROJ, DEMO_CAR,
    cellToPixel, laneY, rand, clamp,
} from './config.js';

// ────────────────────────────────────────────────────────────
// Plant
// ────────────────────────────────────────────────────────────

export class Plant {
    constructor(id, col, row, def) {
        this.id       = id;        // e.g. 'pieSlinger'
        this.col      = col;
        this.row      = row;
        this.def      = def;       // ref into PLANTS config
        this.hp       = def.hp === Infinity ? Infinity : def.hp;
        this.maxHp    = def.hp;
        this.alive    = true;
        this.placedAt = 0;         // set by game.js (elapsed time)

        const pos = cellToPixel(col, row);
        this.x = pos.x;
        this.y = pos.y;

        // Shooter
        this.fireTimer = def.fireRate ?? 0;  // counts down
        this.shooting  = false;               // visual flag
        this.shootAnim = 0;                   // ms remaining

        // Producer (Boost Flower)
        this.prodTimer = def.prodFirst ?? def.prodInterval ?? 0;

        // Mine (Burier)
        this.armed    = def.type !== 'mine';  // mines start un-armed
        this.armTimer = def.armTime ?? 0;

        // Melee (Mixer)
        this.chewing   = false;
        this.chewTimer = 0;
    }

    /** Returns an event object or null. */
    update(dt, zombiesAhead) {
        if (!this.alive) return null;

        // Shoot animation cooldown
        if (this.shootAnim > 0) {
            this.shootAnim -= dt;
            this.shooting = this.shootAnim > 0;
        }

        switch (this.def.type) {
            case 'shooter': return this._shooter(dt, zombiesAhead);
            case 'lobber':  return this._shooter(dt, zombiesAhead); // same as shooter, different proj
            case 'producer':return this._producer(dt);
            case 'mine':    return this._mine(dt);
            case 'melee':   return this._melee(dt, zombiesAhead);
            case 'lunger':  return this._lunger(dt, zombiesAhead);
            case 'support': return this._support(dt);
            case 'passive': return null; // Tarv's Tree — handled in game.js combat
            case 'wall':    return null;
            case 'instant': return null;
            default:        return null;
        }
    }

    // ── Shooter ────────────────────────────────────────────

    _shooter(dt, zombiesAhead) {
        const hasTarget = zombiesAhead.length > 0;
        if (!hasTarget) {
            // Idle — keep timer topped off so first shot is instant
            this.fireTimer = Math.min(this.fireTimer, this.def.fireRate * 0.5);
            return null;
        }

        this.fireTimer -= dt;
        if (this.fireTimer > 0) return null;

        this.fireTimer = this.def.fireRate;
        this.shooting  = true;
        this.shootAnim = 200;

        const projs = [];
        const volleys = this.def.volleys ?? 1;
        for (let i = 0; i < volleys; i++) {
            projs.push({
                type:   this.def.proj,
                x:      this.x + 22,
                y:      this.y - 10 + i * 14,
                row:    this.row,
                damage: this.def.dmg,
            });
        }
        return { kind: 'shoot', projs };
    }

    // ── Producer ───────────────────────────────────────────

    _producer(dt) {
        this.prodTimer -= dt;
        if (this.prodTimer > 0) return null;

        this.prodTimer = this.def.prodInterval;
        return {
            kind:  'produce',
            value: this.def.prodValue,
            x:     this.x + rand(-10, 10),
            y:     this.y - 20 + rand(-5, 5),
        };
    }

    // ── Mine ───────────────────────────────────────────────

    _mine(dt) {
        if (this.armed) return null;
        this.armTimer -= dt;
        if (this.armTimer <= 0) this.armed = true;
        return null;
    }

    // ── Melee ──────────────────────────────────────────────

    _melee(dt, zombiesAhead) {
        if (this.chewing) {
            this.chewTimer -= dt;
            if (this.chewTimer <= 0) this.chewing = false;
            return null;
        }

        // Reach check (about 1.5 cells in front)
        const reach = (this.def.reach ?? 1.5) * GRID.CELL_W;
        const target = zombiesAhead.find(z =>
            z.alive && z.x > this.x && z.x - this.x < reach
        );
        if (!target) return null;

        this.chewing  = true;
        this.chewTimer = this.def.chewTime;
        return { kind: 'melee', target };
    }

    // ── Lunger (Wild Man / Squash) ─────────────────────────

    _lunger(dt, zombiesAhead) {
        if (!this._lungeReady) {
            // Brief delay before first lunge
            this._lungeDelay = (this._lungeDelay ?? 500) - dt;
            if (this._lungeDelay <= 0) this._lungeReady = true;
            return null;
        }
        if (this._lungesDone >= (this.def.maxLunges ?? 2)) return null;
        // Find closest zombie in the lane
        let closest = null, closestDist = Infinity;
        for (const z of zombiesAhead) {
            if (!z.alive) continue;
            const d = Math.abs(z.x - this.x);
            if (d < closestDist) { closest = z; closestDist = d; }
        }
        if (!closest || closestDist > GRID.CELL_W * 6) return null;
        this._lungesDone = (this._lungesDone ?? 0) + 1;
        // Jump to target — game.js handles damage and removal
        return { kind: 'lunge', target: closest, used: this._lungesDone >= (this.def.maxLunges ?? 2) };
    }

    // ── Support (Rumble Gandhi / Magnet-shroom) ────────────

    _support(dt) {
        this._supportTimer = (this._supportTimer ?? this.def.pullInterval ?? 15000) - dt;
        if (this._supportTimer > 0) return null;
        this._supportTimer = this.def.pullInterval ?? 15000;
        return { kind: 'stripArmor', range: this.def.pullRange ?? 3 };
    }

    // ── Damage ─────────────────────────────────────────────

    takeDamage(amount) {
        if (this.hp === Infinity) return false;
        this.hp -= amount;
        if (this.hp <= 0) { this.hp = 0; this.alive = false; return true; }
        return false;
    }

    /** 0 = pristine, 1 = cracked, 2 = very cracked */
    get damageLevel() {
        const cracks = this.def.cracks;
        if (!cracks || this.hp === Infinity) return 0;
        const taken = this.maxHp - this.hp;
        return taken >= cracks[1] ? 2 : taken >= cracks[0] ? 1 : 0;
    }
}

// ────────────────────────────────────────────────────────────
// Zombie
// ────────────────────────────────────────────────────────────

export class Zombie {
    constructor(id, row, spawnX, def) {
        this.id       = id;
        this.row      = row;
        this.def      = def;
        this.alive    = true;

        // Health
        this.hp       = def.hp;
        this.maxHp    = def.hp;
        this.armorHp  = def.armor ? def.armor.hp : 0;
        this.maxArmor = this.armorHp;

        // Position
        this.x = spawnX;
        this.y = laneY(row);

        // Speed: convert "seconds per cell" → "px/s"
        this._baseSpeed = GRID.CELL_W / def.speed;
        this.speed      = this._baseSpeed;

        // Eating state
        this.eating = false;
        this.target = null;

        // Slow
        this.slowed    = false;
        this.slowTimer = 0;
        this.slowFact  = 1;

        // Vault (Pole Vaulter)
        this.hasVaulted = false;

        // Raged (Newspaper/Don the Sniper — speeds up when shield breaks)
        this.raged = false;

        // Gargantuar — throws imp at 50% HP
        this.threwImp = false;

        // Balloon — floats over ground plants
        this.floating = def.special === 'balloon';
        this.popped   = false; // balloon popped, falls to ground

        // Jack-in-the-box — erratic speed
        this._jibTimer = 0;
        this._jibFast  = false;

        // Crusher — gargantuar/vehicle instant-kills plants
        this.crushes = def.special === 'crush' || def.special === 'gargantuar';

        // Death animation
        this.deathTimer = 0;
    }

    update(dt) {
        if (!this.alive) return;
        const s = dt / 1000;

        // Slow tick-down
        if (this.slowed) {
            this.slowTimer -= dt;
            if (this.slowTimer <= 0) {
                this.slowed   = false;
                this.slowFact = 1;
                this._recalcSpeed();
            }
        }

        // Jack-in-the-box erratic speed
        if (this.def.special === 'jackInBox') {
            this._jibTimer -= dt;
            if (this._jibTimer <= 0) {
                this._jibFast = !this._jibFast;
                this._jibTimer = 500 + Math.random() * 1500;
                this._recalcSpeed();
            }
        }

        // Eating (crushers skip eating — they instant-kill in game.js)
        if (this.eating) {
            if (!this.target || !this.target.alive) {
                this.eating = false;
                this.target = null;
            } else {
                const dps = this.slowed ? DMG.ZOMBIE_EAT_CHILLED : this.def.eatDps;
                this.target.takeDamage(dps * s);
                return; // stand still while eating
            }
        }

        // Walk left
        this.x -= this.speed * s;

        return null; // game.js checks for events via properties
    }

    // ── Slow ───────────────────────────────────────────────

    applySlow(factor, duration) {
        this.slowed    = true;
        this.slowFact  = factor;
        this.slowTimer = duration;
        this._recalcSpeed();
    }

    _recalcSpeed() {
        let base = this._baseSpeed;
        if (this.def.special === 'vault' && this.hasVaulted && this.def.speedPost) {
            base = GRID.CELL_W / this.def.speedPost;
        }
        // Newspaper rage: double speed when shield breaks
        if (this.raged && this.def.speedRaged) {
            base = GRID.CELL_W / this.def.speedRaged;
        }
        // Jack-in-the-box erratic bursts
        if (this.def.special === 'jackInBox') {
            base *= this._jibFast ? 2.0 : 0.5;
        }
        this.speed = base * this.slowFact;
    }

    // ── Damage ─────────────────────────────────────────────

    takeDamage(amount) {
        if (this.armorHp > 0) {
            const hadArmor = this.armorHp > 0;
            this.armorHp -= amount;
            if (this.armorHp <= 0) {
                const overflow = -this.armorHp;
                this.armorHp = 0;
                this.hp -= overflow;
                // Trigger rage when shield breaks (Don the Sniper / Newspaper)
                if (hadArmor && this.def.speedRaged && !this.raged) {
                    this.raged = true;
                    this._recalcSpeed();
                }
            }
        } else {
            this.hp -= amount;
        }
        // Gargantuar throws imp at 50% HP
        if (this.def.special === 'gargantuar' && !this.threwImp &&
            this.hp <= this.maxHp * 0.5 && this.hp > 0) {
            this.threwImp = true;
            // game.js will check this flag and spawn the imp
        }
        if (this.hp <= 0) { this.hp = 0; this.alive = false; return true; }
        return false;
    }

    get totalHp()    { return this.hp + this.armorHp; }
    get hpRatio()    { return this.hp / this.maxHp; }
    get armorRatio() { return this.maxArmor > 0 ? this.armorHp / this.maxArmor : 0; }

    // ── Eating ─────────────────────────────────────────────

    startEating(plant) {
        this.eating = true;
        this.target = plant;
    }

    // ── Vault ──────────────────────────────────────────────

    /** Try to vault. Returns true if vaulted. */
    tryVault(plantX) {
        if (this.def.special !== 'vault' || this.hasVaulted) return false;
        this.hasVaulted = true;
        this.x = plantX - GRID.CELL_W * 0.6;
        this._recalcSpeed();
        return true;
    }

    /** Pop a balloon zombie's balloon, making it ground-level. */
    popBalloon() {
        if (!this.floating) return;
        this.floating = false;
        this.popped = true;
    }

    /** Whether this zombie bypasses a ground-level plant. */
    get bypasses() {
        return this.floating;
    }

    /** Whether this zombie crushes plants instead of eating them. */
    get canCrush() {
        return this.crushes;
    }

    /** Whether this zombie needs to throw an imp (checked by game.js). */
    get shouldThrowImp() {
        return this.def.special === 'gargantuar' && this.threwImp &&
               !this._impSpawned;
    }

    /** Mark the imp as spawned so we don't re-throw. */
    markImpSpawned() { this._impSpawned = true; }
}

// ────────────────────────────────────────────────────────────
// Projectile
// ────────────────────────────────────────────────────────────

export class Projectile {
    constructor(type, x, y, row, damage) {
        this.type     = type;            // 'pie' | 'frozenPie' | 'firePie'
        this.x        = x;
        this.y        = y;
        this.row      = row;
        this.damage   = damage;
        this.alive    = true;
        this.rotation = Math.random() * Math.PI * 2;

        const pd      = PROJ[type] || PROJ.pie;
        this.speed    = pd.speed;
        this.radius   = pd.radius;
        this.projType = pd.type;          // 'normal' | 'frozen' | 'fire'
        this.slowFact = pd.slowFactor ?? 0;
        this.slowDur  = pd.slowDuration ?? 0;
    }

    update(dt) {
        if (!this.alive) return;
        const s = dt / 1000;
        this.x += this.speed * s;
        this.rotation += 3.5 * s;   // gentle spin
        if (this.x > GAME.WIDTH + 40) this.alive = false;
    }
}

// ────────────────────────────────────────────────────────────
// Demo Car  (Lawnmower equivalent)
// ────────────────────────────────────────────────────────────

export class DemoCar {
    constructor(row) {
        this.row       = row;
        this.x         = DEMO_CAR.OFFSET_X;
        this.y         = laneY(row);
        this.available = true;    // hasn't been used yet
        this.triggered = false;   // currently rushing
    }

    trigger() {
        if (!this.available) return false;
        this.triggered = true;
        this.available = false;
        return true;
    }

    update(dt) {
        if (!this.triggered) return;
        this.x += DEMO_CAR.SPEED * (dt / 1000);
        if (this.x > GAME.WIDTH + 60) {
            this.triggered = false; // done
        }
    }

    get active() { return this.triggered; }
    get gone()   { return !this.available && !this.triggered; }
}

// ────────────────────────────────────────────────────────────
// Boost Orb  (collectible resource on the field)
// ────────────────────────────────────────────────────────────

export class BoostOrb {
    constructor(x, y, value, fromSky = false) {
        this.x        = x;
        this.y        = fromSky ? -30 : y;  // starts above screen if sky drop
        this.targetY  = y;
        this.value    = value;
        this.alive    = true;
        this.age      = 0;
        this.fromSky  = fromSky;
        this.falling  = fromSky;
        this.collecting = false;   // flying toward HUD
        this.collectX   = 0;
        this.collectY   = 0;
    }

    update(dt) {
        if (!this.alive) return;
        this.age += dt;

        if (this.collecting) {
            // Fly toward HUD boost counter
            const dx = this.collectX - this.x;
            const dy = this.collectY - this.y;
            const d  = Math.sqrt(dx * dx + dy * dy);
            if (d < 15) { this.alive = false; return; }
            const spd = 600 * (dt / 1000);
            this.x += (dx / d) * spd;
            this.y += (dy / d) * spd;
            return;
        }

        if (this.falling) {
            this.y += 80 * (dt / 1000);
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.falling = false;
            }
        }

        // Expire after 8 seconds (not counting fall time)
        if (!this.falling && this.age > 8500) {
            this.alive = false;
        }
    }

    collect(hudX, hudY) {
        this.collecting = true;
        this.collectX = hudX;
        this.collectY = hudY;
    }
}
