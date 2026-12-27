(() => {
  const A = G.art, { T } = G, TAU = Math.PI * 2;
  const cv = document.getElementById('scene'), c = cv.getContext('2d'), fog = document.createElement('canvas'), f = fog.getContext('2d');
  let map, W = 0, H = 0, dpr = 1, vis = 340;
  const cam = { x: G.bell.x, y: G.bell.y, z: 1, shake: 0 }, fx = [];
  G.cam = cam; G.fx = fx;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; fog.width = Math.ceil(W / 2); fog.height = Math.ceil(H / 2);
    cam.z = Math.max(.62, Math.min(1.7, Math.max(W / 1150, H / 740)));
  };
  addEventListener('resize', resize); resize();

  const sea = t => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d0a26'); g.addColorStop(1, '#171a45');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,140,220,.16)'; c.lineWidth = 3;
    const ox = cam.x * .5, oy = cam.y * .5;
    for (let y = -(oy % 46); y < H + 46; y += 46) { c.beginPath(); for (let x = -20; x < W + 20; x += 16) c.lineTo(x, y + Math.sin((x + ox) / 38 + t + y) * 6); c.stroke(); }
  };

  const drawFog = (sim, p) => {
    const z = cam.z / 2, sx = x => (x - cam.x) * z + fog.width / 2, sy = y => (y - cam.y) * z + fog.height / 2;
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, fog.width, fog.height);
    f.fillStyle = 'rgba(9,6,28,.86)'; f.fillRect(0, 0, fog.width, fog.height);
    f.globalCompositeOperation = 'destination-out'; f.beginPath();
    const oy = p.y - 10;
    for (let i = 0; i < 300; i++) {
      const a = i / 300 * TAU, dx = Math.cos(a), dy = Math.sin(a);
      let r = 0;
      while (r < vis && G.isFloor((p.x + dx * r) / T | 0, (oy + dy * r) / T | 0)) r += 7;
      if (r < vis) while (r > 0 && !G.isFloor((p.x + dx * r) / T | 0, (oy + dy * r) / T | 0)) r -= 1;
      r = Math.min(vis, r + (dy < 0 && !G.isFloor((p.x + dx * r) / T | 0, (oy + dy * r - 3) / T | 0) ? Math.min(60, 38 / -dy) : 8));
      f.lineTo(sx(p.x + dx * r), sy(oy + dy * r));
    }
    f.closePath();
    const g = f.createRadialGradient(sx(p.x), sy(oy), 0, sx(p.x), sy(oy), vis * z);
    g.addColorStop(0, '#000'); g.addColorStop(.62, 'rgba(0,0,0,.96)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    f.fillStyle = g; f.fill();
    c.drawImage(fog, 0, 0, W, H);
  };

  const label = (x, y, text, col) => { c.font = '15px Nunito'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = A.INK; c.lineJoin = 'round'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };

  G.render = (sim, t, dt) => {
    map ||= A.buildMap();
    const p = sim.player, meeting = sim.phase !== 'play';
    vis += (Math.min(900, sim.vision(p)) - vis) * Math.min(1, dt * 4);
    const k = Math.min(1, dt * 7); cam.x += (p.x - cam.x) * k; cam.y += (p.y - 25 - cam.y) * k;
    if (G.dist(cam, p) > 700) { cam.x = p.x; cam.y = p.y; }
    cam.shake = Math.max(0, cam.shake - dt * 22);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); sea(t);
    c.save(); c.translate(W / 2 + (Math.random() - .5) * cam.shake, H / 2 + (Math.random() - .5) * cam.shake); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    c.drawImage(map, 0, 0);
    for (const q of sim.prints) { c.globalAlpha = Math.max(0, 1 - (sim.t - q.t) / 14) * .85; c.fillStyle = '#07040f'; c.beginPath(); c.ellipse(q.x, q.y, 6, 4, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;

    const near = q => !p.alive || meeting || sim.sees(p, q), list = [];
    const inView = (x, y, m = 140) => Math.abs(x - cam.x) < W / cam.z / 2 + m && Math.abs(y - cam.y) < H / cam.z / 2 + m;
    const o = { draft: sim.sab?.type === 'draft', boiler: sim.sab?.type === 'boiler', progress: sim.progress };
    for (const q of G.props) if (inView((q.x + q.w / 2) * T, (q.y + q.h / 2) * T)) list.push([(q.y + q.h) * T - 4, () => A.prop(c, q, t, o)]);
    for (const b of sim.bodies) if (near(b)) list.push([b.y - 2, () => { A.lamp(c, b.id, b.x, b.y, { dead: true, t }); for (let i = 0; i < 3; i++) { const s = (t * .5 + i / 3) % 1; c.fillStyle = `rgba(150,140,190,${.45 * (1 - s)})`; c.beginPath(); c.arc(b.x + 22 + Math.sin(t * 2 + i * 2) * 6, b.y - 14 - s * 46, 4 + s * 9, 0, TAU); c.fill(); } }]);
    for (const a of sim.actors) {
      if (!inView(a.x, a.y) || (!a.alive && (p.alive || a.capped && !a.isPlayer)) || (!a.isPlayer && !near(a))) continue;
      list.push([a.y, () => {
        A.lamp(c, a.id, a.x, a.y, { t: t + a.id * .7, dir: a.dir, moving: a.moving, ghost: !a.alive });
        if (a.soot > 0 && a.alive) { c.fillStyle = 'rgba(8,4,18,.55)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(a.x + Math.sin(t * 5 + i * 2) * 14, a.y - 12 - (t * 30 + i * 14) % 44, 5, 0, TAU); c.fill(); } }
        const mate = p.evil && a.evil && !a.isPlayer, truth = p.known[a.id];
        if (!a.isPlayer) label(a.x, a.y - 78, a.k.n, truth === true || mate ? '#c79bff' : truth === false ? '#9dffb8' : '#fff5e2');
        if (a.busy && !a.isPlayer) for (let i = 0; i < 3; i++) A.shape(c, '#ffd06b', A.circ(a.x - 10 + i * 10, a.y - 100 - Math.max(0, Math.sin(t * 6 - i)) * 5, 2.5), 0);
      }]);
    }
    list.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    if (p.alive && !meeting) { c.restore(); drawFog(sim, p); c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }

    const mark = (s, col) => { const y = s.top - 34 + Math.sin(t * 4) * 5; A.glow(c, s.x, y, 38, col, .7); A.shape(c, col, A.poly([s.x - 11, y - 8], [s.x + 11, y - 8], [s.x, y + 9])); };
    if (!meeting) {
      if (!p.evil) for (const q of p.tasks) if (!q.done) mark(G.stations[q.st], '#ffd06b');
      if (sim.sab && p.alive) mark(G.fixes[sim.sab.type], '#ff5a4a');
      if (p.evil && p.alive) for (const m of G.mirrors) if (G.dist(m, p) < 330) mark(m, '#b48cff');
    }
    if (G.guide && !meeting && G.dist(p, G.guide.to) > 130) {
      const g = G.guide, aim = p.alive ? g.path?.[Math.min(3, g.path.length - 1)] || g.to : g.to, a = Math.atan2(aim.y - p.y, aim.x - p.x), d = 74 + Math.sin(t * 5) * 5;
      c.save(); c.translate(p.x, p.y - 25); c.rotate(a); A.glow(c, d, 0, 44, g.col, .7); A.shape(c, g.col, A.poly([d - 10, -13], [d + 15, 0], [d - 10, 13], [d - 4, 0])); c.restore();
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i]; e.t += dt; const q = e.t / e.d;
      if (q >= 1) { fx.splice(i, 1); continue; }
      c.globalAlpha = 1 - q;
      if (e.type === 'ring') { c.strokeStyle = e.col; c.lineWidth = 7 * (1 - q); c.beginPath(); c.arc(e.x, e.y - 30, q * e.r, 0, TAU); c.stroke(); }
      if (e.type === 'mist') { c.globalAlpha = Math.sin(q * Math.PI); A.mist(c, e.x, e.y, 1.15 + q * .3, t); }
      if (e.type === 'truth') { c.globalAlpha = Math.min(1, 3 * (1 - q)); const b = e.b; if (b.evil) A.mist(c, b.x, b.y - 72, .9, t); else { A.glow(c, b.x, b.y - 40, 130, '#fff0a0', .7); label(b.x, b.y - 98, 'Честный свет', '#fff0a0'); } }
      c.globalAlpha = 1;
    }
    c.restore();
    if (o.boiler && !meeting) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(1, `rgba(255,40,30,${.25 + Math.sin(t * 6) * .15})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  };

  /* Обложка: маяк, луч и море. dark = маяк погас */
  G.renderTitle = (t, dark) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a2a'); g.addColorStop(.6, '#33235f'); g.addColorStop(1, '#6a3a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,214,${.25 + Math.sin(t * 1.5 + i) * .2})`; c.fillRect((i * 173.3) % W, (i * 97.7) % (H * .6), 2.5, 2.5); }
    const s = Math.max(.62, Math.min(1.25, H / 760)), x = W > 860 || W > H * 1.4 ? W * .76 : W * .5, y = H * .8;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
    if (!dark) { c.save(); c.globalCompositeOperation = 'lighter'; const a = Math.sin(t * .32); for (const d of [0, Math.PI]) { c.save(); c.translate(0, -432); c.rotate(a * .35 + d); const b = c.createLinearGradient(0, 0, 1100, 0); b.addColorStop(0, 'rgba(255,205,110,.6)'); b.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(0, -14); c.lineTo(1100, -150); c.lineTo(1100, 150); c.lineTo(0, 14); c.fill(); c.restore(); } c.restore(); }
    A.shape(c, '#231a48', A.poly([-300, 190], [-215, 10], [-130, -22], [-60, 6], [70, -12], [170, 26], [290, 190]), 5);
    const L = v => -68 + v * 22; for (let i = 0; i < 6; i++) A.shape(c, i % 2 ? '#e0567f' : '#f4e3c8', A.poly([L(i / 6), -i * 62], [-L(i / 6), -i * 62], [-L((i + 1) / 6), -(i + 1) * 62], [L((i + 1) / 6), -(i + 1) * 62]), 5);
    for (const [wx, wy] of [[-8, -80], [12, -200], [-6, -310]]) { A.shape(c, dark ? '#2a2150' : '#ffd06b', A.rr(wx - 12, wy - 18, 24, 36, 12), 4); if (!dark) A.glow(c, wx, wy, 46, '#ffb63d', .6); }
    A.shape(c, '#3b2f63', A.rr(-68, -392, 136, 20, 5), 5); A.shape(c, dark ? '#1d1540' : '#ffe9a6', A.rr(-38, -466, 76, 76, 5), 5); if (!dark) { A.glow(c, 0, -430, 210, '#ffc85a', .9); A.flame(c, 0, -400, 2.2, t); } else for (const ex of [-13, 13]) A.shape(c, '#e4ccff', A.ell(ex, -430, 7, 10 * (t % 4 < .15 ? .1 : 1)), 0);
    for (const q of [-38, 0, 38]) A.line(c, A.INK, 5, [q, -466], [q, -390]); A.shape(c, '#e0567f', A.poly([-54, -464], [0, -522], [54, -464]), 5); A.shape(c, '#ffd06b', A.circ(0, -526, 8), 4);
    if (!dark) G.kinds.forEach((_, i) => A.lamp(c, i, -182 + i * 52 + (i > 3 ? 8 : 0), 20 + Math.abs(i - 3.5) * 9, { t: t + i, dir: i > 3 ? -1 : 1, s: 1.08 }));
    c.restore();
    for (let k = 0; k < 4; k++) { c.fillStyle = ['#2c2560', '#231e54', '#1a1745', '#120f34'][k]; c.beginPath(); c.moveTo(0, H); for (let q = 0; q <= W + 20; q += 20) c.lineTo(q, H * (.86 + k * .037) + Math.sin(q / (70 + k * 20) + t * (.6 + k * .2) + k * 2) * 9); c.lineTo(W, H); c.fill(); }
  };

  G.drawMini = (m, sim) => {
    const x = m.getContext('2d'), k = m.width / (G.W * T), p = sim.player;
    x.clearRect(0, 0, m.width, m.height); x.save(); x.scale(k, k);
    for (const [a, b, w, h] of [...G.halls, ...G.rooms.map(r => r.r)]) A.shape(x, '#5b4c8e', A.rr(a * T, b * T, w * T, h * T, 12), 12);
    for (const [a, b, w, h] of G.halls) { x.fillStyle = '#5b4c8e'; x.fillRect(a * T - (w > h ? 9 : -6), b * T - (h > w ? 9 : -6), w * T + (w > h ? 18 : -12), h * T + (h > w ? 18 : -12)); }
    x.font = '54px Dela'; x.textAlign = 'center'; x.fillStyle = '#fff0d6'; for (const { r, name } of G.rooms) { const s = name.split(' '); s.forEach((w, i) => x.fillText(w, (r[0] + r[2] / 2) * T, (r[1] + r[3] / 2) * T + 20 + (i - (s.length - 1) / 2) * 58)); }
    if (!p.evil) for (const q of p.tasks) if (!q.done) A.shape(x, '#ffd06b', A.circ(G.stations[q.st].x, G.stations[q.st].y, 26), 8);
    if (p.evil) for (const q of G.mirrors) A.shape(x, '#b48cff', A.ell(q.x, q.y, 16, 26), 8);
    if (sim.sab) A.shape(x, '#ff5a4a', A.circ(G.fixes[sim.sab.type].x, G.fixes[sim.sab.type].y, 38), 8);
    A.shape(x, '#fff', A.circ(p.x, p.y, 32), 10); A.shape(x, p.k.col, A.circ(p.x, p.y, 20), 0);
    x.restore();
  };
})();
