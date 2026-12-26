// 밤 옥상 그림: 등불, 여우 요원, 토끼 요원, 도시, 암호 수첩, 낱말마다 물건.
import { C, D, s, obj, poly, rect, circ, line, path, txt, range } from '../js/core.js';

export const NIGHT = '#1B2250', SKY = '#23307A';
export const HUE = { R: [C.red, D.red], G: [C.grn, D.grn], B: [C.sky, D.sky], W: [C.white, D.white] };
export const NAME = { R: '빨강 동그라미', G: '초록 세모', B: '파랑 네모', W: '하양 십자' };
const at = (x, y, e, k = 1, r = 0) => s('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, e);

/* ── 빛의 모양: 색마다 다르다 ── */
export const mark = (c, k = 1, color = c === 'W' ? C.ink : C.white) => s('g', { transform: `scale(${k})` },
  c === 'R' ? circ(0, 0, 17, color) : c === 'G' ? poly('0,-19 20,15 -20,15', color) : c === 'B' ? rect(-16, -16, 32, 32, color) : poly('-7,-20 7,-20 7,-7 20,-7 20,7 7,7 7,20 -7,20 -7,7 -20,7 -20,-7 -7,-7', color));
// 줄머리에 쓰는 색 조각
export const chip = (c, w, h) => s('g', {}, rect(-w / 2, -h / 2, w, h, HUE[c][0]), rect(-w / 2, h / 2 - 6, w, 6, HUE[c][1]), mark(c, Math.min(w, h) / 62));

const burst = range(24).map(i => { const a = (i * Math.PI) / 12, r = i % 2 ? 47 : 62; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r + 2).toFixed(1)}`; }).join(' ');
/* ── 줄에 매단 등: 가운데가 (0, 0), 대략 76×92 ── */
export function lantern(c, lit) {
  if (!c) return s('g', {}, poly('-13,-46 13,-46 19,-35 -19,-35', D.grey), poly('-24,-35 24,-35 37,-18 37,22 24,38 -24,38 -37,22 -37,-18', D.grey), poly('-18,-26 18,-26 28,-13 28,17 18,29 -18,29 -28,17 -28,-13', NIGHT));
  const [a, b] = HUE[c];
  return s('g', {}, lit && poly(burst, C.yel), poly('-13,-46 13,-46 19,-35 -19,-35', D.grey), poly('-24,-35 24,-35 37,-18 37,22 24,38 -24,38 -37,22 -37,-18', a), poly('24,-35 37,-18 37,22 24,38 13,38 25,20 25,-17 13,-35', b), mark(c, 1.02));
}
/* ── 누르는 등: 신호 상자에 박힌 단추 ── */
export function lamp(c, w, h, off) {
  const [a, b] = off ? [D.grey, D.sky] : HUE[c], x = w / 2, y = h / 2, q = 20;
  return s('g', {}, poly(`${-x},${-y + q} ${-x + q},${-y} ${x - q},${-y} ${x},${-y + q} ${x},${y - q} ${x - q},${y} ${-x + q},${y} ${-x},${y - q}`, a), poly(`${-x},${y - q - 10} ${x},${y - q - 10} ${x},${y - q} ${x - q},${y} ${-x + q},${y} ${-x},${y - q}`, b), at(0, -5, mark(c, 1, off ? NIGHT : undefined), Math.min(w, h) / 58));
}

/* ── 요원 둘. 발밑 가운데가 (0, 0) ── face('cool' | 'happy' | 'gasp') ── */
const shades = (y, w) => s('g', {}, poly(`${-w},${y} -5,${y} -9,${y + 23} ${-w + 7},${y + 23}`, C.ink), poly(`${w},${y} 5,${y} 9,${y + 23} ${w - 7},${y + 23}`, C.ink), rect(-8, y + 2, 16, 6, C.ink), poly(`${-w + 6},${y + 4} ${-w + 17},${y + 4} ${-w + 11},${y + 15}`, C.white), poly(`11,${y + 4} 22,${y + 4} 16,${y + 15}`, C.white));
const eyes = (y, x) => s('g', {}, ...[-x, x].flatMap(q => [circ(q, y, 13, C.white), circ(q, y + 1, 6, C.ink)]));
const actor = (parts, faces) => { const f = s('g', {}), g = s('g', {}, ...parts(f)); const set = m => f.replaceChildren(faces[m]?.() || faces.cool()); set('cool'); return { g, face: set }; };
export const fox = () => actor(f => [
  poly('-46,-14 -100,-36 -124,-88 -104,-126 -88,-74 -44,-48', C.org), poly('-124,-88 -104,-126 -96,-98 -108,-76', C.white),
  poly('-64,0 -52,-96 -26,-122 26,-122 52,-96 64,0', C.yel), poly('26,-122 52,-96 64,0 26,0 32,-90', D.yel), rect(-57, -56, 114, 14, C.brn), rect(-11, -60, 22, 22, C.yel), rect(-5, -54, 10, 10, C.brn),
  poly('-28,-124 0,-92 -18,-74 -44,-104', C.white), poly('28,-124 0,-92 18,-74 44,-104', D.white),
  poly('-60,-196 -70,-256 -26,-218', C.org), poly('-56,-208 -62,-242 -38,-220', D.brn), poly('60,-196 70,-256 26,-218', D.org), poly('56,-208 62,-242 38,-220', D.brn),
  poly('-62,-196 -50,-218 50,-218 62,-196 42,-148 0,-116 -42,-148', C.org), poly('-62,-192 -24,-164 0,-116 -42,-148', C.white), poly('62,-192 24,-164 0,-116 42,-148', D.white), f,
  poly('-10,-132 10,-132 0,-118', C.ink), poly('-78,-210 78,-210 64,-224 -64,-224', C.brn), poly('-44,-224 -36,-272 -8,-262 8,-262 36,-272 44,-224', C.brn), poly('8,-262 36,-272 44,-224 18,-224', D.brn), rect(-45, -235, 90, 12, C.red),
], { cool: () => shades(-190, 46), happy: () => s('g', {}, shades(-190, 46), line('M-14 -142 0 -134 14 -142', C.ink, 4)), gasp: () => s('g', {}, eyes(-180, 24), poly('-36,-146 36,-146 30,-124 -30,-124', C.ink, { opacity: 0 }), circ(0, -108, 9, C.ink)) });
export const rabbit = () => actor(f => [
  poly('-36,-204 -50,-292 -34,-310 -14,-292 -4,-206', C.white), poly('-30,-214 -38,-284 -30,-294 -22,-284 -14,-214', C.pink), poly('36,-204 50,-292 34,-310 14,-292 4,-206', D.white), poly('30,-214 38,-284 30,-294 22,-284 14,-214', D.pink),
  poly('-58,0 -48,-98 -22,-122 22,-122 48,-98 58,0', C.red), poly('22,-122 48,-98 58,0 24,0 30,-92', D.red), poly('-20,-124 20,-124 0,-58', C.white), poly('-20,-112 -4,-104 -4,-98 -20,-90', C.ink), poly('20,-112 4,-104 4,-98 20,-90', C.ink), rect(-5, -107, 10, 12, C.ink),
  poly('-52,-188 -36,-214 36,-214 52,-188 46,-146 20,-122 -20,-122 -46,-146', C.white), poly('36,-214 52,-188 46,-146 20,-122 6,-122 32,-150 36,-186', D.white), f, poly('-8,-152 8,-152 0,-143', C.pink), rect(-6, -140, 12, 11, C.white), rect(-0.8, -140, 1.6, 11, D.grey),
], { cool: () => shades(-186, 42), happy: () => s('g', {}, shades(-186, 42), line('M-16 -141 -8 -134M16 -141 8 -134', C.ink, 4)), gasp: () => eyes(-176, 21) });

/* ── 도시 ── */
const tower = (x, y, w, h, c, lit) => s('g', {}, rect(x, y, w, h, c), ...lit.map(([a, b]) => rect(x + a, y + b, 13, 17, C.yel)));
export function city(port, base = port ? [300, 560] : [600, 560], home = port ? [-24, 26] : [-16, 17], full = false) {
  const g = s('g', {}), beams = s('g', {}), star = (x, y, r) => poly(`${x},${y - r} ${x + r * 0.3},${y - r * 0.3} ${x + r},${y} ${x + r * 0.3},${y + r * 0.3} ${x},${y + r} ${x - r * 0.3},${y + r * 0.3} ${x - r},${y} ${x - r * 0.3},${y - r * 0.3}`, C.white);
  const B = base, beam = r => { const e = obj({ x: B[0], y: B[1], r }, poly('-8,0 -78,-900 78,-900 8,0', D.sky)); beams.append(e); return e; };
  const a = beam(home[0]), b = beam(home[1]);
  g.append(beams, ...(port ? (full ? [] : [[36, 168, 9], [570, 250, 7]]) : [[-60, 190, 10], [30, 250, 8], ...(full ? [] : [[352, 190, 9]]), [846, 214, 8], [1226, 160, 10], [1180, 330, 7]]).map(p => star(...p))); // full: 물건이 하늘을 거의 덮는 단계
  if (port) g.append(tower(-40, 330, 120, 640, NIGHT, [[20, 24], [70, 64]]), tower(86, 372, 90, 600, NIGHT, [[18, 20]]), tower(190, 318, 104, 640, NIGHT, [[20, 24], [64, 24], [20, 64]]), tower(306, 356, 96, 600, NIGHT, [[54, 18]]), tower(414, 326, 86, 640, NIGHT, [[18, 24], [50, 58]]), tower(512, 364, 160, 600, NIGHT, [[24, 20], [60, 20]]));
  else g.append(tower(-130, 372, 120, 300, NIGHT, [[24, 28], [70, 28]]), tower(0, 420, 110, 240, NIGHT, [[70, 18]]), tower(300, 330, 96, 320, NIGHT, [[18, 24], [60, 24], [18, 70]]), tower(404, 404, 120, 260, NIGHT, []), tower(536, 366, 110, 300, NIGHT, []), tower(790, 350, 100, 300, NIGHT, full ? [] : [[20, 26], [62, 66], [20, 106]]), tower(896, 412, 90, 260, NIGHT, [[40, 20]]), tower(1200, 380, 150, 300, NIGHT, [[26, 24], [70, 60]]));
  return { g, beams: [a, b], home };
}
export const roof = (x, y, w, h, wins = []) => s('g', {}, rect(x, y + 18, w, h, D.sky), rect(x - 8, y, w + 16, 22, C.sky), rect(x - 8, y + 16, w + 16, 6, NIGHT), ...wins.map(([a, b]) => s('g', {}, rect(x + a, y + b, 34, 44, C.yel), rect(x + a + 15, y + b, 4, 44, D.sky), rect(x + a, y + b + 20, 34, 4, D.sky))));
export const moon = (x, y, r) => s('g', {}, circ(x, y, r, C.yel), circ(x - r * 0.36, y - r * 0.3, r * 0.2, D.yel), circ(x + r * 0.42, y - r * 0.5, r * 0.13, D.yel), circ(x - r * 0.62, y + r * 0.28, r * 0.12, D.yel), circ(x + r * 0.62, y + r * 0.12, r * 0.18, D.yel));

/* ── 암호 수첩: 왼쪽 줄은 앞 빛, 위 줄은 다음 빛 ── */
export function book({ x, y, cw, ch, hw, hh, size, list = 0 }) {
  const T = 'RGBW', w = hw + cw * 4, h = hh + ch * 4, px = (i) => x + hw + cw * (i + 0.5), py = i => y + hh + ch * (i + 0.5), cells = {}, rows = {}, cols = {};
  const page = (a, c) => rect(a, y - 12, c, h + 24, C.peach), g = s('g', {}, rect(x - 26, y - 26, w + 52 + list, h + 52, C.brn), rect(x - 26, y + h + 16, w + 52 + list, 10, D.brn), page(x - 12, w + 24), list > 0 && page(x + w + 24, list - 10), ...range(list ? 7 : 5).map(i => { const q = list ? [x + w + 18, y + 8 + (i * (h - 16)) / 6] : [x + (w * (i + 0.5)) / 5, y - 24]; return list ? rect(q[0] - 15, q[1] - 5, 30, 10, D.grey) : rect(q[0] - 5, q[1] - 13, 10, 28, D.grey); }));
  const f = Math.min(30, hh * 0.44, hw * 0.34); g.append(txt(x + hw * 0.29, y + hh * 0.88, '앞', { size: Math.max(27, f) }), txt(x + hw * 0.62, y + hh * 0.42, '다음', { size: Math.max(27, f) }), line(`M${x + 5} ${y + 5} L${x + hw - 5} ${y + hh - 5}`, D.peach, 4));
  [...T].forEach((c, i) => { rows[c] = obj({ x: x + hw / 2 - 2, y: py(i), k: 1 }, chip(c, hw - 14, ch - 12)); cols[c] = obj({ x: px(i), y: y + hh / 2, k: 1 }, chip(c, cw - 12, hh - 12)); });
  for (const [i, a] of [...T].entries()) for (const [j, b] of [...T].entries()) { const cx = px(j), cy = py(i), back = rect(cx - cw / 2 + 4, cy - ch / 2 + 4, cw - 8, ch - 8, a === b ? D.peach : NIGHT); g.append(back); if (a !== b) cells[a + b] = { x: cx, y: cy, w: cw - 8, h: ch - 8, back }; }
  const rays = s('g', {}); g.append(rays, ...Object.values(rows), ...Object.values(cols));
  // 줄머리(rows)나 칸머리(cols)에서 뻗는 빛. up 이면 아래에서 칸머리 쪽으로 올라간다
  const ray = (ax, c, up) => { const i = T.indexOf(c), row = ax === 'rows', len = (row ? cw : ch) * 4 + 16, e = row ? rect(x + hw - 8, py(i) - ch / 2, 0, ch, C.yel) : rect(px(i) - cw / 2, y + hh - 8, cw, 0, C.yel); rays.append(e); e.set = k => { e.setAttribute(row ? 'width' : 'height', len * k); if (up) e.setAttribute('y', y + hh - 8 + len * (1 - k)); }; return e; };
  return { g, cells, rows, cols, w, h, size, ray };
}
// 수첩 칸에 붙은 글자 딱지
export const tile = (t, w, h, size, bg = C.white, fg = C.ink) => s('g', {}, rect(-w / 2, -h / 2, w, h, bg), rect(-w / 2, h / 2 - 6, w, 6, bg === C.white ? D.white : bg === C.yel ? D.yel : bg === C.red ? D.red : bg === NIGHT ? D.sky : D.water), txt(0, size * 0.34, t, { size, color: fg }));

/* ── 신호 상자를 덮은 셔터와 자물쇠. 왼쪽 위가 (0, 0). open(k) 는 0 닫힘 → 1 다 말려 올라감 ── */
export function shutter(w, h, ly) {
  const n = Math.round(h / 30), sh = h / n, id = 'code4-shut', loop = line('M-19 -6 V-26 L-9 -38 H9 L19 -26 V-6', C.grey, 11), hasp = s('g', {}, loop);
  const lock = obj({ x: w / 2, y: ly, k: 1 }, hasp, rect(-36, -10, 72, 58, C.yel), rect(22, -10, 14, 58, D.yel), rect(-36, 40, 72, 8, D.yel), circ(-3, 14, 9, C.ink), poly('-8,16 2,16 6,34 -12,34', C.ink));
  const roll = s('g', {}, ...range(n).map(i => s('g', {}, rect(0, i * sh, w, sh, C.sky), rect(0, (i + 1) * sh - 6, w, 6, D.sky))), lock), clip = s('clipPath', { id }, rect(0, 0, w, h)), g = s('g', {}, clip, s('g', { 'clip-path': `url(#${id})` }, roll), rect(-8, -8, w + 16, 14, C.grey));
  return { g, lock, hasp: k => hasp.setAttribute('transform', `translate(0 ${-13 * k})`), open: k => roll.setAttribute('transform', `translate(0 ${-h * k})`) };
}

/* ── 낱말마다 물건: 가운데 (0, 0), 대략 90×90 ── */
export const THING = {
  TAP: () => s('g', {}, rect(-44, -14, 58, 24, C.grey), rect(-44, 2, 58, 8, D.grey), poly('14,-14 34,-6 38,14 38,26 14,26 14,10', C.grey), poly('26,-9 34,-6 38,14 38,26 28,26', D.grey), rect(-20, -34, 10, 22, D.grey), rect(-38, -42, 46, 12, C.red), poly('26,32 34,46 26,52 18,46', C.water)),
  STEP: () => s('g', {}, poly('-34,44 -22,-44 -12,-44 -24,44', C.org), poly('34,44 22,-44 12,-44 24,44', D.org), ...[-30, -10, 10, 30].map((y, i) => rect(-20 - i * 2.6, y, 40 + i * 5.2, 8, C.org))),
  ART: () => s('g', {}, rect(-44, -38, 88, 76, C.yel), poly('44,-38 44,38 -44,38 -34,28 34,28 34,-28', D.yel), rect(-34, -28, 68, 56, C.water), circ(16, -10, 9, C.red), poly('-34,28 -14,-6 4,16 14,4 34,28', C.grn)),
  TAPE: () => s('g', {}, circ(-6, 0, 40, C.red), circ(-6, 0, 22, C.peach), circ(-6, 0, 15, SKY), poly('-6,40 44,40 40,26 26,28', C.red), poly('-6,40 44,40 41,33 0,33', D.red)),
  STRAP: () => s('g', {}, path('M-34 -10 L-22 -44 22 -44 34 -10', 'none', { stroke: C.org, 'stroke-width': 11 }), rect(-42, -12, 84, 52, C.brn), poly('-42,-12 42,-12 30,16 -30,16', D.brn), rect(-8, 8, 16, 16, C.yel)),
  STAR: () => s('g', {}, poly(range(10).map(i => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 46; return `${Math.cos(a) * r},${Math.sin(a) * r + 3}`; }).join(' '), C.yel), poly('0,3 0,-43 11.8,-13.2 43.7,-11.2 19,9.2 27,40.2', D.yel)),
  TRAP: () => s('g', {}, rect(-46, 8, 92, 14, C.grey), poly('-46,8 -34,-30 34,-30 46,8 34,8 24,-18 -24,-18 -34,8', D.grey), ...range(5).map(i => poly(`${-38 + i * 16},8 ${-30 + i * 16},-10 ${-22 + i * 16},8`, C.white)), rect(-12, 2, 24, 10, C.yel), rect(-46, 22, 92, 8, D.grey)),
  TART: () => s('g', {}, poly('-46,-4 46,-4 32,34 -32,34', C.org), ...range(5).map(i => rect(-32 + i * 15, 2, 5, 28, D.org)), poly('-50,-6 -40,-20 40,-20 50,-6 46,2 -46,2', C.peach), ...[-24, 0, 24].map(x => s('g', {}, circ(x, -24, 12, C.red), rect(x - 5, -31, 5, 5, C.pink)))),
  START: () => s('g', {}, rect(-40, -46, 8, 92, C.grey), poly('-32,-44 44,-36 36,-14 44,10 -32,4', C.white), ...[[-32, -44], [-6, -41], [19, -38], [-19, -28], [7, -25], [-32, -12], [-6, -10], [19, -8]].map(([x, y]) => poly(`${x},${y} ${x + 13},${y + 1.4} ${x + 13},${y + 17} ${x},${y + 15.6}`, C.ink))),
  TASTE: () => s('g', {}, poly('-44,-20 -22,-34 0,-26 22,-34 44,-20 30,2 -30,2', C.red), poly('-34,-16 34,-16 26,0 -26,0', D.ink), poly('-22,-4 22,-4 24,22 12,40 -12,40 -24,22', C.pink), rect(-2, 0, 4, 28, D.pink)),
  SEAT: () => s('g', {}, rect(-30, -46, 14, 92, C.brn), rect(-30, -40, 14, 48, C.org), rect(-30, 2, 64, 14, C.org), rect(-30, 12, 64, 6, D.org), rect(22, 18, 11, 28, D.brn)),
  TREE: () => s('g', {}, rect(-8, 16, 16, 32, C.brn), poly('0,-48 26,-14 14,-14 36,20 -36,20 -14,-14 -26,-14', C.grn), poly('0,-48 26,-14 14,-14 36,20 8,20', D.grn)),
};

export function pane(svg) {
  const F = fox(), g = [[126, 46, 'R', 1], [172, 50, 'G'], [218, 46, 'B']];
  svg.append(rect(0, 0, 240, 150, SKY), moon(62, 60, 50), rect(0, 122, 240, 40, NIGHT), at(62, 152, F.g, 0.52), line('M96 16 Q172 34 244 14', D.grey, 3), ...g.map(([x, y, c, on]) => at(x, y, lantern(c, on), 0.56)), at(149, 98, tile('S', 38, 42, 34)), at(195, 100, tile('T', 38, 42, 34, C.yel)));
}
