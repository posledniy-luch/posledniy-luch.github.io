G.kinds = [
  { id: 'candle', n: 'Воскович', a: 'Восковича', g: 'Восковича', i: 'Восковичем', col: '#ffd98a', bio: 'Свеча. Тает от комплиментов.', quip: 'У меня аж воск по спине потёк.' },
  { id: 'bulb', n: 'Ильинична', a: 'Ильиничну', g: 'Ильиничны', i: 'Ильиничной', f: 1, col: '#fff2a8', bio: 'Лампочка. Помнит все ваши долги.', quip: 'Я на сорок ватт умнее вас всех, деточки.' },
  { id: 'kero', n: 'Дед Керосин', a: 'Деда Керосина', g: 'Деда Керосина', i: 'Дедом Керосином', col: '#ff9d4d', bio: 'Керосинка. В его время Мгла была гуще.', quip: 'В наше время Мгла хотя бы здоровалась.' },
  { id: 'floor', n: 'Мадам Торшер', a: 'Мадам Торшер', g: 'Мадам Торшер', i: 'Мадам Торшер', f: 1, col: '#ff8fb0', bio: 'Торшер. Драма, бахрома, мигрень.', quip: 'Какой кошмар. И это без антракта!' },
  { id: 'disco', n: 'Диско-Стас', a: 'Диско-Стаса', g: 'Диско-Стаса', i: 'Диско-Стасом', col: '#8fe9ff', bio: 'Диско-шар. Вечеринка не окончена.', quip: 'Народ, вайб испорчен окончательно.' },
  { id: 'torch', n: 'Капрал Луч', a: 'Капрала Луча', g: 'Капрала Луча', i: 'Капралом Лучом', col: '#c8ff9a', bio: 'Фонарик. Две батарейки и устав.', quip: 'Отставить панику! Паниковать по команде.' },
  { id: 'pump', n: 'Тыковка', a: 'Тыковку', g: 'Тыковки', i: 'Тыковкой', f: 1, col: '#ffb02e', bio: 'Тыква-фонарь. Улыбается всегда. Всегда.', quip: 'Хи-хи. Ой, простите, это лицо такое.' },
  { id: 'lava', n: 'Лёва Лава', a: 'Лёву Лаву', g: 'Лёвы Лавы', i: 'Лёвой Лавой', col: '#d79bff', bio: 'Лава-лампа. Думает медленно, но красиво.', quip: 'Всё течёт… и кто-то вытек.' },
];

/* Характер бота: bar — порог для голоса, push — сила обвинений, hear — доверие к чужим словам,
   mem — сколько секунд помнит встречу, slip — шанс перепутать комнату, pace — темп, order — очередь речи */
const MIND = { bar: .6, push: 1, hear: 1, mem: 5, slip: 0, pace: 1, order: 0, keep: .75, buddy: 0 };
const MINDS = {
  candle: [{ bar: .7, push: .75, buddy: .4, soft: true }, 'Осторожный: держится компании и редко обвиняет.',
    { claim: 'Я тихонечко стоял {at}. Честное восковое.', deny: 'Я?! Да я сейчас растаю от обиды!', yes: 'Боюсь признать, но {n} и мне не по душе.', no: 'Может, не будем ссориться?' }],
  bulb: [{ mem: 11 }, 'Памятливая: помнит встречи дольше всех и ловит на лжи.',
    { claim: 'Записывайте: я была {at}.', deny: 'Деточка, я всё помню. И это тоже запомню.', yes: 'Сходится. {n} и у меня на заметке.', no: 'Не сходится. Я бы запомнила.' }],
  kero: [{ hear: .5, keep: .95 }, 'Упрямый: чужим словам верит вполовину, подозрений не забывает.',
    { claim: 'Где был, где был… {At} был!', deny: 'Я маяк зажигал, когда ты ещё спичкой был!', yes: 'Вот! И я говорю: {n} коптит!', no: 'Болтовня. Своим глазам верю, чужим нет.' }],
  floor: [{ bar: .55, push: 1.25 }, 'Драматичная: обвиняет громко и голосует легко.',
    { claim: 'Я блистала {at}. Одна! Без публики!', deny: 'Меня?! Обвинить?! Бахрому мне подержите!', yes: 'Я так и знала! {n}! Занавес!', no: 'Какая слабая сцена. Не верю.' }],
  disco: [{ herd: true }, 'Компанейский: голосует вместе с толпой.',
    { claim: 'Крутился {at}, всё ровно.', deny: 'Э, народ, не надо гасить вечеринку!', yes: 'Я со всеми. {n}, без обид.', no: 'Не-не, вайб не тот.' }],
  torch: [{ order: -1, push: 1.1, duty: true }, 'Командир: говорит первым и бежит на каждую аварию.',
    { claim: 'Докладываю: нёс вахту {at}!', deny: 'Отставить клевету! У меня устав!', yes: 'Подтверждаю. {n} под подозрением!', no: 'Доказательства где, боец?' }],
  pump: [{ slip: .1 }, 'Рассеянная: искренне путает комнаты.',
    { claim: 'Я была {at}! Или это вчера?.. Нет, там!', deny: 'Хи-хи, нет! Я просто так улыбаюсь!', yes: 'Ой, а {n} правда жутковато светит.', no: 'Ой, я запуталась. А кто кого?' }],
  lava: [{ bar: .66, pace: 1.3, order: 1 }, 'Неторопливый: говорит последним, но зря не обвиняет.',
    { claim: 'Я… плавно… был {at}.', deny: 'Это… было… обидно.', yes: 'Я долго думал. Да, {n}.', no: 'Не торопитесь. Не всплыло ещё.' }],
};
for (const k of G.kinds) { const [mind, trait, lines] = MINDS[k.id]; Object.assign(k, { mind: { ...MIND, ...mind }, trait, lines }); }

/* Уровни описаны со стороны Хранителя. Если игрок сам Мгла, лёгкий и сложный меняются местами */
G.levels = {
  easy: { evil: 1, killCool: 18, first: 20, tasks: 6 },
  mid: { evil: 2, killCool: 88, first: 44, tasks: 5 },
  hard: { evil: 2, killCool: 58, first: 26, tasks: 6 },
};

G.Sim = class {
  constructor({ player = 0, role = 'random', level = 'easy', frozen = false, tune = {}, rnd = Math.random, on = () => {} } = {}) {
    const isEvil = player >= 0 && (role === 'evil' || (role === 'random' && rnd() < .25));
    const { evil, killCool, first, tasks } = { ...G.levels[isEvil ? { easy: 'hard', mid: 'mid', hard: 'easy' }[level] : level], ...tune };
    Object.assign(this, { frozen, rnd, on, t: 0, phase: 'play', bodies: [], prints: [], sab: null, sabCool: 25, aiSab: 40, meeting: null, winner: null, progress: 0, memT: 0, killCool });
    const order = this.shuffle([...G.kinds.keys()].filter(i => i !== player));
    const bad = new Set(order.slice(0, evil - (isEvil ? 1 : 0)));
    if (isEvil) bad.add(player);
    this.actors = G.kinds.map((k, id) => ({
      id, k, isPlayer: id === player, evil: bad.has(id), alive: true, x: 0, y: 0, dir: 1, moving: false, speed: id === player ? 175 : 138,
      tasks: this.shuffle([...G.stations.keys()]).slice(0, tasks).map(st => ({ st, done: false })),
      path: [], goal: null, wait: 0, cool: (id === player ? Math.min(20, first) : first) + rnd() * 6, soot: 0, printT: 0, think: rnd() * .3, react: 0, lane: rnd() * 14 - 7, kills: 0,
      sus: G.kinds.map(() => rnd() * .12), seen: G.kinds.map(() => []), facts: [], bell: 1, flash: 0, known: {}, sootSeen: {},
    }));
    this.player = this.actors[player] || null;
    this.gather();
  }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  pick(a) { return a[this.rnd() * a.length | 0]; }
  get living() { return this.actors.filter(a => a.alive); }
  gather() {
    this.actors.forEach((a, i) => {
      const an = i / 8 * Math.PI * 2;
      Object.assign(a, { x: G.bell.x + Math.cos(an) * 122, y: G.bell.y + Math.sin(an) * 122, path: [], goal: null, busy: false, wait: this.rnd() * 2, soot: 0, react: 0, moving: false });
    });
  }
  vision(a) { return !a.alive ? 900 : a.evil ? 370 : (this.sab?.type === 'draft' ? 135 : a.isPlayer ? 340 : 290); }
  sees(a, p) { return G.dist(a, p) < this.vision(a) && G.los(a, p); }

  step(dt) {
    if (this.phase === 'meeting') return this.stepMeeting(dt);
    if (this.phase !== 'play') return;
    this.t += dt;
    if (this.frozen) { this.prints.forEach(p => { p.t = this.t; }); return this.remember(); }
    this.prints = this.prints.filter(p => this.t - p.t < 14);
    this.sabCool -= dt;
    if (this.sab?.type === 'boiler' && (this.sab.left -= dt) <= 0) return this.finish('evil', 'boiler');
    if (!this.player?.evil && (this.aiSab -= dt) <= 0 && !this.sab && this.actors.some(a => a.evil && a.alive)) {
      this.aiSab = 50 + this.rnd() * 30;
      this.sabotage(this.pick(['draft', 'boiler']));
    }
    for (const a of this.actors) {
      a.cool -= dt;
      if (a.soot > 0) {
        a.soot -= dt; a.printT -= dt;
        if (a.printT <= 0 && a.moving) { a.printT = .16; a.side = -(a.side || 1); this.prints.push({ x: a.x + a.side * 5, y: a.y, t: this.t }); }
      }
      if (!a.isPlayer) this.bot(a, dt);
      if (this.phase !== 'play') return;
    }
    if ((this.memT -= dt) <= 0) { this.memT = .4; this.remember(); }
  }

  remember() {
    for (const a of this.living) for (const b of this.living) {
      if (a === b || !this.sees(a, b)) continue;
      const room = G.roomAt(b), log = a.seen[b.id], last = log[log.length - 1];
      if (last && last.room === room && this.t - last.t1 < 5) last.t1 = this.t;
      else { log.push({ room, t0: this.t, t1: this.t }); if (log.length > 12) log.shift(); }
      if (b.soot > 0 && !a.evil && a.sootSeen[b.id] !== b.kills) {
        a.sootSeen[b.id] = b.kills;
        a.facts.push({ type: 'soot', who: b.id });
        a.sus[b.id] += .35;
      }
    }
  }

  move(a, dx, dy, dt) {
    const l = Math.hypot(dx, dy);
    a.moving = l > .1;
    if (!a.moving) return;
    if (Math.abs(dx) > .1) a.dir = Math.sign(dx);
    const s = a.speed * dt / Math.max(1, l), nx = a.x + dx * s, ny = a.y + dy * s;
    if (!a.alive) { a.x = Math.min(G.W * G.T - 60, Math.max(60, nx)); a.y = Math.min(G.H * G.T - 60, Math.max(60, ny)); return; }
    if (!G.blocked(nx, a.y)) a.x = nx;
    if (!G.blocked(a.x, ny)) a.y = ny;
  }

  go(a, p, extra) { a.goal = { ...p, ...extra }; a.path = G.path(a, p); a.wait = 0; a.busy = false; }
  follow(a, dt) {
    const p = a.path[0];
    if (!p) { a.moving = false; return true; }
    const dx = p.x + a.lane - a.x, dy = p.y + a.lane * .6 - a.y, d = Math.hypot(dx, dy), s = a.speed * dt;
    a.moving = true;
    if (Math.abs(dx) > 2) a.dir = Math.sign(dx);
    if (d <= s) { a.x += dx; a.y += dy; a.path.shift(); } else { a.x += dx / d * s; a.y += dy / d * s; }
    return false;
  }

  bot(a, dt) {
    if ((a.think -= dt) <= 0) { a.think = .25; if (a.alive && this.think(a)) return; }
    if (!this.follow(a, dt) || (a.wait -= dt) > 0) return;
    const g = a.goal;
    if (g?.mirror) {
      a.goal = null;
      if (!this.living.some(b => !b.evil && this.sees(b, a))) this.mirror(a);
      return;
    }
    if (g && !g.used) {
      g.used = true;
      a.busy = !!(g.fix || g.task || g.fake);
      a.wait = g.fix ? 2.5 : a.busy ? (9 + this.rnd() * 9) * a.k.mind.pace : .5 + this.rnd() * 2;
      return;
    }
    a.busy = false;
    if (g?.fix && this.sab?.type === g.fix) this.repair(a);
    if (g?.task && !g.task.done) this.finishTask(a, g.task.st);
    if (this.phase !== 'play') return;
    if (this.rnd() < a.k.mind.buddy) {
      const pal = this.pick(this.living.filter(b => b !== a && b.goal && G.dist(a, b) < 700));
      if (pal) return this.go(a, pal.goal, { task: null, fix: null, fake: true, used: false, mirror: null });
    }
    const todo = a.tasks.filter(t => !t.done);
    if (a.evil || !todo.length) return this.go(a, this.pick(G.stations), { fake: a.evil || this.rnd() < .3 });
    const near = todo.sort((p, q) => G.dist(a, G.stations[p.st]) - G.dist(a, G.stations[q.st]));
    const task = near[Math.min(near.length - 1, this.rnd() * 2 | 0)];
    this.go(a, G.stations[task.st], { task });
  }

  think(a) {
    if (!a.evil) {
      const body = this.bodies.find(b => G.dist(a, b) < this.vision(a) * .8 && G.los(a, b));
      if (body) {
        if (!a.react) { a.react = this.t + (.7 + this.rnd() * .8) * a.k.mind.pace; this.go(a, body, {}); }
        else if (this.t > a.react) { this.report(a, body); return true; }
        return;
      }
      if (this.sab && !a.goal?.fix && this.sab.team.includes(a.id)) this.go(a, G.fixes[this.sab.type], { fix: this.sab.type });
      return;
    }
    if (a.cool > 0) return;
    const others = this.living.filter(b => !b.evil);
    const seen = others.filter(b => this.sees(a, b));
    if (seen.length !== 1 || others.some(b => b !== seen[0] && this.sees(b, a))) return;
    const v = seen[0];
    if (G.dist(a, v) < 62) {
      this.kill(a, v);
      if (this.phase !== 'play') return true;
      const m = G.mirrors.filter(m => G.dist(a, m) < 320 && G.los(a, m)).sort((p, q) => G.dist(a, p) - G.dist(a, q))[0];
      if (m) this.go(a, m, { mirror: 1 });
      else this.go(a, this.pick(G.stations.filter(s => G.dist(a, s) > 600)), { fake: true });
    } else if (this.rnd() < .7) this.go(a, v, {});
  }

  near(a, r = 72) {
    return this.living.filter(b => b !== a && G.dist(a, b) < r && G.los(a, b)).sort((p, q) => G.dist(a, p) - G.dist(a, q));
  }

  kill(a, v) {
    if (this.phase !== 'play' || !a.alive || !a.evil || !v.alive || v.evil || a.cool > 0) return false;
    const witnesses = this.living.filter(b => !b.evil && b !== v && (this.sees(b, a) || this.sees(b, v)));
    v.alive = false;
    Object.assign(v, { path: [], goal: null, busy: false });
    this.bodies.push({ id: v.id, x: v.x, y: v.y, room: G.roomAt(v), t: this.t });
    Object.assign(a, { cool: a.isPlayer ? Math.min(30, this.killCool) : this.killCool, soot: 7, kills: a.kills + 1, printT: 0 });
    for (const w of witnesses) this.witness(w, a, 'kill', v.id);
    this.on('kill', { a, v });
    this.check();
    return true;
  }
  witness(w, a, type, victim) { w.sus[a.id] = 2; w.facts.push({ type, who: a.id, victim }); }

  mirror(a) {
    const m = G.mirrors.find(m => G.dist(a, m) < 65);
    if (!m || !a.evil || !a.alive) return false;
    const set = G.mirrors.filter(x => x.group === m.group), to = set[(set.indexOf(m) + 1) % set.length];
    const look = () => this.living.filter(b => !b.evil && this.sees(b, a)).forEach(w => this.witness(w, a, 'mirror'));
    const from = { x: a.x, y: a.y };
    look();
    Object.assign(a, { x: to.x, y: to.y, path: [], soot: Math.min(a.soot, 1) });
    look();
    this.on('mirror', { a, from });
    return true;
  }

  sabotage(type) {
    if (this.sab || this.phase !== 'play') return false;
    const f = G.fixes[type];
    const free = this.living.filter(a => !a.evil && !a.isPlayer).sort((p, q) => G.dist(p, f) - G.dist(q, f)), n = type === 'boiler' ? 3 : 1;
    const team = free.filter((a, i) => i < n || a.k.mind.duty).map(a => a.id);
    this.sab = { type, left: 48, team };
    this.sabCool = 40;
    this.on('sabotage', this.sab);
    return true;
  }
  repair(a) {
    if (!this.sab) return;
    const type = this.sab.type;
    this.sab = null; this.sabCool = 35;
    this.on('repair', { a, type });
  }

  finishTask(a, st) {
    const task = a.tasks.find(t => t.st === st && !t.done);
    if (!task || a.evil) return false;
    task.done = true;
    if (a.isPlayer && a.alive && a.tasks.filter(t => t.done).length === 3) { a.flash = 1; this.on('charged'); }
    const all = this.actors.filter(x => !x.evil).flatMap(x => x.tasks);
    this.progress = all.filter(t => t.done).length / all.length;
    this.on('task', { a });
    if (this.progress >= 1) this.finish('light', 'tasks');
    return true;
  }
  useFlash(a) {
    const b = this.near(a, 130)[0];
    if (!b || !a.flash || !a.alive) return null;
    a.flash = 0; a.known[b.id] = b.evil;
    this.on('flash', { a, b });
    return b;
  }

  check() {
    const bad = this.living.filter(a => a.evil).length;
    if (!bad) this.finish('light', 'cap');
    else if (bad >= this.living.length - bad) this.finish('evil', 'dark');
  }
  finish(side, why) {
    if (this.winner) return;
    Object.assign(this, { winner: side, why, phase: 'over' });
    this.on('over', { side, why });
  }

  ring(a) {
    if (!a.alive || !a.bell || this.phase !== 'play' || this.sab?.type === 'boiler') return false;
    a.bell--;
    this.meet(a, null);
    return true;
  }
  report(a, body) { if (this.phase === 'play' && a.alive) this.meet(a, body); }

  meet(by, body) {
    const rooms = this.actors.map(a => G.roomAt(a));
    this.phase = 'meeting';
    this.sab = null; this.sabCool = 30; this.aiSab = 40 + this.rnd() * 25;
    const m = this.meeting = { by: by.id, body, dead: this.bodies.map(b => b.id), t: 0, dur: 95, chat: [], queue: [], votes: {}, claims: {}, rooms, at: this.t, accused: new Set(), said: {}, recall: {} };
    this.bodies = []; this.prints = [];
    this.actors.forEach(a => { a.cool = Math.max(a.cool, a.isPlayer ? Math.min(20, this.killCool * .6) : this.killCool * .6); });
    this.gather();
    const say = (at, fn) => m.queue.push({ at, fn });
    if (!by.isPlayer) say(1.2, () => this.say(by, body ? `${G.kinds[body.id].n} больше не светит! ${by.k.f ? 'Нашла' : 'Нашёл'} ${G.rooms[body.room]?.at || 'в коридоре'}.` : 'Собрание! У меня подозрения.'));
    const bots = this.shuffle(this.living.filter(a => !a.isPlayer)).sort((a, b) => a.k.mind.order - b.k.mind.order);
    let at = 3.5;
    bots.forEach((a, i) => {
      say(at, () => this.claim(a, this.alibi(a)));
      at += 1.7;
      if (i === 1) { say(at, () => this.say(a, a.k.quip)); at += 1.7; }
    });
    for (const a of bots) { say(at, () => this.testify(a)); at += 2; }
    say(at, () => {
      const p = this.player, a = this.pick(bots);
      if (p?.alive && a && m.claims[p.id] === undefined) this.accuse(a, p, .12, `${p.k.n}, а ты где ${p.k.f ? 'была' : 'был'}? Молчишь?`);
    });
    m.voteFrom = at + 3;
    bots.forEach(a => say(m.voteFrom + (a.k.mind.herd || a.k.mind.order > 0 ? 12 : 2) + this.rnd() * 9, () => this.vote(a, this.choose(a))));
    this.on('meeting', m);
  }

  alibi(a) {
    const m = this.meeting, real = m.rooms[a.id];
    if (!a.evil || !m.body || real !== m.body.room || this.rnd() < .2) return real;
    return this.pick([...G.rooms.keys()].filter(r => r !== real));
  }
  say(a, text, target) { const line = { who: a.id, text, target }; this.meeting.chat.push(line); this.on('chat', line); }
  accuse(a, b, w, text) {
    if (!a.isPlayer && w > 0) w *= a.k.mind.push;
    this.say(a, text, b.id);
    if (w > .15) this.meeting.accused.add(`${a.id}:${b.id}`);
    for (const l of this.living) {
      if (l.isPlayer || l.evil || l === a || l === b || l.sus[b.id] >= 2) continue;
      const trust = Math.max(.1, 1 - l.sus[a.id]) * l.k.mind.hear;
      l.sus[b.id] = Math.max(0, Math.min(1.5, l.sus[b.id] + w * trust * (.75 + this.rnd() * .5)));
    }
  }
  claim(a, room) {
    const m = this.meeting;
    if (!a.alive || m.claims[a.id] !== undefined) return;
    m.claims[a.id] = room;
    const at = G.rooms[room]?.at || 'в коридоре', At = at[0].toUpperCase() + at.slice(1);
    this.say(a, this.pick([a.k.lines.claim.replace('{at}', at).replace('{At}', At), `Я ${a.k.f ? 'была' : 'был'} ${at}.`, `Перед звоном? ${At}.`]));
  }
  lastSeen(a, b) {
    const s = a.seen[b.id].filter(e => e.room >= 0).at(-1);
    if (!s) return;
    const room = this.meeting.recall[`${a.id}:${b.id}`] ??= this.rnd() < a.k.mind.slip ? this.rnd() * G.rooms.length | 0 : s.room;
    return { ...s, room };
  }
  lies(a, b) {
    const m = this.meeting, c = m.claims[b.id], s = this.lastSeen(a, b);
    return c >= 0 && s && s.room !== c && m.at - s.t1 < a.k.mind.mem ? s : null;
  }
  testify(a) {
    const m = this.meeting, others = this.living.filter(b => b !== a), end = a.k.f ? 'а' : '';
    if (a.evil) {
      if (this.rnd() < .45) return this.say(a, this.pick([`Я ничего не видел${end}. Темно же.`, 'Не будем горячиться. Можно и пропустить.', a.k.quip]));
      const prey = others.filter(b => !b.evil).map(b => [this.heat(b) + this.rnd() * .25, b]).sort((p, q) => q[0] - p[0])[0]?.[1];
      if (prey) this.accuse(a, prey, .16, this.pick([`${prey.k.n} как-то странно мерцает. Не находите?`, `А я бы проверил${end} ${prey.k.a}.`, `Я бы ${prey.k.a} под колпак. На всякий случай.`]));
      return;
    }
    const fact = a.facts.filter(f => this.actors[f.who].alive).sort((p, q) => (q.type !== 'soot') - (p.type !== 'soot'))[0];
    if (fact) {
      const b = this.actors[fact.who], saw = a.k.f ? 'видела' : 'видел';
      if (fact.type === 'kill') return this.accuse(a, b, .75, `Я ${saw}! ${b.k.n} погасил${b.k.f ? 'а' : ''} ${G.kinds[fact.victim].a}!`);
      if (fact.type === 'mirror') return this.accuse(a, b, .75, `${b.k.n} ходит сквозь зеркала! Своими глазами ${saw}!`);
      return this.accuse(a, b, .4, `За ${b.k.i} тянулась копоть. Я такое не путаю.`);
    }
    const liar = others.find(b => this.lies(a, b));
    if (liar) {
      a.sus[liar.id] += .45;
      return this.accuse(a, liar, .4, `Враньё! Перед самым звоном ${liar.k.n} ${liar.k.f ? 'была' : 'был'} ${G.rooms[this.lies(a, liar).room].at}.`);
    }
    if (m.body?.room >= 0) {
      const near = others.find(b => { const s = this.lastSeen(a, b); return s && s.room === m.body.room && s.t1 > m.body.t - 6 && b.id !== m.by; });
      if (near) { a.sus[near.id] += .14; return this.accuse(a, near, .13, `${near.k.n} крутил${near.k.f ? 'ась' : 'ся'} ${G.rooms[m.body.room].at}. Совпадение?`); }
    }
    const pal = others.find(b => a.sus[b.id] < .5 && a.seen[b.id].some(s => s.t1 - s.t0 > 7 && m.at - s.t1 < 6));
    if (pal && (a.k.mind.soft || this.rnd() < .7)) { a.sus[pal.id] *= .6; return this.accuse(a, pal, -.2, `${pal.k.n} ${pal.k.f ? 'была' : 'был'} у меня на виду. Ручаюсь.`); }
    this.say(a, this.pick(['У меня пусто. Никого не видно было.', a.k.quip, `Подозреваю всех. Особенно ${this.pick(others).k.a}.`]));
  }
  heat(b) {
    const l = this.living.filter(a => !a.isPlayer && !a.evil && a !== b);
    return l.length ? l.reduce((s, a) => s + Math.min(1, a.sus[b.id]), 0) / l.length : 0;
  }

  playerSay(type, arg) {
    const p = this.player, m = this.meeting;
    if (!p?.alive || this.phase !== 'meeting') return false;
    const later = (d, fn) => m.queue.push({ at: m.t + d, fn });
    const bots = this.living.filter(a => !a.isPlayer);
    if (type === 'claim') {
      if (m.claims[p.id] !== undefined) return false;
      this.claim(p, arg);
      const w = bots.find(a => !a.evil && this.lies(a, p));
      if (w) later(1.4, () => { w.sus[p.id] += .4; this.accuse(w, p, .35, `Неправда! ${p.k.n}, я тебя ${w.k.f ? 'видела' : 'видел'} ${G.rooms[this.lies(w, p).room].at}!`); });
      return true;
    }
    const b = this.actors[arg];
    if (!b?.alive || b === p || m.said[arg]) return false;
    m.said[arg] = true;
    const [w, text] = {
      suspect: [.28, `Мне не нравится ${b.k.n}.`],
      soot: [.42, `За ${b.k.i} тянулась копоть!`],
      saw: [.62, `Я ${p.k.f ? 'видела' : 'видел'}, как ${b.k.n} гасит лампу!`],
      flash: [.6, `Вспышка показала: у ${b.k.g} нет тени!`],
      trust: [-.3, `${b.k.n} светит честно. Ручаюсь.`],
    }[type];
    this.accuse(p, b, w, text);
    if (w > 0) {
      const end = p.k.f ? 'а' : '';
      later(1.3, () => this.say(b, this.pick([b.k.lines.deny, b.k.lines.deny, `${p.k.n}, а сам${end}-то чист${end}?`])));
      const pal = this.pick(bots.filter(a => a !== b));
      if (pal) later(2.8, () => this.say(pal, (pal.evil ? !b.evil : pal.sus[b.id] > .45) ? pal.k.lines.yes.replace('{n}', b.k.n) : pal.k.lines.no));
    }
    return true;
  }

  choose(a) {
    const c = this.living.filter(b => b !== a);
    if (a.k.mind.herd) {
      const n = {};
      for (const v of Object.values(this.meeting.votes)) if (v >= 0) n[v] = (n[v] || 0) + 1;
      const [id, votes] = Object.entries(n).sort((p, q) => q[1] - p[1])[0] || [];
      if (votes > 1 && +id !== a.id && !(a.evil && this.actors[id].evil)) return +id;
    }
    if (a.evil) {
      const mate = c.find(b => b.evil && !b.isPlayer && this.heat(b) > .8);
      if (mate) return mate.id;
      const top = c.filter(b => !b.evil).map(b => [this.heat(b), b.id]).sort((p, q) => q[0] - p[0])[0];
      return top && top[0] > .3 ? top[1] : -1;
    }
    const top = c.map(b => [a.sus[b.id] + this.rnd() * .1, b.id]).sort((p, q) => q[0] - p[0])[0];
    return top[0] > a.k.mind.bar ? top[1] : -1;
  }
  vote(a, id) {
    const m = this.meeting;
    if (this.phase !== 'meeting' || !a.alive || m.votes[a.id] !== undefined) return false;
    m.votes[a.id] = id;
    this.on('vote', a);
    return true;
  }
  stepMeeting(dt) {
    const m = this.meeting;
    m.t += dt;
    const due = m.queue.filter(q => q.at <= m.t).sort((p, q) => p.at - q.at);
    m.queue = m.queue.filter(q => q.at > m.t);
    due.forEach(q => q.fn());
    if (m.t >= m.dur || this.living.every(a => m.votes[a.id] !== undefined)) this.tally();
  }
  tally() {
    const m = this.meeting, n = {};
    this.living.forEach(a => { m.votes[a.id] ??= -1; n[m.votes[a.id]] = (n[m.votes[a.id]] || 0) + 1; });
    const s = Object.entries(n).sort((p, q) => q[1] - p[1]);
    m.out = s[1]?.[1] === s[0][1] ? -1 : +s[0][0];
    this.phase = 'eject';
    this.on('eject', m);
  }
  endMeeting() {
    if (this.phase !== 'eject') return;
    const m = this.meeting, out = this.actors[m.out];
    if (out) {
      out.alive = false; out.capped = true;
      for (const key of m.accused) {
        const [by, who] = key.split(':').map(Number);
        if (who === out.id) this.living.forEach(l => { if (l.id !== by && l.sus[by] < 2) l.sus[by] = Math.max(0, l.sus[by] + (out.evil ? -.3 : .22)); });
      }
    }
    for (const a of this.actors) {
      a.sus = a.sus.map(s => s >= 2 ? s : s * a.k.mind.keep);
      a.facts = a.facts.filter(f => f.type !== 'soot');
      a.seen = a.seen.map(() => []);
    }
    this.meeting = null;
    this.phase = 'play';
    this.check();
    this.on('resume');
  }
};
