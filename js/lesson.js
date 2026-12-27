/* Обучение: первая вахта по шагам. Боты стоят (sim.frozen), события идут по сценарию */
G.lesson = (sim, ui) => {
  const p = sim.player, villain = sim.actors.find(a => a.evil), honest = sim.actors.filter(a => !a.evil && a !== p);
  const witness = honest.find(a => a.k.id === 'bulb') || honest[0], victim = honest.find(a => a !== witness);
  const glass = G.stations.findIndex(s => s.id === 'glass'), T = G.T, at = (x, y) => ({ x: x * T, y: y * T });
  p.tasks = [glass, G.stations.findIndex(s => s.id === 'books')].map(st => ({ st, done: false }));
  p.bell = 0;
  let i = 0, walked = 0, mapSeen = false, last = { x: p.x, y: p.y }, body = null, votes = false;
  const key = (desk, touch) => ui.touch ? touch : desk, m = () => sim.meeting;

  const crime = () => {
    const from = at(31.5, 8.4), to = at(26.6, 8.8);
    Object.assign(victim, { ...from, alive: false });
    body = { id: victim.id, ...from, room: G.roomAt(from), t: sim.t };
    sim.bodies.push(body);
    Object.assign(villain, { ...to, dir: -1, soot: 1e6, kills: 1 });
    for (let k = 1; k < 12; k++) sim.prints.push({ x: from.x + (to.x - from.x) * k / 12, y: from.y + (to.y - from.y) * k / 12 + (k % 2 ? 5 : -5), t: sim.t });
    ui.sfx('kill');
  };

  const steps = [
    { text: key('Добро пожаловать на вахту! Походите: клавиши WASD или стрелки.', 'Добро пожаловать на вахту! Ведите пальцем по экрану, чтобы ходить.'), done: () => walked > 170 },
    { text: key('Янтарная стрелка ведёт к поломке. Подойдите к стеклу и нажмите E.', 'Янтарная стрелка ведёт к поломке. Подойдите к стеклу и нажмите «Протереть стекло».'), goal: () => G.stations[glass], done: () => p.tasks[0].done },
    { text: key('Отлично! Откройте карту клавишей M: янтарные точки — ваши починки, белая — вы. Потом закройте её.', 'Отлично! Откройте карту кнопкой сверху: янтарные точки — ваши починки, белая — вы. Потом закройте её.'), done: () => mapSeen && !ui.mapOpen() },
    { enter: crime, text: 'Тише… Кого-то погасили в библиотеке. Идите по стрелке.', goal: () => body, done: () => G.dist(p, body) < 230 && G.los(p, body) },
    { text: key('Видите чёрные следы? Это копоть, она тянется за Мглой. Запомните лампу, подойдите к погасшей и нажмите R.', 'Видите чёрные следы? Это копоть, она тянется за Мглой. Запомните лампу, подойдите к погасшей и нажмите «Поднять тревогу».'), goal: () => body, done: () => sim.phase === 'meeting' },
    { text: 'Собрание. Все говорят, где были, а боты сверяют слова с тем, что видели. Назовите внизу свою комнату. Честно!', done: () => m().claims[p.id] !== undefined },
    { text: `Под именами — ваш блокнот. Нажмите на лампу, за которой была копоть, и скажите: «Я ${p.k.f ? 'видела' : 'видел'} копоть».`, done: () => m().said[villain.id] },
    { text: `Теперь голосуйте: накройте ${villain.k.a} колпаком. На настоящей вахте не спешите: ошибка гасит честную лампу.`, done: () => m().votes[p.id] !== undefined },
  ];

  const script = meeting => {
    meeting.dur = Infinity;
    const others = sim.living.filter(a => a !== p && a !== villain && a !== witness).slice(0, 2);
    meeting.queue = [
      { at: 1.5, fn: () => sim.claim(villain, 3) },
      ...others.map((a, k) => ({ at: 3.5 + k * 1.8, fn: () => sim.claim(a, 4) })),
      { at: 7.5, fn: () => sim.accuse(witness, villain, .3, `Странно. В часовой никого не было. ${villain.k.n}, а почему от вас пахнет гарью?`) },
      { at: 9.5, fn: () => sim.say(villain, villain.k.lines.deny) },
    ];
  };

  return {
    script,
    get text() { return steps[i]?.text || ''; },
    get n() { return `Шаг ${Math.min(i + 1, steps.length)} из ${steps.length}`; },
    get goal() { return steps[i]?.goal?.(); },
    update() {
      walked += G.dist(p, last); last = { x: p.x, y: p.y };
      if (i === 2 && ui.mapOpen()) mapSeen = true;
      if (sim.phase === 'meeting' && !votes && m().votes[p.id] !== undefined) {
        votes = true;
        sim.living.filter(a => a !== p).forEach((a, k) => m().queue.push({ at: m().t + .5 + k * .35, fn: () => sim.vote(a, a === villain ? -1 : villain.id) }));
      }
      if (sim.phase === 'meeting' && i < 5) i = 5;
      const s = steps[i];
      if (!s || (i >= 5 && sim.phase !== 'meeting') || !s.done()) return false;
      steps[++i]?.enter?.();
      return true;
    },
  };
};
