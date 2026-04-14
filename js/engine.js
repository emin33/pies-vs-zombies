// ============================================================
// PIES VS ZOMBIES — CORE ENGINE
// Fixed-timestep game loop, canvas management with DPI scaling,
// mouse/touch/keyboard input handling.
// ============================================================

import { GAME } from './config.js';

export class Engine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) throw new Error(`Canvas "${canvasId}" not found`);
        this.ctx = this.canvas.getContext('2d');

        // Logical resolution (all game code works in this space)
        this.width  = GAME.WIDTH;
        this.height = GAME.HEIGHT;

        // Device pixel ratio for crisp rendering
        this.dpr = window.devicePixelRatio || 1;

        // ── Timing ───────────────────────────────────────
        this.lastTs    = 0;
        this.acc       = 0;          // accumulator for fixed timestep
        this.tickMs    = GAME.TICK_RATE;
        this.running   = false;
        this.paused    = false;
        this.frameId   = null;
        this.elapsed   = 0;          // total game time (ms)
        this.fps       = 0;
        this._fpsFrames = 0;
        this._fpsTime   = 0;

        // ── Input ────────────────────────────────────────
        this.mouse     = { x: 0, y: 0 };
        this.mouseDown = false;
        this._clicks   = [];         // queued click events
        this.keys      = new Set();  // currently held key codes

        // ── Canvas scaling ───────────────────────────────
        this._sx = 1;                // mouse → game-coord scale X
        this._sy = 1;

        this._setup();
    }

    // ────────────────────────────────────────────────────────
    // Initialization
    // ────────────────────────────────────────────────────────

    _setup() {
        this._resize();
        this._bindMouse();
        this._bindTouch();
        this._bindKeys();
        window.addEventListener('resize', () => this._resize());
    }

    _resize() {
        const p  = this.canvas.parentElement;
        const pw = p.clientWidth;
        const ph = p.clientHeight;
        const ga = this.width / this.height;
        const pa = pw / ph;

        // Fit canvas within parent, maintaining aspect ratio
        let dw, dh;
        if (pa > ga) { dh = ph; dw = Math.floor(ph * ga); }
        else         { dw = pw; dh = Math.floor(pw / ga); }

        // CSS display size (logical pixels)
        this.canvas.style.width  = dw + 'px';
        this.canvas.style.height = dh + 'px';

        // Buffer matches actual screen pixels for full sharpness
        const dpr = window.devicePixelRatio || 1;
        this.dpr = dpr;
        const bw = Math.floor(dw * dpr);
        const bh = Math.floor(dh * dpr);
        this.canvas.width  = bw;
        this.canvas.height = bh;

        // Scale context: logical game coords (1280x720) → buffer pixels
        this.ctx.setTransform(bw / this.width, 0, 0, bh / this.height, 0, 0);

        // Mouse mapping: CSS pixels → game coords
        this._sx = this.width  / dw;
        this._sy = this.height / dh;
    }

    // ────────────────────────────────────────────────────────
    // Input binding
    // ────────────────────────────────────────────────────────

    _mapMouse(clientX, clientY) {
        const r = this.canvas.getBoundingClientRect();
        this.mouse.x = (clientX - r.left) * this._sx;
        this.mouse.y = (clientY - r.top)  * this._sy;
    }

    _bindMouse() {
        const c = this.canvas;

        c.addEventListener('mousemove', (e) => {
            this._mapMouse(e.clientX, e.clientY);
        });

        c.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this._mapMouse(e.clientX, e.clientY);
            this.mouseDown = true;
            this._clicks.push({
                x: this.mouse.x,
                y: this.mouse.y,
                btn: e.button === 2 ? 'right' : 'left',
            });
        });

        c.addEventListener('mouseup', () => {
            this.mouseDown = false;
        });

        c.addEventListener('mouseleave', () => {
            this.mouseDown = false;
        });

        // Suppress right-click context menu on canvas
        c.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    _bindTouch() {
        const c    = this.canvas;
        const opts = { passive: false };

        c.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const t = e.touches[0];
            this._mapMouse(t.clientX, t.clientY);
            this.mouseDown = true;
            this._clicks.push({
                x: this.mouse.x,
                y: this.mouse.y,
                btn: 'left',
            });
        }, opts);

        c.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const t = e.touches[0];
            this._mapMouse(t.clientX, t.clientY);
        }, opts);

        c.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.mouseDown = false;
        }, opts);
    }

    _bindKeys() {
        window.addEventListener('keydown', (e) => {
            this.keys.add(e.code);
        });
        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
        });
        // Clear keys when window loses focus
        window.addEventListener('blur', () => {
            this.keys.clear();
        });
    }

    // ────────────────────────────────────────────────────────
    // Public input API
    // ────────────────────────────────────────────────────────

    /** Drain the click queue. Returns an array of {x, y, btn} objects. */
    consumeClicks() {
        const out = this._clicks;
        this._clicks = [];
        return out;
    }

    /** Check if a key is currently held. */
    isKeyDown(code) {
        return this.keys.has(code);
    }

    /** Check if a key was just pressed this frame (consume it). */
    consumeKey(code) {
        if (this.keys.has(code)) {
            this.keys.delete(code);
            return true;
        }
        return false;
    }

    // ────────────────────────────────────────────────────────
    // Game loop
    // ────────────────────────────────────────────────────────

    /**
     * Start the loop. Calls updateFn(dt) with fixed timestep
     * and renderFn(ctx) every animation frame.
     */
    start(updateFn, renderFn) {
        this._updateFn = updateFn;
        this._renderFn = renderFn;
        this.running   = true;
        this.lastTs    = performance.now();
        this._raf(this.lastTs);
    }

    stop() {
        this.running = false;
        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
        }
    }

    _raf(ts) {
        if (!this.running) return;
        this.frameId = requestAnimationFrame((t) => this._raf(t));

        const dt = ts - this.lastTs;
        this.lastTs = ts;

        // FPS counter (updates every second)
        this._fpsTime += dt;
        this._fpsFrames++;
        if (this._fpsTime >= 1000) {
            this.fps = this._fpsFrames;
            this._fpsFrames = 0;
            this._fpsTime -= 1000;
        }

        // Don't update game logic when paused, but still render
        if (!this.paused) {
            // Cap accumulated time to prevent spiral of death
            const cappedDt = Math.min(dt, 200);
            this.acc += cappedDt;

            // Fixed-timestep updates (max 5 per frame to avoid freezing)
            let steps = 0;
            while (this.acc >= this.tickMs && steps < 5) {
                this._updateFn(this.tickMs);
                this.elapsed += this.tickMs;
                this.acc -= this.tickMs;
                steps++;
            }
        }

        // Always render
        const ctx = this.ctx;
        ctx.save();
        ctx.clearRect(0, 0, this.width, this.height);
        this._renderFn(ctx);
        ctx.restore();
    }
}
