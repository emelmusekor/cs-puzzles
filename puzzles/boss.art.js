// 대장 고양이의 그림: 고양이 여덟 마리, 마주 선 얼굴, 왕관과 상자, 골목 담장.
import { C, D, s, poly, rect, circ, line, txt, range } from '../js/core.js';

// c 털, d 그늘, e 눈, m 입과 수염, p 발, t 꼬리 끝, chest 가슴
export const CATS = [
  { name: '까망이', c: C.ink, d: D.ink, e: C.yel, m: C.grey, p: C.ink, w: C.white },
  { name: '치즈', c: C.org, d: D.org, e: C.grn, m: C.ink, p: C.white, chest: C.white, muz: C.white, tab: D.org, w: C.ink },
  { name: '고등어', c: C.grey, d: D.grey, e: C.yel, m: C.ink, p: C.white, chest: C.white, muz: C.white, tab: C.ink, w: C.ink },
  { name: '흰둥이', c: C.white, d: D.white, e: C.water, m: C.ink, p: D.white, w: C.ink },
  { name: '초코', c: C.brn, d: D.brn, e: C.yel, m: C.white, p: C.peach, chest: C.peach, w: C.white, brow: C.peach },
  { name: '삼색이', c: C.white, d: D.white, e: C.grn, m: C.ink, p: C.white, cal: true, t: C.org, w: C.ink },
  { name: '턱시도', c: C.ink, d: D.ink, e: C.yel, m: C.ink, p: C.white, chest: C.white, tux: true, t: C.white, w: C.white },
  { name: '샴', c: C.white, d: C.peach, e: C.water, m: C.peach, p: C.brn, siam: true, t: C.brn, tail: C.brn, w: C.ink },
];
const at = (x, y, k, ...e) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...e);
const flip = pts => pts.split(' ').map(p => { const [x, y] = p.split(','); return `${100 - x},${y}`; }).join(' ');
const two = (pts, color) => [poly(pts, color), poly(flip(pts), color)];

/* ── 얼굴 100×90, 가운데 (50, 48). look: open stare smug sad shut happy wide hiss ── */
export function head(cat, look = 'open') {
  const flat = look === 'sad' || look === 'hiss', o = cat, g = s('g', {}), hiss = look === 'hiss';
  const L = flat ? '4,52 -10,22 24,26 38,19 50,19' : '6,46 9,3 35,20 50,20', chin = hiss ? '84,82 66,100 34,100 16,82' : '84,76 64,90 36,90 16,76', R = flip(L).split(' ').reverse().join(' ');
  g.append(poly(`${L} ${R} ${chin}`, o.c));
  if (o.cal) g.append(poly(`${L} 47,40 36,58 14,62`, C.org), poly(`${R.split(' ').slice(0, 4).join(' ')} ${flat ? '96,52' : '94,46'} 88,60 68,56 56,38 58,20`, C.ink));
  if (o.siam) g.append(poly('50,32 70,42 82,58 78,78 64,90 36,90 22,78 18,58 30,42', C.brn), ...two(flat ? '4,52 -10,22 24,26' : '6,46 9,3 35,20', C.brn));
  if (o.tab) g.append(poly('45,20 55,20 50,40', o.tab), ...two('32,21 40,20 40,35', o.tab), ...two(flat ? '4,50 1,41 22,50' : '6,44 7,33 23,47', o.tab), ...two('12,65 27,62 17,75', o.tab));
  if (o.tux) g.append(poly('50,28 57,54 72,62 80,78 64,90 36,90 20,78 28,62 43,54', C.white));
  if (o.muz && !hiss) g.append(poly('50,57 64,60 74,72 64,90 36,90 26,72 36,60', o.muz));
  g.append(...two(flat ? '0,27 11,42 23,29' : '15,14 17,34 30,24', o.siam ? D.brn : C.pink));
  if (o.brow) g.append(...two('28,36 38,34 38,39 30,41', o.brow));

  const pups = s('g', {}), pup = (x, y, w = 5, h = 8) => poly(`${x - w},${y - h * 0.5} ${x - w * 0.5},${y - h} ${x + w * 0.5},${y - h} ${x + w},${y - h * 0.5} ${x + w},${y + h * 0.5} ${x + w * 0.5},${y + h} ${x - w * 0.5},${y + h} ${x - w},${y + h * 0.5}`, C.ink);
  const lid = o.c === C.ink ? D.ink : o.c === C.white ? D.grey : o.d, rim = o.c === C.white || o.c === C.peach && !o.siam ? C.ink : null;
  if (look === 'open') { g.append(...two('19,51 27,41 39,42 46,53 38,62 26,61', o.e)); pups.append(pup(33, 52), pup(67, 52)); }
  if (look === 'wide') { g.append(...two('17,50 24,38 40,38 47,51 40,64 24,64', o.e)); pups.append(pup(32, 51, 8, 10), pup(68, 51, 8, 10), rect(28, 44, 5, 5, C.white), rect(64, 44, 5, 5, C.white)); }
  if (look === 'smug') { g.append(...two('19,51 47,51 39,61 26,61', o.e)); pups.append(...[33, 67].map(x => poly(`${x - 5},51 ${x + 5},51 ${x + 4},59 ${x - 4},59`, C.ink))); g.append(pups, ...two('16,46 48,46 47,52 19,52', lid)); }
  if (look === 'stare') { g.append(...two('18,43 47,53 40,62 24,60', o.e)); pups.append(pup(34, 54, 4, 6), pup(66, 54, 4, 6)); g.append(pups, ...two('13,34 50,48 49,55 17,45', lid)); }
  if (look === 'sad') { g.append(...two('19,56 24,48 44,44 45,56 37,63 25,63', o.e)); pups.append(pup(31, 56, 4.5, 6), pup(65, 56, 4.5, 6)); g.append(pups, ...two('15,50 42,36 45,42 18,56', lid)); }
  if (look === 'hiss') { g.append(...two('15,42 46,55 38,62 21,56', o.e)); pups.append(pup(33, 54, 2.4, 5), pup(67, 54, 2.4, 5)); g.append(pups, ...two('10,33 48,50 47,56 14,43', lid)); }
  if (look === 'shut') g.append(line('M21 54 32 59 44 54M56 54 68 59 79 54', o.siam ? C.peach : o.m === C.ink && !o.cal ? C.ink : o.cal ? C.ink : C.grey, 4.5));
  if (look === 'happy') g.append(line('M21 56 32 46 44 56M56 56 68 46 79 56', o.siam ? C.water : o.c === C.white && !o.cal ? C.ink : o.e, 5.5));
  if (!pups.parentNode) g.append(pups);
  g.pups = pups; if (rim) g.dataset.rim = 1;

  if (hiss) g.append(poly('50,64 72,68 80,82 66,102 34,102 20,82 28,68', o.siam ? D.brn : C.red), poly('50,64 72,68 76,76 24,76 28,68', D.red), poly('50,88 63,93 62,102 38,102 37,93', C.pink), ...two('29,67 40,66 35,85', C.white), ...two('38,102 45,102 41,91', C.white), poly('43,56 57,56 50,64', C.pink), ...two('44,47 47,46 46,54 43,54', lid));
  else { const m = o.siam ? C.peach : o.m; g.append(poly('43,63 57,63 50,71', C.pink)); g.append(look === 'smug' || look === 'happy' ? line('M50 71V76L40 78 35 73M50 76 60 78 65 73', m, 3) : look === 'sad' ? line('M41 81 50 75 59 81', m, 3) : look === 'wide' ? poly('45,74 55,74 57,80 50,84 43,80', o.c === C.ink && !o.tux ? D.red : C.ink) : line('M50 71V75L41 80M50 75 59 80', m, 3)); }
  g.append(line(hiss ? 'M-8 58 14 64M-8 76 14 74M108 58 86 64M108 76 86 74' : 'M-2 58 17 63M-2 73 17 70M102 58 83 63M102 73 83 70', o.w, 2.6));
  return g;
}

/* ── 온몸. 발끝 가운데가 (0, 0). pose: sit loaf hang ── */
export function body(i, pose = 'sit', look = 'open') {
  const o = CATS[i], g = s('g', {}), tc = o.tail || o.c, tail = s('g', {}), T = (...e) => { tail.append(...e); return tail; }; let h;
  if (pose === 'loaf') {
    h = at(-66, -74, 0.8, head(o, look)); g.append(poly('-50,0 -58,-20 -46,-44 -16,-60 28,-58 54,-40 64,-14 56,0', o.c), poly('28,-58 54,-40 64,-14 56,0 14,0 40,-24', o.d));
    if (o.tab) g.append(poly('-4,-60 8,-60 6,-40', o.tab), poly('20,-59 31,-57 24,-38', o.tab), poly('42,-50 52,-41 38,-32', o.tab));
    if (o.cal) g.append(poly('-10,-59 28,-58 40,-49 30,-30 4,-34', C.org), poly('48,-44 54,-40 64,-14 56,0 44,-8', C.ink));
    g.append(T(poly('52,0 66,-12 46,-24 10,-20 -4,-8 4,0', tc), o.t && poly('10,-20 -4,-8 4,0 16,0 20,-20', o.t), poly('52,0 66,-12 58,-17 40,-6 4,0', o.tail ? D.brn : o.d)), h);
  } else {
    const hang = pose === 'hang'; h = at(-50, -176, 1, head(o, look));
    if (hang) {
      g.append(T(poly('-5,46 7,46 14,96 6,122 -4,120 2,96', tc), o.t && poly('12,96 6,122 -4,120 2,96', o.t)), poly('-27,36 -7,36 -8,84 -26,84', o.d), poly('27,36 7,36 8,84 26,84', o.d), poly('-27,84 -7,84 -8,98 -28,98', o.p), poly('27,84 7,84 8,98 28,98', o.p));
      g.append(poly('-20,-100 20,-100 25,-40 31,24 24,52 -24,52 -31,24 -25,-40', o.c), poly('8,-100 20,-100 25,-40 31,24 24,52 6,52 14,10', o.d));
      if (o.chest) g.append(poly('-13,-98 13,-98 12,-20 0,20 -12,-20', o.chest)); if (o.tab) g.append(poly('-27,-14 -12,-9 -28,-2', o.tab), poly('-30,14 -14,18 -30,26', o.tab), poly('27,-14 14,-9 28,-2', o.tab), poly('30,14 16,18 30,26', o.tab)); if (o.cal) g.append(poly('-25,-40 -8,-30 -6,10 -31,24 -28,-6', C.org), poly('25,-40 31,24 24,52 10,40 14,0', C.ink));
      g.append(poly('-22,-92 -10,-92 -14,-40 -31,-40', o.c), poly('22,-92 10,-92 14,-40 31,-40', o.d), poly('-31,-40 -14,-40 -15,-26 -32,-26', o.p), poly('31,-40 14,-40 15,-26 32,-26', o.p));
    } else {
      g.append(T(poly('24,0 58,0 74,-16 74,-62 61,-64 60,-24 50,-14 24,-14', tc), o.t && poly('74,-46 74,-62 61,-64 60.5,-46', o.t), !o.t && o.tab && [poly('74,-50 74,-42 60.6,-40 60.6,-48', o.tab), poly('74,-32 74,-24 60,-24 60.4,-30', o.tab)]));
      g.append(poly('-22,-100 22,-100 34,-60 43,-24 40,0 -40,0 -43,-24 -34,-60', o.c), poly('10,-100 22,-100 34,-60 43,-24 40,0 23,0 26,-40', o.d));
      if (o.tab) g.append(poly('-32,-64 -17,-58 -36,-52', o.tab), poly('-39,-40 -22,-35 -42,-28', o.tab), poly('32,-64 20,-58 36,-52', o.tab), poly('39,-40 26,-35 42,-28', o.tab)); if (o.cal) g.append(poly('-34,-60 -18,-74 -10,-44 -26,-14 -43,-24', C.org), poly('34,-60 43,-24 40,0 24,0 20,-36', C.ink));
      g.append(o.chest && poly('-15,-98 15,-98 12,-66 0,-46 -12,-66', o.chest), rect(-1.5, -42, 3, 42, o.d), poly('-22,0 -20,-13 -3,-13 -3,0', o.p), poly('22,0 20,-13 3,-13 3,0', o.p));
    }
    g.append(h);
  }
  g.tail = tail; g.pups = h.firstChild.pups; return g;
}
// 왕관이 놓일 머리 위 자리와 상자에 들어갔을 때의 자리
export const TOP = { sit: [0, -158], loaf: [-26, -60], hang: [0, -158] };

/* ── 마주 선 얼굴(가까이). 얼굴 가운데가 (0, 0) ── */
export function bust(i, look) {
  const o = CATS[i], hiss = look === 'hiss', g = s('g', {}), h = head(o, look);
  if (hiss) g.append(poly(range(30).map(k => { const a = (k / 30) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 60 : 80 + (k % 4) * 3; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.92 + 8).toFixed(1)}`; }).join(' '), o.d), poly('-46,30 -78,54 -62,62 -96,88 -74,94 -104,124 -80,128 -98,160 98,160 80,128 104,124 74,94 96,88 62,62 78,54 46,30', o.d), poly('-34,30 34,30 58,86 66,160 -66,160 -58,86', o.c));
  else g.append(poly('-34,28 34,28 62,82 74,160 -74,160 -62,82', o.c), poly('14,34 34,28 62,82 74,160 40,160', o.d));
  if (o.tab) g.append(poly('-58,86 -30,92 -64,104', o.tab), poly('58,86 34,92 64,104', o.tab), poly('-66,122 -36,126 -70,138', o.tab), poly('66,122 38,126 70,138', o.tab)); if (o.cal) g.append(poly('-34,30 -10,44 -26,110 -70,140 -60,84', C.org), poly('58,82 72,160 34,160 28,110', C.ink));
  if (o.chest || o.tux) g.append(poly('-20,30 20,30 24,90 0,130 -24,90', o.chest)); g.append(at(-50, -48, 1, h)); g.pups = h.pups; return g;
}

/* ── 씌울 것. 아래 가운데가 (0, 0) ── */
export const crown = n => s('g', {}, poly('-40,0 -47,-48 -23,-26 0,-62 23,-26 47,-48 40,0', n === 2 ? C.grey : C.yel), poly('12,0 23,-26 47,-48 40,0', n === 2 ? D.grey : D.yel), rect(-41, -10, 82, 12, n === 2 ? D.grey : D.org), ...[[-47, -50], [0, -64], [47, -50]].map(([x, y], i) => poly(`${x},${y - 7} ${x + 7},${y} ${x},${y + 7} ${x - 7},${y}`, i === 1 ? C.red : C.sky)), n ? txt(0, -14, n, { size: 30 }) : poly('0,-34 9,-23 0,-12 -9,-23', C.red));
// 상자: 비었을 때는 안쪽이 보이고, 고양이가 들어가면 앞면만
export const box = full => s('g', {}, !full && poly('-58,-56 58,-56 46,-78 -46,-78', D.brn), !full && poly('-46,-78 46,-78 52,-98 -40,-98', D.peach), poly('-58,-56 -84,-66 -80,-36 -57,-44', C.peach), poly('58,-56 84,-66 80,-36 57,-44', C.peach), poly('-60,-58 60,-58 54,0 -54,0', D.peach), rect(-60, -58, 120, 7, C.peach), poly('-30,-20 -14,-34 12,-33 24,-24 36,-35 36,-9 24,-19 12,-11 -14,-10', C.sky), rect(-18, -27, 5, 5, C.white));
export const cushion = () => s('g', {}, poly('-54,0 -60,-9 -52,-18 52,-18 60,-9 54,0', C.red), poly('-54,0 -60,-9 60,-9 54,0', D.red));

export const dish = () => s('g', {}, poly('-42,-34 -30,-48 -8,-56 18,-54 36,-44 42,-34', C.brn), rect(-22, -46, 8, 7, D.brn), rect(4, -50, 8, 7, D.brn), rect(20, -42, 8, 6, D.brn), poly('-52,-34 52,-34 62,0 -62,0', C.sky), rect(-54, -38, 108, 8, D.sky), poly('-26,-16 -12,-25 8,-24 18,-17 28,-25 28,-6 18,-14 8,-8 -12,-7', C.white));

/* ── 골목 ── */
// 기와 얹은 담 윗면. y 가 고양이가 앉는 높이
export const tiles = (x0, x1, y) => s('g', {}, rect(x0, y + 6, x1 - x0, 20, D.grey), ...range(Math.ceil((x1 - x0) / 48)).map(i => { const x = x0 + 24 + i * 48; return [rect(x - 14, y + 4, 28, 26, C.ink), poly(`${x - 14},${y + 28} ${x + 14},${y + 28} ${x + 9},${y + 41} ${x - 9},${y + 41}`, C.ink), poly(`${x - 6},${y + 24} ${x + 6},${y + 24} ${x + 6},${y + 33} ${x - 6},${y + 33}`, D.grey)]; }).flat(), rect(x0, y - 2, x1 - x0, 12, D.ink), rect(x0, y - 2, x1 - x0, 4, C.ink));
export const wall = (x0, x1, y0, y1, c = C.lime, d = D.lime) => s('g', {}, rect(x0, y0, x1 - x0, y1 - y0, c), ...range(Math.ceil((y1 - y0) / 42)).map(r => range(Math.ceil((x1 - x0) / 300)).map(i => { const x = x0 + i * 300 + (r % 2) * 150 + ((i * 53 + r * 31) % 60), y = y0 + 22 + r * 42; return y + 12 < y1 && rect(x, y, 66, 11, d); })).flat());
export const bench = (x0, x1, y, g) => s('g', {}, ...range(Math.max(2, Math.round((x1 - x0) / 300) + 1)).map((i, _, a) => rect(x0 + 18 + ((x1 - x0 - 52) * i) / (a.length - 1), y + 16, 16, g - y - 16, D.brn)), rect(x0, y, x1 - x0, 18, C.brn), rect(x0, y + 12, x1 - x0, 6, D.brn));
export const spark = (r, n, a, b) => s('g', {}, poly(range(n * 2).map(i => { const t = (i / n) * Math.PI, q = i % 2 ? r * 0.62 : r; return `${(Math.cos(t) * q).toFixed(1)},${(Math.sin(t) * q).toFixed(1)}`; }).join(' '), a), b && poly(range(n * 2).map(i => { const t = (i / n) * Math.PI, q = (i % 2 ? r * 0.62 : r) * 0.66; return `${(Math.cos(t) * q).toFixed(1)},${(Math.sin(t) * q).toFixed(1)}`; }).join(' '), b));
export const bolt = c => poly('8,-92 -30,8 -4,4 -14,92 32,-18 4,-12', c);
export { circ };
