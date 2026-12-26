// 지폐 감별의 그림: 지폐, 봉투, 돈통, 감지기, 갈림문. 따로 적지 않으면 가운데가 (0, 0).
import { C, D, s, obj, poly, rect, circ, line, txt, range } from '../js/core.js';

const at = (x, y, k, ...g) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...g);
const ngon = (n, r, color, x = 0, y = 0) => poly(range(n).map(i => `${(x + r * Math.sin((i * 2 * Math.PI) / n)).toFixed(1)},${(y - r * Math.cos((i * 2 * Math.PI) / n)).toFixed(1)}`).join(' '), color);

/* ── 지폐에 그려진 그림. 72×52 쯤 ── */
const flower = (x, y, k) => at(x, y, k, range(5).map(i => ngon(6, 9.5, C.pink, 12 * Math.sin(i * 1.2566), -12 * Math.cos(i * 1.2566))), ngon(6, 5.5, C.yel));
const plum = () => s('g', {}, line('M-34 24 -10 8 8 12 26 -4M-10 8 -18 -8', C.brn, 5), flower(10, -10, 1), flower(-20, -12, 0.72), flower(27, 12, 0.6));
const melon = () => s('g', {}, poly('-36,-12 36,-12 27,12 11,25 -11,25 -27,12', C.grn), poly('-30,-12 30,-12 22,9 9,19 -9,19 -22,9', C.white), poly('-26,-12 26,-12 18,6 7,14 -7,14 -18,6', C.red), ...[[-13, -6], [0, -4], [13, -6], [-6, 5], [6, 5]].map(([x, y]) => rect(x - 2, y, 4, 5, C.ink)));
const peaks = () => s('g', {}, circ(-23, -15, 9, C.red), circ(23, -15, 9, C.white), poly('-36,26 -36,14 -26,0 -17,13 -9,-2 0,-20 9,-2 17,13 26,0 36,14 36,26', C.lime), poly('0,-20 9,-2 17,13 26,0 36,14 36,26 22,26 8,8', D.lime));
const grape = () => s('g', {}, line('M0 -27V-14', C.brn, 5), poly('3,-20 14,-31 31,-26 24,-12 9,-12', C.grn), ...[[-17, -7], [0, -9], [17, -5], [-9, 5], [8, 6], [0, 18]].map(([x, y], i) => circ(x, y, 9.5, i % 2 ? D.sky : C.sky)));
const dome = () => s('g', {}, rect(-2, -31, 4, 12, C.white), poly('-17,1 -13,-14 0,-23 13,-14 17,1', C.white), poly('0,-23 13,-14 17,1 5,1', D.white), rect(-31, 1, 62, 16, D.lime), ...[-29, -17, -5, 7, 19].map(x => rect(x, 1, 8, 16, C.white)), rect(-35, 16, 70, 9, C.white));
const fuji = () => s('g', {}, circ(20, -14, 11, C.red), poly('-36,25 -8,-17 8,-17 36,25', C.water), poly('8,-17 36,25 14,25 2,-4', D.water), poly('-8,-17 8,-17 17,-4 9,1 3,-5 -3,2 -9,-4 -17,-4', C.white));
const bridge = () => s('g', {}, rect(-36, 17, 72, 9, C.water), s('path', { d: 'M-36 -10H36V20H28V12L22 5H14L8 12V20H-8V12L-14 5H-22L-28 12V20H-36z', fill: C.white }), rect(-36, -10, 72, 6, D.white), ...[-34, -12, 8, 30].map(x => rect(x, -19, 4, 10, C.white)));
const fort = () => s('g', {}, poly('-36,25 -36,4 -14,-3 -14,25', D.yel), poly('36,25 36,8 14,-3 14,25', D.yel), rect(-17, -11, 34, 36, C.yel), ...[-17, -4.5, 8].map(x => rect(x, -20, 9, 10, C.yel)), rect(-6, 9, 12, 16, D.red), rect(-10, -5, 7, 8, D.red), rect(3, -5, 7, 8, D.red));

// 바탕색, 글자색, 그림, 기호(다른 나라 돈)
const LOOK = {
  천: ['water', C.ink, plum], 오천: ['org', C.ink, melon], 만: ['grn', C.white, peaks], 오만: ['yel', C.ink, grape],
  달러: ['lime', C.ink, dome, 'M14 -10V-16H-13V0H13V16H-14V10M0 -25V25'], 엔: ['brn', C.white, fuji, 'M-16 -21 0 0 16 -21M0 0V22M-15 3H15M-15 13H15'],
  유로: ['sky', C.white, bridge, 'M16 -13 9 -20H-2L-11 -11V11L-2 20H9L16 13M-20 -5H6M-20 6H4'], 위안: ['red', C.white, fort, 'M-12 -19H12M-19 -6H19M-7 -6V4L-17 19M7 -6V18H18V10'],
};
export const colorOf = k => LOOK[k][0];
// 지폐 이름. 우리 돈은 글자, 다른 나라 돈은 기호. stack 이면 두 글자를 세로로 쌓는다.
export function sign(k, size, stack) {
  const [, ink, , sym] = LOOK[k];
  if (sym) return at(0, 0, size / 50, line(sym, ink, 8));
  if (stack && k.length > 1) return s('g', {}, [...k].map((c, i) => txt(0, (i - 0.5) * size * 0.8 + size * 0.3, c, { size: size * 0.84, color: ink })));
  return txt(0, size * 0.35, k, { size, color: ink });
}

/* ── 얼룩: 쏟은 커피. 덮은 칸은 까맣게 읽힌다 ── */
function blot(cells, box, u) {
  const c = cells.map(i => { const [x, y] = box(i); return [x + u / 2, y + u / 2, i]; }), g = s('g', {}), f = n => n.toFixed(1);
  for (const [x, y, i] of c) for (const [p, q, j] of c) if (j > i && Math.abs(x - p) + Math.abs(y - q) < u * 1.1) g.append(rect(x === p ? x - u * 0.46 : x, y === q ? y - u * 0.46 : y, x === p ? u * 0.92 : u, y === q ? u * 0.92 : u, D.brn));
  for (const [x, y, i] of c) g.append(poly(range(10).map(k => { const r = u * (0.6 + (((i * 3 + k * 7) % 5) / 5) * 0.16), a = (k * Math.PI) / 5; return `${f(x + r * Math.sin(a))},${f(y - r * Math.cos(a))}`; }).join(' '), D.brn));
  const [x, y] = c[0], [p, q] = c[c.length - 1];
  g.append(poly(`${f(x - u * 0.36)},${f(y + u * 0.1)} ${f(x - u * 0.26)},${f(y - u * 0.3)} ${f(x + u * 0.16)},${f(y - u * 0.4)} ${f(x - u * 0.1)},${f(y - u * 0.18)}`, C.brn), ngon(6, u * 0.15, D.brn, x - u * 0.88, y - u * 0.62), ngon(6, u * 0.11, D.brn, x - u * 0.5, y - u * 0.9), ngon(6, u * 0.17, D.brn, p + u * 0.84, q + u * 0.6), ngon(6, u * 0.1, D.brn, p + u * 0.5, q + u * 0.86));
  return g;
}

/* ── 지폐 한 장. 오른쪽에 4×4 칸 무늬가 있다. n = {kind, cells, stain, fake} ── */
export function note(n, w, h) {
  const [c, , art] = LOOK[n.kind], p = h - 12, u = p / 4, x0 = w / 2 - 6 - p, y0 = -p / 2, small = w < 210, gap = small ? 1.3 : 0.9, grid = ['grn', 'sky', 'brn'].includes(c) ? C[c] : D[c], l = -w / 2 + 4, mid = (l + x0 - 4) / 2;
  const box = i => [x0 + (i % 4) * u, y0 + Math.floor(i / 4) * u];
  const g = s('g', {}, rect(-w / 2, -h / 2, w, h, C.white), rect(l, -h / 2 + 4, w - 8, h - 8, C[c]), poly(`${l},${h / 2 - 4} ${l},${h / 2 - 4 - h * 0.34} ${x0 - 4},${h / 2 - 4 - h * 0.12} ${x0 - 4},${h / 2 - 4}`, D[c]),
    small ? (n.kind.length > 1 && !LOOK[n.kind][3] ? at(mid, n.fake ? -18 : 0, 1, sign(n.kind, n.fake ? 34 : 42, true)) : [at(mid, -h * 0.2, 1, sign(n.kind, LOOK[n.kind][3] ? 37 : 42)), !n.fake && at(mid, h * 0.25, Math.min(0.62, (x0 - l - 8) / 74), art())]) : [at(l + (x0 - l) * 0.27, 2, Math.min(h / 82, ((x0 - l) * 0.48) / 72), art()), at(l + (x0 - l) * 0.75, 0, 1, sign(n.kind, Math.min(h * (n.kind.length > 1 ? 0.41 : 0.52), (x0 - l) * (n.kind.length > 1 ? 0.25 : 0.4))))],
    rect(x0 - 3, y0 - 3, p + 6, p + 6, grid), n.cells.map((v, i) => { const [x, y] = box(i); return rect(x + gap, y + gap, u - gap * 2, u - gap * 2, v ? C.ink : C.white); }));
  if (n.stain) g.append(blot(n.stain, box, u));
  if (n.fake) g.append(s('g', { transform: `translate(${-w / 2 - 8} ${h / 2 - 33}) rotate(-4)` }, poly('0,0 58,0 52,16 58,32 0,32', C.red), txt(27, 26, '가짜', { size: 28, color: C.white })));
  g.box = box; g.u = u; return g;
}
// 감지기가 놓인 칸을 지폐 위에 테두리로 보여 준다. i 가 음수면 가리키기만 한 칸. dirt 면 얼룩진 칸이라 까맣게 읽힌다.
export const TINT = ['red', 'yel', 'lime'];
export const mark = (i, [x, y], u, dirt) => s('g', {}, dirt ? rect(x + 1, y + 1, u - 2, u - 2, C.ink) : null, rect(x - 1, y - 1, u + 2, u + 2, 'none', { stroke: i < 0 ? C.white : C.ink, 'stroke-width': 8 }), rect(x - 1, y - 1, u + 2, u + 2, 'none', { stroke: i < 0 ? C.org : C[TINT[i]], 'stroke-width': 4.6 }));

// 기계 속을 지나는 작은 지폐 68×42
export function mini(n) {
  const [c] = LOOK[n.kind];
  return s('g', {}, rect(-34, -21, 68, 42, C.white), rect(-31, -18, 62, 36, C[c]), poly('16,-18 31,-18 31,18 4,18', D[c]), sign(n.kind, 31), n.stain && [ngon(7, 11, D.brn, 23, 10), ngon(6, 6, D.brn, 12, 15), ngon(6, 4, D.brn, 29, -5)], n.fake && [poly('6,-21 34,-21 34,7', C.red), line('M20 -17 30 -7M30 -17 20 -7', C.white, 4)]);
}

/* ── 세 구멍 봉투 220×186 ── */
export function envelope(n, holes) {
  const u = 37, x0 = -98, y0 = -74, q = i => [x0 + (i % 4) * u, y0 + Math.floor(i / 4) * u];
  return s('g', {}, rect(-110, -93, 220, 186, C.peach), poly('84,-93 110,-93 110,93 84,93', D.peach), rect(-110, 83, 220, 10, D.peach), range(5).map(i => [rect(x0 + i * u - 1, y0, 2, 4 * u, D.peach), rect(x0, y0 + i * u - 1, 4 * u, 2, D.peach)]),
    holes.map(i => { const [x, y] = q(i); return [rect(x - 3, y - 3, u + 6, u + 6, C.brn), rect(x + 1, y + 1, u - 2, u - 2, n.cells[i] ? C.ink : C.white)]; }), at(79, -61, 1, rect(-20, -23, 40, 46, C.white), rect(-15, -18, 30, 36, C.red), ngon(5, 9, C.yel)), rect(62, 44, 34, 6, C.brn), rect(72, 58, 24, 6, C.brn));
}
// 돈통: 앞판 색이 지폐와 같다. 입구 뒤와 앞판을 나눠 준다(지폐가 사이로 들어간다).
export function till(k, w, h) {
  const c = LOOK[k][0], y = -h / 2;
  return { back: s('g', {}, rect(-w / 2, y - 6, w, 40, C.ink), rect(-w / 2, y - 6, w, 8, D.ink)), front: s('g', {}, poly(`${-w / 2 - 8},${y + 26} ${w / 2 + 8},${y + 26} ${w / 2 - 4},${h / 2} ${-w / 2 + 4},${h / 2}`, C[c]), poly(`${w / 2 - 22},${y + 26} ${w / 2 + 8},${y + 26} ${w / 2 - 4},${h / 2} ${w / 2 - 28},${h / 2}`, D[c]), rect(-w / 2 - 8, y + 26, w + 16, 8, C.white), at(0, h * 0.12, 1, txt(0, 14, k + ' 원', { size: 40, color: LOOK[k][1] })), rect(-26, h / 2 - 20, 52, 9, D[c])) };
}

/* ── 감지기: 네모 돋보기. 칸에 놓으면 손잡이가 접히고 유리 너머로 칸이 보인다. g 는 칸 크기 ── */
export function eye(i, g) {
  const a = g / 2 + 4, b = g / 2 - 9, c = TINT[i], grip = s('g', {}, line(`M${a - 2} ${a - 2}L${a + 17} ${a + 17}`, C.ink, 19), line(`M${a + 7} ${a + 7}L${a + 14} ${a + 14}`, C[c], 7)), glass = s('g', {}, rect(-b - 1, -b - 1, 2 * b + 2, 2 * b + 2, C.white), poly(`${-b - 1},${b + 1} ${-b - 1},${b * 0.2} ${b * 0.2},${-b - 1} ${b + 1},${-b - 1} ${b + 1},${-b * 0.5} ${-b * 0.5},${b + 1}`, C.water));
  const el = s('g', {}, rect(-a - 6, -a - 6, 2 * a + 12, 2 * a + 12, 'transparent'), grip, glass, s('path', { d: `M${-a + 9} ${-a}H${a}V${a - 9}L${a - 9} ${a}H${-a}V${-a + 9}zM${-b} ${-b}V${b}H${b}V${-b}z`, fill: C[c], 'fill-rule': 'evenodd' }), poly(`${a},${-a} ${a},${a - 9} ${a - 9},${a} ${-a},${a} ${-a},${a - 5} ${a - 11},${a - 5} ${a - 5},${a - 11} ${a - 5},${-a}`, D[c]),
    rect(-a - 5, -a - 5, 31, 33, C.ink), txt(-a + 10.5, -a + 22, i + 1, { size: 29, color: C[c] }));
  return { el, hold(up) { grip.setAttribute('opacity', up ? 1 : 0); }, clear(on) { glass.setAttribute('opacity', on ? 0 : 1); } };
}
// 갈림문: 창에 읽은 칸이 뜬다. 까만 칸이면 오른쪽을 막아 왼쪽으로, 하얀 칸이면 왼쪽을 막아 오른쪽으로 보낸다.
export function gate(j, k = 1) {
  const c = TINT[j], arm = obj({ y: 16 }, poly('-6,2 6,2 4,-46 -4,-46', C.white), poly('1,2 6,2 4,-46 1,-46', D.white)), win = rect(-13, 25, 26, 26, D[c]), num = txt(0, 48, j + 1, { size: 28, color: j === 0 ? C.white : C.ink });
  const el = s('g', {}, arm, circ(0, 16, 8, C.white), poly('-25,26 -17,17 17,17 25,26 25,50 17,59 -17,59 -25,50', C[c]), poly('17,59 25,50 25,26 17,17 13,17 13,59', D[c]), win, num);
  return { el, arm, show(v) { win.setAttribute('fill', v == null ? D[c] : v ? C.ink : C.white); num.setAttribute('opacity', v == null ? 1 : 0); } };
}
// 통 앞판. code 는 이 통으로 오는 칸 차례(까만 칸 1, 하얀 칸 0)
export function drawer(w, h, code) {
  const gap = w < 90 ? 3 : 5, u = Math.min(22, (w - (w < 90 ? 14 : 20)) / code.length - gap), t = code.length * (u + gap) - gap;
  return s('g', {}, poly(`${-w / 2},0 ${w / 2},0 ${w / 2 - 4},${h} ${-w / 2 + 4},${h}`, C.grn), poly(`${w / 2 - 12},0 ${w / 2},0 ${w / 2 - 4},${h} ${w / 2 - 15},${h}`, D.grn), rect(-w / 2, 0, w, 7, C.white), code.map((v, i) => rect(-t / 2 + i * (u + gap), h * 0.3, u, u, v ? C.ink : C.white)), rect(-14, h - 16, 28, 7, D.grn));
}
// 섞인 지폐를 두르는 빨간 테
export const ring = (w, h) => s('g', {}, rect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 'none', { stroke: C.red, 'stroke-width': w < 210 ? 6 : 8 }), s('g', { transform: `translate(${-w / 2 + (w < 210 ? 11 : 16)} ${-h / 2 + (w < 210 ? 10 : 14)}) scale(${w < 210 ? 0.5 : 0.62})` }, cross()));
export const cross = () => s('g', {}, poly('-26,-11 -11,-26 11,-26 26,-11 26,11 11,26 -11,26 -26,11', C.red), line('M-10 -10 10 10M10 -10 -10 10', C.white, 9));

export function siren() {
  const beam = s('g', { opacity: 0 }, poly('-20,-14 -76,-50 -86,-18', C.yel), poly('20,-14 76,-50 86,-18', C.yel), poly('0,-26 -16,-82 16,-82', C.yel));
  return { beam, el: s('g', {}, beam, poly('-25,14 -25,-8 -14,-25 14,-25 25,-8 25,14', C.red), poly('6,-25 14,-25 25,-8 25,14 11,14', D.red), rect(-15, -13, 7, 19, C.pink), rect(-34, 13, 68, 15, C.ink)) };
}
// 톱니: 이 n개, 바깥 반지름 r
export const gear = (n, r) => s('g', {}, poly(range(n).flatMap(i => [[-0.32, 0.8], [-0.2, 1], [0.2, 1], [0.32, 0.8]].map(([d, k]) => { const a = ((i + d) * 2 * Math.PI) / n; return `${(r * k * Math.sin(a)).toFixed(1)},${(-r * k * Math.cos(a)).toFixed(1)}`; })).join(' '), D.grey), ngon(8, r * 0.52, C.grey), range(4).map(i => { const a = (i * Math.PI) / 2; return line(`M0 0L${(r * 0.6 * Math.sin(a)).toFixed(1)} ${(-r * 0.6 * Math.cos(a)).toFixed(1)}`, D.grey, r * 0.17); }), ngon(6, r * 0.2, C.ink));
export const coins = n => s('g', {}, range(n).map(i => { const x = [0, 5, -4, 2, -2][i % 5], y = -14 * (i + 1); return [rect(x - 30, y, 60, 14, C.yel), rect(x + 10, y, 20, 14, D.yel), rect(x - 30, y + 11, 60, 3, D.yel)]; }));
export const wad = (k, n = 5) => s('g', {}, range(n).map(i => rect(-56 + (i % 2) * 3, -10 * (i + 1), 112, 10, i % 2 ? D[LOOK[k][0]] : C[LOOK[k][0]])), poly(`-60,${-10 * n} -44,${-10 * n - 14} 68,${-10 * n - 14} 59,${-10 * n}`, C[LOOK[k][0]]), poly(`-14,${-10 * n - 14} 14,${-10 * n - 14} 4,${-10 * n} 4,0 -22,0 -22,${-10 * n}`, C.white));
// 움직이는 벨트. tread 를 옮기면 흐른다.
export function belt(x0, x1, y) {
  const n = Math.ceil((x1 - x0) / 60) + 1, tread = s('g', {}, range(n).map(i => rect(x0 + i * 60, y + 4, 30, 6, D.sky)));
  return { tread, el: s('g', {}, rect(x0, y, x1 - x0, 34, C.ink), tread, range(Math.floor((x1 - x0) / 84)).map(i => [circ(x0 + 46 + i * 84, y + 34, 15, D.grey), circ(x0 + 46 + i * 84, y + 34, 6, C.ink)])) };
}
