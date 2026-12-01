/*
 * Art manifest and loader.
 * Only the files listed here are ever requested. A missing or broken file never stops the game:
 * get() returns null and the renderer draws the Build 01 placeholder for that piece instead.
 * Source sheets and the _to_delete folder are deliberately not listed.
 */
(function (ST) {
  'use strict';

  const TW = 'assets/track-world/';
  const PC = TW + 'tunnel/pieces/';
  const LY = TW + 'tunnel/layers/';

  ST.MANIFEST = {
    // Needed before Start (about 593 KB)
    core: {
      moon: TW + 'moon-night-sky.png',
      mist: TW + 'cloud-mist.png',
      lamp: TW + 'lamp-post-curved-v2.png',
      fence: TW + 'fence-stone-rail-v2.png',
      tree: TW + 'tree-blossom-twin.png',
      bush: TW + 'bush-flowers.png',
      flowers: TW + 'flower-clump.png',
      rocks: TW + 'rocks-moss.png',
    },
    // Loaded in the background after Start is ready (about 3.4 MB)
    tunnel: {
      entrance: LY + 'tunnel-entrance.png',
      exit: LY + 'tunnel-exit.png',
      fgLeft: LY + 'tunnel-fg-left.png',
      fgRight: LY + 'tunnel-fg-right.png',
      wallLNear: PC + 'cavewall-left-near.png',
      wallLMid: PC + 'cavewall-left-mid.png',
      wallLFar: PC + 'cavewall-left-far.png',
      wallRNear: PC + 'cavewall-right-near.png',
      wallRMid: PC + 'cavewall-right-mid.png',
      wallRFar: PC + 'cavewall-right-far.png',
      arch: PC + 'cave-arch-overhead.png',
      ceiling: PC + 'cave-ceiling-strip.png',
      groundL: PC + 'cave-ground-left.png',
      groundR: PC + 'cave-ground-right.png',
      crystal: PC + 'cave-crystal.png',
      bracket: PC + 'cave-lantern-bracket.png',
    },
    // Alternate moonlit route (about 564 KB)
    alt: {
      waterfall: PC + 'waterfall.png',
      splash: PC + 'waterfall-splash.png',
      cliffWide: PC + 'cliff-wide.png',
      cliffTall: PC + 'cliff-tall.png',
      treeMoon: PC + 'tree-moon.png',
    },
    // Extra scenery variety (Nov 30, for fine-tuning). Loaded in the background after Start.
    // Until these load, or if one is missing, the renderer draws the matching core sprite instead.
    extra: {
      treeWisp: TW + 'tree-blossom-wisp.png',
      treeDroop: TW + 'tree-blossom-drooping.png',
      rocksFlowers: TW + 'rocks-flowers.png',
      rocksMossyFlowers: TW + 'rocks-mossy-flowers.png',
      crystal: TW + 'crystal-cluster.png',
    },
    // Music: null until the Director supplies original or licensed tracks.
    // To use one, put its path here, e.g. 'assets/music/moonlight-railway.mp3'. No code change needed.
    music: {
      ride: null,
    },
    // Pickups (Build 02 part 2). Loaded with `core`, before Start.
    // The lantern comes from assets/temp/: TEMPORARY, approved by the Director Nov 28, 2026, until a cleaned set exists.
    // No key art exists yet: the slot is null, and a drawn key is used. To swap in, put the file path here.
    pickups: {
      pLantern: 'assets/temp/spirit-town-sprites/lanterns/lantern-lit.png',
      pKey: null,
      gemBlue: 'assets/props/gems/gem-blue-2.png',
      gemGold: 'assets/props/gems/gem-gold-2.png',
      gemPink: 'assets/props/gems/gem-pink-heart.png',
      gemPurple: 'assets/props/gems/gem-purple-2.png',
    },
    // Cart and passengers: null until the Librarian's rear-view art exists.
    // To swap in: put the file path here (e.g. 'assets/cart/cart-rear.png'). No code changes needed.
    // Passenger offsets: x = from the cart's centre and w = width, both as fractions of the cart's width;
    // y = where the passenger's bottom sits, as a fraction of the cart's height up from its bottom
    // (below the top of the cart's back, so the back hides their lower body).
    cart: {
      body: null,
      passengers: [null, null],
      passengerOffsets: [{ x: -0.2, y: 0.55, w: 0.42 }, { x: 0.2, y: 0.55, w: 0.42 }],
    },
  };

  const images = {};                     // key -> HTMLImageElement
  const counts = {};                     // group -> { loaded, failed, total }

  function loadOne(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false); // never reject: a missing file means "use the placeholder"
      img.src = src;
      images[key] = img;
    });
  }

  ST.Assets = {
    // Load one group. onProgress(loadedOrFailed, total) after each file.
    load(group, onProgress) {
      const entries = group === 'cart'
        ? cartEntries()
        : Object.entries(ST.MANIFEST[group] || {}).filter(([, src]) => !!src); // empty slots are never requested
      const c = counts[group] = { loaded: 0, failed: 0, total: entries.length };
      if (!entries.length) return Promise.resolve(c);
      return Promise.all(entries.map(([key, src]) => loadOne(key, src).then((good) => {
        if (good) c.loaded++; else c.failed++;
        if (onProgress) onProgress(c.loaded + c.failed, c.total);
      }))).then(() => c);
    },

    // The image, only if it really loaded. Otherwise null (draw the placeholder).
    get(key) {
      const img = images[key];
      return img && img.complete && img.naturalWidth > 0 ? img : null;
    },

    // True when every listed file in a group has loaded.
    ready(group) {
      const c = counts[group];
      return !!c && c.total > 0 && c.loaded === c.total;
    },

    counts(group) { return counts[group] || { loaded: 0, failed: 0, total: 0 }; },
  };

  // Only non-null cart slots are requested, so an empty slot causes no failed request.
  function cartEntries() {
    const m = ST.MANIFEST.cart, out = [];
    if (m.body) out.push(['cartBody', m.body]);
    m.passengers.forEach((p, i) => { if (p) out.push(['passenger' + i, p]); });
    return out;
  }
})(window.SpiritTown = window.SpiritTown || {});
