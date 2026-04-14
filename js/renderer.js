// ============================================================
// PIES VS ZOMBIES — RENDERER
// Background, grid, particle system, screen effects, text helpers.
// All visual effects originate here; entity drawing is in sprites.js.
// ============================================================

import { GAME, GRID, CLR, DEMO_CAR, lerp, clamp, rand } from './config.js';

// ────────────────────────────────────────────────────────────
// Screen Shake
// ────────────────────────────────────────────────────────────

const shake = { x: 0, y: 0, intensity: 0, decay: 0.90 };

export function screenShake(intensity) {
    shake.intensity = Math.max(shake.intensity, intensity);
}

export function updateShake() {
    if (shake.intensity < 0.4) {
        shake.x = shake.y = shake.intensity = 0;
        return;
    }
    shake.x = (Math.random() - 0.5) * shake.intensity * 2;
    shake.y = (Math.random() - 0.5) * shake.intensity * 2;
    shake.intensity *= shake.decay;
}

export function applyShake(ctx) {
    if (shake.intensity > 0.4) ctx.translate(shake.x, shake.y);
}

// ────────────────────────────────────────────────────────────
// Screen Flash
// ────────────────────────────────────────────────────────────

const flash = { alpha: 0 };

export function screenFlash(a = 0.3) { flash.alpha = a; }

export function renderFlash(ctx) {
    if (flash.alpha > 0.005) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${flash.alpha})`;
        ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);
        ctx.restore();
        flash.alpha *= 0.92;
        if (flash.alpha < 0.005) flash.alpha = 0;
    }
}

// ────────────────────────────────────────────────────────────
// Particle System
// ────────────────────────────────────────────────────────────

const particles = [];

export function spawnParticle(p) {
    particles.push({
        x: p.x ?? 0,      y: p.y ?? 0,
        vx: p.vx ?? 0,    vy: p.vy ?? 0,
        sz: p.sz ?? 4,     szEnd: p.szEnd ?? p.sz ?? 4,
        clr: p.clr || '#FFF',
        a: p.a ?? 1,       aEnd: p.aEnd ?? 0,
        life: 0,           max: p.max || 500,
        grav: p.grav ?? 0,
        rot: p.rot ?? 0,   rotV: p.rotV ?? 0,
        shape: p.shape || 'circle',   // circle | square | text
        text: p.text || '',
        font: p.font || '',
        fric: p.fric ?? 1,
    });
}

export function burst(n, t) {
    for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = rand(t.spdMin || 50, t.spdMax || 150);
        spawnParticle({
            ...t,
            x: (t.x ?? 0) + rand(-4, 4),
            y: (t.y ?? 0) + rand(-4, 4),
            vx: Math.cos(ang) * spd + (t.vx ?? 0),
            vy: Math.sin(ang) * spd + (t.vy ?? 0),
            rot: Math.random() * 6.28,
            rotV: rand(-5, 5),
        });
    }
}

export function updateParticles(dt) {
    const s = dt / 1000;
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.max) { particles.splice(i, 1); continue; }
        p.vy += p.grav * s;
        p.vx *= p.fric;
        p.vy *= p.fric;
        p.x += p.vx * s;
        p.y += p.vy * s;
        p.rot += p.rotV * s;
    }
}

export function renderParticles(ctx) {
    for (const p of particles) {
        const t = p.life / p.max;
        const alpha = lerp(p.a, p.aEnd, t);
        const sz    = lerp(p.sz, p.szEnd, t);
        if (alpha <= 0 || sz <= 0) continue;

        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.clr;

        if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, sz, 0, 6.283);
            ctx.fill();
        } else if (p.shape === 'square') {
            ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
        } else if (p.shape === 'text') {
            ctx.font = p.font || `bold ${Math.round(sz)}px Fredoka One, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 3;
            ctx.strokeStyle = CLR.UI_TEXT_DARK;
            ctx.lineJoin = 'round';
            ctx.strokeText(p.text, 0, 0);
            ctx.fillText(p.text, 0, 0);
        }
        ctx.restore();
    }
}

export function clearParticles() { particles.length = 0; }

// ────────────────────────────────────────────────────────────
// Cached Background
// ────────────────────────────────────────────────────────────

let _bgCvs = null;
let _bgDpr = 0;
let _bgRows = 0;

export function invalidateBg() { _bgCvs = null; }

function ensureBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (_bgCvs && _bgDpr === dpr && _bgRows === GRID.ROWS) return;
    _bgRows = GRID.ROWS;
    _bgDpr = dpr;
    _bgCvs = document.createElement('canvas');
    _bgCvs.width  = GAME.WIDTH  * dpr;
    _bgCvs.height = GAME.HEIGHT * dpr;
    const c = _bgCvs.getContext('2d');
    c.scale(dpr, dpr);

    // Sky gradient — fills entire canvas first
    const g = c.createLinearGradient(0, 0, 0, GRID.OFFSET_Y + 60);
    g.addColorStop(0, CLR.SKY_TOP);
    g.addColorStop(1, CLR.SKY_BOTTOM);
    c.fillStyle = g;
    c.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Lawn rows (alternating stripes) — from grid left edge to right edge of screen
    for (let r = 0; r < GRID.ROWS; r++) {
        const y = GRID.OFFSET_Y + r * GRID.CELL_H;
        c.fillStyle = r % 2 === 0 ? CLR.LAWN_A : CLR.LAWN_B;
        c.fillRect(GRID.OFFSET_X, y, GAME.WIDTH - GRID.OFFSET_X, GRID.CELL_H);
    }

    // Ground below and beside the grid
    c.fillStyle = '#5A9A38';
    c.fillRect(0, GRID.BOTTOM, GAME.WIDTH, GAME.HEIGHT - GRID.BOTTOM);

    // Front yard (left of grid, beside bakery) — slightly different green
    c.fillStyle = '#6BAA42';
    c.fillRect(0, GRID.OFFSET_Y, GRID.OFFSET_X, GRID.HEIGHT);

    // Dirt path at far right
    c.fillStyle = CLR.PATH_LIGHT;
    c.fillRect(GAME.WIDTH - 24, GRID.OFFSET_Y, 24, GRID.HEIGHT);
    c.fillStyle = CLR.PATH_DARK;
    c.fillRect(GAME.WIDTH - 24, GRID.OFFSET_Y, 3, GRID.HEIGHT);

    // ── Bakery Building ──
    _drawBakery(c);

    // Subtle grid lines
    c.strokeStyle = CLR.GRID_LINE;
    c.lineWidth = 1;
    for (let col = 0; col <= GRID.COLS; col++) {
        const x = GRID.OFFSET_X + col * GRID.CELL_W;
        c.beginPath(); c.moveTo(x, GRID.OFFSET_Y); c.lineTo(x, GRID.BOTTOM); c.stroke();
    }
    for (let row = 0; row <= GRID.ROWS; row++) {
        const y = GRID.OFFSET_Y + row * GRID.CELL_H;
        c.beginPath(); c.moveTo(GRID.OFFSET_X, y); c.lineTo(GRID.RIGHT, y); c.stroke();
    }
}

function _drawBakery(c) {
    // Simple front-facing bakery. Stops before the lawnmower lane.
    const bw = DEMO_CAR.OFFSET_X - DEMO_CAR.WIDTH / 2 - 8;
    const bh = bw * 0.85;             // proportional height (slightly taller than wide)
    const bx = 4;                      // left edge
    const by = GRID.OFFSET_Y + 6;     // top of building (just below seed tray)

    // ── Wall ──
    c.fillStyle = CLR.BAKERY_WALL;
    _roundRect(c, bx, by, bw, bh, 3);
    c.fill();

    // ── Roof ──
    c.fillStyle = CLR.BAKERY_ROOF;
    c.beginPath();
    c.moveTo(bx - 4, by);
    c.lineTo(bx + bw / 2, by - 20);
    c.lineTo(bx + bw + 4, by);
    c.closePath();
    c.fill();
    // Trim
    c.fillStyle = CLR.BAKERY_TRIM;
    c.fillRect(bx - 4, by - 3, bw + 8, 5);

    // ── Awning (red & white stripes) ──
    const ay = by + 6, ah = 16;
    for (let i = 0; i < Math.ceil(bw / 11); i++) {
        c.fillStyle = i % 2 === 0 ? CLR.BAKERY_AWNING : CLR.BAKERY_AWNING_STRIPE;
        c.fillRect(bx + i * 11, ay, 11, ah);
    }
    // Scalloped edge
    c.fillStyle = CLR.BAKERY_AWNING;
    for (let i = bx; i < bx + bw; i += 8) {
        c.beginPath(); c.arc(i + 4, ay + ah, 4, 0, Math.PI); c.fill();
    }

    // ── Sign ──
    const signW = bw - 12, signH = 22;
    const signX = bx + 6, signY = ay + ah + 6;
    c.fillStyle = CLR.BAKERY_SIGN;
    _roundRect(c, signX, signY, signW, signH, 3); c.fill();
    c.strokeStyle = CLR.BAKERY_TRIM; c.lineWidth = 1.5;
    _roundRect(c, signX, signY, signW, signH, 3); c.stroke();
    c.fillStyle = CLR.BAKERY_SIGN_TEXT;
    c.font = 'bold 11px Fredoka One, Nunito, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('OOPSY PIE', signX + signW / 2, signY + signH / 2);

    // ── Display window ──
    const winY = signY + signH + 6;
    const winW = bw - 16, winH = bh * 0.22;
    c.fillStyle = CLR.BAKERY_WINDOW;
    _roundRect(c, bx + 8, winY, winW, winH, 3); c.fill();
    c.strokeStyle = CLR.BAKERY_TRIM; c.lineWidth = 1;
    _roundRect(c, bx + 8, winY, winW, winH, 3); c.stroke();
    // Mullion
    c.beginPath();
    c.moveTo(bx + 8 + winW / 2, winY);
    c.lineTo(bx + 8 + winW / 2, winY + winH);
    c.stroke();
    // Reflection
    c.fillStyle = 'rgba(255,255,255,0.1)';
    c.fillRect(bx + 11, winY + 2, winW * 0.4, winH - 4);

    // ── Door ──
    const dw = 28, dh = bh * 0.28;
    const dx = bx + bw / 2 - dw / 2;
    const dy = by + bh - dh - 4;
    c.fillStyle = CLR.BAKERY_DOOR;
    _roundRect(c, dx, dy, dw, dh, 3); c.fill();
    c.strokeStyle = '#4A3020'; c.lineWidth = 1.2;
    _roundRect(c, dx, dy, dw, dh, 3); c.stroke();
    // Door window
    c.fillStyle = CLR.BAKERY_WINDOW;
    _roundRect(c, dx + 4, dy + 3, dw - 8, dh * 0.35, 2); c.fill();
    // Handle
    c.fillStyle = '#FFD700';
    c.beginPath(); c.arc(dx + dw - 6, dy + dh * 0.55, 2, 0, 6.28); c.fill();
}

export function renderBackground(ctx) {
    ensureBg();
    // Draw the HiDPI-cached background, scaling it back to logical coords
    ctx.drawImage(_bgCvs, 0, 0, GAME.WIDTH, GAME.HEIGHT);
}

// ────────────────────────────────────────────────────────────
// Grid Highlight (when hovering with seed selected)
// ────────────────────────────────────────────────────────────

export function renderGridHighlight(ctx, col, row, valid) {
    if (col < 0 || col >= GRID.COLS || row < 0 || row >= GRID.ROWS) return;
    const x = GRID.OFFSET_X + col * GRID.CELL_W;
    const y = GRID.OFFSET_Y + row * GRID.CELL_H;
    ctx.fillStyle = valid ? CLR.GRID_VALID : CLR.GRID_INVALID;
    ctx.fillRect(x + 1, y + 1, GRID.CELL_W - 2, GRID.CELL_H - 2);
}

// ────────────────────────────────────────────────────────────
// Entity Shadow
// ────────────────────────────────────────────────────────────

export function renderShadow(ctx, x, y, w) {
    ctx.save();
    ctx.fillStyle = CLR.SHADOW;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.45, w * 0.13, 0, 0, 6.28);
    ctx.fill();
    ctx.restore();
}

// ────────────────────────────────────────────────────────────
// Text Drawing Helpers
// ────────────────────────────────────────────────────────────

export function drawText(ctx, text, x, y, opts = {}) {
    const {
        font    = 'bold 16px Nunito, sans-serif',
        color   = CLR.UI_TEXT,
        align   = 'center',
        base    = 'middle',
        stroke  = 0,
        shadow  = true,
    } = opts;

    ctx.save();
    ctx.font         = font;
    ctx.textAlign    = align;
    ctx.textBaseline = base;

    if (shadow) {
        ctx.fillStyle = CLR.UI_TEXT_DARK;
        ctx.fillText(text, x + 1, y + 2);
    }
    if (stroke > 0) {
        ctx.strokeStyle = CLR.UI_TEXT_DARK;
        ctx.lineWidth   = stroke;
        ctx.lineJoin    = 'round';
        ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

// ────────────────────────────────────────────────────────────
// Effect Spawners
// ────────────────────────────────────────────────────────────

/** Floating text popup (damage, "OOPSY!", etc.) */
export function floatingText(x, y, text, color = CLR.CRIT_TEXT, sz = 18) {
    spawnParticle({
        x, y, vx: rand(-15, 15), vy: -80,
        grav: 50, sz, szEnd: sz * 0.6,
        clr: color, a: 1, aEnd: 0,
        max: 1100, shape: 'text', text,
        font: `bold ${sz}px Fredoka One, sans-serif`,
    });
}

/** PIE SPLAT — the most important visual in the entire game. */
export function pieSplat(x, y, type = 'normal') {
    const palette = type === 'frozen'
        ? [CLR.PIE_FROZEN, CLR.PIE_FROZEN_LIGHT, CLR.PIE_FROZEN_FROST, CLR.PIE_CRUST]
        : type === 'fire'
        ? [CLR.PIE_FIRE, CLR.PIE_FIRE_GLOW, CLR.PIE_CRUST, CLR.EXPLODE_MID]
        : [CLR.PIE_SPLAT_A, CLR.PIE_SPLAT_B, CLR.PIE_SPLAT_C, CLR.PIE_CRUST_LIGHT];
    const pick = () => palette[(Math.random() * palette.length) | 0];

    // Central splat blob — big, satisfying
    spawnParticle({
        x, y, vx: 0, vy: 0,
        sz: 16, szEnd: 24,
        clr: palette[1], a: 0.85, aEnd: 0, max: 380,
    });

    // Filling drops (lots of small circles radiating outward)
    for (let i = 0; i < 12; i++) {
        const ang = Math.random() * 6.28;
        const spd = rand(80, 250);
        spawnParticle({
            x: x + rand(-3, 3), y: y + rand(-3, 3),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 50,
            sz: rand(2.5, 6), szEnd: 0.5,
            clr: pick(), a: 1, aEnd: 0.15,
            max: rand(280, 580),
            grav: 220, fric: 0.97,
        });
    }

    // Crust fragments (angular squares that tumble)
    for (let i = 0; i < 6; i++) {
        const ang = Math.random() * 6.28;
        const spd = rand(60, 180);
        spawnParticle({
            x: x + rand(-2, 2), y: y + rand(-2, 2),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 70,
            sz: rand(2, 4.5), szEnd: 0.8,
            clr: palette[0], a: 1, aEnd: 0,
            max: rand(380, 680),
            grav: 280, rotV: rand(-8, 8),
            rot: Math.random() * 6.28,
            shape: 'square',
        });
    }

    // Flash ring
    spawnParticle({
        x, y, sz: 4, szEnd: 28,
        clr: type === 'frozen' ? CLR.PIE_FROZEN_LIGHT : '#FFF',
        a: 0.55, aEnd: 0, max: 180,
    });
}

/** Kronovi Spikes / Burier explosion */
export function explosion(x, y, radius = 60) {
    // Triple expanding rings
    [{clr: CLR.EXPLODE_INNER, s: 0.3, e: 1.2, a: 1,   mx: 320},
     {clr: CLR.EXPLODE_MID,   s: 0.2, e: 1.0, a: 0.7, mx: 420},
     {clr: CLR.EXPLODE_OUTER, s: 0.1, e: 1.4, a: 0.5, mx: 520}]
    .forEach(r => {
        spawnParticle({
            x, y, sz: radius * r.s, szEnd: radius * r.e,
            clr: r.clr, a: r.a, aEnd: 0, max: r.mx,
        });
    });

    // Debris
    burst(18, {
        x, y, spdMin: 100, spdMax: 380,
        sz: rand(3, 7), szEnd: 0.5,
        clr: CLR.EXPLODE_MID, a: 1, aEnd: 0,
        max: rand(400, 750), grav: 300, fric: 0.98, shape: 'square',
    });

    // Sparks
    burst(10, {
        x, y, spdMin: 160, spdMax: 420,
        sz: 2, szEnd: 0,
        clr: CLR.EXPLODE_INNER, a: 1, aEnd: 0,
        max: rand(200, 450), grav: 100,
    });

    screenShake(14);
    screenFlash(0.35);
}

/** Boost orb collected */
export function boostCollect(x, y) {
    burst(8, {
        x, y, spdMin: 40, spdMax: 100,
        sz: 3, szEnd: 0, clr: CLR.BOOST_GLOW,
        a: 1, aEnd: 0, max: 300, grav: -20,
    });
}

/** Zombie death poof */
export function zombieDeath(x, y) {
    for (let i = 0; i < 7; i++) {
        spawnParticle({
            x: x + rand(-10, 10), y: y + rand(-15, 5),
            vx: rand(-30, 30), vy: rand(-50, -10),
            sz: rand(8, 16), szEnd: rand(20, 30),
            clr: 'rgba(100,100,100,0.5)',
            a: 0.6, aEnd: 0, max: rand(380, 650),
        });
    }
}

/** Plant placed (dirt puff) */
export function plantPlace(x, y) {
    burst(6, {
        x, y: y + 25, spdMin: 30, spdMax: 80,
        sz: 3, szEnd: 0, clr: CLR.LAWN_A,
        a: 0.8, aEnd: 0, max: 280, grav: 80,
    });
}

/** Demo car fire trail */
export function demoCarTrail(x, y) {
    for (let i = 0; i < 3; i++) {
        spawnParticle({
            x: x + rand(-5, 5), y: y + rand(-4, 4),
            vx: rand(-60, -20), vy: rand(-20, 20),
            sz: rand(4, 8), szEnd: 0,
            clr: i < 2 ? CLR.DEMO_FLAME : CLR.DEMO_FLAME_IN,
            a: 0.8, aEnd: 0, max: rand(200, 400), grav: -30,
        });
    }
}

// ────────────────────────────────────────────────────────────
// Utility: rounded rectangle path
// ────────────────────────────────────────────────────────────

export function _roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}
