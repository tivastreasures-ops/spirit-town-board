/*
 * Sound effects are synthesized in code (no audio files). The one music track is the Spirit Town main
 * theme (assets/music/main-theme/), made by Claude from public-domain material (see docs/ART_DISCLOSURE.md).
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

  // Background music: the main theme (assets.js, MANIFEST.music.title), looping.
  // Director, Dec 1: plays on the title screen (and later the Rhythm Ride tutorial), NOT during the cart ride.
  // Browsers only allow sound after the player clicks or presses a key, so it starts on the first one.
  // A missing file is ignored quietly.
  let music = null;
  let musicOn = true;
  let wanted = false;   // true while a screen that should have music is showing
  let currentScreen = 'title';
  try { musicOn = localStorage.getItem('spiritTown.music') !== 'off'; } catch (_) { musicOn = true; }
  // Music during the cart ride: the same main theme, looping. Director, Dec 1: "I wanted to hear music when
  // I played", as its own toggle in Settings. On unless turned off. (The main Music switch still silences all music.)
  let rideMusicOn = true;
  try { rideMusicOn = localStorage.getItem('spiritTown.rideMusic') !== 'off'; } catch (_) { rideMusicOn = true; }
  // Collection sounds (lantern, key, gem chimes and the soft "whiff"). Director, Dec 1: can be turned off in Settings.
  let soundsOn = true;
  try { soundsOn = localStorage.getItem('spiritTown.sounds') !== 'off'; } catch (_) { soundsOn = true; }

  function track() { return ST.MANIFEST && ST.MANIFEST.music && ST.MANIFEST.music.title; }

  function syncMusic() {
    const src = track();
    if (!src) return;
    try {
      if (wanted && musicOn) {
        if (!music) {
          music = new Audio(src);
          music.loop = true;
          music.volume = 0.35;
          // Short notes in the browser console (F12), so it's easy to see why there is or isn't music.
          music.addEventListener('playing', () => console.info('[Spirit Town] music playing: ' + src));
          music.addEventListener('error', () => {
            // Error codes: 1 = stopped, 2 = network/file access, 3 = could not decode, 4 = file type or address not allowed
            const e = music && music.error;
            console.warn('[Spirit Town] music file could not load: ' + src + ' (error ' + (e ? e.code : '?') + (e && e.message ? ': ' + e.message : '') + '; page address: ' + location.protocol + ')');
            music = null;
          });
        }
        const p = music.play();
        if (p && p.catch) p.catch(() => console.info('[Spirit Town] music waiting for a click or key press (browser rule)'));
      } else if (music) {
        music.pause();
      }
    } catch (_) { music = null; }
  }

  ST.Audio = {
    unlock() { try { ensure(); } catch (_) { /* audio is optional */ } syncMusic(); },
    hasMusic() { return !!track(); },
    get musicOn() { return musicOn; },
    setMusic(on) {
      musicOn = !!on;
      try { localStorage.setItem('spiritTown.music', on ? 'on' : 'off'); } catch (_) { /* this visit only */ }
      syncMusic();
    },
    // Called by main.js when the screen changes: music on the title, menu and settings screens, and during the ride
    // while "Music during the ride" is on. Off elsewhere (Town and Rhythm placeholders, review screenshots).
    musicFor(screen) {
      currentScreen = screen;
      // Dec 2: also the menu and the balance board help. Not the tutorial clips (they have their own sound).
      wanted = ['title', 'menu', 'settings', 'board'].indexOf(screen) >= 0 || (screen === 'ride' && rideMusicOn);
      syncMusic();
    },
    get rideMusicOn() { return rideMusicOn; },
    setRideMusic(on) {
      rideMusicOn = !!on;
      try { localStorage.setItem('spiritTown.rideMusic', on ? 'on' : 'off'); } catch (_) { /* this visit only */ }
      ST.Audio.musicFor(currentScreen);
    },
    get soundsOn() { return soundsOn; },
    setSounds(on) {
      soundsOn = !!on;
      try { localStorage.setItem('spiritTown.sounds', on ? 'on' : 'off'); } catch (_) { /* this visit only */ }
    },
    play(name) {
      if (!soundsOn) return;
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
