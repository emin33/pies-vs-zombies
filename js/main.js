// ============================================================
// PIES VS ZOMBIES — MAIN ENTRY POINT
// State machine, update/render orchestration, input routing.
// ============================================================

import { Engine } from './engine.js';
import {
    GAME, GRID, PLANTS, PLANT_ORDER, LEVELS,
    pixelToCell, CLR,
} from './config.js';
import { GameState } from './game.js';
import {
    renderBackground, renderGridHighlight, renderShadow,
    updateParticles, renderParticles, clearParticles,
    updateShake, applyShake, renderFlash, drawText,
} from './renderer.js';
import {
    drawPieSlinger, drawBoostFlower, drawKronoviSpikes,
    drawFreedomWall, drawBurier, drawOceanBlaster,
    drawMixer, drawDoublingDavid,
    drawHumanL, drawKBMJerry, drawTarvsTree, drawNightmareMine,
    drawTarvsShell, drawDescentOfAMalder, drawRumbleGandhi,
    drawWildMan, drawBlackmailFile, drawJoltMineRatTrap,
    drawBasicZombie, drawFlagZombie, drawConeheadZombie,
    drawPoleVaulter, drawBucketheadZombie,
    drawNewspaperZombie, drawDancerZombie, drawFootballZombie,
    drawJackInBoxZombie, drawBalloonZombie, drawSnitchZombie,
    drawGargantuarZombie, drawImpZombie, drawDiggerZombie,
    drawPogoZombie, drawBungeeZombie, drawLadderZombie,
    drawCatapultZombie,
    drawPie, drawBoostOrb, drawDemoCar,
} from './sprites.js';
import {
    renderMenu, menuHitStart,
    renderSeedSelect, seedSelectHit, seedSelectHitGo,
    renderHUD, hudSeedHit, hudShovelHit,
    renderVictory, renderDefeat, resultHitButton,
    renderNote, noteHitOk,
    renderPause, pauseHitResume, pauseHitQuit, pauseHitPrev, pauseHitNext, pauseHitRestart,
} from './ui.js';
import * as audio from './audio.js';

// ────────────────────────────────────────────────────────────
// State machine
// ────────────────────────────────────────────────────────────

const S = {
    MENU:     'menu',
    SEED_SEL: 'seedSelect',
    NOTE:     'note',
    PLAYING:  'playing',
    PAUSED:   'paused',
    VICTORY:  'victory',
    DEFEAT:   'defeat',
};

const engine = new Engine('game-canvas');
const game   = new GameState();

let state           = S.MENU;
let currentLevelIdx = 0;
let totalTime       = 0;

// Unlocked plants (grows as the player progresses)
let unlockedPlants = ['pieSlinger', 'boostFlower'];
let chosenSeeds    = [];
let maxSeedSlots   = 6;

// ────────────────────────────────────────────────────────────
// Level flow
// ────────────────────────────────────────────────────────────

function startLevel(idx) {
    const lv = LEVELS[idx];
    if (!lv) { state = S.MENU; return; }

    currentLevelIdx = idx;
    clearParticles();

    // Unlock plants introduced up to this level
    for (let i = 0; i <= idx; i++) {
        const s = LEVELS[i].seeds;
        if (s) for (const id of s) {
            if (!unlockedPlants.includes(id)) unlockedPlants.push(id);
        }
    }
    // Ensure order matches PLANT_ORDER
    unlockedPlants.sort((a, b) => {
        const pa = PLANTS[a], pb = PLANTS[b];
        return (pa?.order ?? 99) - (pb?.order ?? 99);
    });

    // Play the appropriate world music
    const musicMap = { 1: 'world1', 2: 'world2', 3: 'world3', 4: 'world4', 5: 'world5' };
    const track = musicMap[lv.world] || 'world1';
    audio.playMusic(`assets/audio/${track}.mp3`, 0.3);

    if (lv.chooseSeedCount > 0) {
        chosenSeeds  = [];
        maxSeedSlots = lv.chooseSeedCount;
        state = S.SEED_SEL;
    } else {
        game.initLevel(idx);
        state = lv.note ? S.NOTE : S.PLAYING;
    }
}

function nextLevel() {
    currentLevelIdx++;
    if (currentLevelIdx >= LEVELS.length) {
        // Finished World 1 — loop back to menu for now
        state = S.MENU;
        return;
    }
    startLevel(currentLevelIdx);
}

function retryLevel() {
    startLevel(currentLevelIdx);
}

// ────────────────────────────────────────────────────────────
// Update (fixed timestep)
// ────────────────────────────────────────────────────────────

function update(dt) {
    totalTime += dt;
    const clicks = engine.consumeClicks();

    switch (state) {

    case S.MENU:
        if (!_menuMusicStarted) {
            audio.playMusic('assets/audio/menu.mp3', 0.25);
            _menuMusicStarted = true;
        }
        for (const c of clicks) {
            audio.unlock();
            if (menuHitStart(c.x, c.y)) {
                audio.sfxClick();
                _menuMusicStarted = false;
                startLevel(0);
            }
        }
        break;

    case S.SEED_SEL:
        for (const c of clicks) {
            const hit = seedSelectHit(c.x, c.y, unlockedPlants, maxSeedSlots);
            if (hit) {
                audio.sfxClick();
                if (chosenSeeds.includes(hit)) {
                    chosenSeeds = chosenSeeds.filter(id => id !== hit);
                } else if (chosenSeeds.length < maxSeedSlots) {
                    chosenSeeds.push(hit);
                }
            }
            if (chosenSeeds.length >= maxSeedSlots &&
                seedSelectHitGo(c.x, c.y, unlockedPlants)) {
                audio.sfxClick();
                game.initLevel(currentLevelIdx, chosenSeeds);
                state = LEVELS[currentLevelIdx].note ? S.NOTE : S.PLAYING;
            }
        }
        break;

    case S.NOTE:
        for (const c of clicks) {
            if (noteHitOk(c.x, c.y)) {
                audio.sfxClick();
                state = S.PLAYING;
            }
        }
        break;

    case S.PLAYING:
        handlePlayingClicks(clicks);
        game.hoverCollectOrbs(engine.mouse.x, engine.mouse.y);
        game.update(dt);
        updateParticles(dt);
        updateShake();

        // Check win/lose
        if (game.won)  { state = S.VICTORY; audio.sfxVictory(); }
        if (game.lost) { state = S.DEFEAT;  audio.sfxDefeat();  }

        // Pause
        if (engine.consumeKey('KeyP') || engine.consumeKey('Escape')) {
            state = S.PAUSED;
        }
        // Debug: N = skip to next level, Shift+1-9 = jump to level
        if (engine.consumeKey('KeyN')) { nextLevel(); }
        for (let d = 0; d <= 9; d++) {
            if (engine.keys.has('ShiftLeft') && engine.consumeKey('Digit' + d)) {
                startLevel(d === 0 ? 9 : d - 1); // Shift+1=level 0, Shift+0=level 9
            }
        }
        break;

    case S.PAUSED:
        updateParticles(dt);
        for (const c of clicks) {
            if (pauseHitResume(c.x, c.y)) {
                audio.sfxClick(); state = S.PLAYING;
            } else if (pauseHitPrev(c.x, c.y)) {
                audio.sfxClick();
                startLevel(Math.max(0, currentLevelIdx - 1));
            } else if (pauseHitNext(c.x, c.y)) {
                audio.sfxClick(); nextLevel();
            } else if (pauseHitRestart(c.x, c.y)) {
                audio.sfxClick(); retryLevel();
            } else if (pauseHitQuit(c.x, c.y)) {
                audio.sfxClick(); state = S.MENU;
            }
        }
        if (engine.consumeKey('KeyP') || engine.consumeKey('Escape')) {
            state = S.PLAYING;
        }
        break;

    case S.VICTORY:
    case S.DEFEAT:
        updateParticles(dt);
        for (const c of clicks) {
            if (resultHitButton(c.x, c.y)) {
                audio.sfxClick();
                state === S.VICTORY ? nextLevel() : retryLevel();
            }
        }
        break;
    }
}

// ────────────────────────────────────────────────────────────
// Playing-state input
// ────────────────────────────────────────────────────────────

function handlePlayingClicks(clicks) {
    for (const c of clicks) {
        // Right-click → deselect
        if (c.btn === 'right') {
            game.selectedSeed = null;
            game.shovelActive = false;
            continue;
        }

        // Collect boost orb?
        if (game.tryCollectOrb(c.x, c.y)) {
            audio.sfxBoostCollect();
            continue;
        }

        // Seed tray hit?
        const seeds = game.conveyor ? game.conveyorQueue : game.seeds;
        const seedHit = hudSeedHit(c.x, c.y, seeds);
        if (seedHit) {
            audio.sfxClick();
            if (game.conveyor) {
                const id = game.useConveyorCard(seedHit.index);
                if (id) { game.selectedSeed = id; game.shovelActive = false; }
            } else {
                game.shovelActive = false;
                game.selectedSeed = game.selectedSeed === seedHit.id ? null : seedHit.id;
            }
            continue;
        }

        // Shovel hit?
        if (game.hasShovel && hudShovelHit(c.x, c.y, seeds.length)) {
            audio.sfxClick();
            game.shovelActive = !game.shovelActive;
            game.selectedSeed = null;
            continue;
        }

        // Grid click
        const cell = pixelToCell(c.x, c.y);
        if (cell) {
            if (game.shovelActive) {
                if (game.shovelPlant(cell.col, cell.row)) {
                    audio.sfxShovel();
                    game.shovelActive = false;
                }
            } else if (game.selectedSeed) {
                if (game.placePlant(game.selectedSeed, cell.col, cell.row)) {
                    audio.sfxPlantPlace();
                    // Conveyor: one-shot use, deselect after placing
                    if (game.conveyor) game.selectedSeed = null;
                }
            }
            continue;
        }

        // Click anywhere else → deselect
        game.selectedSeed = null;
        game.shovelActive = false;
    }

    // Escape deselects (only consume if there's something to deselect)
    if ((game.selectedSeed || game.shovelActive) && engine.consumeKey('Escape')) {
        game.selectedSeed = null;
        game.shovelActive = false;
    }
}

// ────────────────────────────────────────────────────────────
// Render
// ────────────────────────────────────────────────────────────

function render(ctx) {
    switch (state) {
    case S.MENU:
        renderBackground(ctx);
        renderMenu(ctx, totalTime);
        break;

    case S.SEED_SEL:
        renderBackground(ctx);
        renderSeedSelect(ctx, totalTime, unlockedPlants, chosenSeeds, maxSeedSlots);
        break;

    case S.NOTE:
        renderBackground(ctx);
        renderNote(ctx, LEVELS[currentLevelIdx]?.note || '');
        break;

    case S.PLAYING:
    case S.PAUSED:
    case S.VICTORY:
    case S.DEFEAT:
        renderGameWorld(ctx);
        if (state === S.PAUSED)  renderPause(ctx, totalTime, LEVELS[currentLevelIdx]?.id);
        if (state === S.VICTORY) renderVictory(ctx, totalTime, LEVELS[currentLevelIdx]);
        if (state === S.DEFEAT)  renderDefeat(ctx, totalTime);
        break;
    }

    // FPS (debug — press F to toggle)
    if (engine.consumeKey('KeyF')) { _showFps = !_showFps; }
    if (_showFps) {
        drawText(ctx, `FPS: ${engine.fps}`, GAME.WIDTH - 50, 12, {
            font: '12px monospace', color: '#0F0', shadow: false, align: 'right',
        });
    }
}

let _showFps = false;
let _menuMusicStarted = false;

// ────────────────────────────────────────────────────────────
// Game-world renderer
// ────────────────────────────────────────────────────────────

function renderGameWorld(ctx) {
    ctx.save();
    applyShake(ctx);

    // Background
    renderBackground(ctx);

    // Dim inactive lanes
    if (game.level) {
        for (let r = 0; r < GRID.ROWS; r++) {
            if (!game.level.lanes.includes(r)) {
                const ly = GRID.OFFSET_Y + r * GRID.CELL_H;
                ctx.fillStyle = 'rgba(0,0,0,0.25)';
                ctx.fillRect(0, ly, GAME.WIDTH, GRID.CELL_H);
            }
        }
    }

    // Grid hover highlight
    if (state === S.PLAYING && (game.selectedSeed || game.shovelActive)) {
        const cell = pixelToCell(engine.mouse.x, engine.mouse.y);
        if (cell) {
            const valid = game.shovelActive
                ? game.grid[cell.row]?.[cell.col] !== null
                : game.canPlace(game.selectedSeed, cell.col, cell.row);
            renderGridHighlight(ctx, cell.col, cell.row, valid);
        }
    }

    // ── Entities sorted by row for depth ──
    for (let row = 0; row < GRID.ROWS; row++) {
        // Demo cars (behind entities)
        for (const car of game.demoCars) {
            if (car.row !== row || car.gone) continue;
            renderShadow(ctx, car.x, car.y + 12, 40);
            drawDemoCar(ctx, car.x, car.y, totalTime, car.triggered);
        }

        // Plants in this row
        const rowPlants = game.plants.filter(p => p.alive && p.row === row);
        rowPlants.sort((a, b) => a.col - b.col);
        for (const plant of rowPlants) {
            renderShadow(ctx, plant.x, plant.y + 38, 28);
            renderPlant(ctx, plant);
        }

        // Zombies in this row
        const rowZombies = game.zombies.filter(z => z.alive && z.row === row);
        rowZombies.sort((a, b) => a.x - b.x);
        for (const zombie of rowZombies) {
            renderShadow(ctx, zombie.x, zombie.y + 30, 26);
            renderZombie(ctx, zombie);
        }
    }

    // Projectiles (above all ground entities)
    for (const p of game.projectiles) {
        if (!p.alive) continue;
        drawPie(ctx, p.x, p.y, p.projType, p.rotation, 1.0);
    }

    // Boost orbs
    for (const orb of game.boostOrbs) {
        if (!orb.alive) continue;
        drawBoostOrb(ctx, orb.x, orb.y, totalTime, orb.collecting ? 0.6 : 1.0);
    }

    // Particles
    renderParticles(ctx);

    ctx.restore(); // undo shake

    // Screen flash (outside shake transform)
    renderFlash(ctx);

    // HUD (stable, not shaken)
    if (state === S.PLAYING) {
        renderHUD(ctx, game, totalTime, engine.mouse.x, engine.mouse.y);
    }

    // (Pause overlay is now rendered by renderPause in the main render switch)
}

// ────────────────────────────────────────────────────────────
// Plant / Zombie sprite dispatch
// ────────────────────────────────────────────────────────────

function renderPlant(ctx, p) {
    const t = totalTime;
    switch (p.id) {
        case 'pieSlinger':    drawPieSlinger(ctx, p.x, p.y, t, p.shooting); break;
        case 'boostFlower':   drawBoostFlower(ctx, p.x, p.y, t); break;
        case 'kronoviSpikes': drawKronoviSpikes(ctx, p.x, p.y, t); break;
        case 'freedomWall':   drawFreedomWall(ctx, p.x, p.y, t, p.damageLevel); break;
        case 'burier':        drawBurier(ctx, p.x, p.y, t, p.armed); break;
        case 'oceanBlaster':  drawOceanBlaster(ctx, p.x, p.y, t, p.shooting); break;
        case 'theMixer':      drawMixer(ctx, p.x, p.y, t, p.chewing); break;
        case 'doublingDavid': drawDoublingDavid(ctx, p.x, p.y, t, p.shooting); break;
        case 'humanL':        drawHumanL(ctx, p.x, p.y, t, p.shooting, p.damageLevel); break;
        case 'kbmJerry':      drawKBMJerry(ctx, p.x, p.y, t, p.shooting); break;
        case 'tarvsTree':     drawTarvsTree(ctx, p.x, p.y, t); break;
        case 'nightmareMine': drawNightmareMine(ctx, p.x, p.y, t, p.armed); break;
        case 'tarvsShell':    drawTarvsShell(ctx, p.x, p.y, t, p.damageLevel); break;
        case 'descentOfAMalder': drawDescentOfAMalder(ctx, p.x, p.y, t); break;
        case 'rumbleGandhi':  drawRumbleGandhi(ctx, p.x, p.y, t, false); break;
        case 'wildMan':       drawWildMan(ctx, p.x, p.y, t, false); break;
        case 'blackmailFile': drawBlackmailFile(ctx, p.x, p.y, t, p.armed); break;
        case 'joltMineRatTrap': drawJoltMineRatTrap(ctx, p.x, p.y, t, p.armed); break;
    }
}

function renderZombie(ctx, z) {
    const t = totalTime;
    switch (z.id) {
        case 'basic':       drawBasicZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'flag':        drawFlagZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'conehead':    drawConeheadZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.armorRatio); break;
        case 'poleVaulter': drawPoleVaulter(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.hasVaulted); break;
        case 'buckethead':  drawBucketheadZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.armorRatio); break;
        case 'newspaper':   drawNewspaperZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.armorRatio, z.raged); break;
        case 'dancer':      drawDancerZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'football':    drawFootballZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.armorRatio); break;
        case 'jackInBox':   drawJackInBoxZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'balloon':     drawBalloonZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.floating); break;
        case 'snitch':      drawSnitchZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'gargantuar':  drawGargantuarZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'imp':         drawImpZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'digger':      drawDiggerZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'pogo':        drawPogoZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'bungee':      drawBungeeZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
        case 'ladder':      drawLadderZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio, z.armorRatio); break;
        case 'catapultZ':   drawCatapultZombie(ctx, z.x, z.y, t, z.eating, z.hpRatio); break;
    }
}

// ────────────────────────────────────────────────────────────
// Launch
// ────────────────────────────────────────────────────────────

// Debug access for QA
window._dbg = {
    get state() { return state; },
    get game() { return game; },
    get engine() { return engine; },
    skipTo(levelIdx) { startLevel(levelIdx); },
};

engine.start(update, render);
