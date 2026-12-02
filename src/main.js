/*
 * Entry point: screens, settings, art loading and the main loop.
 * The ride (ride.js) only receives the merged {speed, lane, grab} from InputManager.
 *
 * URL options:
 *   ?placeholder=1   Build 01 look (no art loaded)
 *   ?touch=1         show touch buttons on a desktop
 *   ?review=open|arch|cave|alt|exit|pickups   jump straight to one moment, for review screenshots
 */
(function (ST) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const screens = { title: $('screen-title'), town: $('screen-town'), rhythm: $('screen-rhythm'), settings: $('screen-settings'), howto: $('screen-howto'),
    rhythmDone: $('screen-rhythm-done') };
  const hud = $('hud');
  const touchUi = $('touch');
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 ||
    (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const artMode = params.get('placeholder') !== '1';
  const review = params.get('review');
  const LANE_NAMES = ['LEFT', 'MIDDLE', 'RIGHT'];

  // One adapter per device, all behind the same interface.
  const input = new ST.InputManager();
  input.register(new ST.KeyboardAdapter());
  input.register(new ST.TouchAdapter(touchUi));
  // Build 03: Wii Balance Board over WebHID (Chrome / Edge on a computer). Inactive unless connected and centred.
  const board = new ST.BoardAdapter({ onChange: () => updateBoardUi() });
  input.register(board);

  const renderer = new ST.Renderer($('game'), {
    assets: artMode ? ST.Assets : null,
    artMode,
    reducedMotion,
    scenery: ST.Scenery.build(ST.CONFIG.seed),
  });
  const debug = new ST.DebugPanel();
  const ride = new ST.Ride();
  const idleInput = ST.neutralInput();

  let mode = 'title';     // 'title' | 'ride' | 'town' | 'rhythm'
  let touchPref = 'auto'; // 'auto' | 'on' | 'off'
  if (params.get('touch') === '1') touchPref = 'on';

  // ---- GRAB hint setting (R13), remembered on this device ----
  const HINT_KEY = 'spiritTown.grabHint';
  let grabHint = true;
  try { grabHint = localStorage.getItem(HINT_KEY) !== 'off'; } catch (_) { grabHint = true; }
  function updateHintLabel() { $('btn-grabhint').textContent = 'GRAB hint: ' + (grabHint ? 'on' : 'off'); }
  $('btn-grabhint').addEventListener('click', () => {
    grabHint = !grabHint;
    try { localStorage.setItem(HINT_KEY, grabHint ? 'on' : 'off'); } catch (_) { /* storage unavailable: setting lasts this visit */ }
    updateHintLabel();
  });
  updateHintLabel();

  // ---- Art loading (R7): core art before Start, the rest in the background ----
  let startReady = !artMode;
  const startBtn = $('btn-start');
  const loading = $('loading');
  function setStartReady(note) {
    if (startReady) return;
    startReady = true;
    startBtn.disabled = false;
    loading.textContent = note || '';
  }
  if (artMode) {
    startBtn.disabled = true;
    loading.textContent = 'Loading art...';
    const timeout = setTimeout(() => setStartReady('Some art is still loading; simple shapes fill in for now.'), 10000);
    // Only the core scenery (about 0.6 MB) loads before Start, to keep the approved 1 MB start budget (R8).
    // The 12/1 pickup art (about 2 MB) loads first in the background; drawn shapes stand in until it arrives.
    ST.Assets.load('core', (n, total) => { if (!startReady) loading.textContent = `Loading art ${n}/${total}...`; })
      .then((core) => {
        clearTimeout(timeout);
        setStartReady(core.failed ? `${core.failed} art file(s) missing; simple shapes fill in.` : '');
        // The cart (about 0.2 MB) loads together with the pickups, so it is in place almost straight away.
        return Promise.all([ST.Assets.load('pickups'), ST.Assets.load('cart')]);
      })
      .then(() => Promise.all([ST.Assets.load('backgrounds'), ST.Assets.load('tunnel'), ST.Assets.load('alt'), ST.Assets.load('extra')]))
      .then(() => { if (review) beginReview(); });
  } else {
    loading.textContent = 'Placeholder mode (Build 01 look).';
    if (review) setTimeout(beginReview, 0);
  }

  function artSummary() {
    if (!artMode) return 'placeholder';
    const f = (g) => { const c = ST.Assets.counts(g); return c.loaded + '/' + c.total; };
    return f('core') + ' ' + f('pickups') + ' ' + f('tunnel') + ' ' + f('alt');
  }

  // ---- Saved inventory (P5): totals on the title screen, clear with confirmation ----
  const inventory = ST.Inventory;
  inventory.load();
  function showSavedTotals() {
    const el = $('saved-totals');
    const t = inventory.totals();
    const line = `Saved: ${t.lantern} lantern${t.lantern === 1 ? '' : 's'} · ${t.key} key${t.key === 1 ? '' : 's'} · ${t.gemTotal} gem${t.gemTotal === 1 ? '' : 's'}`;
    el.textContent = inventory.savedOk ? line : line + ' (this visit only)';
  }
  $('btn-clear').addEventListener('click', () => {
    // The browser's own confirm dialog: nothing is cleared unless the player says yes.
    if (window.confirm('Clear all saved lanterns, keys and gems on this device?')) {
      inventory.clear();
      showSavedTotals();
    }
  });
  showSavedTotals();

  // Browsers block sound until the first click, tap or key press: start the title music then.
  // A small note on the title screen says so, and disappears after that first click.
  const musicHint = $('music-hint');
  if (ST.Audio.hasMusic() && ST.Audio.musicOn && !review) musicHint.classList.remove('hidden');
  const firstGesture = () => {
    musicHint.classList.add('hidden');
    ST.Audio.unlock();
    window.removeEventListener('pointerdown', firstGesture);
    window.removeEventListener('keydown', firstGesture);
  };
  window.addEventListener('pointerdown', firstGesture);
  window.addEventListener('keydown', firstGesture);

  // ---- Collection sounds on/off (Settings) ----
  const soundsLabel = () => { $('btn-sounds').textContent = 'Collection sounds: ' + (ST.Audio.soundsOn ? 'on' : 'off'); };
  $('btn-sounds').addEventListener('click', () => { ST.Audio.setSounds(!ST.Audio.soundsOn); soundsLabel(); });
  soundsLabel();

  // ---- Music on/off (Settings): the button only appears once a track is named in the manifest ----
  if (ST.Audio.hasMusic()) {
    $('music-row').classList.remove('hidden');
    const label = () => { $('btn-music').textContent = 'Music: ' + (ST.Audio.musicOn ? 'on' : 'off'); };
    $('btn-music').addEventListener('click', () => { ST.Audio.setMusic(!ST.Audio.musicOn); label(); });
    label();
    // Music during the cart ride (Director, Dec 1): its own switch, the main theme on a loop.
    $('ride-music-row').classList.remove('hidden');
    const rideLabel = () => { $('btn-ride-music').textContent = 'Music during the ride: ' + (ST.Audio.rideMusicOn ? 'on' : 'off'); };
    $('btn-ride-music').addEventListener('click', () => { ST.Audio.setRideMusic(!ST.Audio.rideMusicOn); rideLabel(); });
    rideLabel();
  }

  // ---- Balance Board (Build 03): connect and re-centre on the title screen, a short note in the ride ----
  // The row only appears where the browser can talk to the board (WebHID), so phones never see a broken button.
  const hudBoard = $('hud-board');
  let hudBoardUntil = 0;
  function updateBoardUi() {
    if (!board.supported) return;
    const connected = board.status === 'ready' || board.status === 'centring';
    $('board-row').classList.remove('hidden');
    $('btn-board').textContent = connected ? 'Reconnect board' : 'Connect Balance Board';
    $('btn-board').disabled = board.status === 'connecting';
    // Re-centre: in Settings and as a button in the ride, whenever a board is connected.
    $('settings-board-row').classList.toggle('hidden', !connected);
    $('recentre-note').classList.toggle('hidden', !connected);
    $('btn-hud-recentre').classList.toggle('hidden', !connected);
    document.querySelectorAll('.board-status').forEach((el) => {
      el.textContent = board.message;
      el.classList.toggle('hidden', !board.message);
    });
    if (board.status === 'centring' && mode === 'ride') { hudBoard.textContent = 'Sit comfortably: re-centring...'; hudBoardUntil = performance.now() + 3500; }
    if (board.status === 'disconnected') { hudBoard.textContent = board.message; hudBoardUntil = performance.now() + 5000; }
    if (board.status === 'ready' && mode === 'ride') { hudBoard.textContent = 'Board ready'; hudBoardUntil = performance.now() + 2000; }
  }
  $('btn-board').addEventListener('click', () => board.connect(true));
  $('btn-recentre').addEventListener('click', () => board.recentre());
  $('btn-hud-recentre').addEventListener('click', (e) => { board.recentre(); e.currentTarget.blur(); });
  updateBoardUi();
  if (board.supported && !review) board.connect(false); // reconnects a board this browser was allowed before, with no list

  function boardDebug() {
    if (!board.supported) return { board: 'no WebHID', boardXY: '-' };
    const l = board.last;
    const text = `${board.status} ${board.rate}/s` + (l ? ` ${l.raw.total.toFixed(1)}kg` : '') + (ride.autoGrab ? ' auto-grab' : '');
    const xy = l ? `${l.raw.x.toFixed(2)},${l.raw.y.toFixed(2)} rest ${l.out.rx.toFixed(2)},${l.out.ry.toFixed(2)}` : '-';
    return { board: text, boardXY: xy };
  }

  // ---- HUD counts for this ride (P4) ----
  const hudL = $('hud-lanterns'), hudK = $('hud-keys'), hudG = $('hud-gems');
  function updateHud() {
    const c = ride.counts;
    hudL.textContent = c.lantern;
    hudK.textContent = c.key;
    hudG.textContent = Object.values(c.gem).reduce((s, v) => s + v, 0);
  }

  // ---- Screens ----
  function touchVisible() {
    return mode === 'ride' && !review && (touchPref === 'on' || (touchPref === 'auto' && isTouchDevice));
  }

  function show(next) {
    mode = next;
    ST.Audio.musicFor(review ? 'review' : next); // main theme on title and settings, and in the ride if that switch is on
    for (const k in screens) screens[k].classList.toggle('hidden', k !== next);
    if (next !== 'howto') $('howto-video').pause(); // leaving How to Play (button, Esc or Start) stops the clip
    if (next !== 'rhythmPlay' && rhythmGame.playing) rhythmGame.stop(); // leaving a song stops its music
    hud.classList.toggle('hidden', next !== 'ride');
    document.body.classList.toggle('riding', next === 'ride'); // drives the portrait "turn sideways" prompt
    touchUi.classList.toggle('hidden', !touchVisible());
    if (next === 'ride') {
      // Plain ASCII separators so the hint never renders garbled.
      $('hud-hint').textContent = touchVisible() || review ? ''
        : board.status === 'ready' ? 'Board: lean = lane | toes/heels = speed | grabs by itself | Esc: menu'
        : 'W/S: speed | A/D: lane | Space: grab | Esc: menu';
    }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // Space must not re-click a button
  }

  // ---- Landscape on phones ----
  // Browsers only allow a screen-orientation lock while fullscreen, and only after a tap or key press,
  // so it is asked for here, on Start. Android Chrome honours it. iPhone Safari does not (no orientation
  // lock on the web), so the CSS "turn your phone sideways" prompt covers that case. Failure is silent.
  function goLandscape() {
    if (!isTouchDevice || review) return;
    try {
      const el = document.documentElement;
      const fs = !document.fullscreenElement && el.requestFullscreen
        ? el.requestFullscreen({ navigationUI: 'hide' }) : Promise.resolve();
      Promise.resolve(fs)
        .then(() => (screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null))
        .catch(() => {});
    } catch (e) { /* not supported: the rotate prompt covers it */ }
  }

  function startRide() {
    if (!startReady) return;
    goLandscape();
    ST.Audio.unlock();
    ride.reset();
    input.resetLane(1); // every ride starts in the middle lane
    updateHud();
    show('ride');
  }

  // Review screenshots: jump straight to one moment, with menus and debug hidden (unless &debug=1).
  function beginReview() {
    startReady = true;
    if (review === 'rhythm') { // ?review=rhythm: the Rhythm Ride, Quick Play, for screenshots
      const go = () => { playSong({ key: 'main-theme', title: 'Quick Play: Spirit Town Rag', level: 0, every: 4 }); if (params.get('debug') !== '1') debug.setVisible(false); };
      if (artMode) ST.Assets.load('rhythm').then(go); else go();
      return;
    }
    ride.reset();
    input.resetLane(1);
    show('ride');
    ride.forceReviewState(review);
    if (params.get('debug') !== '1') debug.setVisible(false);
  }

  startBtn.addEventListener('click', startRide);
  $('btn-town').addEventListener('click', () => show('town'));
  // ---- Rhythm Ride (Build 04) ----
  const pads = new ST.RhythmPads({ target: $('game'), board, settings: ST.CONFIG.rhythm });
  const rhythmGame = new ST.RhythmGame({
    renderer, assets: artMode ? ST.Assets : null, pads, board, settings: ST.CONFIG.rhythm,
    onDone: showRhythmResults,
    // Gems and lanterns won in the Rhythm Ride go into the same saved collection as the cart ride's.
    onReward: (rw) => { if (rw.type === 'gem') inventory.add('gem', rw.id); else inventory.add('lantern'); showSavedTotals(); },
  });
  let lastSong = null;
  let rhythmArtAsked = false;
  $('btn-rhythm').addEventListener('click', () => {
    show('rhythm');
    if (artMode && !rhythmArtAsked) {
      rhythmArtAsked = true;
      $('rr-loading').textContent = 'Loading the hallway...';
      ST.Assets.load('rhythm').then((c) => { $('rr-loading').textContent = c.failed ? 'Some hallway art is missing; simple shapes fill in.' : ''; });
    }
  });
  function playSong(song) {
    ST.Audio.unlock();
    if (!rhythmGame.start(song)) { $('rr-loading').textContent = 'That song is not available.'; return; }
    lastSong = song;
    show('rhythmPlay');
  }
  const pickText = (id) => { const s = $(id); return s.options[s.selectedIndex].text; };
  const level = () => Number($('rr-level').value) || 0;
  // Director, Dec 1: the main theme plays in the Tutorial and Quick Play (one minute each).
  $('btn-rr-tutorial').addEventListener('click', () => playSong({ key: 'main-theme', title: 'Tutorial: Spirit Town Rag', gentle: true }));
  // Dec 2 test (Director): Quick Play uses only a quarter of the beats (every 4th easy note, about 2.3 s apart).
  $('btn-rr-quick').addEventListener('click', () => playSong({ key: 'main-theme', title: 'Quick Play: Spirit Town Rag', level: 0, every: 4 }));
  $('btn-rr-song').addEventListener('click', () => playSong({
    key: $('rr-song').value + '/' + $('rr-style').value,
    title: pickText('rr-song') + ' (' + pickText('rr-style') + ', ' + pickText('rr-level') + ')', level: level(),
  }));
  function showRhythmResults(r) {
    const share = r.total ? r.lit / r.total : 0;
    $('rr-done-title').textContent = share >= 0.8 ? 'Wonderful dancing!' : share >= 0.4 ? 'Lovely dancing!' : 'What a nice stroll!';
    $('rr-done-text').textContent = `${r.title}: you caught ${r.lit} of ${r.total} floorboards` +
      (r.perfect ? ` (${r.perfect} right on the beat)` : '') + ` and won ${r.gems} gem${r.gems === 1 ? '' : 's'}, ` +
      `${r.lanterns} lantern${r.lanterns === 1 ? '' : 's'}` + (r.stars ? ` and ${r.stars} rare star gem${r.stars === 1 ? '' : 's'}` : '') +
      `. Longest run: ${r.best}. They are saved with your collection.`;
    show('rhythmDone');
  }
  $('btn-rr-again').addEventListener('click', () => { if (lastSong) playSong(lastSong); });
  $('btn-rr-menu').addEventListener('click', () => show('rhythm'));
  $('btn-settings').addEventListener('click', () => show('settings'));

  // ---- How to Play: the 20 s tutorial clip. The title music pauses while it shows (it has its own voice). ----
  const howtoVideo = $('howto-video');
  howtoVideo.addEventListener('error', () => { $('howto-missing').hidden = false; });
  $('btn-howto').addEventListener('click', () => {
    show('howto');
    try { howtoVideo.currentTime = 0; const p = howtoVideo.play(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* controls still work */ }
  });
  $('btn-howto-ride').addEventListener('click', () => { howtoVideo.pause(); startRide(); });

  document.querySelectorAll('.back').forEach((b) => b.addEventListener('click', () => show('title')));
  $('btn-menu').addEventListener('click', () => show('title'));

  function updateTouchLabel() { $('btn-touch').textContent = 'Touch controls: ' + touchPref; }
  $('btn-touch').addEventListener('click', () => {
    touchPref = touchPref === 'auto' ? 'on' : touchPref === 'on' ? 'off' : 'auto';
    updateTouchLabel();
  });
  updateTouchLabel();

  function toggleDebug() {
    debug.setVisible(!debug.visible);
    $('btn-debug').textContent = 'Debug: ' + (debug.visible ? 'on' : 'off');
  }
  $('btn-debug').addEventListener('click', toggleDebug);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'F3') { e.preventDefault(); toggleDebug(); }
    else if (e.code === 'Escape' && mode === 'rhythmPlay') show('rhythm'); // stop the song, back to the song list
    else if (e.code === 'Escape' && mode !== 'title') show('title');
    else if (e.code === 'Enter' && mode === 'title') { e.preventDefault(); startRide(); }
    else if (e.code === 'KeyC' && !e.repeat) board.recentre(); // re-centre the board any time (does nothing without one)
  });

  // ---- Worst frame time over the last 5 seconds (R7.6, R8.2) ----
  const frameLog = []; // [timestamp ms, frame ms]
  function worstFrame(now, ms) {
    frameLog.push([now, ms]);
    while (frameLog.length && now - frameLog[0][0] > 5000) frameLog.shift();
    let worst = 0;
    for (const f of frameLog) if (f[1] > worst) worst = f[1];
    return worst;
  }

  // ---- Main loop ----
  const tunnelChip = $('hud-tunnel');
  let lastChip = '';
  let last = performance.now();
  function frame(now) {
    const rawMs = now - last;
    const dt = Math.min(0.05, rawMs / 1000);
    last = now;

    // Always poll, so the debug readout responds on every screen.
    const state = input.poll();
    const worst = worstFrame(now, rawMs);
    debug.update(state, input.sources, Object.assign({ art: artSummary(), route: ride.route, worstMs: worst }, boardDebug()));
    hudBoard.classList.toggle('hidden', mode !== 'ride' || now > hudBoardUntil);

    if (mode === 'rhythmPlay') {
      rhythmGame.frame(now);  // the Rhythm Ride draws its own scene
      requestAnimationFrame(frame);
      return;
    }
    if (mode === 'rhythm' || mode === 'rhythmDone') {
      rhythmGame.view.drawIdle(mode === 'rhythmDone'); // the long hallway behind the song list; the window behind the results
      requestAnimationFrame(frame);
      return;
    }
    if (mode === 'ride') {
      ride.autoGrab = ST.CONFIG.board.autoGrab && board.wantsAutoGrab(); // board players collect by themselves
      ride.update(dt, state, true);
      let collectedNow = false;
      for (const ev of ride.events) {
        if (ev === 'whiff') ST.Audio.play('whiff');
        else if (ev === 'collect:lantern') { ST.Audio.play('lantern'); inventory.add('lantern'); collectedNow = true; }
        else if (ev === 'collect:key') { ST.Audio.play('key'); inventory.add('key'); collectedNow = true; }
        else if (ev === 'collect:gem') ST.Audio.play('gem');
        else if (ev.indexOf('collect:gem:') === 0) { inventory.add('gem', ev.slice(12)); collectedNow = true; }
      }
      if (collectedNow) { updateHud(); showSavedTotals(); }
      // "Tunnel ahead" cue (R5.10): informational only.
      const chip = ride.arch ? 'Tunnel ahead: ' + LANE_NAMES[ride.arch.lane] + ' lane' : '';
      if (chip !== lastChip) {
        tunnelChip.textContent = chip;
        tunnelChip.classList.toggle('hidden', !chip);
        lastChip = chip;
      }
    } else {
      ride.update(dt, idleInput, false); // gentle idle drift behind menus, no tunnels
    }
    renderer.draw(ride, now / 1000, { grabHint });
    requestAnimationFrame(frame);
  }

  show('title');
  requestAnimationFrame(frame);

  ST.debugApi = { input, ride, renderer }; // for manual checks in the browser console
})(window.SpiritTown = window.SpiritTown || {});
