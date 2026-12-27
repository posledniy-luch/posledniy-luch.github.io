const G = globalThis.G = {};
G.T = 40; G.W = 65; G.H = 45;

G.rooms = [
  { id: 'kitchen', name: 'Кухня', at: 'на кухне', r: [3, 3, 13, 10], floor: ['#7a5468', '#6c4a60'] },
  { id: 'library', name: 'Библиотека', at: 'в библиотеке', r: [24, 2, 16, 10], floor: ['#6e4650', '#643f4a'] },
  { id: 'green', name: 'Оранжерея', at: 'в оранжерее', r: [47, 3, 14, 11], floor: ['#356867', '#2f5d5f'] },
  { id: 'clock', name: 'Часовая', at: 'в часовой', r: [3, 17, 12, 10], floor: ['#57518a', '#4d487e'] },
  { id: 'hall', name: 'Большая Линза', at: 'у Большой Линзы', r: [24, 16, 16, 12], floor: ['#6b5890', '#604f84'] },
  { id: 'ward', name: 'Гардеробная', at: 'в гардеробной', r: [48, 18, 13, 10], floor: ['#8c4968', '#7f425f'] },
  { id: 'boiler', name: 'Котельная', at: 'в котельной', r: [3, 31, 15, 10], floor: ['#6e4548', '#623d41'] },
  { id: 'store', name: 'Склад масла', at: 'на складе масла', r: [24, 32, 15, 10], floor: ['#5e5862', '#554f59'] },
  { id: 'dock', name: 'Причал', at: 'на причале', r: [46, 32, 16, 10], floor: ['#566484', '#4d5a79'] },
];
G.halls = [[16, 6, 8, 3], [40, 6, 7, 3], [8, 13, 3, 4], [15, 20, 9, 3], [40, 20, 8, 3], [30, 12, 3, 4],
  [53, 14, 3, 4], [8, 27, 3, 4], [30, 28, 3, 4], [53, 28, 3, 4], [18, 35, 6, 3], [39, 35, 7, 3]];

G.props = [
  ['stove', 5, 3, 3, 1], ['counter', 11, 3, 4, 1], ['table', 7, 8, 4, 2],
  ['books', 25, 2, 4, 1], ['books', 34, 2, 5, 1], ['desk', 27, 6, 3, 2], ['books', 35, 7, 3, 1], ['globe', 26, 10, 1, 1],
  ['planter', 49, 5, 3, 2], ['planter', 56, 5, 3, 2], ['planter', 49, 11, 3, 1], ['tree', 57, 10, 1, 1], ['shutters', 52, 3, 3, 1], ['jar', 59, 8, 1, 1],
  ['clock', 4, 17, 3, 1], ['gears', 5, 22, 2, 2], ['gears', 11, 24, 2, 1],
  ['lens', 30, 20, 3, 3], ['column', 26, 18, 1, 1], ['column', 37, 18, 1, 1], ['column', 26, 25, 1, 1], ['column', 37, 25, 1, 1], ['glass', 35, 16, 2, 1],
  ['hangers', 49, 18, 3, 1], ['mannequin', 58, 19, 1, 1], ['sofa', 57, 25, 3, 1], ['mannequin', 50, 25, 1, 1],
  ['boiler', 4, 31, 3, 2], ['furnace', 13, 31, 3, 1], ['coal', 5, 38, 3, 1], ['pipes', 13, 39, 3, 1],
  ['barrels', 25, 32, 3, 1], ['barrels', 35, 32, 3, 1], ['crates', 26, 38, 2, 2], ['oil', 33, 38, 3, 1],
  ['ropes', 48, 32, 3, 1], ['signal', 58, 32, 2, 1], ['boat', 56, 38, 4, 2], ['crates', 47, 39, 2, 1],
  ['mirror', 14, 11, 1, 1], ['mirror', 13, 18, 1, 1], ['mirror', 16, 33, 1, 1],
  ['mirror', 38, 10, 1, 1], ['mirror', 59, 22, 1, 1], ['mirror', 59, 12, 1, 1],
  ['mirror', 38, 26, 1, 1], ['mirror', 37, 40, 1, 1], ['mirror', 60, 34, 1, 1],
].map(([type, x, y, w, h]) => ({ type, x, y, w, h }));

const front = (x, y, w, h) => ({ x: (x + w / 2) * G.T, y: (y + h + .5) * G.T });
const station = (id, x, y, w, h) => ({ id, ...front(x, y, w, h), top: y * G.T });
G.stations = [
  station('wax', 5, 3, 3, 1), station('books', 25, 2, 4, 1), station('flies', 59, 8, 1, 1), station('clock', 4, 17, 3, 1),
  station('glass', 35, 16, 2, 1), station('shade', 49, 18, 3, 1), station('coal', 13, 31, 3, 1), station('oil', 33, 38, 3, 1),
  station('knot', 48, 32, 3, 1), station('morse', 58, 32, 2, 1),
];
G.taskNames = {
  wax: 'Растопить воск', books: 'Расставить книги', flies: 'Собрать светлячков', clock: 'Поймать маятник', glass: 'Протереть стекло',
  shade: 'Подобрать абажур', coal: 'Подбросить угля', oil: 'Разлить масло', knot: 'Распутать канат', morse: 'Передать сигнал',
};
G.fixes = { draft: station('draft', 52, 3, 3, 1), boiler: station('boiler', 4, 31, 3, 2) };
G.bell = { x: 31.5 * G.T, y: 21.5 * G.T };
G.mirrors = G.props.filter(p => p.type === 'mirror').map((p, i) => ({ group: i / 3 | 0, top: p.y * G.T, ...front(p.x, p.y, 1, 1) }));

G.floor = new Uint8Array(G.W * G.H);
G.solid = new Uint8Array(G.W * G.H).fill(1);
for (const [x, y, w, h] of [...G.rooms.map(r => r.r), ...G.halls])
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { G.floor[j * G.W + i] = 1; G.solid[j * G.W + i] = 0; }
for (const p of G.props)
  for (let j = p.y; j < p.y + p.h; j++) for (let i = p.x; i < p.x + p.w; i++) G.solid[j * G.W + i] = 1;

G.isFloor = (x, y) => x >= 0 && y >= 0 && x < G.W && y < G.H && G.floor[y * G.W + x] === 1;
G.isSolid = (x, y) => x < 0 || y < 0 || x >= G.W || y >= G.H || G.solid[y * G.W + x] === 1;
G.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
G.roomAt = p => {
  const x = p.x / G.T, y = p.y / G.T;
  return G.rooms.findIndex(({ r }) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]);
};
for (const s of [...G.stations, ...Object.values(G.fixes)]) s.room = G.roomAt(s);

G.los = (a, b) => {
  const n = Math.ceil(G.dist(a, b) / 10);
  for (let i = 1; i < n; i++)
    if (!G.isFloor((a.x + (b.x - a.x) * i / n) / G.T | 0, (a.y + (b.y - a.y) * i / n) / G.T | 0)) return false;
  return true;
};
G.blocked = (x, y, r = 11) => [[-r, -r], [r, -r], [-r, r], [r, r]].some(([i, j]) => G.isSolid((x + i) / G.T | 0, (y + j) / G.T | 0));

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
G.path = (from, to) => {
  const { W, H, T } = G, start = (from.y / T | 0) * W + (from.x / T | 0), end = (to.y / T | 0) * W + (to.x / T | 0);
  const cost = new Float32Array(W * H).fill(Infinity), prev = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const open = [[0, start]], tx = end % W, ty = end / W | 0;
  cost[start] = 0;
  while (open.length) {
    let b = 0;
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i;
    const c = open.splice(b, 1)[0][1];
    if (c === end) break;
    if (done[c]) continue;
    done[c] = 1;
    const x = c % W, y = c / W | 0;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy, n = ny * W + nx;
      if (G.isSolid(nx, ny) || (dx && dy && (G.isSolid(nx, y) || G.isSolid(x, ny)))) continue;
      const nc = cost[c] + (dx && dy ? 1.414 : 1);
      if (nc < cost[n]) { cost[n] = nc; prev[n] = c; open.push([nc + Math.hypot(nx - tx, ny - ty), n]); }
    }
  }
  if (start !== end && prev[end] < 0) return [];
  const out = [];
  for (let c = end; c !== start && c >= 0; c = prev[c]) out.unshift({ x: (c % W + .5) * T, y: ((c / W | 0) + .5) * T });
  return out;
};
