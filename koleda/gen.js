'use strict';
/* Коледна мисия — генератор на задачите (различни числа за всеки отбор) */
const ALPH = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ';
const COLORS = [
  { id: 'red', n: 'червен', D: 'Червеният', d: 'червения', hex: '#e0383e' },
  { id: 'green', n: 'зелен', D: 'Зеленият', d: 'зеления', hex: '#2fa35b' },
  { id: 'blue', n: 'син', D: 'Синият', d: 'синия', hex: '#2f7be6' },
  { id: 'yellow', n: 'жълт', D: 'Жълтият', d: 'жълтия', hex: '#f4c430' },
  { id: 'purple', n: 'лилав', D: 'Лилавият', d: 'лилавия', hex: '#9b52d9' },
  { id: 'white', n: 'бял', D: 'Белият', d: 'белия', hex: '#f3f3f3' },
];
const CRYST = {
  red: { D: 'Червеният', d: 'червения', hex: '#ff4a5a' },
  green: { D: 'Зеленият', d: 'зеления', hex: '#3dff9a' },
  blue: { D: 'Синият', d: 'синия', hex: '#4ab8ff' },
};
const DESK_RIDDLES = [
  { t: 'Бяла пухкава покривка цялата земя покрива. Щом слънцето напече, тихичко в реката се стича.', a: 'СНЯГ' },
  { t: 'Цяла година в гората зелена стои, а на Коледа в къщата с играчки блести.', a: 'ЕЛХА' },
  { t: 'Расте с главата надолу, на стряхата виси. От студа се ражда, а на слънцето плаче.', a: 'ВИСУЛКА' },
];
const CIPHER_RIDDLES = [
  { p: 'ПЕЕ БЕЗ УСТА ЩОМ ЕЛЕНЪТ ТИЧА', a: 'ЗВЪНЧЕ' },
  { p: 'СВЕТИ НА ВЪРХА НА ЕЛХАТА', a: 'ЗВЕЗДА' },
  { p: 'ПЛЪЗГА СЕ ПО СНЕГА БЕЗ КОЛЕЛА', a: 'ШЕЙНА' },
];
const MAGIC_BASE = [2, 7, 6, 9, 5, 1, 4, 3, 8];
function hashStr(s) { let h = 2166136261 >>> 0; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function magicSquares() {
  const rot = s => [s[6], s[3], s[0], s[7], s[4], s[1], s[8], s[5], s[2]];
  const flip = s => [s[2], s[1], s[0], s[5], s[4], s[3], s[8], s[7], s[6]];
  const out = []; let s = MAGIC_BASE;
  for (let i = 0; i < 4; i++) { out.push(s, flip(s)); s = rot(s); }
  return out;
}
function isMagic(g) {
  if (g.some(v => !v) || new Set(g).size !== 9) return false;
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  return L.every(l => l.reduce((a, i) => a + g[i], 0) === 15);
}
const normTeam = t => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');

function genAll(team) {
  const R = mulberry(hashStr('koleda|' + normTeam(team)));
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const G = {};

  /* 1. Чорапите (логика) → цветен катинар */
  const ci = shuffle([0, 1, 2, 3, 4, 5]);
  const [A, B, C, D, E] = ci.slice(0, 5).map(i => COLORS[i]);
  let pile; do { pile = shuffle([A, B, C, D, E].map(c => c.id)); } while (pile.join() === [A, B, C, D, E].map(c => c.id).join());
  G.socks = {
    answer: [A, B, C, D, E].map(c => c.id), pile,
    clues: [
      `${C.D} чорап виси точно в средата.`,
      `От двете страни на ${C.d} висят ${B.D.toLowerCase()} и ${D.D.toLowerCase()} чорап — но кой от коя страна, Мразко не казва.`,
      `${A.D} чорап е някъде вляво от ${E.d}.`,
      `${E.D} и ${B.D.toLowerCase()} чорап не висят един до друг.`,
    ],
  };

  /* 2. Прозорецът (UV) → код на вратата */
  const S = ri(17, 24);
  let win = 0; for (let n = 100; n < 1000 && !win; n++) { const d = String(n).split('').map(Number); if (new Set(d).size === 3 && d[0] + d[1] + d[2] === S) win = n; }
  G.window = { S, answer: String(win) };

  /* 3. Часовникът → огледалце */
  let L, H; do { L = ri(2, 6); H = ri(4, 9); } while ((L * H) % 5 !== 0 || L * H >= 60);
  const start = ri(7, 9), real = start + H, shown = real * 60 - L * H;
  G.clock = { L, H, start, real, lag: L * H, h: (Math.floor(shown / 60) % 12) || 12, m: shown % 60, h24: Math.floor(shown / 60) };
  G.clock.answer = `${G.clock.h}:${String(G.clock.m).padStart(2, '0')}`;

  /* 4. Огледалната бележка → чекмеджето */
  G.desk = pick(DESK_RIDDLES);
  G.desk.answer = G.desk.a;

  /* 5. Меденките → кристал 1 */
  for (;;) {
    const a = ri(3, 9), b = ri(3, 10), c = ri(5, 9);
    if (a === b || c === a || c === b) continue;
    const hits = []; for (let n = 1; n < 100; n++) if (n % a === a - 1 && n % b === b - 1 && n % c === 0) hits.push(n);
    if (hits.length === 1 && hits[0] >= 20) { G.cookies = { a, b, c, answer: String(hits[0]).padStart(2, '0') }; break; }
  }

  /* 6. Глави и крака → морков */
  const heads = ri(15, 24), deer = ri(5, heads - 6);
  G.feed = { heads, legs: 2 * heads + 2 * deer, answer: String(deer).padStart(2, '0') };

  /* 7. Захарните бастунчета + шифровият диск → сеновала */
  const k = ri(4, 8);
  const cr = pick(CIPHER_RIDDLES);
  const enc = cr.p.split('').map(ch => { const i = ALPH.indexOf(ch); return i < 0 ? ch : ALPH[(i + k) % 30]; }).join('');
  G.cipher = { k, canes: shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, k), plain: cr.p, enc, answer: cr.a };

  /* 8. Следите в снега → портата (посоки) */
  for (;;) {
    const g = Array.from({ length: 16 }, () => ri(1, 9));
    const sums = new Map();
    const walk = (r, c, s, p) => { s += g[r * 4 + c]; if (r === 3 && c === 3) { if (!sums.has(s)) sums.set(s, []); sums.get(s).push(p); return; } if (c < 3) walk(r, c + 1, s, p + 'R'); if (r < 3) walk(r + 1, c, s, p + 'D'); };
    walk(0, 0, 0, '');
    const uniq = [...sums].filter(([s, ps]) => ps.length === 1 && /R.*D|D.*R/.test(ps[0]) && !/^RRRDDD$|^DDDRRR$/.test(ps[0]));
    if (uniq.length) { const [s, ps] = pick(uniq); G.tracks = { grid: g, sum: s, answer: ps[0] }; break; }
  }

  /* 9. Вълшебният квадрат на елхата → кристал 3 */
  const sqs = magicSquares(), sol = pick(sqs);
  for (;;) {
    const giv = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3).sort((x, y) => x - y);
    if (sqs.filter(q => giv.every(i => q[i] === sol[i])).length === 1) { G.magic = { sol, given: giv, answer: sol.join('') }; break; }
  }

  /* 10. Везните → ключ за запалване */
  for (;;) {
    const ball = pick([2, 4, 6]), bear = ball * 3 / 2, a = ri(2, 4), b = ri(2, 6), ans = a * bear + b * ball;
    if (ans >= 10 && ans <= 99) { G.weights = { ball, bear, sum: ball + bear, a, b, answer: String(ans) }; break; }
  }

  /* 11. Финалът: кристалите */
  const dg = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  const digit = { red: dg[0], green: dg[1], blue: dg[2] };
  const [X, Y, Z] = shuffle(['red', 'green', 'blue']);
  const order = [Z, X, Y];
  G.final = {
    digit, order, answer: order.map(c => digit[c]).join(''),
    clues: [`${CRYST[X].D} кристал не е пръв.`, `${CRYST[Y].D} кристал е веднага след ${CRYST[X].d}.`],
  };
  return G;
}
if (typeof module !== 'undefined') module.exports = { genAll, isMagic, magicSquares, COLORS, CRYST, ALPH, normTeam };
