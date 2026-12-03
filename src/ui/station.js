/*
 * The station lights up (Director's plan, Dec 3, part A). About 8 seconds, skippable with any key or tap:
 *   lights off -> building lit -> all lit (cross-fades, a station chime on each step),
 *   the First Visitor fades in on the platform, the ending sting plays,
 *   then the "still being built" card. A key or tap on the card goes on to the menu.
 * The pictures are <img> elements in #screen-station (index.html); this file only switches classes.
 */
(function (ST) {
  'use strict';

  // When each step starts, in ms from the beginning. Kept here so the length is easy to change.
  const STEPS = [
    { at: 0, cls: 's-off', sound: 'station' },
    { at: 2000, cls: 's-building', sound: 'station' },
    { at: 4000, cls: 's-all', sound: 'station' },
    { at: 5500, cls: 's-visitor', sound: null },
    { at: 6200, cls: null, sound: 'ending' },
    { at: 8000, cls: 's-card', sound: null },
  ];

  function StationScene(el, play) {
    this.el = el;
    this.play = play || (() => {});
    this.timers = [];
    this.done = null;
    this.onKey = (e) => { if (e.code === 'F3') return; e.preventDefault(); this.advance(); };
    this.onTap = () => this.advance();
  }

  // Start the sequence; `done` runs when the player leaves the card.
  StationScene.prototype.start = function (done) {
    this.stop();
    this.done = done;
    this.el.className = 'screen station';
    this.atCard = false;
    STEPS.forEach((s) => this.timers.push(setTimeout(() => this._step(s), s.at)));
    // Listen a moment later, so the key or tap that ended the ride does not skip straight away.
    this.timers.push(setTimeout(() => {
      window.addEventListener('keydown', this.onKey);
      this.el.addEventListener('pointerdown', this.onTap);
    }, 400));
  };

  StationScene.prototype._step = function (s) {
    if (s.cls) this.el.classList.add(s.cls);
    if (s.sound) this.play(s.sound);
    if (s.cls === 's-card') this.atCard = true;
  };

  // A key or tap: during the lights, jump to the card (everything lit); on the card, finish.
  StationScene.prototype.advance = function () {
    if (!this.atCard) {
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.el.classList.add('s-all', 's-visitor', 's-card', 's-now');
      this.atCard = true;
      return;
    }
    const done = this.done;
    this.stop();
    if (done) done();
  };

  StationScene.prototype.stop = function () {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    window.removeEventListener('keydown', this.onKey);
    this.el.removeEventListener('pointerdown', this.onTap);
  };

  ST.StationScene = StationScene;
  ST.StationScene.STEPS = STEPS;
})(window.SpiritTown = window.SpiritTown || {});
