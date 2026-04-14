// ============================================================
// PIES VS ZOMBIES — UI
// Menu screens, in-game HUD (seed tray, boost counter,
// shovel, wave progress), victory/defeat overlays, tooltips.
// ============================================================

import {
    GAME, GRID, PLANTS, SEED_TRAY, TIPS, MSG, LEVELS, CLR,
    PLANT_ORDER, clamp,
} from './config.js';

import { drawText, _roundRect } from './renderer.js';
import { drawSeedThumb, drawBoostOrb, drawShovel, drawPie } from './sprites.js';

const TAU = Math.PI * 2;

// ────────────────────────────────────────────────────────────
// Main Menu
// ────────────────────────────────────────────────────────────

// Filter tips to ones that make sense on a title screen
const _menuTips = TIPS.filter(t =>
    !t.includes('Nightmare') && !t.includes('refrain') &&
    !t.includes('overboard') && !t.includes('collect every fail')
);
const _tip = _menuTips[Math.floor(Math.random() * _menuTips.length)];

export function renderMenu(ctx, time) {
    // Dim background
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    const cx = GAME.WIDTH / 2;
    const bob = Math.sin(time * 0.002) * 3;

    // Decorative pies — flanking the title, not overlapping it
    drawPie(ctx, cx - 310, 270, 'normal', time * 0.0008, 2.5);
    drawPie(ctx, cx + 310, 270, 'frozen', -time * 0.0008, 2.5);
    // Smaller accent pies
    drawPie(ctx, cx - 240, 340, 'normal', -time * 0.001, 1.4);
    drawPie(ctx, cx + 240, 340, 'normal', time * 0.001, 1.4);

    // Title
    drawText(ctx, 'PIES vs ZOMBIES', cx, 200 + bob, {
        font: 'bold 62px Fredoka One, sans-serif',
        color: CLR.PIE_CRUST_LIGHT, stroke: 6,
    });

    // Subtitle
    drawText(ctx, 'The Oopsy Pie Bakery', cx, 260, {
        font: 'bold 24px Nunito, sans-serif',
        color: CLR.UI_HIGHLIGHT,
    });

    // Start button
    _button(ctx, cx, 380, 220, 58, 'ORDER UP!', time);

    // Tip
    drawText(ctx, _tip, cx, 480, {
        font: '15px Nunito, sans-serif',
        color: 'rgba(255,245,224,0.55)',
        shadow: false,
    });

    // Version
    drawText(ctx, 'v0.1 — World 1: The Bakery Lawn', cx, GAME.HEIGHT - 22, {
        font: '12px Nunito, sans-serif',
        color: 'rgba(255,245,224,0.25)',
        shadow: false,
    });
}

export function menuHitStart(mx, my) {
    return _hitButton(GAME.WIDTH / 2, 380, 200, 56, mx, my);
}

// ────────────────────────────────────────────────────────────
// Seed Selection Screen
// ────────────────────────────────────────────────────────────

export function renderSeedSelect(ctx, time, unlockedIds, chosen, maxSeeds) {
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    drawText(ctx, 'Choose Your Loadout', GAME.WIDTH / 2, 60, {
        font: 'bold 36px Fredoka One, sans-serif',
        color: CLR.UI_TEXT, stroke: 3,
    });

    drawText(ctx, `Select ${maxSeeds} defenders`, GAME.WIDTH / 2, 100, {
        font: '18px Nunito, sans-serif', color: CLR.UI_HIGHLIGHT,
    });

    // Grid of available plants
    const cols = 4;
    const cardW = 100, cardH = 110, gap = 12;
    const startX = GAME.WIDTH / 2 - (cols * (cardW + gap) - gap) / 2;
    const startY = 140;

    for (let i = 0; i < unlockedIds.length; i++) {
        const id  = unlockedIds[i];
        const def = PLANTS[id];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x   = startX + col * (cardW + gap);
        const y   = startY + row * (cardH + gap);
        const sel = chosen.includes(id);

        // Card background
        ctx.fillStyle = sel ? '#5A8844' : CLR.UI_SEED_BG;
        _roundRect(ctx, x, y, cardW, cardH, 6); ctx.fill();
        ctx.strokeStyle = sel ? '#88CC66' : CLR.UI_SEED_BORDER;
        ctx.lineWidth = sel ? 3 : 1.5;
        _roundRect(ctx, x, y, cardW, cardH, 6); ctx.stroke();

        // Thumbnail
        drawSeedThumb(ctx, x + cardW / 2, y + 38, id, time);

        // Name
        drawText(ctx, def.name, x + cardW / 2, y + cardH - 22, {
            font: 'bold 10px Nunito, sans-serif',
            color: CLR.UI_TEXT, shadow: false, maxWidth: cardW - 8,
        });

        // Cost
        drawText(ctx, `${def.cost}`, x + cardW / 2, y + cardH - 8, {
            font: 'bold 10px Nunito, sans-serif',
            color: CLR.BOOST_ORB, shadow: false,
        });
    }

    // GO button (only when enough seeds selected)
    if (chosen.length >= maxSeeds) {
        _button(ctx, GAME.WIDTH / 2, startY + Math.ceil(unlockedIds.length / cols) * (cardH + gap) + 30, 160, 48, 'GO!', time);
    } else {
        drawText(ctx, `${chosen.length} / ${maxSeeds} selected`, GAME.WIDTH / 2,
            startY + Math.ceil(unlockedIds.length / cols) * (cardH + gap) + 30, {
            font: '16px Nunito, sans-serif', color: 'rgba(255,245,224,0.5)',
        });
    }
}

export function seedSelectHit(mx, my, unlockedIds, maxSeeds) {
    const cols = 4, cardW = 100, cardH = 110, gap = 12;
    const startX = GAME.WIDTH / 2 - (cols * (cardW + gap) - gap) / 2;
    const startY = 140;

    for (let i = 0; i < unlockedIds.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x   = startX + col * (cardW + gap);
        const y   = startY + row * (cardH + gap);
        if (mx >= x && mx <= x + cardW && my >= y && my <= y + cardH) {
            return unlockedIds[i];
        }
    }
    return null;
}

export function seedSelectHitGo(mx, my, unlockedIds, cardH) {
    const gap = 12, rows = Math.ceil(unlockedIds.length / 4);
    const btnY = 140 + rows * (110 + gap) + 30;
    return _hitButton(GAME.WIDTH / 2, btnY, 160, 48, mx, my);
}

// ────────────────────────────────────────────────────────────
// In-Game HUD
// ────────────────────────────────────────────────────────────

export function renderHUD(ctx, game, time, mouseX, mouseY) {
    // ── Seed Tray Background ──
    const trayW = game.seeds.length * (SEED_TRAY.SLOT_W + SEED_TRAY.GAP) + 16;
    const trayH = SEED_TRAY.SLOT_H + 8;
    ctx.fillStyle = CLR.UI_BG;
    _roundRect(ctx, SEED_TRAY.X - 8, SEED_TRAY.Y - 2, trayW, trayH, 6);
    ctx.fill();
    ctx.strokeStyle = CLR.UI_BORDER; ctx.lineWidth = 2;
    _roundRect(ctx, SEED_TRAY.X - 8, SEED_TRAY.Y - 2, trayW, trayH, 6);
    ctx.stroke();

    // ── Seed Cards ──
    const seeds = game.conveyor ? game.conveyorQueue : game.seeds;
    for (let i = 0; i < seeds.length; i++) {
        const id  = seeds[i];
        const def = PLANTS[id];
        if (!def) continue;
        const sx  = SEED_TRAY.X + i * (SEED_TRAY.SLOT_W + SEED_TRAY.GAP);
        const sy  = SEED_TRAY.Y;
        const w   = SEED_TRAY.SLOT_W;
        const h   = SEED_TRAY.SLOT_H;

        // Can afford?
        const canAfford = game.conveyor || game.boost >= def.cost;
        const onCooldown = !game.conveyor && (game.seedCooldowns[id] ?? 0) > 0;
        const selected   = game.selectedSeed === id;

        // Background
        ctx.fillStyle = selected ? '#6B8B44' : CLR.UI_SEED_BG;
        _roundRect(ctx, sx, sy, w, h, 4); ctx.fill();
        ctx.strokeStyle = selected ? '#AADD66' : (canAfford && !onCooldown ? CLR.UI_SEED_READY : CLR.UI_SEED_LOCKED);
        ctx.lineWidth = selected ? 2.5 : 1.5;
        _roundRect(ctx, sx, sy, w, h, 4); ctx.stroke();

        // Thumbnail
        drawSeedThumb(ctx, sx + w / 2, sy + 28, id, time);

        // Cost
        if (!game.conveyor) {
            drawText(ctx, `${def.cost}`, sx + w / 2, sy + h - 8, {
                font: 'bold 10px Nunito, sans-serif',
                color: canAfford ? CLR.BOOST_ORB : '#AA5555',
                shadow: false,
            });
        }

        // Cooldown overlay
        if (onCooldown) {
            const cdRatio = (game.seedCooldowns[id]) / def.recharge;
            ctx.fillStyle = CLR.UI_COOLDOWN;
            ctx.fillRect(sx + 1, sy + 1, w - 2, (h - 2) * cdRatio);
        }

        // Dim if can't afford
        if (!canAfford && !onCooldown) {
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            _roundRect(ctx, sx, sy, w, h, 4); ctx.fill();
        }
    }

    // ── Shovel ──
    if (game.hasShovel) {
        const shX = SEED_TRAY.X + seeds.length * (SEED_TRAY.SLOT_W + SEED_TRAY.GAP) + SEED_TRAY.SHOVEL_GAP;
        const shY = SEED_TRAY.Y;
        ctx.fillStyle = game.shovelActive ? '#887744' : CLR.UI_SEED_BG;
        _roundRect(ctx, shX, shY, SEED_TRAY.SHOVEL_W, SEED_TRAY.SHOVEL_H, 4); ctx.fill();
        ctx.strokeStyle = game.shovelActive ? '#CCBB66' : CLR.UI_SEED_BORDER;
        ctx.lineWidth = game.shovelActive ? 2.5 : 1.5;
        _roundRect(ctx, shX, shY, SEED_TRAY.SHOVEL_W, SEED_TRAY.SHOVEL_H, 4); ctx.stroke();
        drawShovel(ctx, shX + SEED_TRAY.SHOVEL_W / 2, shY + SEED_TRAY.SHOVEL_H / 2, 0.55);
    }

    // ── Boost Counter ──
    const bx = 18, by = 12;
    drawBoostOrb(ctx, bx + 14, by + 14, time, 0.7);
    drawText(ctx, `${Math.floor(game.boost)}`, bx + 38, by + 16, {
        font: 'bold 20px Fredoka One, sans-serif',
        color: CLR.BOOST_ORB, align: 'left', stroke: 2,
    });

    // ── Wave Progress Bar ──
    const barX = GRID.OFFSET_X;
    const barY = GAME.HEIGHT - 30;
    const barW = GRID.WIDTH;
    const barH = 14;
    ctx.fillStyle = CLR.UI_WAVE_BG;
    _roundRect(ctx, barX, barY, barW, barH, 4); ctx.fill();
    // Fill
    const prog = game.getWaveProgress();
    if (prog > 0) {
        ctx.fillStyle = CLR.UI_WAVE_FILL;
        _roundRect(ctx, barX + 1, barY + 1, (barW - 2) * prog, barH - 2, 3); ctx.fill();
    }
    // Flag markers
    if (game.level) {
        const flags = game.level.flags;
        for (let f = 1; f <= flags; f++) {
            const fx = barX + (barW * (f / (flags + 0.001)));
            ctx.fillStyle = CLR.UI_WAVE_FLAG;
            ctx.beginPath();
            ctx.moveTo(fx, barY - 2); ctx.lineTo(fx + 6, barY + 3);
            ctx.lineTo(fx, barY + 8); ctx.closePath(); ctx.fill();
            ctx.fillStyle = CLR.UI_WAVE_FLAG;
            ctx.fillRect(fx - 1, barY - 2, 2, barH + 4);
        }
    }

    // ── Huge Wave Message ──
    if (game.hugeWaveMsg) {
        drawText(ctx, MSG.hugeWave, GAME.WIDTH / 2, GAME.HEIGHT / 2, {
            font: 'bold 48px Fredoka One, sans-serif',
            color: '#FF4500', stroke: 4,
        });
    }

    // ── Level Info ──
    if (game.level) {
        drawText(ctx, `${game.level.id}`, GAME.WIDTH - 40, GAME.HEIGHT - 22, {
            font: 'bold 14px Nunito, sans-serif',
            color: 'rgba(255,245,224,0.35)', shadow: false,
        });
    }
}

/** Returns the seed id clicked in the tray, or null. */
export function hudSeedHit(mx, my, seeds) {
    for (let i = 0; i < seeds.length; i++) {
        const sx = SEED_TRAY.X + i * (SEED_TRAY.SLOT_W + SEED_TRAY.GAP);
        const sy = SEED_TRAY.Y;
        if (mx >= sx && mx <= sx + SEED_TRAY.SLOT_W &&
            my >= sy && my <= sy + SEED_TRAY.SLOT_H) {
            return { type: 'seed', index: i, id: seeds[i] };
        }
    }
    return null;
}

/** Returns true if the shovel was clicked. */
export function hudShovelHit(mx, my, seedCount) {
    const shX = SEED_TRAY.X + seedCount * (SEED_TRAY.SLOT_W + SEED_TRAY.GAP) + SEED_TRAY.SHOVEL_GAP;
    const shY = SEED_TRAY.Y;
    return mx >= shX && mx <= shX + SEED_TRAY.SHOVEL_W &&
           my >= shY && my <= shY + SEED_TRAY.SHOVEL_H;
}

// ────────────────────────────────────────────────────────────
// Victory / Defeat Overlays
// ────────────────────────────────────────────────────────────

export function renderVictory(ctx, time, levelDef) {
    ctx.fillStyle = 'rgba(20,40,10,0.75)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    const bob = Math.sin(time * 0.003) * 3;
    drawText(ctx, 'LEVEL COMPLETE', GAME.WIDTH / 2, 200 + bob, {
        font: 'bold 52px Fredoka One, sans-serif',
        color: '#FFD700', stroke: 4,
    });
    drawText(ctx, MSG.victory, GAME.WIDTH / 2, 270, {
        font: '20px Nunito, sans-serif', color: CLR.UI_TEXT,
    });

    // New plant unlock
    if (levelDef && LEVELS[LEVELS.indexOf(levelDef) + 1]) {
        const nextLv = LEVELS[LEVELS.indexOf(levelDef) + 1];
        if (nextLv.seeds) {
            const newPlants = (nextLv.seeds || []).filter(
                id => !(levelDef.seeds || []).includes(id)
            );
            if (newPlants.length > 0) {
                const def = PLANTS[newPlants[0]];
                if (def) {
                    drawText(ctx, 'NEW DEFENDER UNLOCKED', GAME.WIDTH / 2, 330, {
                        font: 'bold 16px Nunito, sans-serif', color: CLR.UI_HIGHLIGHT,
                    });
                    drawSeedThumb(ctx, GAME.WIDTH / 2, 380, newPlants[0], time);
                    drawText(ctx, def.name, GAME.WIDTH / 2, 420, {
                        font: 'bold 18px Nunito, sans-serif', color: CLR.UI_TEXT,
                    });
                }
            }
        }
    }

    _button(ctx, GAME.WIDTH / 2, 500, 160, 48, 'NEXT', time);
}

export function renderDefeat(ctx, time) {
    ctx.fillStyle = 'rgba(40,10,10,0.80)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    const bob = Math.sin(time * 0.003) * 3;
    drawText(ctx, 'THE BAKERY IS CLOSED', GAME.WIDTH / 2, 220 + bob, {
        font: 'bold 44px Fredoka One, sans-serif',
        color: '#FF4444', stroke: 4,
    });
    drawText(ctx, MSG.defeat.split('\n')[0], GAME.WIDTH / 2, 290, {
        font: '18px Nunito, sans-serif', color: CLR.UI_TEXT,
    });
    drawText(ctx, MSG.defeat.split('\n')[1] || '', GAME.WIDTH / 2, 315, {
        font: '16px Nunito, sans-serif', color: 'rgba(255,245,224,0.5)',
    });

    _button(ctx, GAME.WIDTH / 2, 420, 160, 48, 'RETRY', time);
}

export function resultHitButton(mx, my) {
    return _hitButton(GAME.WIDTH / 2, 500, 160, 48, mx, my) ||
           _hitButton(GAME.WIDTH / 2, 420, 160, 48, mx, my);
}

// ────────────────────────────────────────────────────────────
// Zombie Note (Level 1-9)
// ────────────────────────────────────────────────────────────

export function renderNote(ctx, text) {
    ctx.fillStyle = 'rgba(20,12,6,0.80)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Paper
    const px = GAME.WIDTH / 2 - 180, py = 120, pw = 360, ph = 320;
    ctx.fillStyle = '#F5F0E0';
    _roundRect(ctx, px, py, pw, ph, 8); ctx.fill();
    ctx.strokeStyle = '#C8B898'; ctx.lineWidth = 2;
    _roundRect(ctx, px, py, pw, ph, 8); ctx.stroke();

    // Text
    const lines = text.split('\n');
    let ly = py + 40;
    for (const line of lines) {
        ctx.fillStyle = '#333';
        ctx.font = '16px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(line, GAME.WIDTH / 2, ly);
        ly += 24;
    }

    _button(ctx, GAME.WIDTH / 2, py + ph + 30, 120, 40, 'OK', 0);
}

export function noteHitOk(mx, my) {
    return _hitButton(GAME.WIDTH / 2, 120 + 320 + 30, 120, 40, mx, my);
}

// ────────────────────────────────────────────────────────────
// Shared button drawing / hit-test
// ────────────────────────────────────────────────────────────

function _button(ctx, cx, cy, w, h, label, time) {
    const x = cx - w / 2, y = cy - h / 2;
    const pulse = 1 + Math.sin((time || 0) * 0.004) * 0.03;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.translate(-cx, -cy);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    _roundRect(ctx, x + 2, y + 3, w, h, 8); ctx.fill();
    // Body
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#B85C1E');
    g.addColorStop(1, '#8B4513');
    ctx.fillStyle = g;
    _roundRect(ctx, x, y, w, h, 8); ctx.fill();
    // Border
    ctx.strokeStyle = '#D2891E'; ctx.lineWidth = 2;
    _roundRect(ctx, x, y, w, h, 8); ctx.stroke();
    // Label
    drawText(ctx, label, cx, cy + 1, {
        font: `bold ${h > 46 ? 22 : 18}px Fredoka One, sans-serif`,
        color: CLR.UI_BUTTON_TEXT, stroke: 2,
    });

    ctx.restore();
}

function _hitButton(cx, cy, w, h, mx, my) {
    return mx >= cx - w / 2 && mx <= cx + w / 2 &&
           my >= cy - h / 2 && my <= cy + h / 2;
}

// ────────────────────────────────────────────────────────────
// Pause Screen
// ────────────────────────────────────────────────────────────

export function renderPause(ctx, time, levelId) {
    ctx.fillStyle = 'rgba(0,0,0,0.50)';
    ctx.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    const cx = GAME.WIDTH / 2;
    const baseY = GAME.HEIGHT / 2 - 80;

    drawText(ctx, 'PAUSED', cx, baseY, {
        font: 'bold 48px Fredoka One, sans-serif',
        color: CLR.UI_TEXT, stroke: 4,
    });

    if (levelId) {
        drawText(ctx, levelId, cx, baseY + 36, {
            font: '16px Nunito, sans-serif',
            color: 'rgba(255,245,224,0.4)', shadow: false,
        });
    }

    _button(ctx, cx, baseY + 85, 180, 44, 'RESUME', time);
    _button(ctx, cx - 100, baseY + 145, 180, 44, 'PREV LEVEL', time);
    _button(ctx, cx + 100, baseY + 145, 180, 44, 'NEXT LEVEL', time);
    _button(ctx, cx, baseY + 205, 180, 44, 'RESTART', time);
    _button(ctx, cx, baseY + 260, 140, 40, 'QUIT', time);

    drawText(ctx, 'N = next level  |  P = resume', cx, baseY + 305, {
        font: '12px Nunito, sans-serif',
        color: 'rgba(255,245,224,0.35)', shadow: false,
    });
}

export function pauseHitResume(mx, my) {
    const baseY = GAME.HEIGHT / 2 - 80;
    return _hitButton(GAME.WIDTH / 2, baseY + 85, 180, 44, mx, my);
}

export function pauseHitQuit(mx, my) {
    const baseY = GAME.HEIGHT / 2 - 80;
    return _hitButton(GAME.WIDTH / 2, baseY + 260, 140, 40, mx, my);
}

export function pauseHitPrev(mx, my) {
    const baseY = GAME.HEIGHT / 2 - 80;
    return _hitButton(GAME.WIDTH / 2 - 100, baseY + 145, 180, 44, mx, my);
}

export function pauseHitNext(mx, my) {
    const baseY = GAME.HEIGHT / 2 - 80;
    return _hitButton(GAME.WIDTH / 2 + 100, baseY + 145, 180, 44, mx, my);
}

export function pauseHitRestart(mx, my) {
    const baseY = GAME.HEIGHT / 2 - 80;
    return _hitButton(GAME.WIDTH / 2, baseY + 205, 180, 44, mx, my);
}
