/*
 * Side scenery placement. Pure data: no images, no drawing.
 * Each item: { key, lane, z0, h, flip }
 *   key  = asset key (see assets.js)
 *   lane = position of the sprite's INNER edge (the edge nearest the track), in lane units.
 *          Lanes are 0, 1, 2. Left items have lane <= -0.55, right items lane >= 2.55,
 *          so no sprite is ever drawn over the three lanes.
 *   z0   = position along a repeating stretch of track `period` units long
 *   h    = height in lane-spacing units
 *   flip = mirror the sprite; true for right-hand items
 * Since Dec 1 the pieces are still: the renderer draws each item at z = z0 and never scrolls it.
 */
(function (ST) {
  'use strict';

  const PERIOD = 120;
  const CLEAR = [-0.55, 2.55]; // the three lanes plus a margin

  function build(seed) {
    const rng = ST.makeRng(seed || 1);
    const main = [];
    const alt = [];
    // Add a left item and its mirror on the right.
    const both = (list, item, leftEdge) => {
      list.push(Object.assign({}, item, { lane: leftEdge, flip: false }));
      list.push(Object.assign({}, item, { lane: 2 - leftEdge, flip: true }));
    };
    const left = (list, key, lane, z0, h) => list.push({ key, lane, z0, h, flip: false });
    const right = (list, key, lane, z0, h) => list.push({ key, lane, z0, h, flip: true });

    // Director, Dec 1: trees, fences, lamp posts, waterfalls and the rest are part of the STILL background
    // ("fewer is better"). So this is now a short list of fixed pieces: z0 is a fixed distance from the cart,
    // and the renderer never scrolls them. Only the track, the pickups and the cave walls move.
    // A small seeded nudge keeps the layout from looking perfectly mirrored.
    const j = () => rng() * 0.15;

    // Main track: one lamp post each side near the cart, a short fence beyond it, a tree each side further
    // out, and a few small plants.
    both(main, { key: 'lamp', z0: 5, h: 1.15 }, -0.6);
    both(main, { key: 'fence', z0: 10, h: 0.42 }, -0.7);
    left(main, 'tree', -1.4 - j(), 18, 1.7);
    right(main, 'treeDroop', 3.4 + j(), 26, 1.7);
    left(main, 'flowers', -0.9 - j(), 3, 0.42);
    right(main, 'bush', 2.9 + j(), 4, 0.42);
    right(main, 'rocksFlowers', 2.9 + j(), 14, 0.42);
    left(main, 'crystal', -0.9 - j(), 30, 0.42);
    // 'rocks' stays listed for the fallback (and the scenery test) but is drawn small and far.
    left(main, 'rocks', -1.0 - j(), 40, 0.42);

    // Alternate moonlit route: one waterfall with its splash on the left, cliffs and a moon tree on the right.
    left(alt, 'waterfall', -0.9, 12, 1.8);
    left(alt, 'splash', -0.6, 13, 0.55);
    right(alt, 'cliffTall', 2.8, 14, 1.9);
    right(alt, 'cliffWide', 2.9, 32, 1.7);
    right(alt, 'treeMoon', 3.5, 24, 1.6);
    // A lamp post each side so the route still feels lit and safe.
    both(alt, { key: 'lamp', z0: 5, h: 1.15 }, -0.6);

    return { period: PERIOD, main, alt, clear: CLEAR };
  }

  ST.Scenery = { build };
})(window.SpiritTown = window.SpiritTown || {});
