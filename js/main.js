(() => {
  const $ = id => document.getElementById(id), A = G.art;
  const show = (id, v = true) => { $(id).hidden = !v; };
  const load = () => { try { return JSON.parse(localStorage.getItem('luch')) || {}; } catch { return {}; } };
  const cfg = { lamp: 0, role: 'light', level: 'easy', mute: false, trained: false, hints: {}, ...load() };
  const save = () => { try { localStorage.setItem('luch', JSON.stringify(cfg)); } catch { /* хранилище недоступно */ } };

  let mode = 'menu', sim = null, time = 0, last = 0, paused = false, dark = false, stepT = 0, sel = null, ffwd = false, storySeen = false;
  let task = null, ejectAt = 0, revealAt = 0, storyI = 0, toastT = 0, target = {}, lesson = null, guideT = 0;
  const keys = new Set(), stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
  G.game = { get sim() { return sim; }, get mode() { return mode; } };

  const portrait = (kind, size = 128, o = {}) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d'); c.scale(size / 84, size / 84); A.lamp(c, kind, 42, 77, { t: 1, flat: true, ...o }); return cv;
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const toast = text => { $('toast').textContent = text; $('toast').classList.add('on'); toastT = Math.max(3.6, text.length * .07); };
  const hint = (key, text) => { if (cfg.hints[key] || lesson || toastT > 0) return; cfg.hints[key] = true; save(); toast(text); };

  /* ---------- меню ---------- */
  G.kinds.forEach((k, i) => {
    const b = el('button'); b.append(portrait(i)); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', k.n);
    b.onclick = () => { cfg.lamp = i; menuSync(); G.sfx('click'); }; $('lamps').append(b);
  });
  for (const key of ['role', 'level']) for (const b of $(key).children) b.onclick = () => { cfg[key] = b.dataset.v; menuSync(); G.sfx('click'); };
  const menuSync = () => {
    const k = G.kinds[cfg.lamp]; $('lampName').textContent = k.n; $('lampBio').textContent = k.bio; $('lampTrait').textContent = `Как бот. ${k.trait}`;
    $('levelNote').textContent = {
      light: { easy: 'Мгла одна. Есть время разобраться.', mid: 'Мглы две, но они осторожны. Починок меньше.', hard: 'Мглы две, и они голодны.' },
      evil: { easy: 'У вас есть напарник.', mid: 'Есть напарник, но маяк починят быстрее.', hard: 'Вы одни против семерых.' },
      random: { easy: 'Лёгкая партия за любую роль.', mid: 'Равные шансы за любую роль.', hard: 'Трудная партия за любую роль.' },
    }[cfg.role][cfg.level];
    $('learn').classList.toggle('gold', !cfg.trained); $('start').classList.toggle('gold', cfg.trained);
    [...$('lamps').children].forEach((b, i) => b.setAttribute('aria-checked', i === cfg.lamp));
    for (const key of ['role', 'level']) for (const b of $(key).children) { b.classList.toggle('on', b.dataset.v === String(cfg[key])); b.setAttribute('aria-pressed', b.dataset.v === String(cfg[key])); }
    $('sound').textContent = cfg.mute ? 'Звук: выключен' : 'Звук: включён'; G.mute(cfg.mute); save();
  };
  menuSync();

  const STORY = [
    'На краю карты, где кончается даже ночь, стоит маяк «Последний Луч». Люди давно уплыли. А лампы остались и ожили.',
    'Сто лет они держали Большую Линзу зажжённой, чтобы Мгла не вышла на берег. Сегодня Линза погасла.',
    'В вахтенном журнале восемь ламп. И за столом восемь ламп. Только у кого-то из них нет тени.',
  ];
  const storyShow = () => { dark = storyI > 0; $('storyText').textContent = STORY[storyI]; $('next').textContent = storyI === 2 ? 'Начать вахту' : 'Дальше'; if (storyI === 1) G.sfx('lose'); };
  const screens = ['menu', 'story', 'reveal', 'hud', 'task', 'meeting', 'eject', 'over', 'pause', 'mapBox'];
  const only = (...ids) => screens.forEach(s => show(s, ids.includes(s)));
  const toMenu = () => { mode = 'menu'; sim = lesson = G.guide = null; paused = dark = false; task = null; menuSync(); only('menu'); };
  $('start').onclick = () => { G.audioStart(); G.sfx('click'); if (storySeen) return begin(); storyI = 0; mode = 'story'; only('story'); storyShow(); };
  $('learn').onclick = () => { G.audioStart(); G.sfx('click'); learn(); };
  $('coachSkip').onclick = () => { cfg.trained = true; toMenu(); };
  $('next').onclick = () => { G.sfx('click'); if (++storyI > 2) begin(); else storyShow(); };
  $('skip').onclick = () => begin();
  $('help').onclick = $('pauseHelp').onclick = () => show('helpBox');
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => show(b.dataset.close, false); });
  $('again').onclick = () => begin(); $('toMenu').onclick = $('quit').onclick = toMenu;
  $('sound').onclick = () => { cfg.mute = !cfg.mute; menuSync(); };
  const pause = v => { if (mode !== 'play') return; paused = v; keys.clear(); show('pause', v); };
  $('pauseBtn').onclick = () => pause(true); $('resume').onclick = () => pause(false);
  $('mapBtn').onclick = () => toggleMap();
  const toggleMap = () => { if (mode === 'play' && sim.phase === 'play' && !task) show('mapBox', $('mapBox').hidden); };

  /* ---------- партия ---------- */
  function setup(opts) {
    dark = false; task = lesson = G.guide = null; paused = false; toastT = 0; $('toast').classList.remove('on'); G.fx.length = 0; keys.clear();
    sim = new G.Sim({ player: cfg.lamp, on: event, ...opts });
    G.cam.x = sim.player.x; G.cam.y = sim.player.y;
  }
  function learn() {
    setup({ role: 'light', level: 'easy', frozen: true });
    lesson = G.lesson(sim, { touch: matchMedia('(pointer: coarse)').matches, sfx: G.sfx, mapOpen: () => !$('mapBox').hidden });
    mode = 'play'; only('hud'); hudList();
  }
  function coach() {
    if (lesson?.update()) G.sfx('task');
    const talk = sim.phase === 'meeting';
    show('coach', !!lesson && sim.phase === 'play' && !task && $('mapBox').hidden);
    if (lesson) { $('coachN').textContent = lesson.n; $('coachText').textContent = lesson.text; }
    $('mTitle').classList.toggle('coach', !!lesson && talk);
    if (lesson && talk && lesson.text) $('mTitle').textContent = lesson.text;
  }
  function guide(dt) {
    const p = sim.player, to = lesson ? lesson.goal : sim.sab && !p.evil && p.alive ? G.fixes[sim.sab.type] : null;
    if (!to || sim.phase !== 'play') { G.guide = null; return; }
    if ((guideT -= dt) > 0 && G.guide?.to === to) return;
    guideT = .25; G.guide = { to, path: G.path(p, to), col: sim.sab ? '#ff5a4a' : '#ffd06b' };
  }
  function begin() {
    storySeen = true;
    setup({ role: cfg.role, level: cfg.level });
    mode = 'reveal'; revealAt = time; only('reveal');
    const p = sim.player, mate = sim.actors.find(a => a.evil && a !== p);
    $('revealTitle').textContent = p.evil ? 'Вы — Мгла' : 'Вы — Хранитель'; $('revealTitle').style.color = p.evil ? '#b48cff' : '#ffb63d';
    $('revealText').textContent = p.evil ? `Гасите лампы без свидетелей и не наследите копотью.${mate ? ` С вами заодно ${mate.k.n}.` : ''}` : `Почините маяк и найдите, у кого нет тени. ${sim.actors.filter(a => a.evil).length > 1 ? 'Среди вас двое чужих.' : 'Среди вас один чужой.'}`;
    G.sfx(p.evil ? 'lose' : 'task'); hudList();
  }
  const hudList = () => {
    const p = sim.player; $('todo').replaceChildren();
    if (p.evil) $('todo').append(el('div', '', p.alive ? 'Притворяйтесь, что чините. Гасите по одной.' : 'Вас накрыли колпаком. Напарник ещё в деле.'));
    else p.tasks.forEach(t => { const d = el('div', t.done ? 'done' : '', `${G.taskNames[G.stations[t.st].id]}, ${G.rooms[G.stations[t.st].room].name}`); d.dataset.room = G.stations[t.st].room; $('todo').append(d); });
  };
  const ring = (x, y, col, r = 90, d = .7) => G.fx.push({ type: 'ring', x, y, col, r, d, t: 0 });

  function event(e, v) {
    const p = sim?.player; if (!p) return;
    if (e === 'kill') {
      const near = v.v === p || v.a === p || sim.sees(p, v.v);
      if (near) { G.sfx('kill'); G.cam.shake = 14; G.fx.push({ type: 'mist', x: v.a.x, y: v.a.y, d: 1.1, t: 0 }); ring(v.v.x, v.v.y, '#7a4dff'); }
      if (v.v === p) { closeTask(); show('mapBox', false); toast('Вас погасили. Теперь вы Искра: летайте сквозь стены и чините маяк.'); hudList(); }
    }
    if (e === 'mirror' && (v.a === p || sim.sees(p, v.a) || sim.sees(p, v.from))) { G.sfx('mirror'); ring(v.from.x, v.from.y, '#b8b0f0', 60); ring(v.a.x, v.a.y, '#b8b0f0', 60); }
    if (e === 'kill' && v.a === p) hint('soot', 'За вами тянется копоть! Семь секунд не попадайтесь никому на глаза.');
    if (e === 'sabotage') { G.sfx('alarm'); if (!p.evil && p.alive) hint('sab', 'Авария! Красная стрелка ведёт к месту. Чинить может любая лампа.'); }
    if (e === 'repair') { G.sfx('repair'); toast(v.type === 'boiler' ? 'Котёл остыл.' : 'Ставни закрыты, свет вернулся.'); if (task?.fix) closeTask(); }
    if (e === 'task' && v.a === p) { G.sfx('task'); ring(p.x, p.y, '#ffd06b'); hudList(); }
    if (e === 'charged') toast('Вспышка правды заряжена. Подойдите к лампе и нажмите F.');
    if (e === 'flash') { G.sfx('flash'); ring(v.b.x, v.b.y, '#fff0a0', 150); G.fx.push({ type: 'truth', b: v.b, d: 3, t: 0 }); toast(v.b.evil ? `У ${v.b.k.g} нет тени. Это Мгла!` : `${v.b.k.n} светит честно.`); }
    if (e === 'meeting') { openMeeting(v); lesson?.script(v); }
    if (e === 'chat') addChat(v);
    if (e === 'vote') { G.sfx('vote'); cards(); }
    if (e === 'eject') { ejectAt = time; ffwd = false; cards(true); speak(); $('mTitle').textContent = 'Голоса подсчитаны'; }
    if (e === 'resume') { show('eject', false); show('hud'); hudList(); }
    if (e === 'over') setTimeout(() => sim?.winner && finish(v), sim.meeting ? 0 : 1500);
  }

  function finish({ side, why }) {
    closeTask(); mode = 'over'; dark = side === 'evil'; only('over');
    const won = sim.player.evil === (side === 'evil');
    $('overTitle').textContent = won ? 'Победа' : 'Поражение'; $('overTitle').style.color = won ? '#ffb63d' : '#b48cff';
    $('overText').textContent = { tasks: 'Линза вспыхнула. Мгла растаяла, как плохой сон.', cap: 'Вся Мгла под колпаком. Маяк снова светит.', dark: 'Гореть почти некому. Море стало чёрным.', boiler: 'Котёл взорвался. Последний Луч погас.' }[why];
    $('overList').replaceChildren(...sim.actors.map(a => { const d = el('div', a.evil ? 'bad' : ''); d.append(portrait(a.id, 160, { dead: !a.alive }), el('span', '', `${a.k.n}${a.evil ? ' (Мгла)' : ''}`)); return d; }));
    G.sfx(won ? 'win' : 'lose');
    $('again').textContent = lesson ? 'Первая настоящая вахта' : 'Ещё партию';
    if (!lesson) return;
    $('overTitle').textContent = 'Обучение пройдено'; $('overText').textContent = 'Дальше всё по-настоящему: лампы ходят сами, Мгла ломает котёл и прячется в зеркалах. А после трёх починок у вас будет одна вспышка правды.';
    cfg.trained = true; save(); lesson = null;
  }

  /* ---------- действия ---------- */
  const close = (a, s, r = 74) => G.dist(a, s) < r;
  function findTargets() {
    const p = sim.player, r = target = {};
    if (p.alive) {
      r.report = sim.bodies.find(b => close(p, b, 120) && G.los(p, b));
      if (p.evil) r.kill = p.cool <= 0 && sim.near(p, 82).find(a => !a.evil);
      r.flash = p.flash && sim.near(p, 130)[0];
      if (sim.sab && close(p, G.fixes[sim.sab.type])) return void (r.use = { fix: sim.sab.type, text: sim.sab.type === 'boiler' ? 'Остудить котёл' : 'Закрыть ставни' });
    }
    if (!p.evil) { const t = p.tasks.find(t => !t.done && close(p, G.stations[t.st])); if (t) return void (r.use = { st: t.st, text: G.taskNames[G.stations[t.st].id] }); }
    if (p.alive && p.evil && G.mirrors.some(m => close(p, m, 65))) r.use = { mirror: true, text: 'Войти в зеркало' };
    else if (p.alive && p.bell && close(p, G.bell, 135) && sim.sab?.type !== 'boiler' && sim.t > 8) r.use = { bell: true, text: 'Созвать собрание' };
  }
  function act(a) {
    if (mode !== 'play' || paused || sim.phase !== 'play' || task) return;
    const p = sim.player; findTargets();
    if (a === 'use' && target.use) { const u = target.use; if (u.bell) sim.ring(p); else if (u.mirror) sim.mirror(p); else openTask(u); }
    if (a === 'report' && target.report) sim.report(p, target.report);
    if (a === 'kill' && target.kill) { const v = target.kill; if (sim.kill(p, v)) { p.x = v.x; p.y = v.y; } }
    if (a === 'flash' && target.flash) sim.useFlash(p);
    if (p.evil && p.alive && sim.sabCool <= 0 && (a === 'boiler' || a === 'draft')) sim.sabotage(a);
  }
  for (const b of $('actions').children) b.onclick = () => { act(b.dataset.a); b.blur(); };

  const btn = (a, text, on, vis = true) => {
    const b = $('actions').querySelector(`[data-a=${a}]`); b.hidden = !vis; b.disabled = !on;
    if (b.dataset.t !== text) { b.dataset.t = text; b.firstChild.textContent = text + ' '; }
  };
  function hud() {
    const p = sim.player, evil = p.evil && p.alive, sc = Math.ceil(sim.sabCool), cool = Math.ceil(p.cool);
    findTargets();
    btn('use', target.use?.text || 'Действие', !!target.use);
    btn('report', 'Поднять тревогу', true, !!target.report);
    btn('kill', cool > 0 ? `Погасить, ${cool} с` : 'Погасить', !!target.kill, evil);
    btn('flash', 'Вспышка правды', !!target.flash, !!p.flash && p.alive);
    btn('boiler', sc > 0 ? `Перегреть котёл, ${sc} с` : 'Перегреть котёл', sc <= 0 && !sim.sab, evil);
    btn('draft', sc > 0 ? `Пустить сквозняк, ${sc} с` : 'Пустить сквозняк', sc <= 0 && !sim.sab, evil);
    if (evil && cool <= 0) hint('ready', 'Можно гасить. Найдите одинокую лампу, подойдите и нажмите «Погасить».');
    if (evil && target.use?.mirror) hint('mirror', 'Зеркала связаны по три. Каждый шаг в зеркало ведёт к следующему.');
    if (evil && sc <= 0) hint('sabReady', 'Можно устроить аварию, чтобы разогнать лампы по маяку.');
    $('bar').style.transform = `scaleX(${sim.progress})`;
    show('alarm', !!sim.sab);
    if (sim.sab) $('alarm').textContent = sim.sab.type === 'boiler' ? `Котёл взорвётся через ${Math.ceil(sim.sab.left)} с! Котельная` : 'Сквозняк задувает огоньки! Закройте ставни в оранжерее';
    const room = G.roomAt(p); for (const d of $('todo').children) d.classList.toggle('here', d.dataset.room === String(room) && !d.classList.contains('done'));
    if (!$('mapBox').hidden) G.drawMini($('mini'), sim);
  }

  /* ---------- мини-игры ---------- */
  const tcv = $('taskCv'), tc = tcv.getContext('2d');
  function openTask(u) {
    const id = u.fix || G.stations[u.st].id, me = { fix: u.fix, p: { x: 0, y: 0, down: false }, t: .001, end: 0 };
    me.game = G.tasks[id](() => { me.end ||= me.t; });
    me.finish = () => { closeTask(); if (u.fix) { if (sim.sab?.type === u.fix) sim.repair(sim.player); } else sim.finishTask(sim.player, u.st); };
    task = me; keys.clear(); show('mapBox', false); show('task');
    $('taskName').textContent = u.text; $('taskHint').textContent = me.game.hint;
  }
  function closeTask() { task = null; show('task', false); }
  $('taskClose').onclick = closeTask;
  const pt = e => { const r = tcv.getBoundingClientRect(); task.p.x = (e.clientX - r.left - 3) / (r.width - 6) * 600; task.p.y = (e.clientY - r.top - 3) / (r.height - 6) * 380; };
  tcv.onpointerdown = e => { if (!task || task.end) return; tcv.setPointerCapture(e.pointerId); pt(e); task.p.down = true; task.game.down?.(task.p); };
  tcv.onpointermove = e => { if (!task || task.end) return; pt(e); task.game.move?.(task.p); };
  tcv.onpointerup = tcv.onpointercancel = e => { if (!task) return; pt(e); task.p.down = false; if (!task.end) task.game.up?.(task.p); };
  function drawTask(dt) {
    const me = task; me.t += dt; tc.setTransform(2, 0, 0, 2, 0, 0); tc.lineJoin = tc.lineCap = 'round'; me.game.draw(tc, me.t, dt, me.p);
    if (!me.end) return;
    const q = Math.min(1, (me.t - me.end) / .3); tc.fillStyle = `rgba(21,15,46,${q * .6})`; tc.fillRect(0, 0, 600, 380); tc.textAlign = 'center'; tc.font = `${30 + q * 26}px Dela`; tc.fillStyle = '#ffd06b'; tc.fillText('Готово!', 300, 208);
    if (me.t - me.end > .75) me.finish();
  }

  /* ---------- собрание ---------- */
  function openMeeting(m) {
    closeTask(); show('mapBox', false); show('hud', false); show('meeting'); sel = null; ffwd = false; G.sfx('bell');
    $('mTitle').textContent = m.dead.length ? `Больше не светит: ${m.dead.map(i => G.kinds[i].n).join(', ')}` : `Собрание созывает ${G.kinds[m.by].n}`;
    $('chat').replaceChildren(); cards(); speak();
  }
  function note(a) {
    const p = sim.player, m = sim.meeting;
    if (a === p) return 'Это вы';
    if (!a.alive) return a.capped ? 'Под колпаком' : m.dead.includes(a.id) ? 'Только что погас' + (a.k.f ? 'ла' : '') : 'Не светит';
    if (p.evil && a.evil) return 'Тоже Мгла';
    if (p.known[a.id] !== undefined) return p.known[a.id] ? 'Вспышка: нет тени!' : 'Вспышка: честный свет';
    const f = p.facts.filter(f => f.who === a.id); if (f.some(f => f.type !== 'soot')) return 'Вы видели, это Мгла!'; if (f.length) return 'За этой лампой была копоть!';
    const s = p.seen[a.id].at(-1); return s ? `Видели ${G.rooms[s.room]?.at || 'в коридоре'}, ${Math.max(1, Math.round(m.at - s.t1))} с назад` : 'Не встречали';
  }
  function cards(reveal) {
    const m = sim.meeting; if (!m) return;
    $('cards').replaceChildren(...sim.actors.map(a => {
      const b = el('button', `card${sel === a.id ? ' sel' : ''}${a.alive ? '' : ' off'}`), d = el('div'); b.dataset.id = a.id; b.disabled = !a.alive || a.isPlayer || !sim.player.alive || reveal;
      d.append(el('b', '', a.k.n), el('small', '', note(a)));
      if (reveal) { const g = el('div', 'got'); Object.entries(m.votes).filter(([, v]) => v === a.id).forEach(([w]) => { const i = el('i'); i.style.background = G.kinds[w].col; i.title = G.kinds[w].n; g.append(i); }); d.append(g); }
      b.append(portrait(a.id, 128, { dead: !a.alive }), d);
      if (m.votes[a.id] !== undefined && a.alive) b.append(el('span', 'voted', reveal && m.votes[a.id] < 0 ? 'пропуск' : 'голос'));
      b.onclick = () => { sel = sel === a.id ? null : a.id; G.sfx('click'); cards(); speak(); };
      return b;
    }));
  }
  function addChat({ who, text }) {
    G.sfx('chat'); const l = el('p'), b = el('b', '', G.kinds[who].n + ':'); b.style.color = G.kinds[who].col; l.append(b, text); $('chat').append(l); $('chat').scrollTop = 1e6;
    document.querySelectorAll('.card').forEach(c => c.classList.toggle('talk', +c.dataset.id === who));
  }
  function speak() {
    const m = sim.meeting, p = sim.player, box = $('speak'), add = (text, fn, cls = 'btn small') => { const b = el('button', cls, text); b.onclick = () => { fn(); if (sim.phase === 'meeting') { cards(); speak(); } }; box.append(b); return b; };
    box.replaceChildren(); if (sim.phase !== 'meeting') return void box.append(el('p', '', 'Кружки на карточках показывают, кто за кого голосовал.'));
    if (!p.alive || m.votes[p.id] !== undefined) { box.append(el('p', '', p.alive ? 'Ваш голос принят. Ждём остальных.' : 'Искры не голосуют, но всё слышат.')); add(ffwd ? 'Обычная скорость' : 'Промотать', () => { ffwd = !ffwd; }); return; }
    const saw = p.k.f ? 'видела' : 'видел';
    if (sel !== null && sim.actors[sel].alive) {
      const k = G.kinds[sel]; box.append(el('p', '', `${k.n}. ${k.trait}`));
      if (!m.said[sel]) { const s = t => () => sim.playerSay(t, sel); add('Подозреваю', s('suspect')); add(`Я ${saw} копоть`, s('soot')); add(`Я ${saw}, как гасит лампу`, s('saw')); if (p.known[sel]) add('Вспышка: нет тени', s('flash')); add('Ручаюсь', s('trust')); }
      add(`Накрыть ${k.a} колпаком`, () => sim.vote(p, sel), 'btn small red');
    } else {
      box.append(el('p', '', m.claims[p.id] === undefined ? `Где вы были перед звоном? На самом деле: ${G.rooms[m.rooms[p.id]]?.at || 'в коридоре'}.` : 'Нажмите на лампу, чтобы высказаться о ней или проголосовать.'));
      if (m.claims[p.id] === undefined) G.rooms.forEach((r, i) => add(r.name, () => sim.playerSay('claim', i)));
      add('Никого не накрывать', () => sim.vote(p, -1), 'btn small gold');
    }
  }

  /* ---------- колпак и роль ---------- */
  const ec = $('ejectCv').getContext('2d');
  function drawEject(t) {
    const m = sim.meeting, out = sim.actors[m.out]; ec.setTransform(2, 0, 0, 2, 0, 0); ec.clearRect(0, 0, 700, 420); ec.lineJoin = ec.lineCap = 'round';
    ec.fillStyle = 'rgba(255,214,130,.12)'; ec.beginPath(); ec.moveTo(320, 0); ec.lineTo(380, 0); ec.lineTo(520, 370); ec.lineTo(180, 370); ec.fill(); A.shape(ec, '#44367a', A.ell(350, 366, 190, 34), 5); A.shape(ec, '#5a499c', A.ell(350, 358, 168, 26), 3);
    const open = out?.evil && t > 2.3;
    if (out) { if (open) A.mist(ec, 350 + Math.sin(t * 30) * 3, 355, 2.1, t); else A.lamp(ec, out.id, 350 + (t > 1.4 ? Math.sin(t * 40) * Math.max(0, 2.2 - t) * 6 : 0), 356, { t, s: 2.5 }); }
    const y = out ? Math.min(0, -430 + Math.max(0, t - .7) ** 2 * 950) : -150 + Math.sin(t * 2) * 6; ec.save(); ec.translate(350, 360 + y);
    A.shape(ec, open ? 'rgba(160,120,255,.22)' : 'rgba(200,235,255,.17)', c => { c.moveTo(-128, 6); c.lineTo(-128, -150); c.bezierCurveTo(-128, -290, 128, -290, 128, -150); c.lineTo(128, 6); c.quadraticCurveTo(0, 34, -128, 6); }, 6); A.shape(ec, '#c99a4a', A.circ(0, -266, 14), 5); A.line(ec, 'rgba(255,255,255,.7)', 8, [-102, -60], [-102, -146], [-86, -190]); ec.restore();
    const text = !out ? 'Лампы не договорились. Колпак остался пустым.' : t < 2.3 ? `${out.k.n} под колпаком…` : out.evil ? `${out.k.n} — Мгла!` : `${out.k.n} — честная лампа. Какая ошибка.`;
    if ($('ejectText').textContent !== text) { $('ejectText').textContent = text; if (out && t >= 2.3) G.sfx(out.evil ? 'task' : 'lose'); }
  }
  const rc = $('revealArt').getContext('2d');
  function drawReveal(t) {
    const p = sim.player; rc.setTransform(1, 0, 0, 1, 0, 0); rc.clearRect(0, 0, 640, 420);
    if (!p.evil) { A.glow(rc, 320, 225, 190, p.k.col, .5); return A.lamp(rc, p.id, 320, 390, { t, s: 4.3 }); }
    const q = Math.max(0, Math.min(1, (t - .9) * 1.6)); rc.globalAlpha = 1 - q; if (q < 1) A.lamp(rc, p.id, 320, 390, { t, s: 4.3 }); rc.globalAlpha = q; A.mist(rc, 320, 385, 3.5, t); rc.globalAlpha = 1;
    const mate = sim.actors.find(a => a.evil && a !== p); if (mate) A.lamp(rc, mate.id, 560, 395, { t, s: 1.8, dir: -1 });
  }

  /* ---------- ввод ---------- */
  const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (!$('helpBox').hidden) show('helpBox', false); else if (task) closeTask(); else if (!$('mapBox').hidden) show('mapBox', false); else pause(!paused); return; }
    if (mode !== 'play' || paused || sim.phase !== 'play') return;
    if (MOVE[e.code]) { e.preventDefault(); keys.add(e.code); return; }
    if (e.repeat) return;
    const a = { KeyE: 'use', Space: 'use', KeyR: 'report', KeyQ: 'kill', KeyF: 'flash', Digit1: 'boiler', Digit2: 'draft' }[e.code];
    if (a) { e.preventDefault(); act(a); } if (e.code === 'KeyM') toggleMap();
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const scene = $('scene'), st = $('stick');
  scene.onpointerdown = e => { if (mode !== 'play' || stick.id !== null || e.pointerType === 'mouse') return; scene.setPointerCapture(e.pointerId); Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); st.style.left = e.clientX + 'px'; st.style.top = e.clientY + 'px'; st.firstChild.style.transform = ''; show('stick'); };
  scene.onpointermove = e => { if (e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / 46, y = (e.clientY - stick.y) / 46; const l = Math.max(1, Math.hypot(x, y)); stick.dx = x / l; stick.dy = y / l; st.firstChild.style.transform = `translate(${stick.dx * 40}px,${stick.dy * 40}px)`; };
  scene.onpointerup = scene.onpointercancel = e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; show('stick', false); } };

  /* ---------- цикл ---------- */
  function play(dt) {
    const p = sim.player;
    if (sim.phase === 'play') {
      let dx = stick.dx, dy = stick.dy; for (const k of keys) { dx += MOVE[k][0]; dy += MOVE[k][1]; }
      if (task) dx = dy = 0; sim.move(p, dx, dy, dt);
      if (p.moving && p.alive && (stepT -= dt) < 0) { stepT = .27; G.sfx('step'); }
    }
    if (sim.phase === 'eject') {
      const t = time - ejectAt;
      if (t > 3.6 && $('eject').hidden) { show('meeting', false); show('eject'); $('ejectText').textContent = ''; if (sim.meeting.out >= 0) setTimeout(() => G.sfx('cap'), 1300); }
      if (t > 3.6) drawEject(t - 3.6); if (t > 8.6) sim.endMeeting();
    } else for (let i = 0; i < (ffwd && sim.phase === 'meeting' ? 5 : 1); i++) sim.step(dt);
    if (mode !== 'play') return;
    coach(); guide(dt);
    if (sim.phase === 'meeting') $('mTime').textContent = sim.meeting.dur === Infinity ? '' : `${Math.max(0, Math.ceil(sim.meeting.dur - sim.meeting.t))} с`;
    if (sim.phase === 'play') hud();
    if (task) drawTask(dt);
  }
  function frame(ms) {
    const dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (!paused) time += dt;
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
    if (mode === 'reveal') { drawReveal(time - revealAt); if (time - revealAt > 4.2) { mode = 'play'; only('hud'); } }
    if (mode === 'play' && !paused) play(dt);
    if (sim && (mode === 'play' || mode === 'reveal')) G.render(sim, time, paused ? 0 : dt); else G.renderTitle(time, dark);
    requestAnimationFrame(frame);
  }
  $('reveal').onclick = () => { if (time - revealAt > .8) revealAt = -99; };
  document.fonts.load('20px Dela', 'Луч').finally(() => requestAnimationFrame(frame));
})();
