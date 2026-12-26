// 비빔밥 그림: 재료(날것·데친 것·썬 것·볶은 것), 도구 넷, 그릇, 호랑이와 토끼
import { C, D, s, poly, rect, circ, path, line, txt } from '../js/core.js';

const at = (t, ...k) => s('g', { transform: t }, ...k), range = n => [...Array(n).keys()];

/* ── 재료. 바닥 가운데가 (0,0), 폭 70 높이 66 안쪽 ── */
export const FOOD = {
  green: { name: '시금치', c: C.grn, d: D.grn }, fern: { name: '고사리', c: C.brn, d: D.brn }, carrot: { name: '당근', c: C.org, d: D.org }, egg: { name: '계란', c: C.yel, d: D.yel },
  zuc: { name: '호박', c: C.lime, d: D.lime }, mush: { name: '버섯', c: C.brn, d: C.peach }, radish: { name: '무', c: C.white, d: D.white, bar: C.grey }, sprout: { name: '콩나물', c: C.white, d: C.yel, bar: C.yel }, lettuce: { name: '상추', c: C.lime, d: D.lime },
};
const raw = {
  green: () => [poly('-7,0 7,0 10,-13 -10,-13', C.pink), poly('-9,-11 9,-11 7,-34 -7,-34', C.lime), poly('-9,-12 -3,-12 -18,-40 -25,-35', C.lime), poly('9,-12 3,-12 18,-40 25,-35', D.lime), poly('-16,-28 -33,-34 -38,-50 -28,-60 -12,-48', C.grn), poly('16,-28 33,-34 38,-50 28,-60 12,-48', D.grn), poly('0,-24 -15,-40 -12,-60 0,-68 12,-60 15,-40', C.grn), poly('0,-24 15,-40 12,-60 0,-68', D.grn)],
  fern: () => [line('M-12 -2 L-16 -34', C.brn, 7), line('M0 -2 L2 -46', D.brn, 7), line('M12 -2 L20 -30', C.brn, 7), circ(-13, -42, 12, C.brn), circ(-10, -41, 5, C.peach), circ(7, -54, 12, D.brn), circ(4, -53, 5, C.peach), circ(24, -36, 11, C.brn), circ(21, -36, 4.5, C.peach), rect(-19, -20, 38, 10, C.red)],
  carrot: () => [poly('-3,-42 -17,-60 -6,-57 0,-70 6,-57 17,-60 3,-42', C.grn), poly('0,-70 6,-57 17,-60 3,-42 0,-42', D.grn), poly('-19,-44 19,-44 16,-28 4,0 -4,0 -16,-28', C.org), poly('5,-44 19,-44 16,-28 4,0 0,0', D.org), rect(-16, -36, 13, 4, D.org), rect(-7, -22, 11, 4, D.org)],
  lettuce: () => [poly('-10,0 10,0 13,-16 -13,-16', C.white), poly('-12,-8 -31,-18 -39,-36 -31,-42 -34,-55 -19,-57 -11,-69 0,-62 11,-69 19,-57 34,-55 31,-42 39,-36 31,-18 12,-8', C.lime), poly('0,-62 11,-69 19,-57 34,-55 31,-42 39,-36 31,-18 12,-8 0,-8', D.lime), poly('-4,-6 4,-6 1,-50 -1,-50', C.white), poly('-3,-18 -24,-40 -21,-43 -2,-27', C.white), poly('3,-18 24,-40 21,-43 2,-27', C.white)],
  egg: () => [poly('0,-54 13,-47 21,-33 23,-18 17,-5 7,0 -7,0 -17,-5 -23,-18 -21,-33 -13,-47', C.peach), poly('0,-54 13,-47 21,-33 23,-18 17,-5 7,0 2,0 10,-20 8,-40', D.peach), poly('-12,-34 -6,-42 -4,-34 -10,-24', C.white)],
  zuc: () => at('translate(0 -28) rotate(-28)', poly('-36,-4 -32,-13 26,-15 36,-7 36,7 26,15 -32,13 -36,4', C.lime), poly('-36,2 36,2 36,7 26,15 -32,13 -36,4', D.lime), rect(-26, -8, 22, 4, C.grn), rect(4, -8, 20, 4, C.grn), poly('34,-8 46,-5 46,5 34,8', D.grn)),
  mush: () => [poly('-10,-24 10,-24 12,0 -12,0', C.white), poly('3,-24 10,-24 12,0 3,0', D.white), poly('-35,-26 -28,-44 -12,-55 12,-55 28,-44 35,-26', C.brn), poly('12,-55 28,-44 35,-26 14,-26 16,-42', D.brn), poly('-35,-26 35,-26 24,-18 -24,-18', C.peach), poly('-18,-36 -10,-44 -4,-36 -10,-32', C.peach), poly('6,-46 12,-48 14,-42 8,-40', C.peach)],
  radish: () => [poly('-4,-44 -20,-64 -8,-60 0,-72 8,-60 20,-64 4,-44', C.grn), poly('0,-72 8,-60 20,-64 4,-44 0,-44', D.grn), poly('-22,-46 22,-46 25,-28 16,-9 4,0 -4,0 -16,-9 -25,-28', C.white), poly('8,-46 22,-46 25,-28 16,-9 4,0 0,0 10,-24', D.white), poly('-22,-46 22,-46 24,-34 -24,-34', C.lime)],
  sprout: () => [...[[-20, -52, -8], [-9, -62, -4], [2, -54, 0], [13, -64, 4], [23, -50, 9]].flatMap(([x, y, b], i) => [line(`M${b} -2 L${b + (x - b) * 0.4} ${y * 0.5} L${x} ${y}`, i % 2 ? D.white : C.white, 6), circ(x - 3, y, 6.5, C.yel), circ(x + 4, y - 3, 6.5, D.yel)]), rect(-15, -20, 30, 10, C.red)],
};
// 썬 것: 짧은 조각이 수북하다
const bits = [[-27, -6, -14], [-10, -5, 9], [9, -5, -7], [27, -6, 13], [-19, -15, 16], [0, -15, -10], [19, -15, 8], [-10, -24, -12], [10, -24, 12], [0, -32, -4]];
const cut = (c, d) => bits.map(([x, y, r], i) => rect(-14, -5, 28, 10, i % 3 === 1 ? d : c, { transform: `translate(${x} ${y}) rotate(${r})` }));
const disc = () => bits.map(([x, y, r], i) => at(`translate(${x} ${y + 3}) rotate(${r})`, path('M-14 3 A14 13 0 0 1 14 3 Z', C.grn), path('M-11 3 A11 10 0 0 1 11 3 Z', i % 3 === 1 ? D.lime : C.lime)));
// 데친 것: 긴 가닥이 축 늘어져 있다
const limp = (c, d, tip) => [[-3, c, 0], [-10, d, 6], [-17, c, -5], [-24, d, 4], [-30, c, 0]].flatMap(([y, col, x], i) => { const w = 36 - i * 4; return [line(`M${-w + x} ${y + 3} L${-w / 3 + x} ${y - 5} L${w / 3 + x} ${y + 2} L${w + x} ${y - 4}`, col, 9), tip && circ(w + x, y - 5, 6.5, tip)]; });
const fried = () => [poly('-40,-6 -32,-15 -12,-17 6,-20 24,-15 39,-9 36,-2 16,0 -22,0', C.white), poly('-40,-6 36,-2 16,0 -22,0', D.white), poly('-15,-13 -10,-24 0,-28 10,-24 15,-13 8,-10 -8,-10', C.yel), poly('3,-28 10,-24 15,-13 8,-10 4,-10', D.yel)];
// done 은 지금까지 거친 도구들. 'F' 를 거치면 노릇한 점이 생긴다.
export function food(id, done = '') {
  const f = FOOD[id]; let a;
  if (!done || done === 'S') a = [raw[id](), done === 'S' && [[-28, -40], [30, -24], [-24, -12]].map(([x, y]) => poly(`${x},${y - 9} ${x + 5},${y} ${x},${y + 5} ${x - 5},${y}`, C.water))];
  else if (id === 'egg') a = fried();
  else if (!done.includes('K')) a = limp(f.c, f.d === C.yel ? D.white : f.d, id === 'sprout' && C.yel);
  else a = [id === 'zuc' ? disc() : cut(f.c, f.d), done.endsWith('F') && [[-16, -10], [6, -20], [18, -8]].map(([x, y]) => rect(x, y, 8, 5, D.brn))];
  return s('g', {}, a);
}

/* ── 도구. 바닥 가운데가 (0,0). back 과 front 사이에 재료가 들어간다 ── */
export const TOOLS = { P: '냄비', K: '도마', S: '싱크대', F: '프라이팬' };
export const SEAT = { P: [0, -80, 1.12], K: [-20, -16, 1.12], S: [16, -34, 1.05], F: [0, -48, 1.05] };
const fire = () => s('g', { class: 'fire' }, ...range(6).map(i => { const x = -45 + i * 18; return [poly(`${x - 9},-14 ${x - 6},-26 ${x},-38 ${x + 6},-26 ${x + 9},-14`, C.org), poly(`${x - 4},-14 ${x},-26 ${x + 4},-14`, C.yel)]; }));
const stove = () => [rect(-74, -14, 148, 14, C.ink), rect(-74, -5, 148, 5, D.ink), rect(-60, -40, 8, 28, D.ink), rect(52, -40, 8, 28, D.ink), circ(-62, -7, 4, C.red)];
export const tool = {
  P: { back: () => [stove(), fire(), rect(-60, -112, 120, 20, D.yel)], front: () => [poly('-66,-100 66,-100 60,-38 -60,-38', C.yel), poly('28,-100 66,-100 60,-38 32,-38', D.yel), rect(-70, -106, 140, 10, C.yel), rect(28, -106, 42, 10, D.yel), rect(-92, -92, 28, 13, C.red), rect(64, -92, 28, 13, D.red), poly('-48,-88 -36,-88 -38,-52 -46,-52', C.white)] },
  K: { back: () => [poly('-80,-34 80,-34 96,-8 -96,-8', C.peach), poly('-96,-8 96,-8 94,4 -94,4', C.brn), poly('62,-28 74,-28 80,-18 66,-18', D.peach), rect(-60, -28, 34, 4, D.peach), rect(-74, -17, 46, 4, D.peach)], front: () => [] },
  S: { back: () => [rect(-60, -132, 13, 84, D.grey), rect(-60, -140, 84, 14, C.grey), rect(-60, -130, 84, 5, D.grey), rect(10, -140, 14, 28, C.grey), rect(20, -140, 4, 28, D.grey), rect(-72, -96, 14, 12, C.red), rect(-86, -62, 172, 24, D.white), rect(-80, -54, 160, 16, D.water)], front: () => [rect(-80, -46, 160, 10, C.water), poly('-92,-42 92,-42 82,4 -82,4', C.white), poly('48,-42 92,-42 82,4 46,4', D.white), rect(-96, -48, 192, 9, C.white), rect(48, -48, 48, 9, D.white)] },
  F: { back: () => [stove(), fire(), poly('-60,-54 -112,-80 -106,-94 -56,-66', C.ink), poly('-84,-67 -112,-80 -106,-94 -78,-79', C.brn)], front: () => [poly('-70,-58 70,-58 54,-36 -54,-36', C.ink), poly('24,-58 70,-58 54,-36 28,-36', D.ink), rect(-72, -61, 144, 6, D.grey)] },
};
export const knife = () => s('g', {}, poly('-40,0 40,0 40,-30 -30,-30 -40,-17', C.white), poly('-40,0 40,0 40,-8 -40,-8', D.grey), rect(38, -31, 40, 16, C.ink), circ(48, -23, 3, C.grey), circ(66, -23, 3, C.grey));
export const stream = () => s('g', {}, rect(12, -114, 10, 66, C.water), poly('6,-48 28,-48 34,-42 0,-42', C.white));
export const steam = () => poly('-9,0 -13,-9 -4,-18 6,-15 13,-6 7,3', C.white);
// 꼬리표에 넣는 작은 그림. 가운데가 (0,0), 폭 30
export const icon = {
  P: () => [rect(-11, -8, 22, 17, C.yel), rect(4, -8, 7, 17, D.yel), rect(-13, -11, 26, 5, D.yel), rect(-17, -5, 6, 5, C.red), rect(11, -5, 6, 5, C.red)],
  K: () => [poly('-16,3 8,3 8,-4 4,-9 -16,-9', D.grey), rect(8, -9, 9, 6, C.ink), rect(-15, 6, 30, 5, C.brn)],
  S: () => [rect(-11, -12, 6, 22, D.grey), rect(-11, -12, 20, 6, D.grey), rect(3, -12, 6, 9, D.grey), poly('6,-1 11,7 6,12 1,7', C.sky)],
  F: () => [poly('-8,-3 16,-3 11,7 -4,7', C.ink), poly('-7,0 -17,-7 -14,-11 -5,-5', C.brn)],
};

/* ── 그릇: 밥 위에 재료가 한 조각씩 올라간다 ── */
export function bowl(ids) {
  const top = s('g', {}), side = ids.filter(i => i !== 'egg'), n = side.length, pt = (a, k = 1) => [Math.cos(a) * 78 * k, -70 + Math.sin(a) * 25 * k];
  const el = s('g', {}, s('ellipse', { cx: 0, cy: -68, rx: 92, ry: 32, fill: D.ink }), poly('-92,-66 92,-66 74,-20 46,0 -46,0 -74,-20', C.ink), poly('34,-44 90,-60 74,-20 46,0 24,0', D.ink), s('ellipse', { cx: 0, cy: -70, rx: 92, ry: 31, fill: C.ink }), s('ellipse', { cx: 0, cy: -70, rx: 80, ry: 26, fill: C.white }), top);
  const add = id => {
    const f = FOOD[id]; if (id === 'egg') { const e = at('translate(0 -62) scale(.86)', fried()); e.classList.add('egg'); top.append(e); return e; }
    const i = side.indexOf(id), a0 = -2.4 + (i / n) * 6.283, a1 = a0 + 6.283 / n, P = [[0, -72], ...range(9).map(k => pt(a0 + ((a1 - a0) * k) / 8))], m = (a0 + a1) / 2;
    const e = s('g', {}, poly(P.map(p => p.map(v => v.toFixed(1)).join()).join(' '), f.bar || f.c), ...range(7).map(k => { const [x, y] = pt(m + ((k % 3) - 1) * 0.32 * (3 / n), 0.42 + (k % 4) * 0.15); return rect(-8, -2.5, 16, 5, k % 2 ? f.d : f.c, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(k * 47) % 60 - 30})` }); }));
    const egg = top.querySelector('.egg'); egg ? egg.before(e) : top.append(e); return e;
  };
  return { el, add, clear: () => top.replaceChildren() };
}

/* ── 손님. 가슴 아래는 조리대에 가린다. (0,0) 이 조리대에 닿는 자리 ── */
const eyes = (m, x, y, c = C.ink) => (m === 'happy' ? [-1, 1].map(k => line(`M${k * x - 9} ${y + 4} L${k * x} ${y - 6} L${k * x + 9} ${y + 4}`, c, 6)) : [-1, 1].map(k => [circ(k * x, y, m === 'mad' ? 7 : 9, c), circ(k * x + 3, y - 3, 3, C.white), m === 'mad' && poly(`${k * (x + 15)},${y - 19} ${k * (x - 11)},${y - 8} ${k * (x - 11)},${y - 1} ${k * (x + 15)},${y - 11}`, c)]));
export const guest = {
  tiger: (m = 'wait') => s('g', {},
    poly('-84,0 -76,-40 -44,-58 44,-58 76,-40 84,0', C.org), poly('44,-58 76,-40 84,0 46,0', D.org), poly('-26,0 -20,-58 20,-58 26,0', C.white), poly('-80,-22 -52,-30 -78,-10', C.ink), poly('80,-22 52,-30 78,-10', C.ink),
    circ(-50, -152, 21, C.org), circ(-50, -152, 10, C.white), circ(50, -152, 21, D.org), circ(50, -152, 10, D.white),
    poly('-60,-136 -38,-162 38,-162 60,-136 74,-96 60,-62 32,-46 -32,-46 -60,-62 -74,-96', C.org), poly('38,-162 60,-136 74,-96 60,-62 32,-46 40,-80 34,-130', D.org),
    poly('-8,-162 8,-162 3,-134 -3,-134', C.ink), poly('-30,-162 -18,-162 -16,-142 -21,-142', C.ink), poly('30,-162 18,-162 16,-142 21,-142', C.ink), poly('-73,-104 -46,-106 -71,-92', C.ink), poly('-68,-80 -46,-88 -63,-68', C.ink), poly('73,-104 46,-106 71,-92', C.ink), poly('68,-80 46,-88 63,-68', C.ink),
    poly('-40,-62 -30,-84 0,-90 30,-84 40,-62 30,-47 -30,-47', C.white), eyes(m, 27, -106), poly('-11,-92 11,-92 0,-80', D.brn),
    m === 'happy' ? poly('-16,-74 16,-74 8,-56 -8,-56', D.red) : m === 'mad' ? line('M-13 -60 L0 -70 L13 -60', C.ink, 5) : [line('M-14 -70 L0 -64 L14 -70', C.ink, 5), poly('12,-66 19,-52 12,-46 6,-52', C.water)]),
  rabbit: (m = 'wait') => s('g', {},
    poly('-70,0 -62,-36 -36,-54 36,-54 62,-36 70,0', C.sky), poly('36,-54 62,-36 70,0 40,0', D.sky), poly('-16,0 -22,-54 22,-54 16,0', C.white),
    poly('-40,-128 -48,-196 -34,-210 -18,-196 -12,-132', C.white), poly('-34,-138 -38,-190 -32,-196 -24,-188 -20,-138', C.pink), poly('40,-128 48,-196 34,-210 18,-196 12,-132', D.white), poly('34,-138 38,-190 32,-196 24,-188 20,-138', D.pink),
    poly('-50,-126 -28,-144 28,-144 50,-126 62,-92 50,-60 26,-46 -26,-46 -50,-60 -62,-92', C.white), poly('28,-144 50,-126 62,-92 50,-60 26,-46 34,-80 28,-120', D.white),
    poly('-52,-84 -34,-88 -34,-74 -48,-72', C.pink), poly('52,-84 34,-88 34,-74 48,-72', C.pink), eyes(m, 22, -102), poly('-8,-88 8,-88 0,-79', D.pink),
    m === 'happy' ? poly('-12,-74 12,-74 6,-58 -6,-58', D.red) : m === 'mad' ? line('M-10 -60 L0 -68 L10 -60', C.ink, 5) : [line('M-10 -70 L0 -65 L10 -70', C.ink, 5), rect(-7, -64, 6, 9, C.white), rect(1, -64, 6, 9, D.white)]),
};
// 재료 꼬리표와 시간표에 붙는 손님 얼굴. 가운데 (0,0), 폭 34
export const badge = {
  tiger: () => [circ(-11, -11, 6, C.org), circ(11, -11, 6, C.org), poly('-14,-10 -7,-15 7,-15 14,-10 17,1 11,11 -11,11 -17,1', C.org), poly('-2,-15 2,-15 0,-7', C.ink), poly('-9,11 -8,3 0,0 8,3 9,11', C.white), circ(-7, -2, 2.6, C.ink), circ(7, -2, 2.6, C.ink)],
  rabbit: () => [poly('-10,-8 -12,-22 -5,-22 -2,-9', C.white), poly('10,-8 12,-22 5,-22 2,-9', C.white), rect(-8, -19, 3, 10, C.pink), rect(5, -19, 3, 10, C.pink), poly('-12,-8 -6,-12 6,-12 12,-8 15,2 9,11 -9,11 -15,2', C.white), circ(-6, -1, 2.6, C.ink), circ(6, -1, 2.6, C.ink), poly('-3,4 3,4 0,7', D.pink)],
};
export const spoon = () => s('g', {}, rect(-4, -84, 8, 60, D.grey), s('ellipse', { cx: 0, cy: -14, rx: 13, ry: 17, fill: C.grey }), poly('0,-31 13,-14 0,3 6,-14', D.grey));

/* ── 살림: 선반 위 고추장 통, 참기름 병, 포갠 그릇, 벽시계 ── */
export const pots = {
  jang: () => s('g', {}, poly('-52,-50 52,-50 46,0 -46,0', C.red), poly('30,-50 52,-50 46,0 30,0', D.red), rect(-56, -60, 112, 12, D.red), rect(-42, -42, 84, 32, C.yel), txt(0, -16, '고추장', { size: 31 })),
  oil: () => s('g', {}, poly('-15,0 15,0 15,-44 7,-56 7,-68 -7,-68 -7,-56 -15,-44', C.brn), poly('5,0 15,0 15,-44 7,-56 7,-68 3,-68 3,-54 5,-44', D.brn), rect(-9, -76, 18, 10, C.yel), rect(-15, -36, 30, 22, C.yel)),
  bowls: () => s('g', {}, ...range(4).map(i => [poly(`-34,${-14 - i * 11} 34,${-14 - i * 11} 24,${-i * 11} -24,${-i * 11}`, i % 2 ? D.white : C.white), rect(-37, -17 - i * 11, 74, 5, i % 2 ? C.white : D.white)])),
};
export const pie = (r, a, color) => { const q = Math.min(359.9, a) * (Math.PI / 180); return path(`M0 0 L0 ${-r} A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${(Math.sin(q) * r).toFixed(2)} ${(-Math.cos(q) * r).toFixed(2)} Z`, color); };
