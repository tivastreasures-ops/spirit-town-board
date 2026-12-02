/*
 * Rhythm Ride drawing (Build 04), Canvas 2D on the game's canvas.
 * The haunted hallway (assets/rhythm-ride/hallway.png) fills the screen; four floorboard lanes run along its
 * floor toward the moonlit window. Gems glide down the lanes; the floorboard tiles near the bottom are the pads
 * and light up when pressed. Every picture falls back to a drawn shape if it is missing.
 */
(function (ST) {
  'use strict';

  const COLOURS = ['amber', 'teal', 'pink', 'violet'];
  const FILL = ['#f0a640', '#3fc6c0', '#ff7fc4', '#a77bff'];
  const GEMS = ['gemGold', 'gemBlue', 'gemPink', 'gemPurple'];
  const HIT_Z = 1.2;          // depth of the glowing line where gems should be pressed
  const FAR_Z = 60;
  const SPEED = 9;            // depth units per second: gems are visible about 6 s ahead, readable ~3 s
  const KEY_LABELS = ['D / \u2190', 'F / \u2193', 'J / \u2191', 'K / \u2192'];
  const BOARD_LABELS = ['left toes', 'left heel', 'right heel', 'right toes'];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  class RhythmRenderer {
    constructor(renderer, assets) { this.r = renderer; this.assets = assets; this.fx = []; }

    img(k) { return this.assets ? this.assets.get(k) : null; }

    // Screen geometry for this frame: vanishing point (the window) and the floor band's bottom edges.
    _layout() {
      const { w, h } = this.r;
      const bg = this.img('rrHallway');
      let vx = w / 2, vy = h * 0.5, cover = null;
      if (bg) {
        const s = Math.max(w / bg.naturalWidth, h / bg.naturalHeight);
        const dx = (w - bg.naturalWidth * s) / 2, dy = (h - bg.naturalHeight * s) / 2;
        cover = { s, dx, dy };
        vx = dx + bg.naturalWidth * 0.5 * s;
        vy = dy + bg.naturalHeight * 0.563 * s;   // where the floor meets the window wall
      }
      const hw = Math.min(w * 0.38, h * 0.8);
      return { w, h, vx, vy, yb: h, edges: [0, 1, 2, 3, 4].map((i) => vx - hw + i * hw / 2), cover };
    }

    // A point on lane edge e (0..4) at depth z.
    _pt(L, e, z) {
      const f = 1 / (1 + Math.max(z, -0.9) * 0.12);
      return { x: L.vx + (L.edges[e] - L.vx) * f, y: L.vy + (L.yb - L.vy) * f, f };
    }

    // session: RhythmSession; t: song time; pads: last poll; info: { title, tutorial, board, countdown }
    draw(session, t, pads, info) {
      const ctx = this.r.ctx;
      const L = this._layout();
      this._backdrop(ctx, L);
      this._runners(ctx, L);
      this._pads(ctx, L, pads);
      this._notes(ctx, L, session, t);
      this._effects(ctx, L, session);
      this._labels(ctx, L, info);
      this._hud(ctx, L, session, t, info);
    }

    _backdrop(ctx, L) {
      const bg = this.img('rrHallway');
      if (bg && L.cover) ctx.drawImage(bg, L.cover.dx, L.cover.dy, bg.naturalWidth * L.cover.s, bg.naturalHeight * L.cover.s);
      else {
        const g = ctx.createLinearGradient(0, 0, 0, L.h);
        g.addColorStop(0, '#2a1458'); g.addColorStop(0.55, '#3d2178'); g.addColorStop(1, '#1d0f3e');
        ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
      }
      // Soft darkening at the edges (the walls are busy), so gems and floorboards stay easy to read.
      const v = ctx.createRadialGradient(L.vx, L.h * 0.7, L.h * 0.2, L.vx, L.h * 0.7, Math.max(L.w, L.h) * 0.75);
      v.addColorStop(0, 'rgba(10,5,30,0)'); v.addColorStop(1, 'rgba(10,5,30,0.55)');
      ctx.fillStyle = v; ctx.fillRect(0, 0, L.w, L.h);
    }

    // Faint coloured runners along each lane, from the pads to the window.
    _runners(ctx, L) {
      for (let i = 0; i < 4; i++) {
        const a = this._pt(L, i, -0.9), b = this._pt(L, i + 1, -0.9), c = this._pt(L, i + 1, FAR_Z), d = this._pt(L, i, FAR_Z);
        ctx.globalAlpha = 0.16; ctx.fillStyle = FILL[i];
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill();
      }
      ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(255,240,220,0.5)'; ctx.lineWidth = 1.5;
      for (let e = 0; e <= 4; e++) {
        const a = this._pt(L, e, -0.9), b = this._pt(L, e, FAR_Z);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // The floorboard pads near the bottom, drawn from the tile art row by row so they sit in perspective.
    _pads(ctx, L, pads) {
      const z0 = HIT_Z - 1.6, z1 = HIT_Z + 2.4; // pad depth: tall enough to read as a floorboard
      for (let i = 0; i < 4; i++) {
        const lit = pads && pads.held[i];
        const flash = this.fx.some((f) => f.lane === i && f.age < 0.18);
        const img = this.img('rrTile_' + COLOURS[i] + (lit || flash ? '_lit' : '_dim'));
        const top = this._pt(L, i, z1), bot = this._pt(L, i, z0);
        if (img) {
          const rows = Math.max(1, Math.round(bot.y - top.y));
          for (let k = 0; k < rows; k += 2) {
            const y = top.y + k;
            const f = (y - L.vy) / (L.yb - L.vy);
            const xl = L.vx + (L.edges[i] - L.vx) * f, xr = L.vx + (L.edges[i + 1] - L.vx) * f;
            const sy = Math.floor(k / rows * img.naturalHeight);
            ctx.drawImage(img, 0, sy, img.naturalWidth, 1, xl + 1, y, xr - xl - 2, 3);
          }
        } else {
          const tr = this._pt(L, i + 1, z1), br = this._pt(L, i + 1, z0);
          ctx.fillStyle = FILL[i]; ctx.globalAlpha = lit || flash ? 0.9 : 0.45;
          ctx.beginPath(); ctx.moveTo(bot.x, bot.y); ctx.lineTo(br.x, br.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(top.x, top.y); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      // The glowing line where a gem should be pressed.
      const a = this._pt(L, 0, HIT_Z), b = this._pt(L, 4, HIT_Z);
      ctx.strokeStyle = 'rgba(255,236,170,0.9)'; ctx.lineWidth = 4; ctx.shadowColor = '#ffd879'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Gems still to come, far to near.
    _notes(ctx, L, session, t) {
      const list = [];
      for (let i = session.next; i < session.notes.length; i++) {
        const n = session.notes[i];
        const z = HIT_Z + (n.t - t) * SPEED;
        if (z > FAR_Z) break;
        if (!n.result && z > -1) list.push({ n, z });
      }
      for (let k = list.length - 1; k >= 0; k--) {
        const { n, z } = list[k];
        const l = this._pt(L, n.lane, z), r = this._pt(L, n.lane + 1, z);
        const size = (r.x - l.x) * 0.42, x = (l.x + r.x) / 2, y = l.y - size * 0.45;
        ctx.globalAlpha = clamp01((FAR_Z - z) / 12);
        const g = ctx.createRadialGradient(x, y, 0, x, y, size);
        g.addColorStop(0, 'rgba(255,240,200,0.5)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
        const im = this.img(GEMS[n.lane]);
        if (im) { const hh = size, ww = hh * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - ww / 2, y - hh / 2, ww, hh); }
        else { ctx.fillStyle = FILL[n.lane]; ctx.beginPath(); ctx.arc(x, y, size * 0.35, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }

    // Sparkles and kind words. A miss shows nothing (no penalty, no fuss).
    _effects(ctx, L, session) {
      for (const e of session.events) {
        if (e.type === 'perfect' || e.type === 'good') this.fx.push({ lane: e.lane, text: e.type === 'perfect' ? 'Lovely!' : 'Nice!', age: 0 });
        else if (e.type === 'tap') this.fx.push({ lane: e.lane, text: '', age: 0 });
      }
      const dt = 1 / 60;
      for (const f of this.fx) {
        f.age += dt;
        if (!f.text) continue;
        const l = this._pt(L, f.lane, HIT_Z), r = this._pt(L, f.lane + 1, HIT_Z);
        const x = (l.x + r.x) / 2, y = l.y - 30 - f.age * 60;
        ctx.globalAlpha = clamp01(1 - f.age / 0.8);
        ctx.strokeStyle = FILL[f.lane]; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, l.y - (r.x - l.x) * 0.3, (r.x - l.x) * (0.3 + f.age), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fff6d8'; ctx.font = 'bold 22px Segoe UI, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(f.text, x, y);
      }
      ctx.globalAlpha = 1;
      this.fx = this.fx.filter((f) => f.age < 0.8);
    }

    // Key (and board corner) names under each pad.
    _labels(ctx, L, info) {
      ctx.textAlign = 'center';
      for (let i = 0; i < 4; i++) {
        const l = this._pt(L, i, HIT_Z - 1.3), r = this._pt(L, i + 1, HIT_Z - 1.3);
        const x = (l.x + r.x) / 2;
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '600 14px Segoe UI, sans-serif';
        ctx.fillText(info.board ? BOARD_LABELS[i] : KEY_LABELS[i], x, l.y - 6);
      }
    }

    _hud(ctx, L, session, t, info) {
      const { w } = L;
      // Progress along the top.
      const p = clamp01(t / session.chart.duration);
      ctx.fillStyle = 'rgba(20,26,51,0.7)'; ctx.fillRect(0, 0, w, 6);
      ctx.fillStyle = '#ffd879'; ctx.fillRect(0, 0, w * p, 6);
      ctx.textAlign = 'left'; ctx.fillStyle = '#f3ecff'; ctx.font = '600 16px Segoe UI, sans-serif';
      ctx.fillText(info.title, 14, 30);
      ctx.textAlign = 'right'; ctx.fillStyle = '#ffd879'; ctx.font = 'bold 18px Segoe UI, sans-serif';
      ctx.fillText(`Gems caught: ${session.lit} / ${session.total}`, w - 14, 30);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff6d8';
      if (t < 0) { ctx.font = 'bold 34px Segoe UI, sans-serif'; ctx.fillText('Get ready...', w / 2, L.h * 0.3); }
      if (info.tutorial) {
        const tips = [[0, 'Gems glide down the floorboards toward you.'],
          [6, 'Press the floorboard just as a gem reaches the glowing line.'],
          [12, info.board ? 'On the board: press a corner (toes or heels, left or right).' : 'Keys D F J K, the arrow keys, or tap the floorboard.'],
          [18, 'Missed one? It just floats by. Nothing is lost.'],
          [24, '']];
        const tip = tips.filter((x) => t >= x[0]).pop();
        if (tip && tip[1]) { ctx.font = '600 20px Segoe UI, sans-serif'; ctx.fillText(tip[1], w / 2, L.h * 0.18); }
      }
    }
  }

  ST.RhythmRenderer = RhythmRenderer;
  ST.RHYTHM_VIEW = { HIT_Z, SPEED, FAR_Z };
})(window.SpiritTown = window.SpiritTown || {});
