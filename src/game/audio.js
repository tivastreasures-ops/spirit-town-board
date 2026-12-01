/*
 * Tiny synthesized sound effects, generated in code (original; no audio files, no third-party music).
 * The audio context is created on the first user gesture, as browsers require.
 */
(function (ST) {
  'use strict';

  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, gain, type) {
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    const t0 = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  // Background music: one looping track, if the manifest names one (assets.js, MANIFEST.music.ride).
  // Starts only after a click (browsers require it). A missing file is ignored quietly.
  let music = null;
  let musicOn = true;
  try { musicOn = localStorage.getItem('spiritTown.music') !== 'off'; } catch (_) { musicOn = true; }

  function startMusic() {
    const src = ST.MANIFEST && ST.MANIFEST.music && ST.MANIFEST.music.ride;
    if (!src || !musicOn) return;
    try {
      if (!music) {
        music = new Audio(src);
        music.loop = true;
        music.volume = 0.35;
        music.addEventListener('error', () => { music = null; }); // missing file: just no music
      }
      const p = music.play();
      if (p && p.catch) p.catch(() => { /* blocked until a click; the next Start tries again */ });
    } catch (_) { music = null; }
  }

  ST.Audio = {
    unlock() { try { ensure(); } catch (_) { /* audio is optional */ } startMusic(); },
    hasMusic() { return !!(ST.MANIFEST && ST.MANIFEST.music && ST.MANIFEST.music.ride); },
    get musicOn() { return musicOn; },
    setMusic(on) {
      musicOn = !!on;
      try { localStorage.setItem('spiritTown.music', on ? 'on' : 'off'); } catch (_) { /* this visit only */ }
      if (on) startMusic(); else if (music) music.pause();
    },
    play(name) {
      try {
        // Every sound peaks at 0.12 or below, so nothing is ever loud or sudden.
        if (name === 'collect' || name === 'lantern') { tone(784, 0, 0.25, 0.12); tone(1175, 0.09, 0.35, 0.1); }
        else if (name === 'gem') { tone(1319, 0, 0.18, 0.08); tone(1568, 0.07, 0.2, 0.08); tone(2093, 0.14, 0.3, 0.07); }
        else if (name === 'key') {
          // A soft rising arpeggio: special, never loud.
          [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.4, 0.09, 'triangle'));
          tone(1568, 0.36, 0.6, 0.05);
        }
        else if (name === 'whiff') { tone(220, 0, 0.12, 0.04, 'triangle'); }
      } catch (_) { /* audio is optional */ }
    },
  };
})(window.SpiritTown = window.SpiritTown || {});
