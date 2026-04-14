// ============================================================
// PIES VS ZOMBIES — SPRITES
// Procedural drawing for every entity: plants, zombies,
// projectiles, boost orbs, demo cars.  All art is code-drawn
// so the game works with zero external image assets.
//
// THE PIE is the single most important visual in this file.
// ============================================================

import { CLR, rand } from './config.js';
import { _roundRect, renderShadow } from './renderer.js';

const TAU = Math.PI * 2;

// ════════════════════════════════════════════════════════════
//  PROJECTILES
// ════════════════════════════════════════════════════════════

/**
 * THE PIE — star of the show.
 * Drawn in 3/4 view: golden crust rim, crimped edge, creamy
 * filling with spiral, tin base peeking from below, highlight.
 * @param {string} type  'normal' | 'frozen' | 'fire'
 */
export function drawPie(ctx, x, y, type = 'normal', rotation = 0, scale = 1) {
    const R = 13 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Tin base (visible from 3/4 angle — thin ellipse below)
    ctx.fillStyle = CLR.PIE_TIN;
    ctx.beginPath();
    ctx.ellipse(0, 2.5 * scale, R + 1.5, R * 0.32, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = CLR.PIE_TIN_DARK;
    ctx.beginPath();
    ctx.ellipse(0, 2.5 * scale, R + 1.5, R * 0.32, 0, 0.3, Math.PI - 0.3);
    ctx.fill();

    // Pie body (crust circle)
    ctx.fillStyle = type === 'frozen' ? '#8BA8D4' : type === 'fire' ? '#C88040' : CLR.PIE_CRUST;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();

    // Crust rim (darker outline)
    ctx.strokeStyle = type === 'frozen' ? '#5A78AA' : type === 'fire' ? '#A06030' : CLR.PIE_CRUST_DARK;
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath(); ctx.arc(0, 0, R - 1, 0, TAU); ctx.stroke();

    // Crimped crust edge (small bumps around rim)
    ctx.fillStyle = type === 'frozen' ? '#7090B8' : type === 'fire' ? '#B87038' : CLR.PIE_CRUST_RIM;
    const crimps = 14;
    for (let i = 0; i < crimps; i++) {
        const a = (i / crimps) * TAU;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (R - 1.2), Math.sin(a) * (R - 1.2), 1.8 * scale, 0, TAU);
        ctx.fill();
    }

    // Filling (inner circle)
    const F = R * 0.62;
    ctx.fillStyle = type === 'frozen' ? CLR.PIE_FROZEN_LIGHT
                  : type === 'fire'   ? '#FFE4B5'
                  : CLR.PIE_FILLING;
    ctx.beginPath(); ctx.arc(0, 0, F, 0, TAU); ctx.fill();

    // Filling swirl
    ctx.strokeStyle = type === 'frozen' ? CLR.PIE_FROZEN
                    : type === 'fire'   ? CLR.PIE_FIRE_GLOW
                    : CLR.PIE_FILLING_SWIRL;
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.5; a += 0.12) {
        const sr = F * 0.08 + a * F * 0.14;
        if (sr > F * 0.88) break;
        const px = Math.cos(a) * sr, py = Math.sin(a) * sr;
        a < 0.01 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Highlight (upper-left shine)
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.28, -R * 0.3, R * 0.18, R * 0.12, -0.5, 0, TAU);
    ctx.fill();

    // Type-specific glow
    if (type === 'frozen') {
        // Frost shimmer
        ctx.strokeStyle = CLR.PIE_FROZEN_FROST;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU + rotation;
            const cr = R * 0.5;
            const cx = Math.cos(a) * cr, cy = Math.sin(a) * cr;
            ctx.beginPath();
            ctx.moveTo(cx - 2, cy); ctx.lineTo(cx + 2, cy);
            ctx.moveTo(cx, cy - 2); ctx.lineTo(cx, cy + 2);
            ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = CLR.PIE_FROZEN; ctx.shadowBlur = 6;
        ctx.strokeStyle = 'rgba(100,149,237,0.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, R + 2, 0, TAU); ctx.stroke();
        ctx.restore();
    } else if (type === 'fire') {
        ctx.save();
        ctx.shadowColor = CLR.PIE_FIRE; ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(255,69,0,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, R + 2, 0, TAU); ctx.stroke();
        ctx.restore();
    }

    ctx.restore();
}

// ════════════════════════════════════════════════════════════
//  PLANTS
// ════════════════════════════════════════════════════════════

// ── helpers ────────────────────────────────────────────────

function _head(ctx, y, r, skin) {
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, y, r, 0, TAU); ctx.fill();
}

function _eyes(ctx, y, gap, r) {
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-gap, y, r, 0, TAU);
    ctx.arc( gap, y, r, 0, TAU);
    ctx.fill();
}

function _smile(ctx, y, w) {
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, y, w, 0.15, Math.PI - 0.15); ctx.stroke();
}

function _chefHat(ctx, y, w) {
    // Brim
    ctx.fillStyle = CLR.P_BAKER_HAT;
    ctx.fillRect(-w / 2 - 2, y, w + 4, 8);
    // Puff
    _roundRect(ctx, -w / 2, y - 14, w, 16, 5);
    ctx.fillStyle = CLR.P_BAKER_HAT; ctx.fill();
    // Band
    ctx.fillStyle = CLR.P_BAKER_BAND;
    ctx.fillRect(-w / 2 - 2, y, w + 4, 3);
}

// ── Pie Slinger (Peashooter) ──────────────────────────────

export function drawPieSlinger(ctx, x, y, time, shooting) {
    const bob = Math.sin(time * 0.003) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    // Body / apron
    ctx.fillStyle = CLR.P_BAKER_APRON;
    _roundRect(ctx, -13, -4, 26, 32, 4); ctx.fill();
    ctx.fillStyle = '#DD6644'; ctx.fillRect(-11, -2, 22, 7);

    // Head
    _head(ctx, -18, 12, CLR.P_BAKER_SKIN);
    _eyes(ctx, -20, 4, 2);
    _smile(ctx, -15, 5);

    // Chef hat
    _chefHat(ctx, -32, 18);

    // Arm (throwing side — right)
    ctx.save();
    ctx.translate(13, -4);
    ctx.rotate(shooting ? -0.4 : 0.15);
    ctx.fillStyle = CLR.P_BAKER_SKIN;
    _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
    if (!shooting) drawPie(ctx, 17, 0, 'normal', 0, 0.42);
    ctx.restore();

    // Left arm (resting)
    ctx.fillStyle = CLR.P_BAKER_SKIN;
    _roundRect(ctx, -22, -2, 10, 6, 3); ctx.fill();

    ctx.restore();
}

// ── Boost Flower (Sunflower) ──────────────────────────────

export function drawBoostFlower(ctx, x, y, time) {
    const bob = Math.sin(time * 0.004) * 3;
    const pulse = 1 + Math.sin(time * 0.006) * 0.06;

    ctx.save();
    ctx.translate(x, y + bob);

    // Stem
    ctx.strokeStyle = CLR.P_FLOWER_STEM; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -5); ctx.stroke();

    // Leaves
    ctx.fillStyle = CLR.P_FLOWER_LEAF;
    ctx.save(); ctx.translate(-4, 10); ctx.rotate(-0.4);
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(4, 14); ctx.rotate(0.4);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.5, 0, 0, TAU); ctx.fill();
    ctx.restore();

    // Petals (ring of orange ovals)
    const petals = 8;
    const petalR = 16 * pulse;
    ctx.fillStyle = CLR.P_FLOWER_PETAL;
    for (let i = 0; i < petals; i++) {
        const a = (i / petals) * TAU + time * 0.0005;
        ctx.save();
        ctx.translate(Math.cos(a) * petalR * 0.55, -14 + Math.sin(a) * petalR * 0.55);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    }

    // Center (boost pad style)
    const grd = ctx.createRadialGradient(0, -14, 0, 0, -14, 10);
    grd.addColorStop(0, CLR.BOOST_INNER);
    grd.addColorStop(0.6, CLR.P_FLOWER_ORANGE);
    grd.addColorStop(1, CLR.P_FLOWER_CENTER);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, -14, 9, 0, TAU); ctx.fill();

    // Eyes on center
    _eyes(ctx, -15, 3, 1.5);
    _smile(ctx, -12, 3.5);

    ctx.restore();
}

// ── Kronovi Spikes (Cherry Bomb) ──────────────────────────

export function drawKronoviSpikes(ctx, x, y, time) {
    const pulse = 1 + Math.sin(time * 0.01) * 0.08;
    ctx.save();
    ctx.translate(x, y);

    // Glow
    ctx.save();
    ctx.shadowColor = CLR.SPIKE_GLOW; ctx.shadowBlur = 12 * pulse;
    ctx.fillStyle = CLR.SPIKE_BALL;
    ctx.beginPath(); ctx.arc(0, -8, 18 * pulse, 0, TAU); ctx.fill();
    ctx.restore();

    // Spikes
    ctx.fillStyle = CLR.SPIKE_SPIKE;
    const spikes = 8;
    for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * TAU + time * 0.002;
        const base = 18 * pulse;
        ctx.save();
        ctx.translate(0, -8);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-4, -base);
        ctx.lineTo(0, -base - 10);
        ctx.lineTo(4, -base);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // Inner sphere highlight
    ctx.fillStyle = 'rgba(255,255,200,0.4)';
    ctx.beginPath(); ctx.arc(-5, -12, 6, 0, TAU); ctx.fill();

    // Angry face
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(-5, -10, 3, 0, TAU); ctx.arc(5, -10, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-5, -10, 1.5, 0, TAU); ctx.arc(5, -10, 1.5, 0, TAU); ctx.fill();
    // Angry brows
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-3, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(3, -13); ctx.stroke();
    // Grin
    ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -6, 5, 0.1, Math.PI - 0.1); ctx.stroke();

    ctx.restore();
}

// ── Freedom Burgers (Wall-nut) ────────────────────────────

export function drawFreedomWall(ctx, x, y, time, dmgLevel) {
    // A BIG PLUMP BURGER sitting on the ground. Not a human.
    // dmgLevel: 0 = pristine (sunglasses on, full bun)
    //           1 = damaged (sunglasses ajar, bite marks)
    //           2 = critical (glasses fallen off, big bites, barely holding)
    const squish = 1 + Math.sin(time * 0.004) * 0.02; // gentle idle pulse
    const wobble = Math.sin(time * 0.003) * 0.04;

    ctx.save();
    ctx.translate(x, y + 8);
    ctx.rotate(wobble);
    ctx.scale(1, squish);

    const W = 34; // burger half-width
    const bunClr = '#D4952A';
    const bunTop = '#E8AA3A';
    const bunDark = '#B07820';
    const pattyClr = '#6B3A1A';
    const lettuceClr = '#4CAF50';
    const tomatoClr = '#E53935';
    const cheeseClr = '#FFC107';

    // ── Shadow ──
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(0, 24, W + 4, 6, 0, 0, TAU); ctx.fill();

    // ── Bottom bun ──
    ctx.fillStyle = bunClr;
    ctx.beginPath();
    ctx.ellipse(0, 18, W, 10, 0, 0, TAU);
    ctx.fill();
    // Flat bottom
    ctx.fillStyle = bunDark;
    ctx.fillRect(-W, 18, W * 2, 6);
    _roundRect(ctx, -W, 20, W * 2, 5, 3); ctx.fill();

    // ── Patty ──
    ctx.fillStyle = pattyClr;
    ctx.beginPath();
    ctx.ellipse(0, 10, W + 2, 7, 0, 0, TAU);
    ctx.fill();
    // Grill marks
    ctx.strokeStyle = '#4A2510'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(14, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 13); ctx.lineTo(12, 13); ctx.stroke();

    // ── Cheese (draping over patty) ──
    ctx.fillStyle = cheeseClr;
    ctx.beginPath();
    ctx.moveTo(-W - 2, 6);
    ctx.lineTo(-W + 4, 14);
    ctx.lineTo(-W + 12, 8);
    ctx.lineTo(0, 12);
    ctx.lineTo(W - 12, 8);
    ctx.lineTo(W - 4, 14);
    ctx.lineTo(W + 2, 6);
    ctx.lineTo(W, 4);
    ctx.lineTo(-W, 4);
    ctx.closePath();
    ctx.fill();

    // ── Lettuce ──
    ctx.fillStyle = lettuceClr;
    for (let lx = -W + 3; lx < W - 3; lx += 9) {
        ctx.beginPath();
        ctx.arc(lx + 4, 3, 6, Math.PI, 0);
        ctx.fill();
    }
    // Lettuce edge (darker)
    ctx.fillStyle = '#388E3C';
    for (let lx = -W + 6; lx < W - 6; lx += 12) {
        ctx.beginPath();
        ctx.arc(lx + 3, 2, 4, Math.PI, 0);
        ctx.fill();
    }

    // ── Tomato slices ──
    ctx.fillStyle = tomatoClr;
    ctx.beginPath(); ctx.ellipse(-10, 0, 8, 3, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, 0, 8, 3, -0.1, 0, TAU); ctx.fill();
    // Seeds on tomato
    ctx.fillStyle = '#FFCDD2';
    ctx.beginPath(); ctx.ellipse(-10, 0, 2, 1, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, 0, 2, 1, 0, 0, TAU); ctx.fill();

    // ── Top bun ──
    ctx.fillStyle = bunTop;
    ctx.beginPath();
    ctx.ellipse(0, -10, W, 16, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = bunClr;
    ctx.beginPath();
    ctx.ellipse(0, -10, W, 8, 0, 0, Math.PI);
    ctx.fill();
    // Sesame seeds on top bun
    ctx.fillStyle = '#FFF8E0';
    const seeds = [[-12, -18], [0, -22], [13, -17], [-6, -14], [8, -20]];
    for (const [sx, sy] of seeds) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sx * 0.05);
        ctx.beginPath(); ctx.ellipse(0, 0, 2.5, 1.5, 0, 0, TAU); ctx.fill();
        ctx.restore();
    }

    // ── Face on the front of the burger ──
    // Eyes (on the bun/patty junction area)
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(-9, -4, 5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -4, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-8, -4, 2.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -4, 2.5, 0, TAU); ctx.fill();
    // Highlight dots
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(-9, -5.5, 1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -5.5, 1, 0, TAU); ctx.fill();

    // Mouth — big smile (pristine) → worried (damaged) → grimace (critical)
    if (dmgLevel === 0) {
        // Happy wide smile
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(0, 3, 7, 0.1, Math.PI - 0.1); ctx.fill();
        ctx.strokeStyle = '#333'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 3, 7, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (dmgLevel === 1) {
        // Worried O shape
        ctx.fillStyle = '#333';
        ctx.beginPath(); ctx.ellipse(0, 4, 4, 5, 0, 0, TAU); ctx.fill();
    } else {
        // Grimace / gritting teeth
        ctx.fillStyle = '#333';
        ctx.fillRect(-7, 2, 14, 5);
        ctx.fillStyle = '#FFF';
        for (let tx = -5; tx <= 5; tx += 5) {
            ctx.fillRect(tx, 2, 3, 5);
        }
    }

    // ── Sunglasses (escalating damage) ──
    if (dmgLevel === 0) {
        // Cool sunglasses, perfectly placed
        ctx.fillStyle = '#111';
        _roundRect(ctx, -16, -9, 13, 8, 2); ctx.fill();
        _roundRect(ctx, 3, -9, 13, 8, 2); ctx.fill();
        // Bridge
        ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(3, -5); ctx.stroke();
        // Arms
        ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-22, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(22, -8); ctx.stroke();
    } else if (dmgLevel === 1) {
        // Sunglasses ajar / tilted
        ctx.save();
        ctx.translate(0, -2);
        ctx.rotate(0.15);
        ctx.fillStyle = 'rgba(20,20,20,0.85)';
        _roundRect(ctx, -16, -9, 13, 8, 2); ctx.fill();
        _roundRect(ctx, 3, -9, 13, 8, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(20,20,20,0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(3, -5); ctx.stroke();
        ctx.restore();
    }
    // dmgLevel 2: sunglasses fallen off — don't draw them

    // ── Bite marks (damage states) ──
    if (dmgLevel >= 1) {
        // Bite out of top-right bun
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath(); ctx.arc(W - 4, -14, 10, 0, TAU); ctx.fill();
        ctx.restore();
        // Fill the bite hole with background-ish color
        ctx.fillStyle = '#6BAA42'; // lawn green showing through
        ctx.beginPath(); ctx.arc(W - 4, -14, 9, 0, TAU); ctx.fill();
        // Inner bite color (darker, like torn bread)
        ctx.fillStyle = '#C48820';
        ctx.beginPath(); ctx.arc(W - 4, -14, 7, 0, TAU); ctx.fill();
    }
    if (dmgLevel >= 2) {
        // Second bite — bottom left
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath(); ctx.arc(-W + 6, 14, 12, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#6BAA42';
        ctx.beginPath(); ctx.arc(-W + 6, 14, 11, 0, TAU); ctx.fill();
        ctx.fillStyle = '#C48820';
        ctx.beginPath(); ctx.arc(-W + 6, 14, 8, 0, TAU); ctx.fill();

        // Third bite — top left
        ctx.fillStyle = '#6BAA42';
        ctx.beginPath(); ctx.arc(-W + 10, -16, 8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#C48820';
        ctx.beginPath(); ctx.arc(-W + 10, -16, 6, 0, TAU); ctx.fill();

        // Sweat drops (stressed)
        ctx.fillStyle = '#66BBFF';
        ctx.beginPath(); ctx.ellipse(18, -10, 2, 3, 0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-20, -8, 1.5, 2.5, -0.2, 0, TAU); ctx.fill();
    }

    // ── Small flag on a toothpick (freedom theme) ──
    if (dmgLevel < 2) {
        // Toothpick
        ctx.strokeStyle = '#C8A060'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -38); ctx.stroke();
        // Tiny flag
        ctx.fillStyle = '#CC3333';
        ctx.fillRect(1, -38, 12, 8);
        // Stripes
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(1, -36, 12, 1.5);
        ctx.fillRect(1, -33, 12, 1.5);
        // Star field
        ctx.fillStyle = '#334488';
        ctx.fillRect(1, -38, 5, 4);
    }

    ctx.restore();
}

// ── The Burier (Potato Mine) ──────────────────────────────

export function drawBurier(ctx, x, y, time, armed) {
    ctx.save();
    ctx.translate(x, y);

    if (!armed) {
        // Underground / arming: dirt mound with wiggle
        const wig = Math.sin(time * 0.008) * 1.5;
        ctx.fillStyle = CLR.P_BURIER_DIRT;
        ctx.beginPath();
        ctx.ellipse(wig, 18, 20, 10, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = CLR.P_BURIER_DIRT_L;
        ctx.beginPath();
        ctx.ellipse(wig, 18, 16, 6, 0, Math.PI, 0);
        ctx.fill();
        // Sapling
        ctx.strokeStyle = CLR.P_BURIER_LEAF; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(wig, 8); ctx.lineTo(wig - 2, -2); ctx.stroke();
        ctx.fillStyle = CLR.P_BURIER_LEAF;
        ctx.beginPath(); ctx.ellipse(wig - 4, -4, 5, 3, -0.4, 0, TAU); ctx.fill();
    } else {
        // Armed: pie visible, glowing red
        const pulse = 1 + Math.sin(time * 0.012) * 0.1;
        ctx.save();
        ctx.shadowColor = '#FF4400'; ctx.shadowBlur = 8 * pulse;
        // Dirt mound
        ctx.fillStyle = CLR.P_BURIER_DIRT;
        ctx.beginPath(); ctx.ellipse(0, 18, 22, 11, 0, Math.PI, 0); ctx.fill();
        // Pie peeking out
        drawPie(ctx, 0, 6, 'normal', 0, 0.6);
        ctx.restore();
        // Angry eyes on the mound
        ctx.fillStyle = '#FF4400';
        ctx.beginPath(); ctx.arc(-6, 12, 2.5, 0, TAU); ctx.arc(6, 12, 2.5, 0, TAU); ctx.fill();
    }

    ctx.restore();
}

// ── Ocean Blaster (Snow Pea) ──────────────────────────────

export function drawOceanBlaster(ctx, x, y, time, shooting) {
    const bob = Math.sin(time * 0.003) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    // Water puddle at feet
    ctx.fillStyle = 'rgba(65,105,225,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 28, 22, 6, 0, 0, TAU); ctx.fill();

    // Body / blue apron
    ctx.fillStyle = CLR.P_OCEAN_APRON;
    _roundRect(ctx, -13, -4, 26, 32, 4); ctx.fill();

    // Head
    _head(ctx, -18, 12, CLR.P_BAKER_SKIN);
    _eyes(ctx, -20, 4, 2);
    _smile(ctx, -15, 5);

    // Bandana (instead of chef hat)
    ctx.fillStyle = CLR.P_OCEAN_BLUE;
    ctx.beginPath();
    ctx.arc(0, -22, 12, Math.PI + 0.3, -0.3);
    ctx.lineTo(14, -24);
    ctx.closePath();
    ctx.fill();
    // Knot
    ctx.fillStyle = CLR.P_OCEAN_BLUE;
    ctx.beginPath(); ctx.moveTo(12, -24); ctx.lineTo(18, -20); ctx.lineTo(16, -28); ctx.fill();

    // Arm
    ctx.save();
    ctx.translate(13, -4);
    ctx.rotate(shooting ? -0.4 : 0.15);
    ctx.fillStyle = CLR.P_BAKER_SKIN;
    _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
    if (!shooting) drawPie(ctx, 17, 0, 'frozen', 0, 0.42);
    ctx.restore();

    ctx.restore();
}

// ── The Mixer (Chomper) ───────────────────────────────────

export function drawMixer(ctx, x, y, time, chewing) {
    const bob = Math.sin(time * 0.003) * 1.5;
    const spin = chewing ? time * 0.02 : 0;

    ctx.save();
    ctx.translate(x, y + bob);

    // Base
    ctx.fillStyle = CLR.P_MIXER_BASE;
    _roundRect(ctx, -16, 14, 32, 16, 4); ctx.fill();

    // Bowl
    ctx.fillStyle = CLR.P_MIXER_BOWL;
    ctx.beginPath();
    ctx.moveTo(-18, 14); ctx.lineTo(-14, -2); ctx.lineTo(14, -2); ctx.lineTo(18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#777'; ctx.lineWidth = 1;
    ctx.stroke();

    // Dough in bowl (if chewing)
    if (chewing) {
        ctx.fillStyle = CLR.P_MIXER_DOUGH;
        ctx.beginPath(); ctx.ellipse(0, 6, 12, 6, 0, Math.PI, 0); ctx.fill();
        // Z_SKIN bits (zombie being processed)
        ctx.fillStyle = CLR.Z_SKIN;
        ctx.beginPath(); ctx.arc(-5, 4, 3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(6, 2, 2, 0, TAU); ctx.fill();
    }

    // Arm / neck
    ctx.fillStyle = CLR.P_MIXER_STEEL;
    ctx.fillRect(-3, -18, 6, 18);

    // Head (motor housing)
    _roundRect(ctx, -14, -30, 28, 14, 5);
    ctx.fillStyle = CLR.P_MIXER_STEEL; ctx.fill();

    // Whisk attachment (rotates when chewing)
    ctx.save();
    ctx.translate(0, -2);
    ctx.rotate(spin);
    ctx.strokeStyle = '#666'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.stroke();
    }
    ctx.restore();

    // Brand dot (power light)
    ctx.fillStyle = chewing ? '#FF0000' : '#00CC00';
    ctx.beginPath(); ctx.arc(8, -24, 2.5, 0, TAU); ctx.fill();

    ctx.restore();
}

// ── Doubling David (Repeater) ─────────────────────────────

export function drawDoublingDavid(ctx, x, y, time, shooting) {
    const bob = Math.sin(time * 0.003) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    // Body / red apron (distinctive from Pie Slinger)
    ctx.fillStyle = CLR.P_DAVID_APRON;
    _roundRect(ctx, -14, -4, 28, 34, 4); ctx.fill();

    // Head (slightly darker skin)
    _head(ctx, -19, 13, CLR.P_DAVID_SKIN);
    // Confident eyebrows
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -25); ctx.lineTo(-3, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -24); ctx.lineTo(8, -25); ctx.stroke();
    _eyes(ctx, -21, 4.5, 2.2);
    // Smirk
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(1, -15, 5, 0.1, Math.PI * 0.7); ctx.stroke();

    // Chef hat (taller, fancier)
    ctx.fillStyle = CLR.P_DAVID_HAT;
    ctx.fillRect(-11, -35, 22, 9);
    _roundRect(ctx, -9, -50, 18, 18, 6);
    ctx.fill();
    ctx.fillStyle = CLR.P_DAVID_APRON; // red band
    ctx.fillRect(-11, -35, 22, 3.5);

    // TWO arms, both throwing
    // Right arm (upper pie)
    ctx.save();
    ctx.translate(14, -8);
    ctx.rotate(shooting ? -0.5 : 0.1);
    ctx.fillStyle = CLR.P_DAVID_SKIN;
    _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
    if (!shooting) drawPie(ctx, 17, 0, 'normal', 0, 0.38);
    ctx.restore();

    // Right arm (lower pie)
    ctx.save();
    ctx.translate(14, 4);
    ctx.rotate(shooting ? -0.3 : 0.2);
    ctx.fillStyle = CLR.P_DAVID_SKIN;
    _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
    if (!shooting) drawPie(ctx, 17, 0, 'normal', 0.3, 0.38);
    ctx.restore();

    ctx.restore();
}

// ── The Human L (Repeater/Gatling hybrid) ────────────────

export function drawHumanL(ctx, x, y, time, shooting, maldLevel) {
    // maldLevel: 0 = calm, 1 = annoyed, 2 = carry mode (red-faced, steam)
    const bob = Math.sin(time * 0.003) * 2;
    const shake = maldLevel >= 2 ? (Math.random() - 0.5) * 3 : 0;

    ctx.save();
    ctx.translate(x + shake, y + bob);

    // Gaming chair
    ctx.fillStyle = '#333';
    _roundRect(ctx, -16, 6, 32, 24, 4); ctx.fill();
    ctx.fillStyle = '#CC3333';
    _roundRect(ctx, -14, 8, 28, 18, 3); ctx.fill();
    // Chair back
    ctx.fillStyle = '#444';
    _roundRect(ctx, -14, -6, 28, 16, 3); ctx.fill();
    ctx.fillStyle = '#CC3333';
    ctx.fillRect(-12, -4, 24, 3);

    // Body / hoodie
    ctx.fillStyle = maldLevel >= 2 ? '#881111' : maldLevel >= 1 ? '#AA3333' : '#555';
    _roundRect(ctx, -12, -4, 24, 26, 3); ctx.fill();

    // Head — progressively redder
    const skinR = maldLevel >= 2 ? 230 : maldLevel >= 1 ? 210 : 190;
    const skinG = maldLevel >= 2 ? 100 : maldLevel >= 1 ? 140 : 170;
    const skinB = maldLevel >= 2 ? 80 : maldLevel >= 1 ? 120 : 150;
    _head(ctx, -18, 12, `rgb(${skinR},${skinG},${skinB})`);

    // Angry eyebrows (intensify with mald)
    ctx.strokeStyle = '#333'; ctx.lineWidth = maldLevel >= 1 ? 2.5 : 1.5;
    ctx.beginPath(); ctx.moveTo(-9, -24); ctx.lineTo(-3, -22 - maldLevel); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -22 - maldLevel); ctx.lineTo(9, -24); ctx.stroke();
    _eyes(ctx, -20, 4, 2);

    // Mouth: neutral -> frown -> teeth gritting
    if (maldLevel >= 2) {
        ctx.fillStyle = '#333';
        ctx.fillRect(-5, -14, 10, 4);
        ctx.fillStyle = '#FFF';
        for (let tx = -4; tx <= 4; tx += 4) ctx.fillRect(tx, -14, 2, 4);
    } else if (maldLevel >= 1) {
        ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, -12, 4, Math.PI + 0.2, -0.2); ctx.stroke();
    } else {
        _smile(ctx, -15, 5);
    }

    // Headset
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -20, 14, Math.PI + 0.4, -0.4); ctx.stroke();
    ctx.fillStyle = '#444';
    ctx.beginPath(); ctx.arc(-13, -16, 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -16, 4, 0, TAU); ctx.fill();
    // Mic boom
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-13, -14); ctx.lineTo(-18, -8); ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-18, -8, 2.5, 0, TAU); ctx.fill();

    // Throwing arm
    ctx.save();
    ctx.translate(12, -4);
    ctx.rotate(shooting ? -0.5 : 0.15);
    ctx.fillStyle = `rgb(${skinR},${skinG},${skinB})`;
    _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
    if (!shooting) drawPie(ctx, 17, 0, 'normal', 0, 0.42);
    ctx.restore();

    // Steam from ears at max mald
    if (maldLevel >= 2) {
        ctx.fillStyle = 'rgba(200,200,200,0.5)';
        const t = time * 0.008;
        ctx.beginPath(); ctx.arc(-16, -22 - Math.sin(t) * 4, 3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-18, -28 - Math.sin(t + 1) * 3, 2, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(16, -22 - Math.cos(t) * 4, 3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(18, -28 - Math.cos(t + 1) * 3, 2, 0, TAU); ctx.fill();
    }

    // Mald meter bar above head
    if (maldLevel > 0) {
        const mw = 20;
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(-mw / 2, -38, mw, 4);
        ctx.fillStyle = maldLevel >= 2 ? '#FF2200' : '#FF8800';
        ctx.fillRect(-mw / 2, -38, mw * (maldLevel / 2), 4);
    }

    ctx.restore();
}

// ── KBM Jerry (Catapult/Mortar) ──────────────────────────

export function drawKBMJerry(ctx, x, y, time, shooting) {
    const bob = Math.sin(time * 0.003) * 2;
    const cry = Math.sin(time * 0.01) * 1.5;

    ctx.save();
    ctx.translate(x, y + bob);

    // Desk
    ctx.fillStyle = '#8B6914';
    _roundRect(ctx, -18, 8, 36, 6, 2); ctx.fill();
    // Desk legs
    ctx.fillStyle = '#6B4F12';
    ctx.fillRect(-16, 14, 4, 14);
    ctx.fillRect(12, 14, 4, 14);

    // Keyboard on desk
    ctx.fillStyle = '#333';
    _roundRect(ctx, -14, 5, 18, 5, 1); ctx.fill();
    // Key highlights
    ctx.fillStyle = '#555';
    for (let kx = -12; kx < 2; kx += 4) {
        ctx.fillRect(kx, 6, 3, 2);
    }

    // Mouse on desk
    ctx.fillStyle = '#444';
    ctx.beginPath(); ctx.ellipse(10, 8, 4, 3, 0, 0, TAU); ctx.fill();

    // Body hunched over desk
    ctx.fillStyle = '#3366AA';
    _roundRect(ctx, -12, -8, 24, 20, 4); ctx.fill();

    // Head (buried in hands — face down)
    _head(ctx, -18, 11, CLR.P_BAKER_SKIN);
    // Hands over face
    ctx.fillStyle = CLR.P_BAKER_SKIN;
    ctx.beginPath(); ctx.arc(-6, -18, 5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -18, 5, 0, TAU); ctx.fill();

    // Hair
    ctx.fillStyle = '#4A3020';
    ctx.beginPath(); ctx.arc(0, -26, 10, Math.PI + 0.3, -0.3); ctx.fill();

    // Tears (the projectiles!)
    ctx.fillStyle = '#66BBFF';
    const tearY = -14 + cry;
    ctx.beginPath(); ctx.ellipse(-10, tearY, 2, 3, 0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, tearY, 2, 3, -0.2, 0, TAU); ctx.fill();
    // Extra tears when shooting
    if (shooting) {
        ctx.beginPath(); ctx.ellipse(-8, tearY + 6, 1.5, 2.5, 0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(8, tearY + 6, 1.5, 2.5, -0.3, 0, TAU); ctx.fill();
    }

    // Tear puddle under desk
    ctx.fillStyle = 'rgba(100,180,255,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 28, 18, 5, 0, 0, TAU); ctx.fill();

    ctx.restore();
}

// ── Tarv's Tree (Torchwood) ──────────────────────────────

export function drawTarvsTree(ctx, x, y, time) {
    const sway = Math.sin(time * 0.002) * 0.03;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);

    // Fire glow at base
    ctx.save();
    ctx.shadowColor = '#FF6600'; ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255,100,0,0.15)';
    ctx.beginPath(); ctx.ellipse(0, 24, 28, 8, 0, 0, TAU); ctx.fill();
    ctx.restore();

    // Trunk
    ctx.fillStyle = '#6B4226';
    _roundRect(ctx, -8, -4, 16, 32, 3); ctx.fill();
    // Bark texture
    ctx.strokeStyle = '#5A3520'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-3, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 4); ctx.lineTo(4, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 14); ctx.lineTo(-1, 22); ctx.stroke();

    // Roots
    ctx.fillStyle = '#5A3520';
    ctx.beginPath(); ctx.moveTo(-8, 26); ctx.lineTo(-16, 30); ctx.lineTo(-6, 28); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, 26); ctx.lineTo(16, 30); ctx.lineTo(6, 28); ctx.fill();

    // Canopy (layered circles for a thick white oak look)
    const canopyColor = '#228B22';
    const canopyLight = '#2E8B30';
    const canopyDark = '#1A6B1A';

    ctx.fillStyle = canopyDark;
    ctx.beginPath(); ctx.arc(-12, -18, 14, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -18, 14, 0, TAU); ctx.fill();
    ctx.fillStyle = canopyColor;
    ctx.beginPath(); ctx.arc(0, -22, 16, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-8, -14, 12, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -14, 12, 0, TAU); ctx.fill();
    ctx.fillStyle = canopyLight;
    ctx.beginPath(); ctx.arc(-4, -26, 10, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -20, 9, 0, TAU); ctx.fill();

    // Fire wisps in canopy
    const flicker = time * 0.01;
    ctx.fillStyle = 'rgba(255,160,0,0.5)';
    ctx.beginPath(); ctx.arc(Math.sin(flicker) * 6, -20, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,69,0,0.4)';
    ctx.beginPath(); ctx.arc(Math.cos(flicker + 1) * 8, -16, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,200,0,0.35)';
    ctx.beginPath(); ctx.arc(Math.sin(flicker + 2) * 5, -26, 3, 0, TAU); ctx.fill();

    // Small "500+" caterpillar species label (a tiny caterpillar!)
    ctx.fillStyle = '#88CC44';
    ctx.beginPath(); ctx.arc(-14, -6, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-12, -7, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -6, 2, 0, TAU); ctx.fill();

    ctx.restore();
}

// ── Nightmare Mine (Puff-shroom) ─────────────────────────

export function drawNightmareMine(ctx, x, y, time, armed) {
    ctx.save();
    ctx.translate(x, y);

    if (!armed) {
        // Materializing: shadowy flicker
        const alpha = 0.3 + Math.sin(time * 0.015) * 0.2;
        ctx.globalAlpha = alpha;
    }

    // Shadow on ground
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 24, 16, 5, 0, 0, TAU); ctx.fill();

    // Shadowy figure (cloaked)
    ctx.fillStyle = '#2A1A30';
    ctx.beginPath();
    ctx.moveTo(-14, 22);
    ctx.lineTo(-10, -8);
    ctx.quadraticCurveTo(0, -18, 10, -8);
    ctx.lineTo(14, 22);
    ctx.closePath();
    ctx.fill();

    // Hood
    ctx.fillStyle = '#1A0A20';
    ctx.beginPath();
    ctx.arc(0, -8, 12, Math.PI + 0.3, -0.3);
    ctx.closePath();
    ctx.fill();

    // Glowing eyes in the hood
    const eyePulse = 0.5 + Math.sin(time * 0.008) * 0.3;
    ctx.save();
    ctx.shadowColor = '#FF00FF'; ctx.shadowBlur = 6;
    ctx.fillStyle = `rgba(200,0,255,${eyePulse})`;
    ctx.beginPath(); ctx.arc(-4, -6, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -6, 2, 0, TAU); ctx.fill();
    ctx.restore();

    // Question marks floating above (if armed and about to vanish)
    if (armed) {
        ctx.fillStyle = 'rgba(200,0,255,0.5)';
        ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        const qy = -22 + Math.sin(time * 0.005) * 3;
        ctx.fillText('?', -6, qy);
        ctx.fillText('?', 6, qy - 4);
    }

    ctx.globalAlpha = 1;
    ctx.restore();
}

// ── Tarv's Shell (Tall-nut) ──────────────────────────────

export function drawTarvsShell(ctx, x, y, time, dmgLevel) {
    const wobble = Math.sin(time * 0.002) * 0.02;

    ctx.save();
    ctx.translate(x, y - 8);
    ctx.rotate(wobble);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(0, 36, 24, 7, 0, 0, TAU); ctx.fill();

    // Main shell body (tall, armored nut shape)
    ctx.fillStyle = '#8B6914';
    ctx.beginPath();
    ctx.moveTo(-22, 30);
    ctx.lineTo(-24, 0);
    ctx.quadraticCurveTo(-24, -30, 0, -34);
    ctx.quadraticCurveTo(24, -30, 24, 0);
    ctx.lineTo(22, 30);
    ctx.closePath();
    ctx.fill();

    // Bark texture overlay
    ctx.fillStyle = '#7A5B12';
    ctx.beginPath();
    ctx.moveTo(-20, 28);
    ctx.lineTo(-22, -2);
    ctx.quadraticCurveTo(-20, -26, 0, -30);
    ctx.quadraticCurveTo(20, -26, 22, -2);
    ctx.lineTo(20, 28);
    ctx.closePath();
    ctx.fill();

    // Bark lines
    ctx.strokeStyle = '#6B4F12'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-8, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(8, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-14, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(16, 20); ctx.stroke();

    // Vine growth
    ctx.strokeStyle = '#228B22'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 20);
    ctx.quadraticCurveTo(-22, 10, -16, 0);
    ctx.quadraticCurveTo(-10, -8, -14, -16);
    ctx.stroke();
    // Vine leaves
    ctx.fillStyle = '#2E8B30';
    ctx.beginPath(); ctx.ellipse(-18, 8, 5, 3, -0.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-12, -10, 4, 2.5, 0.4, 0, TAU); ctx.fill();

    // Rocket League decal (small car silhouette)
    ctx.fillStyle = '#AA8830';
    ctx.fillRect(-6, 2, 12, 6);
    ctx.fillStyle = '#CC3333';
    _roundRect(ctx, -5, 3, 10, 4, 1); ctx.fill();

    // Face
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(-6, -8, 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -8, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-6, -8, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -8, 2, 0, TAU); ctx.fill();
    // Determined expression
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-4, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(10, -14); ctx.stroke();
    // Firm line mouth
    ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke();

    // Damage states
    if (dmgLevel >= 1) {
        ctx.strokeStyle = '#5A4010'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(16, 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(18, 0); ctx.stroke();
    }
    if (dmgLevel >= 2) {
        ctx.strokeStyle = '#5A4010'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(-18, 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-16, 18); ctx.stroke();
        // Chunk missing
        ctx.fillStyle = '#6BAA42';
        ctx.beginPath(); ctx.arc(18, 10, 8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7A5B12';
        ctx.beginPath(); ctx.arc(18, 10, 6, 0, TAU); ctx.fill();
    }

    ctx.restore();
}

// ── Descent of a Malder (Jalapeno) ───────────────────────

export function drawDescentOfAMalder(ctx, x, y, time) {
    const pulse = 1 + Math.sin(time * 0.012) * 0.08;
    const shake = (Math.random() - 0.5) * 2 * pulse;

    ctx.save();
    ctx.translate(x + shake, y);

    // Red rage aura
    ctx.save();
    ctx.shadowColor = '#FF0000'; ctx.shadowBlur = 16 * pulse;
    ctx.fillStyle = 'rgba(255,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(0, 0, 28 * pulse, 36 * pulse, 0, 0, TAU); ctx.fill();
    ctx.restore();

    // Desk (about to be flipped)
    ctx.save();
    ctx.translate(0, 10);
    ctx.rotate(-0.3 + Math.sin(time * 0.01) * 0.1);
    ctx.fillStyle = '#8B6914';
    _roundRect(ctx, -14, -2, 28, 5, 2); ctx.fill();
    // Monitor on desk
    ctx.fillStyle = '#333';
    _roundRect(ctx, -8, -12, 16, 10, 2); ctx.fill();
    ctx.fillStyle = '#4488CC';
    ctx.fillRect(-6, -10, 12, 6);
    ctx.restore();

    // L standing up (rage pose)
    ctx.fillStyle = '#CC2222';
    _roundRect(ctx, -12, -8, 24, 26, 3); ctx.fill();

    // Head — furious red
    _head(ctx, -20, 12, '#E06060');

    // Rage veins
    ctx.strokeStyle = '#CC0000'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-4, -22); ctx.lineTo(-7, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -26); ctx.lineTo(4, -22); ctx.lineTo(7, -20); ctx.stroke();

    // Extreme anger eyes
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(-5, -22, 3.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -22, 3.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FF0000';
    ctx.beginPath(); ctx.arc(-5, -22, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -22, 2, 0, TAU); ctx.fill();
    // Brows slammed down
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, -28); ctx.lineTo(-3, -25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -25); ctx.lineTo(10, -28); ctx.stroke();
    // Yelling mouth
    ctx.fillStyle = '#440000';
    ctx.beginPath(); ctx.ellipse(0, -15, 6, 4, 0, 0, TAU); ctx.fill();

    // Arms raised (desk-flipping pose)
    ctx.fillStyle = '#E06060';
    ctx.save(); ctx.translate(-12, -6); ctx.rotate(-1.0);
    _roundRect(ctx, 0, -3, 16, 6, 3); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(12, -6); ctx.rotate(1.0);
    _roundRect(ctx, -16, -3, 16, 6, 3); ctx.fill();
    ctx.restore();

    ctx.restore();
}

// ── Rumble Gandhi (Magnet-shroom) ────────────────────────

export function drawRumbleGandhi(ctx, x, y, time, pulling) {
    const bob = Math.sin(time * 0.004) * 2;
    const magnetPulse = pulling ? (1 + Math.sin(time * 0.02) * 0.2) : 1;

    ctx.save();
    ctx.translate(x, y + bob);

    // Meditation mat
    ctx.fillStyle = '#884488';
    ctx.beginPath(); ctx.ellipse(0, 24, 20, 6, 0, 0, TAU); ctx.fill();

    // Body (cross-legged meditating pose)
    ctx.fillStyle = '#DDDDAA';
    // Legs (crossed)
    ctx.beginPath(); ctx.ellipse(0, 18, 16, 6, 0, 0, TAU); ctx.fill();
    // Torso
    _roundRect(ctx, -10, -4, 20, 22, 4); ctx.fill();

    // Head
    _head(ctx, -16, 11, CLR.P_BAKER_SKIN);
    // Barely contained rage behind peaceful facade
    _eyes(ctx, -18, 4, 2);
    // Twitching eye
    if (Math.sin(time * 0.007) > 0.8) {
        ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(2, -20); ctx.lineTo(6, -19); ctx.stroke();
    }
    // Forced smile (strained)
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -13, 4, 0.1, Math.PI - 0.1); ctx.stroke();
    // Vein on forehead
    ctx.strokeStyle = '#CC6666'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-2, -24); ctx.lineTo(1, -23); ctx.stroke();

    // Magnet hovering above head
    ctx.save();
    ctx.translate(0, -36);
    ctx.scale(magnetPulse, magnetPulse);
    // Magnet body (horseshoe shape)
    ctx.strokeStyle = '#CC0000'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, 0); ctx.stroke();
    // Magnet poles
    ctx.fillStyle = '#4444CC';
    ctx.fillRect(-10, -2, 5, 8);
    ctx.fillStyle = '#CC4444';
    ctx.fillRect(5, -2, 5, 8);
    // Pole tips (silver)
    ctx.fillStyle = '#CCCCCC';
    ctx.fillRect(-10, 4, 5, 3);
    ctx.fillRect(5, 4, 5, 3);
    ctx.restore();

    // Magnetic field lines when pulling
    if (pulling) {
        ctx.strokeStyle = 'rgba(100,100,255,0.3)'; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            const a = time * 0.005 + i * 2.1;
            const r = 20 + i * 12;
            ctx.beginPath();
            ctx.arc(0, -36, r, Math.PI + 0.5, -0.5);
            ctx.stroke();
        }
    }

    ctx.restore();
}

// ── Wild Man (Squash) ────────────────────────────────────

export function drawWildMan(ctx, x, y, time, jumping) {
    const bob = jumping ? 0 : Math.sin(time * 0.003) * 2;
    const crouch = jumping ? -8 : 0;

    ctx.save();
    ctx.translate(x, y + bob + crouch);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 30, jumping ? 12 : 18, jumping ? 3 : 6, 0, 0, TAU);
    ctx.fill();

    // Legs (athletic stance)
    ctx.fillStyle = '#FFFFFF'; // white football pants
    _roundRect(ctx, -10, 14, 8, 14, 2); ctx.fill();
    _roundRect(ctx, 2, 14, 8, 14, 2); ctx.fill();

    // Cleats
    ctx.fillStyle = '#222';
    _roundRect(ctx, -12, 26, 10, 5, 2); ctx.fill();
    _roundRect(ctx, 0, 26, 10, 5, 2); ctx.fill();

    // Body (football jersey)
    ctx.fillStyle = '#2244AA'; // team blue
    _roundRect(ctx, -14, -6, 28, 22, 3); ctx.fill();
    // Jersey number
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('7', 0, 10);

    // Shoulder pads
    ctx.fillStyle = '#CCCCDD';
    ctx.beginPath(); ctx.ellipse(-14, -2, 6, 10, 0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -2, 6, 10, -0.2, 0, TAU); ctx.fill();

    // Head
    _head(ctx, -18, 11, CLR.P_BAKER_SKIN);

    // Helmet
    ctx.fillStyle = '#2244AA';
    ctx.beginPath(); ctx.arc(0, -20, 13, Math.PI + 0.2, -0.2); ctx.fill();
    // Facemask
    ctx.strokeStyle = '#CCCCDD'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-10, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(10, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(6, -12); ctx.stroke();

    // Intense eyes through facemask
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-4, -18, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -18, 2, 0, TAU); ctx.fill();

    // Arms (tackling pose if jumping)
    ctx.fillStyle = CLR.P_BAKER_SKIN;
    if (jumping) {
        // Both arms forward
        ctx.save(); ctx.translate(-14, -2); ctx.rotate(-0.6);
        _roundRect(ctx, -14, -3, 14, 7, 3); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(14, -2); ctx.rotate(0.6);
        _roundRect(ctx, 0, -3, 14, 7, 3); ctx.fill();
        ctx.restore();
    } else {
        // Ready stance
        _roundRect(ctx, -24, -4, 12, 7, 3); ctx.fill();
        _roundRect(ctx, 12, -4, 12, 7, 3); ctx.fill();
    }

    ctx.restore();
}

// ── Blackmail File (Hypno-shroom) ────────────────────────

export function drawBlackmailFile(ctx, x, y, time, armed) {
    ctx.save();
    ctx.translate(x, y);

    if (!armed) {
        // Placing animation — folder sliding in
        ctx.globalAlpha = 0.5 + Math.sin(time * 0.01) * 0.2;
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(0, 26, 18, 5, 0, 0, TAU); ctx.fill();

    // Manila folder
    ctx.fillStyle = '#D4A054';
    _roundRect(ctx, -16, -6, 32, 30, 3); ctx.fill();

    // Folder tab
    ctx.fillStyle = '#C49040';
    _roundRect(ctx, -16, -12, 14, 8, 2); ctx.fill();

    // Folder crease
    ctx.strokeStyle = '#B88030'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(14, -6); ctx.stroke();

    // "TARV BLACKMAIL" stamp
    ctx.save();
    ctx.rotate(-0.1);
    ctx.fillStyle = '#CC0000';
    ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TARV', 0, 6);
    ctx.fillText('BLACKMAIL', 0, 13);
    ctx.restore();

    // Stamp border
    ctx.strokeStyle = '#CC0000'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-14, -2, 28, 20);

    // Papers sticking out top
    ctx.fillStyle = '#FFF';
    ctx.fillRect(-10, -10, 6, 6);
    ctx.fillRect(2, -8, 8, 4);
    // Text lines on papers
    ctx.strokeStyle = '#AAA'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-6, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-5, -6); ctx.stroke();

    // Hypnotic swirl effect when armed
    if (armed) {
        const swirl = time * 0.005;
        ctx.strokeStyle = 'rgba(200,0,200,0.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 4; a += 0.15) {
            const sr = 2 + a * 1.8;
            if (sr > 20) break;
            const px = Math.cos(a + swirl) * sr;
            const py = 10 + Math.sin(a + swirl) * sr * 0.5;
            a < 0.01 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
}

// ── Jolt Mine Rat Trap ───────────────────────────────────

export function drawJoltMineRatTrap(ctx, x, y, time, armed) {
    ctx.save();
    ctx.translate(x, y);

    if (!armed) {
        const wig = Math.sin(time * 0.008) * 1;
        ctx.translate(wig, 0);
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(0, 26, 16, 4, 0, 0, TAU); ctx.fill();

    // Mine base (metallic disc)
    ctx.fillStyle = '#556677';
    ctx.beginPath(); ctx.ellipse(0, 20, 18, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#445566';
    ctx.beginPath(); ctx.ellipse(0, 18, 16, 6, 0, 0, TAU); ctx.fill();

    // Top dome
    ctx.fillStyle = '#667788';
    ctx.beginPath(); ctx.arc(0, 12, 12, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7788AA';
    ctx.beginPath(); ctx.arc(0, 12, 10, Math.PI, 0); ctx.fill();

    // Electric coils (3 prongs on top)
    ctx.strokeStyle = '#3388CC'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(-8, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 12); ctx.lineTo(8, 0); ctx.stroke();
    // Prong tips (glowing balls)
    const glow = armed ? (0.6 + Math.sin(time * 0.01) * 0.4) : 0.3;
    ctx.save();
    ctx.shadowColor = '#00AAFF'; ctx.shadowBlur = armed ? 8 : 2;
    ctx.fillStyle = `rgba(0,170,255,${glow})`;
    ctx.beginPath(); ctx.arc(-8, 0, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -2, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(8, 0, 3, 0, TAU); ctx.fill();
    ctx.restore();

    // Electric arcs between prongs when armed
    if (armed) {
        ctx.strokeStyle = 'rgba(100,200,255,0.6)'; ctx.lineWidth = 1;
        const t = time * 0.015;
        // Arc between left and center
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.quadraticCurveTo(-4 + Math.sin(t) * 3, -4, 0, -2);
        ctx.stroke();
        // Arc between center and right
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(4 + Math.cos(t) * 3, -4, 8, 0);
        ctx.stroke();
    }

    // ARC Raiders style markings
    ctx.fillStyle = '#AABBCC';
    ctx.font = '5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('JOLT', 0, 22);

    ctx.restore();
}

// ════════════════════════════════════════════════════════════
//  ZOMBIES
// ════════════════════════════════════════════════════════════

// ── helpers ────────────────────────────────────────────────

function _zombieBody(ctx, y, shirt, pants) {
    // Pants
    ctx.fillStyle = pants;
    _roundRect(ctx, -10, y + 16, 20, 16, 3); ctx.fill();
    // Shirt
    ctx.fillStyle = shirt;
    _roundRect(ctx, -12, y, 24, 20, 3); ctx.fill();
    // Tie
    ctx.fillStyle = CLR.Z_TIE;
    ctx.beginPath(); ctx.moveTo(0, y + 2); ctx.lineTo(-3, y + 8);
    ctx.lineTo(0, y + 14); ctx.lineTo(3, y + 8); ctx.closePath(); ctx.fill();
}

function _zombieHead(ctx, y) {
    // Hair (behind head)
    ctx.fillStyle = CLR.Z_HAIR;
    ctx.beginPath(); ctx.arc(0, y - 2, 14, -2.8, -0.3); ctx.fill();
    // Head
    ctx.fillStyle = CLR.Z_SKIN;
    ctx.beginPath(); ctx.arc(0, y, 13, 0, TAU); ctx.fill();
    // Jaw line (darker)
    ctx.fillStyle = CLR.Z_SKIN_DARK;
    ctx.beginPath(); ctx.arc(0, y + 3, 11, 0.3, Math.PI - 0.3); ctx.fill();
}

function _zombieEyes(ctx, y, eating) {
    // Whites
    ctx.fillStyle = '#EEE';
    ctx.beginPath(); ctx.arc(-4, y - 1, 4, 0, TAU); ctx.arc(5, y - 1, 3.5, 0, TAU); ctx.fill();
    // Pupils (look left toward bakery)
    ctx.fillStyle = CLR.Z_EYES;
    ctx.beginPath();
    ctx.arc(-5.5, y - 1, 2, 0, TAU);
    ctx.arc(3.5, y - 1, 1.8, 0, TAU);
    ctx.fill();
    // Mouth
    if (eating) {
        ctx.fillStyle = '#440000';
        ctx.beginPath(); ctx.arc(0, y + 8, 5, 0, TAU); ctx.fill();
    } else {
        ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-5, y + 7); ctx.lineTo(5, y + 6); ctx.stroke();
    }
}

function _zombieArms(ctx, y, eating, time) {
    const reach = eating ? 16 : 10;
    const armBob = Math.sin(time * 0.004) * 2;
    // Arms stretched forward (toward bakery = left)
    ctx.fillStyle = CLR.Z_SKIN;
    // Left arm (forward)
    _roundRect(ctx, -reach - 12, y + 2 + armBob, reach + 4, 6, 3); ctx.fill();
    // Right arm (slightly behind)
    _roundRect(ctx, -reach - 8, y + 8 - armBob, reach, 6, 3); ctx.fill();
}

function _zombieLegs(ctx, y, time, speed) {
    const stride = Math.sin(time * (0.006 / Math.max(speed, 1))) * 5;
    ctx.fillStyle = CLR.Z_PANTS;
    _roundRect(ctx, -8, y + 30 + stride, 7, 10, 2); ctx.fill();
    _roundRect(ctx, 1, y + 30 - stride, 7, 10, 2); ctx.fill();
    // Shoes
    ctx.fillStyle = CLR.Z_SHOES;
    _roundRect(ctx, -10, y + 38 + stride, 9, 5, 2); ctx.fill();
    _roundRect(ctx, -1, y + 38 - stride, 9, 5, 2); ctx.fill();
}

// ── Basic Zombie (The Random Third) ───────────────────────

export function drawBasicZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.004) * 2;
    const lean = eating ? 0.12 : Math.sin(time * 0.002) * 0.05;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(lean);

    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);

    // Damaged arm falloff
    if (hpRatio < 0.5) {
        ctx.strokeStyle = CLR.Z_SKIN_DARK; ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(8, by + 5); ctx.lineTo(14, by + 12); ctx.stroke();
        ctx.setLineDash([]);
    }

    // Disconnected controller (dragging behind)
    ctx.fillStyle = '#333';
    _roundRect(ctx, 12, by + 22, 10, 6, 2); ctx.fill();
    // Cable
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, by + 25);
    ctx.quadraticCurveTo(6, by + 35, 0, by + 30);
    ctx.stroke();

    ctx.restore();
}

// ── Flag Zombie (Tourney Flagger) ─────────────────────────

export function drawFlagZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.005) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    const by = -20;
    _zombieLegs(ctx, by, time, 3.7);
    _zombieBody(ctx, by, '#445566', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);

    // Flag pole in right hand (raised above head)
    ctx.strokeStyle = CLR.Z_FLAG_POLE; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(8, by + 4); ctx.lineTo(10, by - 36); ctx.stroke();
    // Flag
    const flagWave = Math.sin(time * 0.006) * 3;
    ctx.fillStyle = CLR.Z_FLAG;
    ctx.beginPath();
    ctx.moveTo(10, by - 36);
    ctx.lineTo(28 + flagWave, by - 32);
    ctx.lineTo(26 - flagWave, by - 24);
    ctx.lineTo(10, by - 26);
    ctx.closePath();
    ctx.fill();
    // Flag text
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('RND 2', 19, by - 29);

    ctx.restore();
}

// ── Conehead Zombie (Hardstuck Harry) ─────────────────────

export function drawConeheadZombie(ctx, x, y, time, eating, hpRatio, armorRatio) {
    const bob = Math.sin(time * 0.004) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);

    // Traffic cone on head
    if (armorRatio > 0) {
        ctx.fillStyle = CLR.Z_CONE;
        ctx.beginPath();
        ctx.moveTo(-10, by - 26);
        ctx.lineTo(0, by - 52);
        ctx.lineTo(10, by - 26);
        ctx.closePath();
        ctx.fill();
        // Stripe
        ctx.fillStyle = CLR.Z_CONE_STRIPE;
        ctx.fillRect(-7, by - 38, 14, 4);
        ctx.fillRect(-5, by - 46, 10, 3);
        // Tip
        ctx.fillStyle = CLR.Z_CONE_TIP;
        ctx.beginPath(); ctx.arc(0, by - 52, 3, 0, TAU); ctx.fill();

        // Cone damage
        if (armorRatio < 0.7) {
            ctx.strokeStyle = '#AA5500'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-4, by - 35); ctx.lineTo(2, by - 42); ctx.stroke();
        }
        if (armorRatio < 0.35) {
            ctx.beginPath(); ctx.moveTo(3, by - 30); ctx.lineTo(6, by - 40); ctx.stroke();
        }

        // "Diamond III" banner
        ctx.fillStyle = '#6666CC';
        _roundRect(ctx, -14, by - 26, 28, 7, 2); ctx.fill();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DIAMOND III', 0, by - 22);
    }

    ctx.restore();
}

// ── Pole Vaulter (The Prejumper) ──────────────────────────

export function drawPoleVaulter(ctx, x, y, time, eating, hpRatio, hasVaulted) {
    const bob = Math.sin(time * (hasVaulted ? 0.004 : 0.006)) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    const by = -20;
    _zombieLegs(ctx, by, time, hasVaulted ? 4.7 : 2.5);
    _zombieBody(ctx, by, '#556644', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);

    // Athletic headband
    ctx.fillStyle = '#CC4444';
    ctx.fillRect(-13, by - 22, 26, 4);

    // Pole (if not yet vaulted)
    if (!hasVaulted) {
        ctx.strokeStyle = CLR.Z_POLE; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-8, by + 8);
        ctx.lineTo(-20, by - 40);
        ctx.stroke();
        // Pole tip
        ctx.fillStyle = '#666';
        ctx.beginPath(); ctx.arc(-20, by - 40, 3, 0, TAU); ctx.fill();
    }

    ctx.restore();
}

// ── Buckethead Zombie (The Meta Slave) ────────────────────

export function drawBucketheadZombie(ctx, x, y, time, eating, hpRatio, armorRatio) {
    const bob = Math.sin(time * 0.004) * 2;
    ctx.save();
    ctx.translate(x, y + bob);

    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);

    // Bucket on head
    if (armorRatio > 0) {
        ctx.fillStyle = CLR.Z_BUCKET;
        ctx.beginPath();
        ctx.moveTo(-12, by - 24);
        ctx.lineTo(-10, by - 42);
        ctx.lineTo(10, by - 42);
        ctx.lineTo(12, by - 24);
        ctx.closePath();
        ctx.fill();
        // Bucket rim
        ctx.fillStyle = CLR.Z_BUCKET_DARK;
        ctx.fillRect(-13, by - 24, 26, 4);
        // Handle
        ctx.strokeStyle = CLR.Z_BUCKET_DARK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, by - 36, 10, -2.2, -0.9); ctx.stroke();
        // Shine
        ctx.fillStyle = CLR.Z_BUCKET_SHINE;
        ctx.fillRect(-4, by - 40, 3, 12);

        // YouTube sticker
        ctx.fillStyle = '#FF0000';
        _roundRect(ctx, -8, by - 38, 10, 6, 1); ctx.fill();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 4px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SUB', -3, by - 34);

        // Bucket damage
        if (armorRatio < 0.65) {
            ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-6, by - 30); ctx.lineTo(-2, by - 38); ctx.stroke();
        }
        if (armorRatio < 0.3) {
            ctx.beginPath(); ctx.moveTo(4, by - 28); ctx.lineTo(8, by - 40); ctx.stroke();
            // Dent
            ctx.fillStyle = CLR.Z_BUCKET_DARK;
            ctx.beginPath(); ctx.ellipse(5, by - 34, 4, 3, 0.2, 0, TAU); ctx.fill();
        }
    }

    ctx.restore();
}

// ── Don the Sniper (Newspaper) ─────────────────────────────

export function drawNewspaperZombie(ctx, x, y, time, eating, hpRatio, armorRatio, raged) {
    const bob = Math.sin(time * (raged ? 0.008 : 0.004)) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    const by = -20;
    _zombieLegs(ctx, by, time, raged ? 1.8 : 4.7);
    _zombieBody(ctx, by, raged ? '#664444' : CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    // Raged = red face
    if (raged) {
        ctx.fillStyle = 'rgba(255,50,50,0.3)';
        ctx.beginPath(); ctx.arc(0, by - 16, 13, 0, TAU); ctx.fill();
    }
    _zombieEyes(ctx, by - 16, eating);
    // Laptop shield (if armor remains)
    if (armorRatio > 0) {
        ctx.fillStyle = '#444';
        _roundRect(ctx, -20, by - 4, 16, 22, 2); ctx.fill();
        ctx.fillStyle = '#6688AA';
        _roundRect(ctx, -19, by - 2, 14, 10, 1); ctx.fill();
        if (armorRatio < 0.5) {
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(-18, by); ctx.lineTo(-10, by + 12); ctx.stroke();
        }
    }
    ctx.restore();
}

// ── MJP BeanBurrito (Dancer/Fast) ──────────────────────────

export function drawDancerZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.006) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    const by = -20;
    _zombieLegs(ctx, by, time, 2.5);
    // Knockoff apron
    ctx.fillStyle = '#F5F0DC';
    _roundRect(ctx, -12, by, 24, 20, 3); ctx.fill();
    ctx.fillStyle = CLR.Z_SHIRT;
    ctx.fillRect(-10, by + 18, 20, 14);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    // Misspelled label
    ctx.fillStyle = '#8B4513';
    ctx.font = 'bold 5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OOPSIE PY', 0, by + 12);
    ctx.restore();
}

// ── Vehicle Fairy (Football) ───────────────────────────────

export function drawFootballZombie(ctx, x, y, time, eating, hpRatio, armorRatio) {
    const bob = Math.sin(time * 0.003) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    // Mini tank body
    ctx.fillStyle = '#556B2F';
    _roundRect(ctx, -24, -4, 48, 24, 5); ctx.fill();
    // Treads
    ctx.fillStyle = '#333';
    ctx.fillRect(-26, 18, 52, 8);
    for (let tx = -24; tx < 26; tx += 8) {
        ctx.fillStyle = '#444';
        ctx.fillRect(tx, 19, 6, 6);
    }
    // Turret
    ctx.fillStyle = '#4A5A2A';
    ctx.beginPath(); ctx.arc(0, -4, 14, 0, TAU); ctx.fill();
    // Barrel
    ctx.fillStyle = '#3A4A1A';
    ctx.fillRect(-28, -7, 16, 6);
    // "BALANCED" text
    ctx.fillStyle = '#CCC'; ctx.font = 'bold 5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BALANCED', 0, 10);
    // Tiny driver
    ctx.fillStyle = CLR.Z_SKIN;
    ctx.beginPath(); ctx.arc(4, -12, 6, 0, TAU); ctx.fill();
    // Driver sunglasses
    ctx.fillStyle = '#111';
    ctx.fillRect(-1, -14, 10, 3);
    // Armor damage
    if (armorRatio < 0.5) {
        ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(5, 14); ctx.stroke();
    }
    ctx.restore();
}

// ── TikTok Algorithm (Jack-in-the-Box) ─────────────────────

export function drawJackInBoxZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.007) * 3;
    const wobble = Math.sin(time * 0.011) * 0.1;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(wobble);
    const by = -20;
    _zombieLegs(ctx, by, time, 2.2);
    _zombieBody(ctx, by, '#333', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    // Spiral eyes
    ctx.strokeStyle = '#FF0000'; ctx.lineWidth = 1.2;
    [-5, 5].forEach(ex => {
        ctx.beginPath();
        for (let a = 0; a < TAU * 2; a += 0.3) {
            const r = a * 0.8;
            const px = ex + Math.cos(a + time * 0.01) * r;
            const py = by - 17 + Math.sin(a + time * 0.01) * r;
            a < 0.01 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
    });
    // Phone in hand
    ctx.fillStyle = '#222';
    _roundRect(ctx, -24, by + 2, 10, 16, 2); ctx.fill();
    ctx.fillStyle = '#4488FF';
    _roundRect(ctx, -23, by + 4, 8, 10, 1); ctx.fill();
    // Red aura
    ctx.save();
    ctx.globalAlpha = 0.15 + Math.sin(time * 0.008) * 0.1;
    ctx.fillStyle = '#FF0000';
    ctx.beginPath(); ctx.arc(0, by - 5, 25, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
}

// ── Boost Chaser (Balloon) ─────────────────────────────────

export function drawBalloonZombie(ctx, x, y, time, eating, hpRatio, floating) {
    const bob = Math.sin(time * 0.005) * 4;
    const floatY = floating ? -20 : 0;
    ctx.save();
    ctx.translate(x, y + bob + floatY);
    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    if (floating) {
        // Boost trail underneath
        ctx.fillStyle = CLR.BOOST_ORB;
        for (let i = 0; i < 4; i++) {
            const bx = -6 + i * 5 + Math.sin(time * 0.006 + i) * 3;
            const byy = 30 + i * 6;
            ctx.globalAlpha = 0.4 - i * 0.08;
            ctx.beginPath(); ctx.arc(bx, byy, 5 - i * 0.5, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
    ctx.restore();
}

// ── Jded the Snitch ────────────────────────────────────────

export function drawSnitchZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.004) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, '#665544', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    // Megaphone
    ctx.fillStyle = '#DDD';
    ctx.beginPath();
    ctx.moveTo(-18, by - 10); ctx.lineTo(-30, by - 16);
    ctx.lineTo(-30, by - 4); ctx.lineTo(-18, by - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#AAA';
    ctx.fillRect(-18, by - 10, 4, 6);
    // Pointing hand
    ctx.fillStyle = CLR.Z_SKIN;
    ctx.beginPath(); ctx.arc(-16, by + 14, 4, 0, TAU); ctx.fill();
    // "!" bubble
    const bubX = 10, bubY = by - 32;
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(bubX, bubY, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FF0000'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', bubX, bubY + 4);
    ctx.restore();
}

// ── GaySecs Tank (Gargantuar) ──────────────────────────────

export function drawGargantuarZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.003) * 1;
    ctx.save();
    ctx.translate(x, y + bob);
    // Massive tank — bigger than other zombies
    ctx.fillStyle = '#4A5A2A';
    _roundRect(ctx, -32, -14, 64, 36, 6); ctx.fill();
    // Treads
    ctx.fillStyle = '#2A2A2A';
    ctx.fillRect(-34, 18, 68, 12);
    for (let tx = -32; tx < 34; tx += 10) {
        ctx.fillStyle = '#3A3A3A'; ctx.fillRect(tx, 20, 8, 8);
    }
    // Turret
    ctx.fillStyle = '#3A4A1A';
    ctx.beginPath(); ctx.arc(4, -10, 18, 0, TAU); ctx.fill();
    // Main cannon
    ctx.fillStyle = '#2A3A0A';
    ctx.fillRect(-36, -14, 24, 8);
    ctx.beginPath(); ctx.arc(-36, -10, 4, 0, TAU); ctx.fill();
    // "BALANCED" spray paint
    ctx.fillStyle = '#CC3333'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BALANCED', 0, 8);
    // Tiny driver poking out
    ctx.fillStyle = CLR.Z_SKIN;
    ctx.beginPath(); ctx.arc(6, -24, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(-1, -27, 14, 4); // sunglasses
    _zombieEyes(ctx, -25, false);
    // Damage: smoke
    if (hpRatio < 0.5) {
        ctx.fillStyle = 'rgba(80,80,80,0.4)';
        for (let i = 0; i < 3; i++) {
            const sx = -10 + Math.sin(time * 0.003 + i * 2) * 8;
            const sy = -30 - i * 10 - (time * 0.02 % 20);
            ctx.beginPath(); ctx.arc(sx, sy, 5 + i * 2, 0, TAU); ctx.fill();
        }
    }
    ctx.restore();
}

// ── Imp-ostor (Imp) ────────────────────────────────────────

export function drawImpZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.006) * 2;
    ctx.save();
    ctx.translate(x, y + bob + 10); // shorter, sits lower
    ctx.scale(0.7, 0.7); // smaller than normal zombies
    const by = -16;
    _zombieLegs(ctx, by, time, 2.5);
    // Jersey
    ctx.fillStyle = '#CC4444';
    _roundRect(ctx, -10, by, 20, 16, 3); ctx.fill();
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('99', 0, by + 12);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 12);
    _zombieEyes(ctx, by - 12, eating);
    // Mischievous grin
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, by - 7, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
}

// ── Digger (The Rat) ───────────────────────────────────────

export function drawDiggerZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.005) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    const by = -10; // partially underground
    // Dirt cloud at ground level
    ctx.fillStyle = '#8B6914';
    for (let i = 0; i < 4; i++) {
        const dx = -8 + i * 6 + Math.sin(time * 0.008 + i) * 2;
        ctx.beginPath(); ctx.arc(dx, 22, 5, 0, TAU); ctx.fill();
    }
    // Only upper body visible
    _zombieBody(ctx, by, '#556644', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 14);
    // Hard hat
    ctx.fillStyle = '#FFD700';
    ctx.beginPath(); ctx.arc(0, by - 20, 12, Math.PI, 0); ctx.fill();
    ctx.fillRect(-14, by - 20, 28, 4);
    _zombieEyes(ctx, by - 16, eating);
    // Pickaxe
    ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, by - 8); ctx.lineTo(22, by - 24); ctx.stroke();
    ctx.fillStyle = '#888';
    ctx.beginPath(); ctx.moveTo(18, by - 24); ctx.lineTo(26, by - 20);
    ctx.lineTo(22, by - 18); ctx.closePath(); ctx.fill();
    ctx.restore();
}

// ── Pogo (Prejumper Pro) ───────────────────────────────────

export function drawPogoZombie(ctx, x, y, time, eating, hpRatio) {
    const bounce = Math.abs(Math.sin(time * 0.008)) * 15;
    ctx.save();
    ctx.translate(x, y - bounce);
    const by = -20;
    _zombieLegs(ctx, by, time, 2.5);
    _zombieBody(ctx, by, '#445566', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    // Athletic headband
    ctx.fillStyle = '#FFAA00';
    ctx.fillRect(-13, by - 22, 26, 4);
    // Pogo stick
    ctx.strokeStyle = '#CC8800'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, by + 30); ctx.lineTo(0, by + 50 + bounce); ctx.stroke();
    // Pogo spring
    ctx.strokeStyle = '#888'; ctx.lineWidth = 2;
    for (let sy = by + 38; sy < by + 48 + bounce; sy += 4) {
        ctx.beginPath(); ctx.moveTo(-4, sy); ctx.lineTo(4, sy + 2); ctx.stroke();
    }
    // Pogo base
    ctx.fillStyle = '#666';
    ctx.fillRect(-6, by + 48 + bounce, 12, 4);
    ctx.restore();
}

// ── Bungee (Drop Shot) ─────────────────────────────────────

export function drawBungeeZombie(ctx, x, y, time, eating, hpRatio) {
    ctx.save();
    ctx.translate(x, y);
    // Bungee cord going up
    ctx.strokeStyle = '#88AA44'; ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -100); ctx.stroke();
    ctx.setLineDash([]);
    const by = -20;
    _zombieLegs(ctx, by, time, 4.7);
    _zombieBody(ctx, by, '#446644', CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    // Harness
    ctx.strokeStyle = '#886644'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, by); ctx.lineTo(0, by - 8); ctx.lineTo(8, by);
    ctx.moveTo(0, by - 8); ctx.lineTo(0, by - 40);
    ctx.stroke();
    // Grabber claws
    ctx.fillStyle = '#888';
    ctx.beginPath(); ctx.moveTo(-10, by + 28); ctx.lineTo(-6, by + 36);
    ctx.lineTo(-2, by + 28); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2, by + 28); ctx.lineTo(6, by + 36);
    ctx.lineTo(10, by + 28); ctx.closePath(); ctx.fill();
    ctx.restore();
}

// ── Ladder (The Shortcut) ──────────────────────────────────

export function drawLadderZombie(ctx, x, y, time, eating, hpRatio, armorRatio) {
    const bob = Math.sin(time * 0.004) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    const by = -20;
    _zombieLegs(ctx, by, time, 2.5);
    _zombieBody(ctx, by, CLR.Z_SHIRT, CLR.Z_PANTS);
    _zombieArms(ctx, by, eating, time);
    _zombieHead(ctx, by - 16);
    _zombieEyes(ctx, by - 16, eating);
    // Ladder (carried upright if armor remains)
    if (armorRatio > 0) {
        ctx.strokeStyle = '#AA8844'; ctx.lineWidth = 2;
        // Rails
        ctx.beginPath();
        ctx.moveTo(-20, by - 30); ctx.lineTo(-20, by + 25);
        ctx.moveTo(-12, by - 30); ctx.lineTo(-12, by + 25);
        ctx.stroke();
        // Rungs
        for (let ry = by - 25; ry < by + 25; ry += 10) {
            ctx.beginPath(); ctx.moveTo(-20, ry); ctx.lineTo(-12, ry); ctx.stroke();
        }
    }
    ctx.restore();
}

// ── Catapult (Siege Engine) ────────────────────────────────

export function drawCatapultZombie(ctx, x, y, time, eating, hpRatio) {
    const bob = Math.sin(time * 0.003) * 1;
    ctx.save();
    ctx.translate(x, y + bob);
    // Cart/vehicle base
    ctx.fillStyle = '#8B6914';
    _roundRect(ctx, -22, 4, 44, 18, 3); ctx.fill();
    // Wheels
    ctx.fillStyle = '#555';
    ctx.beginPath(); ctx.arc(-16, 22, 7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(16, 22, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#777';
    ctx.beginPath(); ctx.arc(-16, 22, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(16, 22, 3, 0, TAU); ctx.fill();
    // Catapult arm
    const armAngle = Math.sin(time * 0.004) * 0.2 - 0.8;
    ctx.save();
    ctx.translate(0, 4);
    ctx.rotate(armAngle);
    ctx.fillStyle = '#6B4226';
    ctx.fillRect(-3, -30, 6, 32);
    // Basket at top
    ctx.fillStyle = '#8B6914';
    ctx.beginPath();
    ctx.moveTo(-8, -32); ctx.lineTo(-6, -24); ctx.lineTo(6, -24); ctx.lineTo(8, -32);
    ctx.closePath(); ctx.fill();
    // Basketball in basket
    ctx.fillStyle = '#FF8C00';
    ctx.beginPath(); ctx.arc(0, -30, 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#CC6600'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(0, -30, 5, 0.5, 2.6); ctx.stroke();
    ctx.restore();
    // Tiny zombie operator
    ctx.fillStyle = CLR.Z_SKIN;
    ctx.beginPath(); ctx.arc(10, -4, 6, 0, TAU); ctx.fill();
    _zombieEyes(ctx, -5, false);
    ctx.restore();
}

// ════════════════════════════════════════════════════════════
//  OTHER ENTITIES
// ════════════════════════════════════════════════════════════

// ── Boost Orb ─────────────────────────────────────────────

export function drawBoostOrb(ctx, x, y, time, scale = 1) {
    // Flour bag — the bakery's resource. Small burlap sack with "FLOUR"
    // on it, gentle golden glow to indicate it's collectible.
    const bob = Math.sin(time * 0.005) * 2;
    const s = scale * 0.9;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);

    // Golden glow behind the bag
    ctx.save();
    ctx.shadowColor = CLR.BOOST_GLOW; ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255,180,50,0.2)';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
    ctx.restore();

    // Bag body (burlap sack shape)
    ctx.fillStyle = '#D4B06A';
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-13, 8);
    ctx.quadraticCurveTo(-12, 14, 0, 14);
    ctx.quadraticCurveTo(12, 14, 13, 8);
    ctx.lineTo(11, -10);
    ctx.closePath();
    ctx.fill();

    // Bag top (cinched/tied)
    ctx.fillStyle = '#C49A58';
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.quadraticCurveTo(-6, -16, 0, -14);
    ctx.quadraticCurveTo(6, -16, 11, -10);
    ctx.closePath();
    ctx.fill();

    // Tie string
    ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -12); ctx.lineTo(0, -10); ctx.lineTo(4, -12);
    ctx.stroke();

    // Texture lines (burlap weave)
    ctx.strokeStyle = 'rgba(139,105,20,0.15)'; ctx.lineWidth = 0.8;
    for (let ty = -6; ty <= 10; ty += 4) {
        ctx.beginPath(); ctx.moveTo(-10, ty); ctx.lineTo(10, ty); ctx.stroke();
    }

    // "FLOUR" label
    ctx.fillStyle = '#FFF8E0';
    _roundRect(ctx, -9, -4, 18, 11, 2); ctx.fill();
    ctx.fillStyle = '#8B4513';
    ctx.font = 'bold 7px Nunito, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FLOUR', 0, 2);

    // Highlight (upper left shine)
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.ellipse(-5, -6, 4, 3, -0.3, 0, TAU); ctx.fill();

    ctx.restore();
}

// ── Demo Car (Lawnmower) ──────────────────────────────────

export function drawDemoCar(ctx, x, y, time, triggered) {
    ctx.save();
    ctx.translate(x, y);

    // Wheels
    ctx.fillStyle = CLR.DEMO_WHEEL;
    ctx.beginPath(); ctx.arc(-14, 10, 6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(14, 10, 6, 0, TAU); ctx.fill();
    // Hubcaps
    ctx.fillStyle = '#666';
    ctx.beginPath(); ctx.arc(-14, 10, 2.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(14, 10, 2.5, 0, TAU); ctx.fill();

    // Car body
    ctx.fillStyle = CLR.DEMO_BODY;
    _roundRect(ctx, -20, -6, 40, 16, 4); ctx.fill();

    // Roof
    ctx.fillStyle = '#CC3500';
    _roundRect(ctx, -12, -16, 24, 12, 3); ctx.fill();

    // Windshield
    ctx.fillStyle = CLR.DEMO_WINDOW;
    _roundRect(ctx, -10, -14, 10, 8, 2); ctx.fill();

    // Accent stripe
    ctx.fillStyle = CLR.DEMO_ACCENT;
    ctx.fillRect(-20, -1, 40, 3);

    // Headlight
    ctx.fillStyle = '#FFD700';
    ctx.beginPath(); ctx.arc(20, 0, 3, 0, TAU); ctx.fill();

    // Exhaust / flames if triggered
    if (triggered) {
        ctx.fillStyle = CLR.DEMO_FLAME;
        ctx.beginPath();
        ctx.moveTo(-22, -2);
        ctx.lineTo(-32 + Math.random() * 6, 2);
        ctx.lineTo(-22, 6);
        ctx.fill();
        ctx.fillStyle = CLR.DEMO_FLAME_IN;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-28 + Math.random() * 4, 2);
        ctx.lineTo(-22, 4);
        ctx.fill();
    }

    ctx.restore();
}

// ── Shovel Icon ───────────────────────────────────────────

export function drawShovel(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Handle
    ctx.fillStyle = CLR.UI_SHOVEL_HANDLE;
    _roundRect(ctx, -3, -20, 6, 28, 2); ctx.fill();

    // Blade
    ctx.fillStyle = CLR.UI_SHOVEL;
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-8, 18);
    ctx.quadraticCurveTo(0, 24, 8, 18);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#666'; ctx.lineWidth = 1;
    ctx.stroke();

    // Collar
    ctx.fillStyle = '#999';
    ctx.fillRect(-5, 5, 10, 5);

    ctx.restore();
}

// ── Seed Card Thumbnail ───────────────────────────────────
// Small icon drawn inside the seed tray slots.

export function drawSeedThumb(ctx, x, y, plantId, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.5, 0.5);

    switch (plantId) {
        case 'pieSlinger':        drawPieSlinger(ctx, 0, 0, time, false); break;
        case 'boostFlower':       drawBoostFlower(ctx, 0, 0, time); break;
        case 'kronoviSpikes':     drawKronoviSpikes(ctx, 0, 6, time); break;
        case 'freedomWall':       drawFreedomWall(ctx, 0, 0, time, 0); break;
        case 'burier':            drawBurier(ctx, 0, 0, time, true); break;
        case 'oceanBlaster':      drawOceanBlaster(ctx, 0, 0, time, false); break;
        case 'theMixer':          drawMixer(ctx, 0, 0, time, false); break;
        case 'doublingDavid':     drawDoublingDavid(ctx, 0, 0, time, false); break;
        case 'humanL':            drawHumanL(ctx, 0, 0, time, false, 0); break;
        case 'kbmJerry':          drawKBMJerry(ctx, 0, 0, time, false); break;
        case 'nightmareMine':     drawNightmareMine(ctx, 0, 0, time, true); break;
        case 'tarvsTree':         drawTarvsTree(ctx, 0, 0, time); break;
        case 'tarvsShell':        drawTarvsShell(ctx, 0, -4, time, 0); break;
        case 'descentOfAMalder':  drawDescentOfAMalder(ctx, 0, 0, time); break;
        case 'rumbleGandhi':      drawRumbleGandhi(ctx, 0, 0, time, false); break;
        case 'wildMan':           drawWildMan(ctx, 0, 0, time, false); break;
        case 'blackmailFile':     drawBlackmailFile(ctx, 0, 0, time, true); break;
        case 'joltMineRatTrap':   drawJoltMineRatTrap(ctx, 0, 0, time, true); break;
        default:                  drawPie(ctx, 0, 0, 'normal', 0, 0.8); break;
    }

    ctx.restore();
}
