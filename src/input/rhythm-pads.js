/*
 * Rhythm Ride input (Build 04): four floorboards, numbered 0-3 from left to right.
 * Its own small contract, because the cart ride's {speed, lane, grab} has no room for four pads:
 *   poll() -> { taps: [lane, ...] pressed since the last poll, held: [bool x4], sources: [...] }
 * The cart ride's three input files are not touched.
 *
 *   Keyboard: D F J K, or 1 2 3 4, or the arrow keys Left Down Up Right.
 *   Touch / mouse: tap the floorboard (zones match the floorboards drawn at the hit line; see laneAt).
 *   Balance Board (seated): press a corner. Floorboards from left to right are
 *     left toes, left heel, right heel, right toes (left foot = left pair, right foot = right pair).
 *     A corner counts when the lean from your resting position passes `cornerOn` toward it; it re-arms
 *     when you come back inside `cornerOff`. Uses the board's own "sit comfortably" centre.
 */
(function (ST) {
  'use strict';

  const KEYS = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3,
                 ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };

  // Which floorboard a lean from rest points at, or -1. rx: + right; ry: + toes.
  function cornerLane(rx, ry, on) {
    if (Math.hypot(rx, ry) < on) return -1;
    if (rx < 0) return ry >= 0 ? 0 : 1;   // left toes, left heel
    return ry >= 0 ? 3 : 2;               // right toes, right heel
  }

  class RhythmPads {
    // opts: { target (element for taps), board (BoardAdapter or null), settings: { cornerOn, cornerOff } }
    constructor(opts) {
      opts = opts || {};
      this.board = opts.board || null;
      this.s = Object.assign({ cornerOn: 0.25, cornerOff: 0.12 }, opts.settings || {});
      this.active = false;
      this.taps = [];
      this.held = [false, false, false, false];
      this.sources = new Set();
      this.boardArmed = true;
      this.boardLane = -1;
      this.laneAt = opts.laneAt || null; // (x in CSS px from the canvas's left) -> floorboard 0..3
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('keydown', (e) => {
          if (!this.active || !(e.code in KEYS)) return;
          e.preventDefault();
          if (!e.repeat) this._tap(KEYS[e.code], 'keys');
          this.held[KEYS[e.code]] = true;
        });
        window.addEventListener('keyup', (e) => { if (e.code in KEYS) this.held[KEYS[e.code]] = false; });
      }
      if (opts.target && opts.target.addEventListener) {
        opts.target.addEventListener('pointerdown', (e) => {
          if (!this.active) return;
          // Director's play test, Dec 3: taps are measured from the canvas's own left edge (not the window's),
          // and, once the game sets laneAt (main.js), matched to the floorboards as drawn at the hit line.
          // Without laneAt, the screen is split into four equal columns as before.
          const rect = opts.target.getBoundingClientRect ? opts.target.getBoundingClientRect() : { left: 0, width: 0 };
          const x = e.clientX - (rect.left || 0);
          const w = rect.width || opts.target.clientWidth || window.innerWidth;
          const lane = this.laneAt ? this.laneAt(x) : Math.floor(x / w * 4);
          this._tap(Math.max(0, Math.min(3, lane)), 'touch');
        });
      }
    }

    _tap(lane, source) { this.taps.push(lane); this.sources.add(source); }

    // Board corners: one press per lean toward a corner.
    _pollBoard() {
      const b = this.board;
      if (!b || !b.isLive || !b.isLive() || !b.onBoard || !b.last || !b.last.out) { this.boardLane = -1; return; }
      const { rx, ry } = b.last.out;
      const lane = cornerLane(rx, ry, this.s.cornerOn);
      if (this.boardArmed && lane >= 0) { this._tap(lane, 'board'); this.boardArmed = false; this.boardLane = lane; }
      else if (Math.hypot(rx, ry) < this.s.cornerOff) { this.boardArmed = true; this.boardLane = -1; }
    }

    setActive(on) { this.active = !!on; this.taps.length = 0; this.held = [false, false, false, false]; this.boardArmed = true; }

    poll() {
      if (this.active) this._pollBoard();
      const out = { taps: this.taps.slice(), held: this.held.map((h, i) => h || this.boardLane === i), sources: [...this.sources] };
      this.taps.length = 0;
      return out;
    }
  }

  ST.RhythmPads = RhythmPads;
  ST.rhythmCornerLane = cornerLane;
})(window.SpiritTown = window.SpiritTown || {});
