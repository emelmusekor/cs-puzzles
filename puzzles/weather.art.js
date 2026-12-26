// 내일 날씨 그림: 날씨, 팔 물건, 노점, 바닷가 도시, 구슬 병.
import { C, D, s, poly, rect, circ, line, path, txt, range } from '../js/core.js';
import { person, armOf, hand, burst } from './rps.art.js';

const at = (x, y, k, ...kids) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, kids);
/* ── 날씨 그림. 가운데가 (0, 0), 0 맑음 1 흐림 2 비 ── */
export const ray = (n, r1, r2, c, a) => poly(range(n * 2).map(i => { const r = i % 2 ? r2 : r1, t = (i / n) * Math.PI; return `${(Math.sin(t) * r).toFixed(1)},${(-Math.cos(t) * r).toFixed(1)}`; }).join(' '), c, a);
const oct = (r, c) => poly(range(8).map(i => { const t = (i / 4 + 0.125) * Math.PI; return `${(Math.sin(t) * r).toFixed(1)},${(-Math.cos(t) * r).toFixed(1)}`; }).join(' '), c);
export const puff = (c = 'white', lo) => [poly('-46,18 -46,2 -34,-10 -24,-10 -18,-26 2,-34 20,-26 26,-14 40,-10 48,4 46,18', C[c] || c), poly('-46,18 -46,8 -20,6 10,10 47,4 46,18', lo || D[c])];
const drop = (x, y, k, c = 'white') => poly('0,-14 8,2 5,9 -5,9 -8,2', C[c], { transform: `translate(${x} ${y}) scale(${k})` });
export const ICON = [
  () => [ray(10, 34, 21, C.yel), oct(19, C.org), poly('-13,-7 -7,-13 5,-13 -10,4', C.yel)],
  () => at(0, 5, 0.8, puff()),
  () => [at(0, -5, 0.72, puff()), ...[[-18, 0], [0, 6], [18, 0]].map(([x, y]) => drop(x, 22 + y, 0.95))],
];
export const NAMES = ['맑음', '흐림', '비'];
const SKY = ['water', 'grey', 'sky'];
// 날씨 카드 64×74
export const dayCard = k => s('g', {}, rect(-32, -37, 64, 74, C.white), rect(-27, -32, 54, 64, k === 1 ? D.grey : C[SKY[k]]), at(0, 0, 0.74, ICON[k]()));
export const blankCard = () => s('g', {}, rect(-32, -37, 64, 74, C.white), rect(-27, -32, 54, 64, D.white), txt(0, 17, '?', { size: 48, color: C.sky }));

// 이어진 두 날: 왼쪽이 앞날, 오른쪽이 다음 날. 사이의 흰 틈에 꺾쇠를 둔다.
export function pair(a, b, big) {
  const w = big ? 31 : 45, h = big ? 60 : 52, gap = big ? 6 : 7, half = (x, k) => [rect(x, -h / 2, w - gap, h, k === 1 ? D.grey : C[SKY[k]]), at(x + (w - gap) / 2, 0, big ? 0.36 : 0.5, ICON[k]())];
  return s('g', {}, big && rect(-38, -40, 76, 80, C.white, { opacity: 0 }), rect(-w - 4, -h / 2 - 4, w * 2 + 8, h + 8, C.white), rect(-w - 4, h / 2 + 4, w * 2 + 8, 5, D.white), half(-w, a), half(gap, b), poly(big ? '-5,-10 0,-10 6,0 0,10 -5,10 1,0' : '-7,-10 -1,-10 7,0 -1,10 -7,10 1,0', C.ink));
}

/* ── 구슬: 다음 날 날씨 모양 ── */
export const BEAD = [
  () => [ray(8, 13.5, 9.5, D.yel), oct(9, C.yel)],
  // 나란히 있어도 하나씩 세어지게 구슬마다 테두리를 둔다
  () => [oct(13, '#7385AE'), poly('-9,6 -9,0 -6,-3 -4,-3 -2,-7 3,-8 6,-4 9,-1 9,6', C.white)],
  () => [poly('0,-16 10,1 7,11 0,14 -7,11 -10,1', C.sky), poly('0,-16 10,1 7,11 0,14 3,2', D.sky), poly('-4,-3 -1,-8 0,2 -5,6', C.white)],
];

/* ── 팔 물건. 아래 가운데가 (0, 0) ── */
export const cone = (c = 'white') => s('g', {}, poly('-15,-44 15,-44 0,0', C.org), poly('4,-44 15,-44 0,0', D.org), line('M-9 -40 4 -14M9 -40 -4 -14', D.org, 3), poly('-22,-42 -22,-52 -14,-60 14,-60 22,-52 22,-42', C[c]), poly('6,-60 14,-60 22,-52 22,-42 10,-42', D[c]), poly('-16,-58 -16,-66 -9,-74 10,-74 16,-66 16,-58', C[c]), poly('4,-74 10,-74 16,-66 16,-58 7,-58', D[c]), poly('-10,-72 -6,-84 6,-94 4,-84 10,-72', C[c]));
export const skewer = () => s('g', {}, rect(-3, -34, 6, 34, D.yel), poly('-20,-30 20,-34 20,-48 -8,-46 -8,-50 20,-54 20,-70 -8,-68 -8,-72 20,-76 20,-90 -10,-96 -20,-86 -20,-74 -20,-62', C.org), poly('-20,-30 -20,-90 -10,-96 20,-92 20,-78 -10,-74 -10,-70 20,-72 20,-56 -10,-52 -10,-48 20,-50 20,-34', C.peach), poly('20,-92 20,-78 6,-76 6,-94', D.peach), poly('20,-72 20,-56 6,-54 6,-71', D.peach), poly('20,-50 20,-34 6,-33 6,-49', D.peach));
export const shut = (c = 'red') => s('g', {}, line('M0 -4V-70', C.ink, 5), line('M0 -6V2H12V-6', C.ink, 5), poly('-13,-30 -5,-92 0,-104 5,-92 13,-30 6,-36 0,-28 -6,-36', C[c]), poly('0,-104 5,-92 13,-30 6,-36 0,-28', D[c]));
export const brolly = (c = 'red') => s('g', {}, line('M0 0V-70', C.ink, 5), poly('-70,-62 -56,-98 -24,-120 0,-126 24,-120 56,-98 70,-62 46,-72 24,-60 0,-72 -24,-60 -46,-72', C[c]), poly('-24,-60 -24,-120 0,-126 0,-72', C.white), poly('24,-120 56,-98 70,-62 46,-72 24,-60', D[c]), rect(-3, -134, 6, 10, C.ink));
export const ITEM = [() => cone('white'), skewer, () => shut('red')];
// 좌판에 늘어놓은 모습. 물건은 class 'one' 셋
export const SHOW = [
  () => [poly('-84,0 -76,-34 76,-34 84,0', C.white), poly('46,-34 76,-34 84,0 50,0', D.white), ...[-48, 0, 48].map((x, i) => s('g', { class: 'one' }, at(x, -12, 0.92, cone(['white', 'pink', 'white'][i]))))],
  () => [...[-46, -2, 42].map((x, i) => s('g', { class: 'one' }, at(x, -30, 0.86, s('g', { transform: `rotate(${[-7, 2, 9][i]})` }, skewer())))), poly('-84,-46 84,-46 76,0 -76,0', C.grey), poly('50,-46 84,-46 76,0 48,0', D.grey), rect(-90, -52, 180, 10, C.white), rect(-104, -34, 22, 9, D.grey), rect(82, -34, 22, 9, D.grey), s('g', { class: 'steam' }, poly('-52,-136 -44,-150 -54,-162 -46,-176 -40,-164 -46,-152 -38,-140', C.white), poly('30,-140 38,-154 28,-166 36,-180 42,-168 36,-156 44,-144', C.white))],
  () => [...[['yel', -40, -9], ['red', 2, 2], ['grn', 42, 10]].map(([c, x, r]) => s('g', { class: 'one' }, at(x, -18, 1, s('g', { transform: `rotate(${r})` }, shut(c))))), poly('-68,-50 68,-50 58,0 -58,0', C.sky), poly('34,-50 68,-50 58,0 34,0', D.sky), rect(-74, -58, 148, 12, C.white)],
];
export const GOODS = ['아이스크림', '어묵', '우산'];
// 고를 물건이 담긴 상자. 가운데가 (0, 0)
export function box(k, w, h, big, price) {
  const c = ['pink', 'org', 'sky'][k], z = big ? 0.98 : 0.8, y = h / 2, m = big ? 52 : 40;
  const pack = [() => [-46, -4, 38].map((x, i) => at(x * z, y - m - 2, z, cone(['pink', 'white', 'pink'][i]))), () => [-42, 0, 42].map(x => at(x * z, y - m + 20 * z, z, skewer())), () => [at(-34 * z, y - m + 4, z * 0.94, s('g', { transform: 'rotate(-8)' }, shut('yel'))), at(16 * z, y - m + 6, z * 0.72, brolly('red'))]][k]();
  return s('g', {}, rect(-w / 2, -h / 2, w, h, C.white, { opacity: 0 }), pack, rect(-w / 2, y - m, w, m, C[c]), rect(-w / 2, y - 9, w, 9, D[c]), rect(-w / 2, y - m, 10, m, D[c]), rect(w / 2 - 10, y - m, 10, m, D[c]),
    txt(0, y - m / 2 + (big ? 7 : 6), GOODS[k], { size: big ? 31 : 27, color: k === 0 ? C.ink : C.white }), s('g', { transform: `translate(${w / 2 - (big ? 22 : 18)} ${-h / 2 + (big ? 30 : 24)}) scale(${big ? 0.72 : 0.56})` }, dayCard(k)),
    price && s('g', { transform: `translate(${-w / 2 + (big ? 2 : -2)} ${-h / 2 + (big ? 8 : -2)}) rotate(-6) scale(${big ? 1.1 : 1})` }, poly('-2,0 14,-18 88,-18 88,18 14,18', C.yel), circ(14, 0, 4, C.ink), txt(54, 10, price + '만', { size: 28 })));
}

/* ── 사람: 발이 (0, 0), 키 190쯤 ── */
export function folk(id, mood = 'smile') {
  const [c, trim, skin = 'peach'] = armOf(id), ring = id === 'kid' || id === 'cook';
  const leg = (x, n) => s('g', { class: 'leg' + n }, rect(x - 8, -46, 16, 40, C[skin]), poly(`${x - 10},-8 ${x + 9},-8 ${x + 15},0 ${x - 10},0`, C.ink));
  return s('g', {}, leg(-14, 1), leg(14, 2), poly('-32,-74 32,-74 34,-34 4,-34 0,-46 -4,-34 -34,-34', C[trim === 'white' ? 'sky' : trim]), poly('14,-74 32,-74 34,-34 14,-34', D[trim === 'white' ? 'sky' : trim]),
    poly('-34,-66 -30,-122 -16,-130 16,-130 30,-122 34,-66', C[c]), poly('14,-130 30,-122 34,-66 14,-66', D[c]), ring && [poly('-50,-66 -44,-84 44,-84 50,-66 44,-50 -44,-50', C.white), ...[-34, 0, 34].map(x => poly(`${x - 9},-84 ${x + 7},-84 ${x + 9},-50 ${x - 7},-50`, C.red))],
    poly('-30,-120 -46,-86 -36,-80 -22,-104', D[c]), s('g', { class: 'up' }, poly('26,-122 52,-104 46,-94 22,-104', C[c]), poly('46,-108 58,-106 56,-92 44,-94', C[skin])), at(0, -166, 0.4, s('g', { class: 'head' }, person(id, mood, true))));
}
export const face = (id, m) => person(id, m, true);
// 바라는 물건을 떠올린 말풍선
export const want = k => s('g', {}, poly('-38,-40 38,-40 46,-30 46,26 38,36 10,36 0,52 -10,36 -38,36 -46,26 -46,-30', C.white), k === 2 ? at(0, 30, 0.5, brolly('red')) : at(0, 34, 0.68, k ? skewer() : cone('pink')));
export const vendor = mood => s('g', { 'clip-path': 'url(#w-body)' }, at(0, 0, 0.52, person('beach', mood)));

/* ── 노점: 판 앞면 왼쪽 아래가 (0, 0) 에서 폭 440. 뒤(기둥·간판)와 앞(판)을 따로 그린다 ── */
export const W0 = 440;
export const stallBack = () => [rect(14, -330, 16, 330, C.white), rect(W0 - 30, -330, 16, 330, D.white), rect(0, -262, W0, 118, C.brn, { opacity: 0 })];
export function stallFront(name, c = 'red', z = 1) {
  const n = 10, w = (W0 + 40) / n, stripe = range(n).map(i => { const a = -20 + i * w, k = i % 2 ? 'white' : c, b = a + w; return [poly(`${a + (i < n / 2 ? 14 - i * 2 : 0)},-396 ${b - (i >= n / 2 ? 14 - (n - 1 - i) * 2 : 0)},-396 ${b},-318 ${b},-300 ${(a + b) / 2},-286 ${a},-300 ${a},-318`, C[k]), poly(`${a},-318 ${b},-318 ${b},-300 ${(a + b) / 2},-286 ${a},-300`, D[k])]; });
  return [stripe, at(W0 / 2, -384, z, rect(-84, -62, 168, 62, C.ink), rect(-84, -6, 168, 8, D.ink), txt(0, -17, name, { size: 44, color: C.yel }))];
}
export const counter = () => [rect(-10, -140, W0 + 20, 20, C.white), rect(-10, -124, W0 + 20, 8, D.white), rect(4, -116, W0 - 8, 116, C.water), ...range(6).map(i => rect(4 + i * 72, -116, 36, 116, C.white)), rect(4, -116, W0 - 8, 12, D.water)];
// 여기에 놓으라는 화살표. 끝이 (0, 0)
export const aim = () => s('g', { class: 'aim', transform: 'translate(344 -196)' }, poly('-22,-74 22,-74 22,-44 48,-44 0,8 -48,-44 -22,-44', C.yel), poly('6,-74 22,-74 22,-44 48,-44 0,8 6,-20', D.yel));
// 도시 이정표. 기둥 아래가 (0, 0). r 번째가 지금 도시
export const guide = (names, r) => [rect(-6, -176, 12, 176, C.brn), rect(1, -176, 5, 176, D.brn), names.map((t, i) => { const y = -168 + i * 46, now = i === r, done = i < r, c = now ? 'yel' : done ? 'grn' : 'white', d = i % 2 ? -1 : 1; return s('g', { transform: `translate(${d * 6} ${y})` }, poly(`${-58 * d},0 ${50 * d},0 ${68 * d},19 ${50 * d},38 ${-58 * d},38`, C[c]), poly(`${-58 * d},31 ${56.6 * d},31 ${50 * d},38 ${-58 * d},38`, D[c]), txt(done ? 12 : 0, 28, t, { size: 28, color: done ? C.white : C.ink }), done && poly('-46,18 -40,12 -33,19 -21,7 -15,13 -33,30', C.white)); })];
// 동전 한 닢, 목표 깃발
export const coin = () => s('g', {}, rect(-22, -9, 44, 9, D.yel), rect(-22, -9, 44, 3, C.yel), poly('-22,-9 -16,-13 16,-13 22,-9', C.yel));
export const flag = t => s('g', {}, rect(-3, -58, 6, 58, C.ink), poly('3,-58 78,-46 3,-22', C.red), txt(26, -32, t, { size: 26, color: C.white }));

/* ── 구슬 병: 아래 가운데가 (0, 0) ── */
export const jar = (w, h) => s('g', {}, poly(`${-w / 2},${-h + 22} ${-w / 2 + 14},${-h + 12} ${w / 2 - 14},${-h + 12} ${w / 2},${-h + 22} ${w / 2},-6 ${w / 2 - 6},0 ${-w / 2 + 6},0 ${-w / 2},-6`, D.white), poly(`${-w / 2 + 6},${-h + 26} ${-w / 2 + 14},${-h + 20} ${-w / 2 + 18},${-h + 20} ${-w / 2 + 16},-8 ${-w / 2 + 6},-8`, C.white), rect(-w / 2 + 10, -h, w - 20, 13, C.white), rect(-w / 2 + 10, -h + 9, w - 20, 5, D.grey));

// 구슬 진열장. 왼쪽 위가 (x, y). 줄은 오늘, 칸은 내일.
export function shelf({ x, y, w, head, row, rows, side }) {
  const h = head + row * rows, g = s('g', {}, rect(x - 10, y - 10, w + 20, h + 20, C.brn), rect(x - 10, y + h + 4, w + 20, 8, D.brn));
  const backs = range(rows).map(r => { const b = rect(x, y + head + r * row, w, row - 10, D.brn); g.append(b, rect(x - 4, y + head + (r + 1) * row - 10, w + 8, 10, C.org), rect(x - 4, y + head + (r + 1) * row - 3, w + 8, 4, D.org)); return b; });
  return { g, backs };
}
// 트럭: 짐칸 바닥 왼쪽이 (0, 0)
export const truck = w => [rect(-14, 0, w + 28, 16, C.ink), poly(`${w + 14},16 ${w + 14},-84 ${w + 84},-84 ${w + 112},-40 ${w + 142},-32 ${w + 142},16`, C.sky), poly(`${w + 100},-58 ${w + 112},-40 ${w + 142},-32 ${w + 142},16 ${w + 100},16`, D.sky), poly(`${w + 30},-70 ${w + 76},-70 ${w + 96},-38 ${w + 30},-38`, C.white), rect(w + 128, -20, 14, 14, C.yel), ...[60, w - 60, w + 84].map(q => [circ(q, 20, 24, D.ink), circ(q, 20, 10, C.grey)])];

/* ── 도시마다 다른 바다 풍경. 물금 가운데가 (0, 0) ── */
const gullUp = '-34,-8 -14,-16 0,-2 14,-16 34,-8 12,-6 6,8 -6,8 -12,-6';
export const LAND = {
  // 부산: 바다 위 큰 다리
  busan: () => [line('M-420 -34H420', C.white, 10), line('M-420 -26H420', D.grey, 6), ...[-130, 130].map(x => [rect(x - 11, -150, 22, 152, C.white), rect(x + 3, -146, 8, 148, D.grey), rect(x - 20, -156, 40, 10, C.white)]), line('M-420 -44 -130 -148 -60 -66 0 -46 60 -66 130 -148 420 -44', C.white, 6), ...[-330, -270, -210, 210, 270, 330].map(x => rect(x - 2, -46 - (330 - Math.abs(x)) * 0.36 - 8, 4, (330 - Math.abs(x)) * 0.36 + 14, C.white)), ...[-90, -40, 0, 40, 90].map(x => rect(x - 2, -52 - Math.abs(x) * 0.34, 4, 18 + Math.abs(x) * 0.34, C.white))],
  // 인천: 등대와 고깃배
  incheon: () => [poly('60,4 92,-22 150,-34 214,-20 250,4', C.brn), poly('150,-34 214,-20 250,4 170,4', D.brn), poly('128,-30 134,-128 174,-128 182,-30', C.white), poly('131,-78 133,-104 176,-104 178,-78', C.red), poly('129,-40 130,-56 180,-56 181,-40', C.red), poly('160,-128 174,-128 182,-30 166,-30', D.white), rect(126, -136, 56, 9, C.ink), rect(138, -160, 32, 26, C.yel), poly('130,-158 154,-178 178,-158', C.red), poly('-250,-16 -110,-16 -128,8 -232,8', C.sky), poly('-250,-16 -110,-16 -113,-9 -247,-9', C.white), rect(-206, -44, 48, 28, C.white), rect(-198, -36, 14, 12, C.ink), line('M-140 -16V-78', C.ink, 5), poly('-138,-76 -104,-62 -138,-50', C.org)],
  // 강릉: 소나무 숲
  gang: () => [poly('-400,4 -360,-20 -180,-30 20,-24 130,4', C.grn), ...[[-310, 1], [-214, 1.22], [-112, 0.94], [-22, 0.8]].map(([x, k]) => at(x, -20, k, poly('-7,0 -4,-70 8,-70 9,0', C.brn), poly('-58,-62 -34,-88 34,-92 60,-64 20,-58 -20,-54', C.grn), poly('6,-90 34,-92 60,-64 20,-58', D.grn), poly('-42,-88 -18,-112 22,-114 44,-90 6,-82', C.grn), poly('4,-113 22,-114 44,-90 6,-82', D.grn), poly('-22,-110 0,-132 22,-110', C.grn)))],
  // 포항: 바다에서 솟은 손
  pohang: () => [at(0, 26, 0.62, hand(2, 'brn')), poly('-60,12 60,12 70,2 -70,2', C.white), at(-32, -132, 0.5, poly('-20,0 -10,-22 14,-26 30,-18 18,-14 10,0', C.white), poly('30,-18 40,-16 28,-12', C.org)), at(22, -128, 0.44, poly('-20,0 -10,-22 14,-26 30,-18 18,-14 10,0', C.white), poly('30,-18 40,-16 28,-12', C.org))],
  // 울산: 고래
  ulsan: () => [s('g', { class: 'whale' }, poly('-110,20 -104,-30 -70,-74 -10,-92 50,-78 88,-40 104,20', C.ink), poly('50,-78 88,-40 104,20 60,20', D.ink), poly('-110,20 -106,-14 -70,-22 -30,0 -20,20', C.white), rect(-74, -44, 12, 12, C.white), rect(-70, -40, 6, 6, C.ink), poly('120,6 146,-44 128,-74 158,-62 190,-80 172,-42 160,6', C.ink), poly('-14,-92 -10,-132 -40,-150 -18,-154 -4,-140 12,-156 34,-150 6,-132 4,-92', C.white))],
  // 여수: 바다를 건너는 케이블카
  yeosu: () => [poly('-420,4 -380,-60 -320,-86 -262,-40 -232,4', C.grn), poly('-320,-86 -262,-40 -232,4 -300,4', D.grn), poly('232,4 270,-50 330,-74 400,-30 420,4', C.grn), poly('330,-74 400,-30 420,4 340,4', D.grn), rect(-330, -140, 12, 60, C.white), rect(320, -130, 12, 60, C.white), line('M-420 -120 -324 -138 0 -96 326 -128 420 -110', C.ink, 5), ...[[-190, -120, 'red'], [-10, -96, 'yel'], [170, -112, 'red']].map(([x, y, c]) => [line(`M${x} ${y}v18`, C.ink, 5), rect(x - 26, y + 16, 52, 38, C[c]), rect(x - 19, y + 22, 38, 16, C.white), rect(x - 26, y + 46, 52, 8, D[c])])],
  // 속초: 바위산
  sokcho: () => [poly('-420,4 -340,-52 -250,-40 -160,-66 -60,-50 60,-70 160,-44 270,-58 420,4', C.grn), poly('-300,-46 -270,-104 -240,-92 -214,-140 -176,-116 -150,-160 -104,-124 -76,-150 -30,-108 4,-138 40,-96 78,-118 116,-60 60,-64 -60,-48 -160,-62', C.white), ...['-150,-160 -104,-124 -120,-64 -140,-62', '-76,-150 -30,-108 -46,-54 -66,-50', '4,-138 40,-96 34,-60 14,-58', '-214,-140 -176,-116 -186,-54 -204,-52', '78,-118 116,-60 88,-62'].map(p => poly(p, D.grey))],
  // 제주: 한라산
  jeju: () => [poly('-440,4 -260,-54 -110,-112 -46,-124 -20,-112 22,-116 60,-126 150,-94 300,-40 440,4', C.grn), poly('60,-126 150,-94 300,-40 440,4 160,4 90,-60', D.grn), poly('-110,-112 -46,-124 -20,-112 22,-116 60,-126 104,-110 64,-92 30,-102 -10,-90 -50,-104', C.white)],
};
// 제주 돌하르방
export const harubang = () => s('g', {}, poly('-34,0 -38,-84 -28,-96 28,-96 38,-84 34,0', D.grey), poly('14,-96 28,-96 38,-84 34,0 18,0', C.ink), poly('-30,-92 -34,-150 -22,-164 22,-164 34,-150 30,-92', D.grey), poly('10,-164 22,-164 34,-150 30,-92 14,-92', C.ink), poly('-42,-146 -30,-160 -26,-182 26,-182 30,-160 42,-146', D.grey), rect(-20, -140, 13, 13, C.white), rect(3, -140, 13, 13, C.white), rect(-15, -136, 7, 8, C.ink), rect(6, -136, 7, 8, C.ink), poly('-6,-128 4,-128 8,-108 -10,-108', C.grey), rect(-28, -66, 40, 13, C.grey), rect(-10, -44, 40, 13, C.grey));
export const gull = (up) => s('g', {}, up ? poly(gullUp, C.white) : [poly('-26,2 -10,-14 14,-12 24,-20 34,-18 38,-10 26,-4 12,8 -8,8', C.white), poly('38,-14 50,-10 38,-6', C.org), rect(28, -15, 5, 5, C.ink)], poly('-8,-6 -40,-34 -14,-24 10,-6', D.white));
