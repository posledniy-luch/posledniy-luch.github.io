const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
for (const f of ['map', 'sim']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'), f);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

for (const p of [...G.stations, ...Object.values(G.fixes), ...G.mirrors]) {
  assert(!G.blocked(p.x, p.y), `игрок не встанет: ${JSON.stringify(p)}`);
  assert(G.path({ x: G.bell.x - 122, y: G.bell.y }, p).length, `нет пути: ${JSON.stringify(p)}`);
}

const rate = {};
for (const level of ['easy', 'mid', 'hard']) {
  const stat = { why: {}, light: 0, time: 0, meetings: 0, right: 0, wrong: 0, skip: 0 }, N = 300;
  for (let s = 1; s <= N; s++) {
    const sim = new G.Sim({ player: -1, level, tune: process.env.TUNE ? JSON.parse(process.env.TUNE) : {}, rnd: seeded(s), on: (e, m) => {
      if (e === 'meeting') stat.meetings++;
      if (e === 'eject') stat[m.out < 0 ? 'skip' : sim.actors[m.out].evil ? 'right' : 'wrong']++;
    } });
    assert.equal(sim.actors.filter(a => a.evil).length, G.levels[level].evil);
    for (let i = 0; i < 60000 && !sim.winner; i++) { sim.step(.05); if (sim.phase === 'eject') sim.endMeeting(); }
    assert(sim.winner, `партия ${s} не закончилась`);
    stat.why[sim.why] = (stat.why[sim.why] || 0) + 1;
    stat.light += sim.winner === 'light'; stat.time += sim.t;
  }
  console.log(`${level}: свет побеждает ${(stat.light / N * 100).toFixed(0)}%, ${(stat.time / N).toFixed(0)} с без собраний, собраний ${(stat.meetings / N).toFixed(1)}`, stat.why, `верно/ошибка/пропуск ${stat.right}/${stat.wrong}/${stat.skip}`);
  rate[level] = stat.light / N;
}
if (!process.env.TUNE) assert(rate.easy > rate.mid + .1 && rate.mid > rate.hard + .1, 'уровни должны заметно отличаться');


const sim = new G.Sim({ player: 0, role: 'evil', rnd: seeded(5) }), p = sim.player, v = sim.actors.find(a => !a.evil);
assert(p.evil && !sim.kill(p, v), 'нельзя гасить во время перезарядки');
p.cool = 0;
assert(sim.kill(p, v) && !v.alive);
sim.report(p, sim.bodies[0]);
assert.equal(sim.phase, 'meeting');
assert(sim.playerSay('claim', 2) && !sim.playerSay('claim', 3), 'комната называется один раз');
assert(sim.vote(p, -1) && !sim.vote(p, 1), 'голос один');

const keeper = new G.Sim({ player: 0, role: 'light', rnd: seeded(9) }), k = keeper.player;
assert(!k.evil);
k.tasks.slice(0, 3).forEach(t => keeper.finishTask(k, t.st));
assert.equal(k.flash, 1, 'вспышка после трёх починок');
assert(keeper.useFlash(k) && !keeper.useFlash(k), 'вспышка одна');

const evils = level => new G.Sim({ player: 0, role: 'evil', level, rnd: seeded(3) }).actors.filter(a => a.evil).length;
assert.deepEqual(['easy', 'mid', 'hard'].map(evils), [2, 2, 1], 'для Мглы лёгкий уровень даёт напарника, сложный нет');
console.log('OK');
