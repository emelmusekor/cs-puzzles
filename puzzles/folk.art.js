// 연못 그림: 개구리, 징검돌, 널빤지 화살표, 연꽃, 두루마리 악보.
import { C, D, s, poly, rect, circ, line, txt, range } from '../js/core.js';

export const POND = { lite: '#5CC0C7', deep: '#2C8FA3' };
// 음마다 정한 색: [돌 옆면, 글자]
export const TINT = { 솔: ['sky', 'white'], 라: ['grn', 'white'], 도: ['red', 'white'], 레: ['org', 'ink'], 미: ['yel', 'ink'] };

/* ── 개구리: 앉은 모습은 발밑이 (0, 0), 뛰는 모습은 몸 가운데가 (0, 0) ── */
const eyeball = (x, y, r, A, look) => s('g', {}, circ(x, y, r, A), look === 'x' ? line(`M${x - 7} ${y - 7} ${x + 7} ${y + 7}M${x - 7} ${y + 7} ${x + 7} ${y - 7}`, C.ink, 5) : look === 'shut' ? line(`M${x - 9} ${y + 1} ${x} ${y + 6} ${x + 9} ${y + 1}`, C.ink, 5) : [circ(x, y - 1, r * 0.72, C.white), circ(x, y, r * 0.38, C.ink)]);
export function frog(c = 'lime', pose = 'sit') {
  const A = C[c], B = D[c], sing = pose === 'sing';
  if (pose === 'leap') return s('g', {},
    line('M-20 6 -58 -4 -94 20', B, 15), poly('-86,14 -100,10 -118,26 -106,36 -90,30', B), line('M-14 14 -46 14 -76 38', A, 15), poly('-68,32 -82,30 -98,48 -86,56 -70,48', A),
    line('M22 16 44 32 64 30', B, 11), poly('60,22 78,24 76,34 62,37', B),
    poly('-38,8 -28,-16 6,-30 40,-26 60,-8 48,12 12,24 -22,24', A), poly('-22,24 12,24 48,12 24,10 -20,14', C.white), eyeball(32, -32, 16, A), line('M60 -8 34 0', C.ink, 5));
  if (pose === 'wet' || pose === 'peek') return s('g', {}, poly('-52,0 -50,-24 -24,-38 24,-38 50,-24 52,0', A), poly('24,-38 50,-24 52,0 30,0 36,-20', B), eyeball(-26, -40, 18, A, pose === 'wet' && 'x'), eyeball(26, -40, 18, A, pose === 'wet' && 'x'), pose === 'wet' && line('M-20 -10 0 -17 20 -10', C.ink, 5));
  const shut = pose === 'glum' || pose === 'blink' ? 'shut' : '';
  return s('g', {},
    poly('-28,-4 -70,0 -76,-26 -58,-50 -30,-44', B), poly('28,-4 70,0 76,-26 58,-50 30,-44', B), poly('-78,2 -72,-9 -34,-9 -26,2', A), poly('78,2 72,-9 34,-9 26,2', A),
    poly('-36,-2 -46,-36 -34,-60 34,-60 46,-36 36,-2', A), poly('-22,-2 -28,-30 -20,-48 20,-48 28,-30 22,-2', C.white),
    poly('-25,3 -22,-26 -10,-28 -8,3', B), poly('25,3 22,-26 10,-28 8,3', B),
    poly('-60,-66 -50,-90 -24,-100 24,-100 50,-90 60,-66 38,-48 -38,-48', A), poly('24,-100 50,-90 60,-66 38,-48 20,-48 40,-70', B),
    eyeball(-29, -101, 19, A, shut), eyeball(29, -101, 19, A, shut), poly('-54,-68 -42,-72 -38,-62 -50,-60', C.pink), poly('54,-68 42,-72 38,-62 50,-60', C.pink),
    sing ? [poly('-22,-74 22,-74 14,-60 -14,-60', C.ink), poly('-40,-34 -26,-58 26,-58 40,-34 24,-12 -24,-12', C.peach), poly('26,-58 40,-34 24,-12 4,-12 20,-36', D.peach)] : pose === 'glum' ? line('M-18 -62 0 -69 18 -62', C.ink, 5) : line('M-30 -72 -12 -65 12 -65 30 -72', C.ink, 5));
}

/* ── 징검돌: 윗면 가운데가 (0, 0) ── */
export const shade = () => poly('-118,46 -84,82 -20,98 52,94 112,60 96,40 -96,40', POND.deep);
export function stone(name) {
  const [c, t] = TINT[name];
  return s('g', {},
    poly('-92,-4 92,-4 84,50 52,76 -44,78 -82,52', C[c]), poly('46,20 92,-4 84,50 52,76', D[c]),
    poly('-92,-4 -66,-34 -8,-44 60,-36 92,-4 50,24 -42,26', C.white), poly('60,-36 92,-4 50,24 -42,26 -60,14 40,8', D.white),
    txt(0, 66, name, { size: 46, font: 'brush', color: C[t] }));
}

/* ── 널빤지 화살표: (ax, ay)에서 (bx, by)로 ── */
export function plank(ax, ay, bx, by, [top, side] = [C.brn, D.brn]) {
  const L = Math.hypot(bx - ax, by - ay) || 1, u = (bx - ax) / L, v = (by - ay) / L, hd = Math.min(36, L * 0.6);
  const P = (d, n) => `${(ax + u * d - v * n).toFixed(1)},${(ay + v * d + u * n).toFixed(1)}`;
  const pts = [P(0, -12), P(L - hd, -12), P(L - hd, -27), P(L, 0), P(L - hd, 27), P(L - hd, 12), P(0, 12)].join(' ');
  const g = s('g', {}, poly(pts, side, { transform: 'translate(0 8)' }), poly(pts, top), L > 70 && [0.16, 0.84].map(k => { const d = 12 + (L - hd - 24) * k; return circ(ax + u * d, ay + v * d, 3.5, side); }));
  g.tint = (a, b) => { g.children[0].setAttribute('fill', b); g.children[1].setAttribute('fill', a); [...g.children].slice(2).forEach(e => e !== g.hit && e.setAttribute('fill', b)); };
  return g;
}

/* ── 물갈퀴 발자국 두 개: 돌 윗면에 놓인다 ── */
export const prints = c => s('g', {}, ...[-1, 1].map(i => s('g', { transform: `translate(${i * 27} -8) scale(${i} 1) rotate(14)` }, poly('-6,16 -20,-8 -11,-6 -7,-20 1,-8 11,-18 12,-4 22,-4 8,16', D[c], { transform: 'translate(0 4)' }), poly('-6,16 -20,-8 -11,-6 -7,-20 1,-8 11,-18 12,-4 22,-4 8,16', C[c]))));

/* ── 연꽃: 봉오리와 핀 꽃, 밑이 (0, 0) ── */
const petal = (a, len, w, c) => poly(`0,2 ${-w},${-len * 0.5} 0,${-len} ${w},${-len * 0.5}`, c, { transform: `rotate(${a})` });
export const pad = (x, y, k = 1, c = 'grn') => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, poly('-62,4 -40,-18 6,-24 48,-16 64,4 44,22 -6,28 -46,20', D[c], { transform: 'translate(0 6)' }), poly('-62,4 -40,-18 2,-24 -2,2 30,-21 48,-16 64,4 44,22 -6,28 -46,20', C[c]));
export const lotus = open => s('g', {}, open
  ? [[-66, 46, 12, D.pink], [66, 46, 12, D.pink], [-36, 54, 13, D.pink], [36, 54, 13, D.pink], [0, 60, 14, D.pink], [-52, 44, 13, C.pink], [52, 44, 13, C.pink], [-20, 46, 13, C.pink], [20, 46, 13, C.pink]].map(p => petal(...p)).concat(poly('-9,0 -12,-14 0,-20 12,-14 9,0', C.yel))
  : [poly('-15,-2 -17,-24 0,-54 17,-24 15,-2', C.pink), poly('0,-54 17,-24 15,-2 2,-2 6,-26', D.pink), poly('-15,2 -14,-14 0,-6 14,-14 15,2', C.grn)]);

/* ── 물가의 것들 ── */
export const reeds = (x, y, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` },
  poly('-34,0 -66,-120 -20,0', C.grn), poly('30,0 74,-104 18,0', C.grn), poly('-8,0 -28,-190 6,0', D.grn), poly('8,0 40,-150 22,0', D.grn),
  rect(-3, -214, 6, 214, D.grn), rect(-10, -218, 20, 58, C.brn), rect(2, -218, 8, 58, D.brn), rect(-2, -236, 4, 18, D.grn), rect(-43, -158, 5, 158, D.grn), rect(-50, -168, 18, 48, C.brn), rect(-39, -168, 7, 48, D.brn));
export const willow = (x, y) => s('g', { transform: `translate(${x} ${y})` }, ...[[-96, 74], [-52, 128], [-6, 96], [42, 158], [92, 118], [140, 176]].map(([a, n], j) => s('g', {}, rect(a - 2, 0, 4, n, D.lime), ...range(Math.floor(n / 24)).map(i => poly(`${a},${i * 24 + 6} ${a + ((i + j) % 2 ? 25 : -25)},${i * 24 + 25} ${a},${i * 24 + 23}`, (i + j) % 3 ? C.lime : D.lime)))), poly('-112,-3 -40,-10 60,-9 420,-30 420,6 60,8 -40,3', C.brn), poly('-40,3 60,8 420,6 420,-4 60,1', D.brn));
export const koi = (c = 'org') => s('g', {}, poly('-34,0 -66,-20 -58,0 -66,20', D[c]), poly('-40,0 -10,-17 26,-14 48,0 26,14 -10,17', C[c]), poly('-4,-17 20,-14 14,14 -8,17 2,0', C.white), poly('4,-16 -8,-32 -14,-16', D[c]), poly('4,16 -8,32 -14,16', D[c]));
export const ripple = (x, y, w) => poly(`${x - w},${y} ${x - w * 0.4},${y - 5} ${x + w * 0.5},${y - 4} ${x + w},${y + 1} ${x + w * 0.4},${y + 5} ${x - w * 0.5},${y + 4}`, POND.deep);

/* ── 악보의 음표: 머리 가운데가 (0, 0) ── */
export function note(name, dim) {
  const [c, t] = TINT[name], a = dim ? D.white : C[c];
  return s('g', {}, !dim && [rect(17, -58, 6, 58, a), poly('23,-58 44,-40 40,-22 34,-36 23,-42', a)], poly('-25,-10 -10,-24 10,-24 25,-10 25,10 10,24 -10,24 -25,10', a), txt(0, 10.5, name, { size: 29, font: 'brush', color: dim ? D.grey : C[t] }));
}
// 첫 화면 창문
export function pane(svg) {
  const g = (x, y, k, e) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, e);
  svg.append(rect(0, 0, 240, 150, POND.lite), ripple(44, 84, 30), ripple(204, 72, 26), pad(26, 122, 0.62), g(204, 122, 0.86, lotus(true)), pad(214, 128, 0.5), g(118, 96, 0.68, shade()), g(118, 96, 0.68, stone('도')), g(118, 98, 0.7, frog('lime', 'sing')), g(40, 66, 0.84, note('솔')), g(194, 62, 0.84, note('미')));
}
