/* Мини-игры на холсте 600×380. Каждая возвращает { hint, draw, down, move, up }; p = { x, y, down } */
(() => {
  const { shape, poly, rr, circ, ell, line, flame, glow, INK } = G.art, TAU = Math.PI * 2, W = 600, H = 380;
  const R = (a, b) => a + Math.random() * (b - a), hit = (p, x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bg = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
  const pips = (c, n, total) => { for (let i = 0; i < total; i++) shape(c, i < n ? '#ffd06b' : '#3a2f66', circ(W / 2 + (i - (total - 1) / 2) * 30, 30, 9)); };

  G.tasks = {
    wax(done) {
      let heat = .15, ok = 0;
      return { hint: 'Держите палец или кнопку мыши, чтобы греть. Удержите стрелку в янтарной зоне.', draw(c, t, dt, p) {
        heat = Math.max(0, Math.min(1, heat + (p.down ? .42 : -.34) * dt));
        const good = heat > .58 && heat < .8;
        ok = Math.max(0, ok + (good ? dt : -dt * .6));
        bg(c, '#4c3454'); shape(c, '#3d4260', rr(60, 270, 330, 80, 8));
        if (p.down) for (let i = 0; i < 5; i++) flame(c, 145 + i * 40, 285, 1.6 + heat, t + i);
        shape(c, '#c77b3c', rr(110, 130, 230, 125, 18), 4); shape(c, '#8a4a30', ell(225, 135, 115, 28), 4); shape(c, '#ffe3a6', ell(225, 139, 100, 21), 2);
        const k = 1 - Math.min(1, ok / 3.5); if (k > .02) for (let i = 0; i < 4; i++) shape(c, '#fff5dc', rr(160 + i * 32, 124 + i % 2 * 8, 26 * k, 18 * k, 4), 2);
        shape(c, '#24163a', rr(470, 50, 44, 290, 20), 4); shape(c, '#ffb63d', rr(474, 108, 36, 64, 4), 0);
        const y = 330 - heat * 270; shape(c, '#ff5a3a', poly([462, y - 12], [484, y], [462, y + 12]));
        shape(c, '#24163a', rr(110, 40, 230, 22, 11)); shape(c, '#ffd06b', rr(110, 40, 230 * Math.min(1, ok / 3.5) + .1, 22, 11), 0);
        if (ok > 3.5) done();
      } };
    },
    books(done) {
      const cols = ['#d9534a', '#ffd06b', '#6fa4d6', '#8fd0c0', '#e0a6ff', '#f0e4cc'], list = mix([0, 1, 2, 3, 4, 5]); if (list.every((v, i) => v === i)) list.reverse();
      let sel = -1;
      return { hint: 'Расставьте книги по росту слева направо. Нажмите на две книги, чтобы поменять их местами.', draw(c) {
        bg(c, '#4a2c3a'); shape(c, '#24163a', rr(50, 40, 500, 280, 6), 5); shape(c, '#8a5648', rr(40, 310, 520, 26, 4), 4);
        list.forEach((v, i) => { const h = 100 + v * 26, x = 78 + i * 76, y = 310 - h - (sel === i ? 14 : 0); shape(c, cols[v], rr(x, y, 62, h, 4), sel === i ? 6 : 4); line(c, INK, 3, [x + 4, y + 18], [x + 58, y + 18]); line(c, INK, 3, [x + 4, y + h - 18], [x + 58, y + h - 18]); shape(c, '#fff5dc', circ(x + 31, y + h / 2, 9), 2); });
      }, down(p) {
        const i = Math.floor((p.x - 71) / 76); if (i < 0 || i > 5) return;
        if (sel < 0) { sel = i; return; }
        [list[sel], list[i]] = [list[i], list[sel]]; sel = -1; if (list.every((v, j) => v === j)) done();
      } };
    },
    flies(done) {
      const f = Array.from({ length: 6 }, () => ({ x: R(60, 380), y: R(60, 320), a: R(0, 6), got: false }));
      return { hint: 'Поймайте шесть светлячков: нажимайте на них.', draw(c, t, dt) {
        bg(c, '#1d4048'); for (let i = 0; i < 14; i++) line(c, '#2f7a5c', 7, [i * 46, 380], [i * 46 + Math.sin(t + i) * 12, 300 - i % 3 * 26]);
        shape(c, 'rgba(160,240,220,.3)', rr(470, 130, 100, 190, 26), 4); shape(c, '#c99a6a', rr(480, 108, 80, 24, 5), 4);
        f.forEach((b, i) => { if (b.got) { b.x = 520 + Math.sin(t * 2 + i * 2) * 30; b.y = 235 + Math.cos(t * 1.5 + i) * 60; } else { b.a += R(-5, 5) * dt; b.x += Math.cos(b.a) * 105 * dt; b.y += Math.sin(b.a) * 105 * dt; if (b.x < 30 || b.x > 440) { b.a = Math.PI - b.a; b.x = Math.max(30, Math.min(440, b.x)); } if (b.y < 30 || b.y > 350) { b.a = -b.a; b.y = Math.max(30, Math.min(350, b.y)); } } glow(c, b.x, b.y, 40, '#d8ff7a', .9); shape(c, '#f4ffb0', ell(b.x, b.y, 7, 5), 2); });
      }, down(p) { const b = f.find(b => !b.got && hit(p, b.x, b.y, 32)); if (b) { b.got = true; G.sfx?.('tick'); if (f.every(b => b.got)) done(); } } };
    },
    clock(done) {
      let n = 0, ph = 0, bad = 0; const angle = () => Math.sin(ph) * 1.05;
      return { hint: 'Нажмите, когда маятник проходит через янтарный сектор. Три раза.', draw(c, t, dt) {
        ph += dt * (2 + n * .55); bad = Math.max(0, bad - dt); bg(c, bad ? '#6a2f4a' : '#4a3f74');
        shape(c, '#7a4a3c', rr(170, -20, 260, 420, 10), 5); shape(c, '#24163a', rr(192, 50, 216, 310, 8), 4);
        c.beginPath(); c.moveTo(300, 60); c.arc(300, 60, 262, Math.PI / 2 - .17, Math.PI / 2 + .17); c.closePath(); c.fillStyle = 'rgba(255,182,61,.55)'; c.fill();
        const a = angle(), x = 300 + Math.sin(a) * 235, y = 60 + Math.cos(a) * 235; line(c, '#ffd06b', 7, [300, 60], [x, y]); shape(c, '#ffd06b', circ(x, y, 27), 4); shape(c, '#fff1b0', circ(x - 7, y - 7, 7), 0); pips(c, n, 3);
      }, down() { if (Math.abs(angle()) < .23) { n++; G.sfx?.('tick'); if (n === 3) done(); } else { bad = .3; n = Math.max(0, n - 1); } } };
    },
    glass(done) {
      const spots = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) spots.push({ x: 75 + i * 45 + R(-10, 10), y: 50 + j * 46 + R(-10, 10), r: R(26, 38), a: 1 }); let last = null;
      return { hint: 'Зажмите и водите тряпкой, пока стекло не станет чистым.', draw(c, t, dt, p) {
        bg(c, '#16224a'); for (let i = 0; i < 30; i++) shape(c, '#e8ecff', circ((i * 97) % W, (i * 61) % 250, i % 3 + 1), 0); shape(c, '#f6e3c0', circ(460, 90, 38), 0);
        c.fillStyle = '#26396e'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, 270 + k * 32 + Math.sin(x / 40 + t + k) * 9); c.lineTo(W, H); c.fill(); }
        for (const s of spots) if (s.a > 0) { c.globalAlpha = s.a * .8; shape(c, '#7d7088', circ(s.x, s.y, s.r), 0); } c.globalAlpha = 1;
        shape(c, null, rr(12, 12, W - 24, H - 24, 14), 24); c.strokeStyle = '#c99a4a'; c.lineWidth = 16; c.stroke();
        if (p.x) shape(c, '#e0567f', rr(p.x - 34, p.y - 24, 68, 48, 14), 4);
      }, move(p) { if (!p.down) return; for (const s of spots) if (s.a > 0 && hit(p, s.x, s.y, 52)) s.a = Math.max(0, s.a - .3); if (!last && spots.filter(s => s.a <= 0).length > spots.length * .94) { last = 1; done(); } } };
    },
    shade(done) {
      const forms = [c => poly([-26, -34], [26, -34], [46, 34], [-46, 34])(c), c => { c.arc(0, 30, 46, Math.PI, 0); c.closePath(); }, c => c.roundRect(-34, -38, 68, 76, 6), c => poly([0, -46], [46, 36], [-46, 36])(c), c => c.ellipse(0, 0, 48, 34, 0, 0, TAU), c => poly([-46, -30], [46, -30], [20, 36], [-20, 36])(c)];
      const cols = ['#e0567f', '#ffd06b', '#8fd0c0', '#d79bff', '#ff9d4d', '#6fa4d6']; let n = 0, opt, goal, bad = 0; const next = () => { opt = mix([0, 1, 2, 3, 4, 5]).slice(0, 4); goal = opt[Math.random() * 4 | 0]; }; next();
      return { hint: 'Какой абажур отбрасывает эту тень? Три раза подряд.', draw(c, t, dt) {
        bad = Math.max(0, bad - dt); bg(c, bad ? '#6a2f4a' : '#7f425f'); shape(c, '#f4dcae', circ(300, 148, 92), 4); c.save(); c.translate(300, 148); c.rotate(Math.sin(t) * .12); c.scale(1.25, 1.25); shape(c, '#2a1840', forms[goal], 0); c.restore();
        opt.forEach((f, i) => { const x = 90 + i * 140; shape(c, '#5a2c48', rr(x - 60, 254, 120, 112, 12), 3); c.save(); c.translate(x, 310); shape(c, cols[f], forms[f], 4); c.restore(); }); pips(c, n, 3);
      }, down(p) { if (p.y < 250) return; const f = opt[Math.floor((p.x - 20) / 140)]; if (f === undefined) return; if (f === goal) { n++; G.sfx?.('tick'); if (n === 3) return done(); } else { n = 0; bad = .3; } next(); } };
    },
    coal(done) {
      let n = 0, held = null; const cs = Array.from({ length: 5 }, (_, i) => ({ x: 80 + i % 3 * 62, y: 270 + (i > 2 ? 52 : 0), in: false }));
      return { hint: 'Перетащите пять углей в топку.', draw(c, t, dt, p) {
        bg(c, '#523338'); shape(c, '#6a4654', rr(330, 20, 250, 345, 12), 5); shape(c, '#1d1020', c => { c.moveTo(365, 330); c.lineTo(365, 170); c.arc(455, 170, 90, Math.PI, 0); c.lineTo(545, 330); c.closePath(); }, 5);
        glow(c, 455, 270, 150, '#ff7a2a', .3 + n * .13); for (let i = 0; i < 5; i++) flame(c, 385 + i * 35, 325, 1.4 + n * .55 + i % 2 * .5, t + i);
        if (held) { held.x = p.x; held.y = p.y; } for (const k of cs) if (!k.in) { shape(c, '#2c2540', poly([k.x - 28, k.y + 14], [k.x - 18, k.y - 18], [k.x + 10, k.y - 24], [k.x + 28, k.y], [k.x + 14, k.y + 24]), 4); line(c, '#6a5f88', 4, [k.x - 10, k.y - 10], [k.x + 6, k.y - 14]); }
      }, down(p) { held = cs.find(k => !k.in && hit(p, k.x, k.y, 38)) || null; }, up() { if (held && held.x > 350 && held.y > 90) { held.in = true; n++; G.sfx?.('tick'); if (n === 5) done(); } held = null; } };
    },
    oil(done) {
      const b = [0, 1, 2].map(i => ({ x: 130 + i * 170, v: 0, goal: R(.5, .85), ok: false })); let cur = null;
      return { hint: 'Зажмите бутыль и отпустите, когда масло дойдёт до метки. Перелили — она опустеет.', draw(c, t, dt, p) {
        bg(c, '#4f4a52'); shape(c, '#7a6a5a', rr(30, 325, 540, 34, 6), 4); if (cur && p.down) { cur.v += dt * .36; if (cur.v > 1) { cur.v = 0; cur = null; } }
        b.forEach((o, i) => { const fill = ['#ffc04a', '#ff8a4a', '#d8e06a'][i]; shape(c, 'rgba(220,240,255,.14)', rr(o.x - 48, 105, 96, 220, 20), 5); if (o.v > .01) shape(c, fill, rr(o.x - 42, 318 - o.v * 205, 84, o.v * 205, 12), 0); shape(c, '#c9d4e8', rr(o.x - 20, 78, 40, 30, 4), 4); const y = 318 - o.goal * 205; line(c, o.ok ? '#8fffb0' : '#ff4a6a', 5, [o.x - 60, y], [o.x + 60, y]); if (cur === o && p.down) line(c, fill, 9, [o.x, 0], [o.x, 318 - o.v * 205]); if (o.ok) line(c, '#8fffb0', 8, [o.x - 18, 210], [o.x - 4, 226], [o.x + 22, 192]); });
      }, down(p) { cur = b.find(o => !o.ok && Math.abs(p.x - o.x) < 62) || null; }, up() { if (!cur) return; if (Math.abs(cur.v - cur.goal) < .055) { cur.ok = true; G.sfx?.('tick'); if (b.every(o => o.ok)) done(); } else if (cur.v > cur.goal) cur.v = 0; cur = null; } };
    },
    knot(done) {
      const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 2], [2, 4]], v = []; let held = null;
      const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), cross = (e, f) => { if (e.some(i => f.includes(i))) return false; const [a, b, c, d] = [...e, ...f].map(i => v[i]); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; };
      const bad = () => E.filter(e => E.some(f => f !== e && cross(e, f)));
      do mix([0, 1, 2, 3, 4, 5]).forEach((p, i) => { v[i] = { x: 300 + Math.cos(p / 6 * TAU) * 190, y: 195 + Math.sin(p / 6 * TAU) * 135 }; }); while (bad().length < 4);
      return { hint: 'Перетаскивайте узлы, пока ни один канат не будет пересекаться.', draw(c, t, dt, p) {
        bg(c, '#4d5a79'); for (let i = 0; i < 8; i++) line(c, '#435070', 3, [0, i * 50], [W, i * 50]); if (held) { held.x = Math.max(30, Math.min(W - 30, p.x)); held.y = Math.max(30, Math.min(H - 30, p.y)); }
        const b = bad(); for (const e of E) { const q = e.map(i => [v[i].x, v[i].y]); line(c, INK, 13, ...q); line(c, b.includes(e) ? '#e8605a' : '#e0c08a', 7, ...q); } for (const k of v) { shape(c, '#c99a4a', circ(k.x, k.y, 20), 4); shape(c, '#ffe3a6', circ(k.x, k.y, 8), 3); }
      }, down(p) { held = v.find(k => hit(p, k.x, k.y, 34)) || null; }, up() { if (held && !bad().length) done(); held = null; } };
    },
    morse(done) {
      const code = Array.from({ length: 5 }, () => Math.random() < .5 ? 0 : 1); code[0] = 0; code[3] = 1; let n = 0, from = 0, now = 0, bad = 0;
      return { hint: 'Повторите код: точка — короткое нажатие, тире — длинное.', draw(c, t, dt, p) {
        now = t; bad = Math.max(0, bad - dt); bg(c, bad ? '#6a2f4a' : '#1c2850'); const on = from && p.down;
        code.forEach((d, i) => { const w = d ? 76 : 28; shape(c, i < n ? '#ffd06b' : '#465488', rr(90 + i * 90 + (76 - w) / 2, 34, w, 28, 14), 4); });
        if (on) { glow(c, 300, 220, 270, '#ffd86a', .8); c.fillStyle = 'rgba(255,230,150,.25)'; c.beginPath(); poly([300, 200], [600, 100], [600, 330])(c); c.fill(); }
        shape(c, '#c99a4a', rr(215, 120, 170, 200, 18), 5); shape(c, on ? '#fff0a0' : '#5a4a70', circ(300, 215, 62), 5); for (let i = 0; i < 3; i++) line(c, INK, 4, [245, 190 + i * 25], [355, 190 + i * 25]);
        if (on) shape(c, now - from > .28 ? '#ffd06b' : '#8fe9ff', rr(215, 340, Math.min(170, (now - from) * 340) + 1, 16, 8), 3);
      }, down() { from = now; }, up() { if (!from) return; const d = now - from > .28 ? 1 : 0; from = 0; if (d === code[n]) { n++; G.sfx?.('tick'); if (n === 5) done(); } else { n = 0; bad = .3; } } };
    },
    draft(done) {
      const s = Array.from({ length: 5 }, (_, i) => ({ x: 70 + i * 115, n: 2 }));
      return { hint: 'Сквозняк! Захлопните все ставни: по два нажатия на каждую.', draw(c, t) {
        bg(c, '#2a5054'); s.forEach((o, i) => { shape(c, '#16224a', rr(o.x - 45, 60, 90, 250, 6), 5); if (o.n) for (let k = 0; k < 4; k++) { const p = (t * 1.5 + k / 4 + i * .3) % 1; line(c, `rgba(210,225,255,${1 - p})`, 5, [o.x - 20 + k * 12, 80 + p * 200], [o.x - 14 + k * 12, 120 + p * 200]); } const w = o.n ? 90 - o.n * 26 + Math.sin(t * 9 + i) * 9 : 90; shape(c, '#4f9a94', rr(o.x - 45, 60, w, 250, 4), 4); for (let k = 0; k < 7; k++) line(c, INK, 3, [o.x - 38, 85 + k * 33], [o.x - 52 + w, 85 + k * 33]); });
      }, down(p) { const o = s.find(o => o.n && Math.abs(p.x - o.x) < 55); if (o) { o.n--; G.sfx?.('tick'); if (s.every(o => !o.n)) done(); } } };
    },
    boiler(done) {
      let a = 0, sum = 0, last = null; const need = TAU * 2.5;
      return { hint: 'Котёл перегрет! Зажмите вентиль и крутите его по часовой стрелке.', draw(c, t) {
        const k = 1 - sum / need; bg(c, '#4a2428'); c.save(); c.translate(Math.sin(t * 60) * 4 * k, 0); shape(c, '#7e4038', rr(60, 20, 480, 340, 60), 6); glow(c, 300, 190, 280, '#ff3a2a', k * .7);
        shape(c, '#f4ead8', circ(140, 90, 42), 4); const q = -2.6 + k * 2.4; line(c, '#d02a2a', 6, [140, 90], [140 + Math.cos(q) * 30, 90 + Math.sin(q) * 30]);
        c.translate(330, 200); c.rotate(a); for (let i = 0; i < 3; i++) { c.rotate(TAU / 6); line(c, INK, 26, [-105, 0], [105, 0]); line(c, '#e8605a', 17, [-105, 0], [105, 0]); } c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.strokeStyle = INK; c.lineWidth = 32; c.stroke(); c.strokeStyle = '#e8605a'; c.lineWidth = 22; c.stroke(); shape(c, '#ffd06b', circ(0, 0, 24), 5); shape(c, '#fff1b0', circ(0, -112, 9), 3); c.restore();
      }, down(p) { last = Math.atan2(p.y - 200, p.x - 330); }, move(p) { if (!p.down || last === null) return; const n = Math.atan2(p.y - 200, p.x - 330); let d = n - last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; last = n; if (d > 0) { a += d; sum += d; if (sum > need) { last = null; done(); } } }, up() { last = null; } };
    },
  };
})();
