(() => {
  const INK = '#150f2e', TAU = Math.PI * 2;
  const A = G.art = { INK };

  const shape = (c, fill, path, lw = 3) => { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
  const poly = (...p) => c => { p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const rr = (x, y, w, h, r = 4) => c => c.roundRect(x, y, w, h, r);
  const circ = (x, y, r) => c => c.arc(x, y, r, 0, TAU);
  const ell = (x, y, a, b) => c => c.ellipse(x, y, a, b, 0, 0, TAU);
  const line = (c, col, lw, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
  Object.assign(A, { shape, poly, rr, circ, ell, line });

  A.glow = (c, x, y, r, col, a = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00');
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };
  A.flame = (c, x, y, s, t) => {
    const w = Math.sin(t * 9) * 2 * s;
    shape(c, '#ff8a2b', c => { c.moveTo(x - 6 * s, y); c.quadraticCurveTo(x - 8 * s, y - 9 * s, x + w, y - 20 * s); c.quadraticCurveTo(x + 9 * s, y - 8 * s, x + 6 * s, y); c.quadraticCurveTo(x, y + 4 * s, x - 6 * s, y); }, 2.5);
    shape(c, '#fff1b0', ell(x, y - 4 * s, 3 * s, 5 * s), 0);
  };

  const eyes = (c, x, y, o, gap = 7, r = 4.5) => {
    for (const s of [-1, 1]) {
      const ex = x + s * gap;
      if (o.dead) { line(c, INK, 2.5, [ex - 3, y - 3], [ex + 3, y + 3]); line(c, INK, 2.5, [ex + 3, y - 3], [ex - 3, y + 3]); continue; }
      if (o.t % 4.3 < .13) { line(c, INK, 2.5, [ex - r, y], [ex + r, y]); continue; }
      shape(c, '#fffaf0', ell(ex, y, r, r * 1.15), 2);
      shape(c, INK, circ(ex + 1.4, y + .5, r * .48), 0);
    }
  };

  const BODY = {
    candle(c, k, o) {
      shape(c, k('#b8863b'), ell(0, -9, 21, 6));
      shape(c, k('#f6e3c0'), c => { c.moveTo(-14, -10); c.lineTo(-14, -46); c.quadraticCurveTo(-8, -53, 0, -48); c.quadraticCurveTo(9, -54, 14, -45); c.lineTo(14, -10); c.closePath(); });
      shape(c, k('#fff5dc'), c => { c.moveTo(-14, -45); c.quadraticCurveTo(-8, -52, 0, -47); c.quadraticCurveTo(9, -53, 14, -44); c.lineTo(14, -34); c.quadraticCurveTo(10, -28, 8, -37); c.quadraticCurveTo(2, -42, -3, -37); c.quadraticCurveTo(-6, -26, -10, -36); c.quadraticCurveTo(-14, -38, -14, -45); }, 2);
      line(c, INK, 2.5, [0, -49], [0, -54]);
      if (!o.dead) A.flame(c, 0, -53, .8, o.t);
      eyes(c, 2, -30, o, 6, 4.5);
      shape(c, k('#7a4a2c'), c => { c.moveTo(2, -21); c.quadraticCurveTo(-6, -25, -10, -17); c.quadraticCurveTo(-3, -16, 2, -20); c.quadraticCurveTo(8, -16, 14, -17); c.quadraticCurveTo(10, -25, 2, -21); }, 2);
    },
    bulb(c, k, o) {
      shape(c, k('#9aa3b8'), rr(-9, -21, 18, 14, 4));
      line(c, INK, 2, [-9, -16], [9, -14]); line(c, INK, 2, [-9, -11], [9, -9]);
      shape(c, k('#ffe98a'), c => { c.moveTo(-8, -21); c.quadraticCurveTo(-9, -28, -17, -34); c.arc(0, -43, 19, 2.65, .49); c.quadraticCurveTo(9, -28, 8, -21); c.closePath(); });
      line(c, k('#ff9d2b'), 2.5, [-5, -23], [-6, -53], [-2, -58], [2, -53], [6, -58], [7, -53], [5, -23]);
      shape(c, k('#fffbe0'), ell(-10, -52, 3, 5), 0);
      eyes(c, 2, -41, o, 7.5, 5);
      for (const s of [-1, 1]) shape(c, null, circ(2 + s * 7.5, -41, 7), 2.5);
      line(c, INK, 2, [-1, -29], [6, -29]);
    },
    kero(c, k, o) {
      shape(c, null, c => c.arc(0, -40, 23, Math.PI * 1.02, -.06), 3.5);
      shape(c, k('#a8472f'), poly([-17, -7], [-13, -22], [13, -22], [17, -7]));
      shape(c, k('#ffd27a'), c => { c.moveTo(-10, -22); c.quadraticCurveTo(-22, -36, -9, -50); c.lineTo(9, -50); c.quadraticCurveTo(22, -36, 10, -22); c.closePath(); });
      if (!o.dead) A.flame(c, 0, -25, .55, o.t);
      shape(c, k('#c65a38'), poly([-11, -49], [-7, -58], [7, -58], [11, -49]));
      eyes(c, 2, -39, o, 6.5, 4.2);
      line(c, k('#f3ece0'), 4, [-9, -47], [0, -45]); line(c, k('#f3ece0'), 4, [5, -45], [14, -47]);
      shape(c, k('#f3ece0'), poly([-9, -31], [2, -33], [13, -31], [10, -20], [6, -23], [2, -13], [-2, -22], [-6, -19]), 2);
    },
    floor(c, k, o) {
      shape(c, k('#6b3a5b'), ell(0, -9, 14, 5));
      shape(c, k('#8a4d74'), rr(-3.5, -34, 7, 25, 2));
      const sw = Math.sin(o.t * 5) * (o.moving ? 2 : .6);
      for (let i = -4; i <= 4; i++) line(c, k('#ffd06b'), 3, [i * 5, -33], [i * 5 + sw, -25]);
      shape(c, k('#e0567f'), poly([-24, -32], [-12, -64], [12, -64], [24, -32]));
      line(c, k('#ff9db8'), 3, [-10, -60], [-19, -35]); line(c, k('#ffd06b'), 3, [-22, -34], [22, -34]);
      eyes(c, 3, -47, o, 7, 4.8);
      line(c, INK, 2, [-9, -54], [-6, -51]); line(c, INK, 2, [15, -54], [12, -51]);
      shape(c, k('#8a1840'), ell(3, -38.5, 3.5, 1.8), 1.5);
    },
    disco(c, k, o) {
      shape(c, k('#6a7290'), rr(-4, -62, 8, 8, 2));
      shape(c, k('#7fb7d8'), circ(0, -33, 23));
      c.save(); c.beginPath(); c.arc(0, -33, 21.5, 0, TAU); c.clip();
      const cols = ['#b9f3ff', '#6fa4d6', '#e4a6ff', '#8fe9ff', '#5a7fc0'];
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { c.fillStyle = k(cols[(i * 3 + j * 2 + (o.dead ? 0 : o.t * 3 | 0)) % 5]); c.fillRect(-24 + i * 8.2, -57 + j * 8.2, 7, 7); }
      c.restore();
      shape(c, null, circ(0, -33, 23));
      if (o.dead) return eyes(c, 2, -34, o, 8);
      shape(c, '#1d1638', poly([-16, -41], [20, -41], [17, -30], [7, -30], [3, -36], [0, -36], [-4, -30], [-13, -30]));
      line(c, '#ff8fe0', 2, [-10, -38], [-6, -33]); line(c, '#ff8fe0', 2, [10, -38], [14, -33]);
      line(c, INK, 2.5, [-3, -22], [3, -20], [9, -23]);
    },
    torch(c, k, o) {
      shape(c, k('#4f7a52'), rr(-11, -40, 22, 33, 4));
      line(c, k('#36563c'), 3, [-8, -13], [8, -13]); line(c, k('#36563c'), 3, [-8, -18], [8, -18]);
      shape(c, k('#d9534a'), rr(-3, -26, 6, 5, 2), 2);
      shape(c, k('#6a9a68'), poly([-11, -39], [-20, -58], [20, -58], [11, -39]));
      shape(c, k('#eaffc9'), ell(0, -58, 20, 6));
      if (!o.dead) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,255,154,.16)'; c.beginPath(); poly([-18, -58], [-32, -98], [32, -98], [18, -58])(c); c.fill(); c.restore(); }
      eyes(c, 2, -47, o, 6.5, 4.3);
      line(c, INK, 3, [-7, -54], [0, -52]); line(c, INK, 3, [5, -52], [12, -54]);
      line(c, INK, 2.5, [-2, -34], [7, -34]);
    },
    pump(c, k, o) {
      shape(c, k('#5c7a3a'), c => { c.moveTo(-4, -46); c.quadraticCurveTo(-3, -57, 6, -58); c.lineTo(8, -53); c.quadraticCurveTo(3, -52, 4, -46); c.closePath(); });
      for (const x of [-15, 15]) shape(c, k('#d8691e'), ell(x, -28, 13, 19));
      for (const x of [-7, 7]) shape(c, k('#ee7f28'), ell(x, -28, 12, 20.5), 2.5);
      shape(c, k('#fb9236'), ell(0, -28, 10, 21), 2.5);
      const l = o.dead ? INK : '#fff0a0';
      shape(c, l, poly([-14, -31], [-7, -41], [-2, -31])); shape(c, l, poly([6, -31], [11, -41], [18, -31]));
      shape(c, l, poly([-14, -24], [-8, -21], [-5, -25], [0, -20], [4, -25], [8, -21], [18, -24], [11, -13], [-6, -13]));
    },
    lava(c, k, o) {
      shape(c, k('#8d86ad'), poly([-15, -7], [-10, -22], [10, -22], [15, -7]));
      const glass = poly([-13, -21], [-8, -56], [8, -56], [13, -21]);
      shape(c, k('#6a3fb0'), glass);
      c.save(); c.beginPath(); glass(c); c.clip();
      for (let i = 0; i < 4; i++) shape(c, k(i % 2 ? '#ff7ac8' : '#ff9fd8'), ell(Math.sin(i * 2.4 + o.t) * 5, -24 - ((o.dead ? i * 3 : o.t * 5 + i * 11) % 38), 5 + i % 2 * 2, 6), 0);
      c.restore();
      shape(c, null, glass);
      shape(c, k('#8d86ad'), poly([-9, -55], [-5, -65], [5, -65], [9, -55]));
      eyes(c, 2, -37, o, 6, 4.8);
      if (!o.dead) for (const s of [-1, 1]) shape(c, '#8d62d0', c => { c.arc(2 + s * 6, -38, 5.4, Math.PI, 0); c.closePath(); }, 2);
      line(c, INK, 2.2, [-1, -27], [3, -25], [7, -27]);
    },
  };
  const GREY = ['#4d4968', '#5b5678', '#69648a', '#433f5c'];
  const lum = h => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) * 1.5 + parseInt(h.slice(5, 7), 16) * .5;

  A.lamp = (c, kind, x, y, o = {}) => {
    o = { t: 0, dir: 1, s: 1, ...o };
    const def = G.kinds[kind], k = o.dead ? h => GREY[Math.min(3, lum(h) / 192 | 0)] : h => h;
    c.save(); c.translate(x, y); c.scale(o.s, o.s); c.lineJoin = c.lineCap = 'round';
    if (o.ghost) {
      c.globalAlpha *= .75;
      const b = Math.sin(o.t * 3 + kind) * 5;
      A.glow(c, 0, -34 + b, 52, def.col, .8);
      A.flame(c, 0, -22 + b, 1.3, o.t + kind);
      eyes(c, 1, -26 + b, o, 4, 2.6);
      return c.restore();
    }
    c.fillStyle = 'rgba(10,6,28,.4)'; c.beginPath(); c.ellipse(0, 0, 20, 6, 0, 0, TAU); c.fill();
    if (o.dead) { c.translate(-22, -8); c.rotate(1.35); }
    const step = o.moving ? Math.sin(o.t * 15) : 0, hop = o.moving ? -Math.abs(step) * 4 : Math.sin(o.t * 2.4 + kind) * .8;
    if (!o.dead && !o.flat) A.glow(c, 0, -38, 62, def.col, .36);
    c.scale(o.dir, 1);
    for (const s of [-1, 1]) {
      const lift = Math.max(0, s * step) * 6, fx = s * 7 + s * step * 4;
      line(c, INK, 3.5, [s * 6, -10 + hop], [fx, -3 - lift]);
      shape(c, k('#3b2f63'), ell(fx + 2, -2 - lift, 6, 3.6), 2);
    }
    c.translate(0, hop); c.rotate(o.moving ? step * .05 : 0);
    BODY[def.id](c, k, o);
    c.restore();
  };

  A.mist = (c, x, y, s, t) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    A.glow(c, 0, -45, 95, '#7a4dff', .45);
    for (const side of [-1, 1]) {
      const f = Math.sin(t * 4) * 5;
      shape(c, '#241a4d', c => { c.moveTo(0, -40); c.quadraticCurveTo(side * 30, -96 + f, side * 60, -70 + f); c.quadraticCurveTo(side * 54, -48, side * 40, -42); c.quadraticCurveTo(side * 48, -24, side * 30, -16 - f); c.quadraticCurveTo(side * 14, -22, 0, -28); }, 3);
      shape(c, '#7a4dff', circ(side * 40, -64 + f, 6), 2);
      line(c, INK, 3, [side * 5, -68], [side * 14, -86], [side * 22, -86 + f]);
    }
    shape(c, '#0d0820', c => { for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 25 + Math.sin(a * 5 + t * 3) * 3; c.lineTo(Math.cos(a) * r * .85, -42 + Math.sin(a) * r * 1.3); } c.closePath(); }, 0);
    [[-8, -54, 5], [8, -52, 6], [0, -40, 4], [-9, -36, 3], [10, -34, 3]].forEach(([ex, ey, r], i) => {
      if ((t + i * .7) % 3 < .15) return;
      shape(c, '#f4eaff', circ(ex, ey, r), 0); shape(c, '#7a1fd0', circ(ex + Math.sin(t) * 1.4, ey, r * .45), 0);
    });
    c.restore();
  };

  /* ---------- предметы: (x, y) — левый верх клетки, рисуем в локальных координатах ---------- */
  const box = (c, w, h, H, top, face, r = 4) => { shape(c, face, rr(1, -H + 8, w - 2, h + H - 10, r)); shape(c, top, rr(1, -H, w - 2, h - 6, r)); };
  const PROP = {
    stove(c, w, h, t) {
      box(c, w, h, 22, '#59607e', '#3d4260'); shape(c, '#1d1533', rr(38, 10, 44, 22, 6)); A.flame(c, 60, 31, .8, t);
      shape(c, '#c77b3c', rr(14, -36, 30, 18, 4)); shape(c, '#ffe3a6', ell(29, -36, 15, 5)); shape(c, '#c77b3c', rr(74, -32, 26, 14, 4)); shape(c, '#ff8fb0', ell(87, -32, 13, 4));
    },
    counter(c, w, h) {
      box(c, w, h, 20, '#c99a6a', '#7d5040'); for (let i = 1; i < 4; i++) line(c, INK, 2, [i * 40, 6], [i * 40, 36]);
      shape(c, '#e8e2f0', ell(34, -8, 13, 5)); shape(c, '#e0567f', rr(66, -26, 14, 18, 4)); shape(c, '#8fd0c0', rr(88, -32, 12, 24, 4)); shape(c, '#ffd06b', rr(108, -22, 18, 14, 3));
    },
    table(c, w, h) {
      shape(c, '#5a3a3c', rr(10, 30, 10, 48, 2)); shape(c, '#5a3a3c', rr(w - 20, 30, 10, 48, 2)); shape(c, '#a86a4a', rr(1, -8, w - 2, h - 10, 14)); shape(c, '#c4845a', rr(6, -12, w - 12, h - 18, 12), 2);
      shape(c, '#f4ead8', ell(44, 18, 15, 8)); shape(c, '#f4ead8', ell(118, 26, 15, 8)); shape(c, '#6a9a68', rr(74, -6, 12, 24, 4)); shape(c, '#ffd06b', ell(80, -8, 8, 6));
    },
    books(c, w, h) {
      shape(c, '#4a2c3a', rr(1, -46, w - 2, h + 44, 4)); const cols = ['#d9534a', '#ffd06b', '#6fa4d6', '#8fd0c0', '#e0a6ff', '#f0e4cc'];
      for (let j = 0; j < 2; j++) { shape(c, '#24163a', rr(7, -40 + j * 38, w - 14, 33, 2), 2); for (let i = 0, x = 10; x < w - 18; i++) { const bw = 7 + (i * 7 + j * 3) % 5, bh = 20 + (i * 5 + j * 11) % 10; shape(c, cols[(i * 5 + j * 2) % 6], rr(x, -8 + j * 38 - bh, bw, bh, 1), 1.5); x += bw + ((i + j) % 6 === 5 ? 12 : 1); } }
    },
    desk(c, w, h) {
      box(c, w, h, 16, '#8a5648', '#5a3440'); shape(c, '#f4ead8', poly([24, 4], [56, -2], [62, 24], [30, 30]), 2); line(c, '#8a7f98', 2, [33, 8], [54, 4]); line(c, '#8a7f98', 2, [35, 15], [56, 11]);
      shape(c, '#4f7a52', poly([80, -8], [86, -22], [104, -22], [110, -8])); line(c, INK, 3, [95, -8], [95, 10]); A.glow(c, 95, 6, 40, '#b7ff9a', .35);
    },
    globe(c) { line(c, INK, 4, [20, 34], [20, 16]); shape(c, '#c99a6a', ell(20, 34, 12, 4)); shape(c, '#5a9ac0', circ(20, -2, 18)); shape(c, '#8fc07a', ell(14, -6, 7, 9), 1.5); shape(c, '#8fc07a', ell(28, 4, 5, 6), 1.5); },
    planter(c, w, h, t) {
      box(c, w, h, 8, '#3a2434', '#8a4e40'); const n = w / 20 | 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < h / 40; j++) { const x = 14 + i * 19, y = 14 + j * 36, s = Math.sin(t * 1.5 + i) * 2; line(c, '#2f7a56', 4, [x, y], [x + s, y - 22]); shape(c, '#4fae78', ell(x - 6, y - 12, 7, 4), 2); shape(c, '#4fae78', ell(x + 7, y - 15, 7, 4), 2); shape(c, ['#ff8fb0', '#ffd06b', '#d79bff'][(i + j) % 3], circ(x + s, y - 25, 6), 2); }
    },
    tree(c, w, h, t) { shape(c, '#8a4e40', poly([4, 12], [36, 12], [31, 37], [9, 37])); line(c, '#5a3a3c', 7, [20, 12], [18, -30]); const s = Math.sin(t) * 2; for (const [x, y, r] of [[2, -34, 18], [36, -36, 18], [18, -56, 22]]) shape(c, '#3f9a70', circ(x + s, y, r)); for (const [x, y] of [[4, -30], [32, -42], [16, -62], [22, -40]]) shape(c, '#ffb02e', circ(x + s, y, 4.5), 2); },
    shutters(c, w, h, t, o) { const open = o.draft; shape(c, '#16224a', rr(8, -50, w - 16, 66, 4)); shape(c, '#e8ecff', circ(76, -32, 8), 0); for (const s of [0, 1]) { const f = open ? 8 + Math.abs(Math.sin(t * 7 + s)) * 26 : 0, x = s ? w - 8 : 8, d = (s ? -1 : 1) * (52 - f); shape(c, '#4f9a94', poly([x, -50], [x + d, -50 + f * .3], [x + d, 16 + f * .3], [x, 16])); for (let i = 0; i < 4; i++) line(c, INK, 2, [x + d * .15, -38 + i * 13], [x + d * .85, -38 + i * 13]); } if (open) for (let i = 0; i < 5; i++) { const p = (t * 1.6 + i * .2) % 1; line(c, `rgba(200,220,255,${1 - p})`, 3, [20 + i * 18, 10 + p * 90], [26 + i * 18, 30 + p * 90]); } },
    jar(c, w, h, t) { shape(c, '#5a3440', rr(4, 14, 32, 23, 3)); shape(c, 'rgba(160,240,220,.35)', rr(5, -26, 30, 40, 9)); shape(c, '#c99a6a', rr(8, -32, 24, 8, 3)); for (let i = 0; i < 4; i++) { const x = 20 + Math.sin(t * 1.7 + i * 2) * 9, y = -6 + Math.cos(t * 1.3 + i) * 13; A.glow(c, x, y, 14, '#d8ff7a', .9); shape(c, '#f4ffb0', circ(x, y, 2), 0); } },
    clock(c, w, h, t) { shape(c, '#7a4a3c', poly([8, 36], [8, -56], [60, -86], [112, -56], [112, 36])); shape(c, '#f4ead8', circ(60, -44, 27)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, INK, 2, [60 + Math.cos(a) * 21, -44 + Math.sin(a) * 21], [60 + Math.cos(a) * 24, -44 + Math.sin(a) * 24]); } line(c, INK, 4, [60, -44], [60 + Math.cos(t / 20) * 13, -44 + Math.sin(t / 20) * 13]); line(c, INK, 3, [60, -44], [60 + Math.cos(t / 3) * 19, -44 + Math.sin(t / 3) * 19]); shape(c, '#24163a', rr(36, -10, 48, 42, 4)); const a = Math.sin(t * 2.4) * .55; line(c, '#ffd06b', 3, [60, -8], [60 + Math.sin(a) * 28, -8 + Math.cos(a) * 28]); shape(c, '#ffd06b', circ(60 + Math.sin(a) * 28, -8 + Math.cos(a) * 28, 6), 2); },
    gears(c, w, h, t) { const g = (x, y, r, n, a, col) => { shape(c, col, c => { for (let i = 0; i < n * 4; i++) { const q = a + i / (n * 4) * TAU, R = i % 4 < 2 ? r : r * .78; c.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } c.closePath(); }); shape(c, '#241a4d', circ(x, y, r * .3)); }; shape(c, '#393160', rr(2, 2, w - 4, h - 4, 6)); g(w * .36, h * .42, h * .42, 9, t * .7, '#d9a24a'); g(w * .76, h * .6, h * .28, 6, -t * 1.05, '#a8b0cc'); },
    lens(c, w, h, t, o) {
      shape(c, '#3d3364', ell(60, 88, 64, 28)); shape(c, '#6b5a9c', ell(60, 76, 58, 25)); shape(c, '#c99a4a', poly([28, 72], [38, 38], [82, 38], [92, 72]));
      const p = o.progress || 0; A.glow(c, 60, -8, 70 + p * 130, '#ffc85a', .3 + p * .7);
      shape(c, '#8fd8e8', ell(60, -8, 42, 54), 4); for (let i = 3; i > 0; i--) shape(c, ['', '#fff6cf', '#d8f6f0', '#aee6ee'][i], ell(60, -8, 11 * i, 15 * i), 2);
      c.save(); c.beginPath(); c.ellipse(60, -8, 41, 53, 0, 0, TAU); c.clip(); c.fillStyle = `rgba(35,24,80,${.72 * (1 - p)})`; c.fillRect(0, -70, 120, 124); c.restore();
      if (p > 0) A.flame(c, 60, 6, .6 + p, t); line(c, 'rgba(255,255,255,.7)', 4, [34, -32], [44, -50]);
    },
    column(c) { shape(c, '#4c4078', rr(2, 20, 36, 18, 3)); shape(c, '#9184c0', rr(8, -56, 24, 80, 3)); line(c, '#756aa6', 3, [16, -50], [16, 18]); line(c, '#756aa6', 3, [24, -50], [24, 18]); shape(c, '#a99cd6', rr(3, -64, 34, 12, 3)); },
    glass(c, w, h, t) { shape(c, '#c99a4a', rr(6, -62, w - 12, 92, 8)); shape(c, '#2c4f86', rr(14, -54, w - 28, 72, 5)); shape(c, 'rgba(160,140,150,.55)', ell(34, -30, 13, 18), 0); shape(c, 'rgba(160,140,150,.45)', ell(50, -6, 11, 12), 0); line(c, 'rgba(255,255,255,.6)', 3, [20, -40], [30, -50]); },
    hangers(c, w, h, t) { line(c, INK, 7, [8, 36], [8, -48], [w - 8, -48], [w - 8, 36]); line(c, '#c99a4a', 3, [8, 34], [8, -48], [w - 8, -48], [w - 8, 34]); ['#e0567f', '#ffd06b', '#8fd0c0', '#d79bff'].forEach((col, i) => { const x = 25 + i * 23, s = Math.sin(t * 1.2 + i) * 1.5; line(c, INK, 2, [x, -48], [x + s, -36]); shape(c, col, [poly([x - 7 + s, -36], [x + 7 + s, -36], [x + 13 + s, -6], [x - 13 + s, -6]), c => { c.arc(x + s, -10, 13, Math.PI, 0); c.closePath(); }, rr(x - 10 + s, -36, 20, 28, 4), poly([x + s, -38], [x + 13 + s, -8], [x - 13 + s, -8])][i]); }); },
    mannequin(c) { line(c, INK, 5, [20, 34], [20, 6]); shape(c, '#c99a6a', ell(20, 34, 13, 4)); shape(c, '#e8c8a8', c => { c.moveTo(8, 8); c.quadraticCurveTo(14, -8, 6, -22); c.quadraticCurveTo(20, -36, 34, -22); c.quadraticCurveTo(26, -8, 32, 8); c.closePath(); }); shape(c, '#e0567f', poly([6, -36], [14, -56], [26, -56], [34, -36])); },
    sofa(c, w, h) { shape(c, '#a83c66', rr(4, -28, w - 8, 44, 14)); shape(c, '#d05a86', rr(12, 2, w - 24, 24, 8)); shape(c, '#b84874', rr(0, -8, 20, 42, 9)); shape(c, '#b84874', rr(w - 20, -8, 20, 42, 9)); shape(c, '#ffd06b', poly([34, -10], [54, -14], [56, 6], [36, 8])); },
    boiler(c, w, h, t, o) { const j = o.boiler ? Math.sin(t * 50) * 2 : 0; c.translate(j, 0); shape(c, '#7e4038', rr(6, -58, w - 12, h + 54, 26)); shape(c, '#a8564a', rr(16, -50, 26, h + 34, 12), 0); shape(c, '#5a2e34', rr(48, -84, 24, 32, 3)); for (let i = 0; i < 5; i++) shape(c, '#e8b07a', circ(24 + i * 18, 62, 2.5), 1.5); shape(c, '#f4ead8', circ(60, -18, 17)); const a = o.boiler ? .3 + Math.sin(t * 20) * .2 : -2.4; line(c, '#d02a2a', 3, [60, -18], [60 + Math.cos(a) * 12, -18 + Math.sin(a) * 12]); shape(c, null, circ(60, 28, 17), 7); shape(c, null, circ(60, 28, 17), 0); c.beginPath(); c.arc(60, 28, 17, 0, TAU); c.strokeStyle = '#d9534a'; c.lineWidth = 4; c.stroke(); line(c, '#d9534a', 4, [45, 28], [75, 28]); line(c, '#d9534a', 4, [60, 13], [60, 43]); if (o.boiler) { A.glow(c, 60, 0, 130, '#ff3a2a', .5 + Math.sin(t * 8) * .3); for (let i = 0; i < 4; i++) { const p = (t + i * .25) % 1; c.fillStyle = `rgba(255,240,230,${.6 * (1 - p)})`; c.beginPath(); c.arc(60 + Math.sin(i * 9 + t) * 14, -88 - p * 50, 8 + p * 16, 0, TAU); c.fill(); } } },
    furnace(c, w, h, t) { shape(c, '#5a3a48', rr(2, -52, w - 4, 88, 6)); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) line(c, '#7a5060', 2, [8 + i * 28 + j % 2 * 10, -44 + j * 17], [26 + i * 28 + j % 2 * 10, -44 + j * 17]); shape(c, '#1d1020', c => { c.moveTo(28, 28); c.lineTo(28, -6); c.arc(60, -6, 32, Math.PI, 0); c.lineTo(92, 28); c.closePath(); }); A.glow(c, 60, 10, 80, '#ff7a2a', .5 + Math.sin(t * 7) * .1); A.flame(c, 46, 26, 1.2, t); A.flame(c, 74, 26, 1.1, t + 2); A.flame(c, 60, 27, 1.7, t + 1); },
    coal(c, w) { for (let i = 0; i < 12; i++) { const x = 14 + i % 6 * 18 + (i > 5 ? 8 : 0), y = i > 5 ? 2 : 22; shape(c, i % 3 ? '#2c2540' : '#3d3556', poly([x - 13, y + 8], [x - 8, y - 9], [x + 6, y - 11], [x + 13, y + 3], [x + 5, y + 12])); } shape(c, '#c99a6a', rr(w - 16, -36, 6, 48, 2)); },
    pipes(c, w) { for (const y of [0, 20]) { shape(c, '#b87a4a', rr(0, y - 6, w, 13, 5)); for (const x of [18, 60, 98]) shape(c, '#d9a24a', rr(x, y - 9, 10, 19, 3)); } shape(c, '#b87a4a', rr(36, -44, 13, 40, 4)); },
    barrels(c, w) { for (let i = 0; i < w / 40; i++) { const x = i * 40 + 20; shape(c, '#8a5a3c', c => { c.moveTo(x - 15, 34); c.quadraticCurveTo(x - 21, 4, x - 15, -28); c.lineTo(x + 15, -28); c.quadraticCurveTo(x + 21, 4, x + 15, 34); c.closePath(); }); shape(c, i % 2 ? '#ffc04a' : '#5a3a30', ell(x, -28, 15, 5)); line(c, '#3d2f50', 5, [x - 17, -12], [x + 17, -12]); line(c, '#3d2f50', 5, [x - 17, 18], [x + 17, 18]); } },
    crates(c, w, h) { const n = w / 40 | 0; const one = (x, y) => { shape(c, '#a8784a', rr(x + 2, y, 36, 36, 2)); shape(c, '#8a5c3a', rr(x + 8, y + 6, 24, 24, 1), 2); line(c, '#c99a6a', 5, [x + 10, y + 28], [x + 30, y + 8]); }; for (let j = 0; j < h / 40; j++) for (let i = 0; i < n; i++) one(i * 40, j * 40); if (h > 40) { one(18, -22); } else one(4, -34); },
    oil(c, w, h) { box(c, w, h, 14, '#7a6a5a', '#4a3f48'); [['#ffc04a', 20], ['#ff8a4a', 56], ['#d8e06a', 92]].forEach(([col, x]) => { shape(c, 'rgba(220,240,255,.3)', rr(x - 12, -46, 24, 38, 6)); shape(c, col, rr(x - 10, -30, 20, 21, 5), 0); shape(c, '#c99a6a', rr(x - 6, -54, 12, 9, 2)); }); },
    ropes(c, w) { shape(c, '#6a4a3c', rr(2, -30, w - 4, 14, 3)); [22, 60, 98].forEach((x, i) => { for (let j = 0; j < 4; j++) shape(c, null, ell(x, 2 + j * 7, 15 - j, 6), 5); for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x, 2 + j * 7, 15 - j, 6, 0, 0, TAU); c.strokeStyle = ['#e0c08a', '#d98a6a', '#c8b8e0'][i]; c.lineWidth = 3; c.stroke(); } line(c, INK, 4, [x, -22], [x, 0]); }); },
    signal(c, w, h, t) { box(c, w, h, 12, '#5a6488', '#3a4264'); shape(c, '#c99a4a', rr(26, -62, 32, 48, 6)); const on = Math.sin(t * 3) > .3; shape(c, on ? '#fff0a0' : '#5a4a70', circ(42, -38, 12)); if (on) A.glow(c, 42, -38, 60, '#ffd86a', .8); shape(c, '#d9534a', rr(8, -14, 12, 8, 3)); },
    boat(c, w, h, t) { const b = Math.sin(t * 1.3) * 2; c.translate(0, b); shape(c, '#8a4438', c => { c.moveTo(0, 14); c.quadraticCurveTo(80, 34, w, 10); c.quadraticCurveTo(w - 14, 74, w - 40, 76); c.lineTo(36, 76); c.quadraticCurveTo(8, 60, 0, 14); }); shape(c, '#5a2c30', ell(80, 18, 72, 10)); line(c, '#ffd06b', 4, [10, 38], [w - 10, 36]); line(c, INK, 7, [44, -10], [112, 40]); line(c, '#c99a6a', 3, [44, -10], [112, 40]); },
    mirror(c, w, h, t) { line(c, INK, 5, [6, 36], [12, 20]); line(c, INK, 5, [34, 36], [28, 20]); shape(c, '#c99a4a', ell(20, -14, 18, 36)); shape(c, '#5b4aa0', ell(20, -14, 12.5, 30), 2); c.save(); c.beginPath(); c.ellipse(20, -14, 12, 29, 0, 0, TAU); c.clip(); for (let i = 0; i < 3; i++) shape(c, ['#7a68c8', '#8f80dc', '#b8b0f0'][i], ell(20 + Math.sin(t * .8 + i * 2) * 7, -26 + i * 14 + Math.cos(t * .6 + i) * 6, 9, 4), 0); c.restore(); line(c, 'rgba(255,255,255,.7)', 3, [13, -24], [19, -36]); },
  };
  A.prop = (c, p, t, o = {}) => { c.save(); c.translate(p.x * G.T, p.y * G.T); c.lineJoin = c.lineCap = 'round'; PROP[p.type](c, p.w * G.T, p.h * G.T, t, o); c.restore(); };

  /* ---------- пол и стены рисуются один раз ---------- */
  A.buildMap = () => {
    const { T, W, H } = G, cv = document.createElement('canvas'); cv.width = W * T; cv.height = H * T;
    const c = cv.getContext('2d'), rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
    c.lineJoin = c.lineCap = 'round';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!G.isFloor(x, y)) {
      let near = false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) near ||= G.isFloor(x + i, y + j);
      if (near) { c.fillStyle = INK; c.fillRect(x * T - 7, y * T - 7, T + 14, T + 14); }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x * T, py = y * T;
      if (G.isFloor(x, y)) {
        const room = G.rooms[G.roomAt({ x: px + 1, y: py + 1 })], id = room?.id, [a, b] = room?.floor || ['#4a4270', '#433b67'];
        c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(px, py, T, T);
        c.strokeStyle = 'rgba(21,15,46,.28)'; c.lineWidth = 2;
        if (['library', 'dock', 'store'].includes(id)) {
          c.fillStyle = y % 2 ? a : b; c.fillRect(px, py, T, T);
          c.beginPath(); c.moveTo(px, py); c.lineTo(px + T, py); c.moveTo(px, py + T / 2); c.lineTo(px + T, py + T / 2);
          if ((x + y * 2) % 4 === 0) { c.moveTo(px + 9, py); c.lineTo(px + 9, py + T / 2); }
          c.stroke();
        } else if (id === 'hall') {
          c.beginPath(); c.moveTo(px + T / 2, py + 3); c.lineTo(px + T - 3, py + T / 2); c.lineTo(px + T / 2, py + T - 3); c.lineTo(px + 3, py + T / 2); c.closePath(); c.stroke();
        } else if (id === 'green') {
          for (let i = 0; i < 3; i++) if (rnd(x + i, y) > .55) { const gx = px + rnd(x, y + i) * 34, gy = py + 10 + rnd(y, x + i) * 26; line(c, '#4f9a7a', 2.5, [gx, gy], [gx + 3, gy - 8]); line(c, '#4f9a7a', 2.5, [gx + 4, gy], [gx + 7, gy - 5]); }
        } else c.strokeRect(px + 1, py + 1, T - 2, T - 2);
        if (rnd(x * 3, y) > .86) line(c, 'rgba(255,255,255,.07)', 3, [px + 8, py + 28], [px + 26, py + 12]);
        if (!G.isFloor(x, y - 1)) { c.fillStyle = 'rgba(12,8,32,.34)'; c.fillRect(px, py, T, 13); }
        if (!G.isFloor(x - 1, y)) { c.fillStyle = 'rgba(12,8,32,.22)'; c.fillRect(px, py, 8, T); }
      } else {
        let near = false;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) near ||= G.isFloor(x + i, y + j);
        if (!near) continue;
        c.fillStyle = '#30285a'; c.fillRect(px, py, T, T);
        if (rnd(x, y) > .5) line(c, '#3b3269', 3, [px + 8, py + 10], [px + 24, py + 10]);
        if (G.isFloor(x, y + 1)) {
          c.fillStyle = '#7b6cb0'; c.fillRect(px, py + 2, T, T - 2);
          for (let j = 0; j < 3; j++) { const by = py + 4 + j * 12; for (let i = 0; i < 2; i++) { c.fillStyle = ['#8f80c4', '#8576ba', '#7869ac'][rnd(x * 2 + i, y * 3 + j) * 3 | 0]; c.fillRect(px + i * 20 + 1, by, 18, 10); } }
          c.fillStyle = INK; c.fillRect(px, py, T, 4); c.fillRect(px, py + T - 3, T, 3);
        }
      }
    }
    const rug = (x, y, w, h, a, b) => { shape(c, a, rr(x * T, y * T, w * T, h * T, 18)); shape(c, null, rr(x * T + 9, y * T + 9, w * T - 18, h * T - 18, 12), 0); c.strokeStyle = b; c.lineWidth = 4; c.stroke(); };
    shape(c, '#46386f', ell(31.5 * T, 22 * T, 205, 178), 4); shape(c, '#574887', ell(31.5 * T, 22 * T, 188, 162), 3);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(c, '#d9a24a', i % 4 ? 3 : 7, [31.5 * T + Math.cos(a) * 160, 22 * T + Math.sin(a) * 136], [31.5 * T + Math.cos(a) * 178, 22 * T + Math.sin(a) * 153]); }
    rug(31, 9, 4, 2, '#8a3a50', '#ffd06b'); rug(51, 21, 5, 3, '#5a2c58', '#ff8fb0'); rug(5.5, 6, 5, 1.5, '#3f6a72', '#ffd06b');
    c.font = '26px Dela'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,240,214,.2)';
    for (const { r, name, id } of G.rooms) c.fillText(name, (r[0] + r[2] / 2) * T, (r[1] + r[3] - (id === 'hall' ? 1.2 : .4)) * T);
    return cv;
  };
})();
