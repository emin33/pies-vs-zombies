// ============================================================
// PIES VS ZOMBIES — AUDIO
// Procedural placeholder sounds via Web Audio API.
// No external assets required. The user can swap in real
// audio files later; this gives immediate sonic feedback.
// ============================================================

let ctx = null;
let muted = false;
let masterGain = null;

function ensure() {
    if (ctx) return true;
    try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.35;
        masterGain.connect(ctx.destination);
        return true;
    } catch { return false; }
}

/** Call on first user gesture to unlock AudioContext. */
export function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
}

export function setMuted(m) { muted = m; }

// ── helpers ────────────────────────────────────────────────

function osc(type, freq, dur, vol = 0.3) {
    if (!ensure() || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(masterGain);
    o.start(); o.stop(ctx.currentTime + dur);
}

function noise(dur, vol = 0.15, hpFreq = 1000) {
    if (!ensure() || muted) return;
    const len = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = hpFreq;
    src.connect(hp).connect(g).connect(masterGain);
    src.start(); src.stop(ctx.currentTime + dur);
}

// ── Sound Effects ──────────────────────────────────────────

/** Short whoosh when a pie is thrown */
export function sfxPieThrow() {
    noise(0.08, 0.08, 2000);
}

/** Satisfying wet splat on pie impact */
export function sfxPieSplat() {
    noise(0.15, 0.14, 600);
    osc('sine', 180, 0.08, 0.1);
}

/** Frozen pie hit (splat + crystal chime) */
export function sfxFrozenSplat() {
    noise(0.12, 0.1, 800);
    osc('triangle', 1200, 0.15, 0.08);
    osc('triangle', 1800, 0.1, 0.06);
}

/** Big explosion (Kronovi Spikes, Burier) */
export function sfxExplosion() {
    noise(0.4, 0.25, 200);
    osc('sawtooth', 60, 0.3, 0.2);
    osc('sine', 40, 0.35, 0.15);
}

/** Happy ding when boost orb is collected */
export function sfxBoostCollect() {
    osc('triangle', 880, 0.12, 0.15);
    osc('triangle', 1320, 0.08, 0.1);
}

/** Soft thud when placing a plant */
export function sfxPlantPlace() {
    osc('sine', 120, 0.1, 0.12);
    noise(0.06, 0.06, 400);
}

/** Shovel dig */
export function sfxShovel() {
    noise(0.1, 0.1, 500);
    osc('sine', 200, 0.08, 0.08);
}

/** UI click */
export function sfxClick() {
    osc('square', 600, 0.04, 0.08);
}

/** Zombie groan (low warble) */
export function sfxZombieGroan() {
    if (!ensure() || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(80 + Math.random() * 30, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.3);
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.connect(g).connect(masterGain);
    o.start(); o.stop(ctx.currentTime + 0.35);
}

/** Demo car VROOM */
export function sfxDemoCar() {
    if (!ensure() || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(100, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
    o.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.8);
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    o.connect(g).connect(masterGain);
    o.start(); o.stop(ctx.currentTime + 0.9);
}

/** Level complete jingle */
export function sfxVictory() {
    [523, 659, 784, 1047].forEach((f, i) => {
        setTimeout(() => osc('triangle', f, 0.25, 0.12), i * 120);
    });
}

/** Level failed */
export function sfxDefeat() {
    [400, 350, 300, 200].forEach((f, i) => {
        setTimeout(() => osc('sawtooth', f, 0.3, 0.08), i * 180);
    });
}

/** Wave incoming alert */
export function sfxHugeWave() {
    osc('square', 220, 0.15, 0.1);
    setTimeout(() => osc('square', 330, 0.15, 0.1), 180);
    setTimeout(() => osc('square', 440, 0.2, 0.12), 360);
}

// ── Music (stub for user's tracks) ────────────────────────

let currentMusic = null;

/**
 * Load and play a music track from a URL.
 * The user can plug in their original music files here.
 * @param {string} url  path to audio file
 * @param {number} volume  0-1
 */
export function playMusic(url, volume = 0.3) {
    stopMusic();
    try {
        currentMusic = new Audio(url);
        currentMusic.loop   = true;
        currentMusic.volume = volume;
        currentMusic.play().catch(() => {});
    } catch { /* no music, that's fine */ }
}

export function stopMusic() {
    if (currentMusic) {
        currentMusic.pause();
        currentMusic.currentTime = 0;
        currentMusic = null;
    }
}
