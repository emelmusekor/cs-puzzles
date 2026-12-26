// 나뭇가지 시합 그림: 비버 둘, 통나무, 깃대, 숲과 강.
import { C, D, s, poly, rect, circ, line, txt, range } from '../js/core.js';

const star = () => poly('0,-17 5,-5 17,-4 8,4 11,15 0,9 -11,15 -8,4 -17,-4 -5,-5', C.red);
const at = (x, y, k, ...kids) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, kids), flip = (...kids) => s('g', { transform: 'scale(-1 1)' }, kids);
/* ── 비버: 발 가운데가 (0, 0), 키 270쯤. who: me 주황 털에 노란 안전모, foe 갈색 털에 빨간 손수건 ── */
const EYE = {
  smile: () => [rect(-40, -214, 13, 20, C.ink), rect(27, -214, 13, 20, C.ink), rect(-36, -211, 5, 6, C.white), rect(31, -211, 5, 6, C.white)],
  laugh: () => [line('M-47 -198 -34 -211 -21 -198M21 -198 34 -211 47 -198', C.ink, 8)],
  sad: () => [line('M-46 -214 -26 -204 -46 -194M46 -214 26 -204 46 -194', C.ink, 8)],
};
export function beaver(who, mood = 'smile') {
  const me = who === 'me', f = me ? 'org' : 'brn', F = C[f], G = D[f], foot = () => [poly('-70,0 -66,-20 -18,-20 -8,0', G), rect(-54, -8, 6, 8, F), rect(-38, -8, 6, 8, F)];
  const tail = [poly('44,-26 92,-88 136,-92 160,-64 152,-26 120,-4 70,-2', me ? C.brn : D.brn), line('M84 -74 128 -10M106 -88 148 -28M66 -42 100 -6M140 -88 92 -8M116 -90 70 -14M156 -54 122 -8', me ? D.brn : C.brn, 5)];
  return s('g', {}, at(0, 0, 1, tail), foot(), flip(foot()), poly('-64,-4 -84,-54 -76,-112 -48,-150 48,-150 76,-112 84,-54 64,-4', F), poly('48,-150 76,-112 84,-54 64,-4 34,-4 48,-60 38,-116', G),
    poly('-40,-10 -54,-54 -44,-104 -20,-122 20,-122 44,-104 54,-54 40,-10', C.peach), poly('20,-122 44,-104 54,-54 40,-10 22,-10 32,-60', D.peach), me ? null : [poly('-60,-146 60,-146 46,-124 0,-98 -46,-124', C.red), poly('60,-146 46,-124 0,-98 14,-130', D.red), circ(-18, -132, 4, C.white), circ(8, -124, 4, C.white), circ(26, -136, 4, C.white)], head(who, mood));
}
// 얼굴만. 기록지의 줄 머리에도 쓴다.
export function head(who, mood = 'smile') {
  const me = who === 'me', f = me ? 'org' : 'brn', F = C[f], G = D[f], ear = () => [poly('-72,-232 -88,-250 -78,-272 -54,-266 -46,-244', F), poly('-70,-238 -78,-252 -72,-262 -60,-258 -56,-246', C.pink)];
  const mouth = mood === 'laugh' ? [poly('-30,-166 30,-166 20,-138 -20,-138', C.ink), poly('-16,-166 16,-166 14,-146 -14,-146', C.white), rect(-1.5, -166, 3, 20, C.grey)] : [line(mood === 'sad' ? 'M-26 -156 0 -168 26 -156' : 'M-28 -170 -14 -160 14 -160 28 -170', C.ink, 6), mood !== 'sad' && [rect(-13, -160, 12, 20, C.white), rect(1, -160, 12, 20, D.white)]];
  return s('g', {}, ear(), flip(ear()), poly('-62,-150 -82,-188 -74,-228 -46,-252 46,-252 74,-228 82,-188 62,-150 30,-134 -30,-134', F), poly('46,-252 74,-228 82,-188 62,-150 30,-134 18,-134 46,-170 56,-206', G),
    poly('-46,-168 -36,-190 36,-190 46,-168 30,-146 -30,-146', C.peach), poly('36,-190 46,-168 30,-146 10,-146 26,-168', D.peach), mouth, poly('-18,-200 18,-200 13,-184 0,-176 -13,-184', C.ink), poly('-10,-197 0,-197 -6,-191', C.white), EYE[mood](),
    poly('-66,-182 -50,-186 -48,-174 -62,-170', C.pink), poly('66,-182 50,-186 48,-174 62,-170', C.pink), !me && mood !== 'sad' && [poly('-52,-232 -20,-222 -22,-214 -54,-222', D.brn), poly('52,-232 20,-222 22,-214 54,-222', D.brn)],
    me && [poly('-66,-228 -60,-268 -34,-290 34,-290 60,-268 66,-228', C.yel), poly('34,-290 60,-268 66,-228 38,-228', D.yel), poly('-13,-294 13,-294 15,-228 -15,-228', D.yel), rect(-78, -234, 156, 13, C.yel), rect(-78, -225, 156, 5, D.yel), at(0, -250, 1, star())]);
}
// 팔: 어깨가 (0, 0), 아래로 늘어뜨린 모습
export const arm = who => { const f = who === 'me' ? 'org' : 'brn'; return s('g', {}, poly('-15,-6 15,-6 17,50 8,66 -8,66 -17,50', C[f]), poly('5,-6 15,-6 17,50 8,66 2,66 8,44', D[f]), poly('-13,54 13,54 10,74 -10,74', D[f])); };

/* ── 통나무. 가운데 아래가 (0, 0) ── 내 것은 흰 자작나무, 상대 것은 짙은 참나무 */
const TICK = [[-0.28, 0.1, 0.34], [-0.1, 0.24, 0.02], [-0.34, -0.02, 0.2], [-0.2, 0.3, 0.12]];
export function log(who, w, h, i = 0) {
  const me = who === 'me', e = h * 0.44, x = -w / 2 + ((i * 5) % 7) - 3, ww = w - ((i * 3) % 5);
  return s('g', {}, rect(x + e, -h, ww - e, h, me ? C.white : C.brn), rect(x + e, -h * 0.32, ww - e, h * 0.32, me ? D.grey : D.brn), TICK[i % 4].map((t, j) => rect(t * w, -h + (j % 2 ? h * 0.42 : h * 0.12), w * 0.11, Math.max(2, h * 0.17), me ? C.ink : D.brn)),
    poly(`${x},${-h * 0.5} ${x + e * 0.5},${-h} ${x + e * 1.5},${-h} ${x + e * 2},${-h * 0.5} ${x + e * 1.5},0 ${x + e * 0.5},0`, me ? C.peach : C.org), poly(`${x + e * 0.55},${-h * 0.5} ${x + e * 0.8},${-h * 0.76} ${x + e * 1.2},${-h * 0.76} ${x + e * 1.45},${-h * 0.5} ${x + e * 1.2},${-h * 0.24} ${x + e * 0.8},${-h * 0.24}`, me ? D.peach : D.org));
}
// 더미에 쌓인 통나무의 끝
export const end = r => s('g', {}, poly(range(8).map(i => { const t = (i / 4 + 0.125) * Math.PI; return `${(Math.sin(t) * r).toFixed(1)},${(Math.cos(t) * r).toFixed(1)}`; }).join(' '), C.white), poly(range(8).map(i => { const t = (i / 4 + 0.125) * Math.PI; return `${(Math.sin(t) * r * 0.78).toFixed(1)},${(Math.cos(t) * r * 0.78).toFixed(1)}`; }).join(' '), C.peach), poly(range(6).map(i => { const t = (i / 3) * Math.PI; return `${(Math.sin(t) * r * 0.42).toFixed(1)},${(Math.cos(t) * r * 0.42).toFixed(1)}`; }).join(' '), D.peach), rect(r * 0.5, r * 0.5, r * 0.3, r * 0.2, C.ink));

/* ── 자리: 돌판과 깃대. 돌판 위 가운데가 (0, 0) ── */
export const slab = w => s('g', {}, poly(`${-w / 2},0 ${w / 2},0 ${w / 2 + 10},10 ${w / 2 + 4},24 ${-w / 2 - 6},24 ${-w / 2 - 12},10`, C.grey), poly(`${-w / 2 - 12},10 ${w / 2 + 10},10 ${w / 2 + 4},24 ${-w / 2 - 6},24`, D.grey));
export const pole = h => s('g', {}, rect(-5, -h, 10, h, C.white), rect(1, -h, 4, h, D.white), poly(`-9,${-h - 14} 0,${-h - 20} 9,${-h - 14} 9,${-h - 4} 0,${-h + 2} -9,${-h - 4}`, C.yel));
// 깃발. 왼쪽 위 모서리가 (0, 0). me 세모에 이빨, foe 제비꼬리, tie 네모에 같다 표
export const flag = w => ({
  me: () => s('g', {}, poly('0,0 96,30 0,60', C.yel), poly('0,60 96,30 0,34', D.yel), s('g', { transform: 'translate(27 30) scale(1.05)' }, star())),
  foe: () => s('g', {}, poly('0,0 92,0 72,28 92,56 0,56', C.red), poly('0,56 92,56 80,40 0,40', D.red), [[20, 15], [44, 26], [18, 40], [62, 12], [66, 44]].map(([x, y]) => circ(x, y, 6, C.white))),
  tie: () => s('g', {}, rect(0, 0, 76, 52, C.white), rect(0, 40, 76, 12, D.white), rect(18, 12, 38, 8, C.ink), rect(18, 28, 38, 8, C.ink)),
}[w]());
// 개수 팻말
export const tag = (n, who, z = 34, gap = 24, ahead) => { const w = String(n).length * z * 0.6 + gap, h = z + 10, c = who !== 'me' ? C.ink : ahead ? C.yel : C.white; return s('g', {}, rect(-w / 2, -h, w, h, c), poly('-8,0 8,0 0,9', c), ahead && poly(`${-w / 2},${-h} ${-w / 2},${-h - 11} ${-w / 4},${-h - 4} 0,${-h - 13} ${w / 4},${-h - 4} ${w / 2},${-h - 11} ${w / 2},${-h}`, C.yel), txt(0, -h / 2 + z * 0.36, n, { size: z, color: who === 'me' ? C.ink : C.white })); };
// 점수 팻말(자리 앞 돌판에 꽂힌다)
export const worth = (n, z = 1) => at(0, 0, z, rect(-5, 0, 10, 40, C.brn), poly('-44,-30 44,-34 46,6 -46,8', C.sky), poly('-46,2 46,-1 46,6 -46,8', D.sky), txt(0, -3, n + '점', { size: 34, color: C.white }));
// 더하기·빼기 나무판
export const plate = (w, h, more) => s('g', {}, rect(-w / 2, -h / 2, w, h, C.yel), rect(-w / 2, h / 2 - 8, w, 8, D.yel), rect(-17, -8, 34, 9, C.ink), more && rect(-4.5, -20.5, 9, 34, C.ink));
// 기록지. 흰 줄은 내가 쌓은 수, 화살촉 아래 짙은 줄은 그것을 보고 상대가 다음 판에 쌓은 수. 가운데가 (0, 0)
export const cell = (v, who) => s('g', {}, rect(-23, -19, 46, 38, who === 'me' ? C.white : C.ink), txt(0, 11, v, { size: 30, color: who === 'me' ? C.ink : v === '?' ? C.yel : C.white }));
export const CELL = { x: i => -27 + i * 52, me: -21, foe: 23 };
export const slip = (me, foe) => [rect(-102, -43, 204, 43, C.white), rect(-102, 0, 204, 43, C.ink), rect(-95, -38, 34, 34, C.yel), txt(-78, -11, '나', { size: 28 }), rect(-95, 5, 34, 34, C.white), at(-78, 62, 0.195, head('foe')),
  range(3).map(i => [me[i] != null && at(CELL.x(i), CELL.me, 1, cell(me[i], 'me')), at(CELL.x(i), CELL.foe, 1, cell(foe[i] ?? '?', 'foe')), poly(`${CELL.x(i) - 9},-1 ${CELL.x(i) + 9},-1 ${CELL.x(i)},8`, C.white)])].flat(9).filter(Boolean);
// 상대 탑을 가리는 천
export const cloth = (w, h) => s('g', {}, s('g', { class: 'roll' }, range(4).map(i => rect(-w / 2 + (i * w) / 4, -h, w / 4, h, i % 2 ? C.white : C.red)), range(4).map(i => poly(`${-w / 2 + (i * w) / 4},0 ${-w / 2 + ((i + 1) * w) / 4},0 ${-w / 2 + ((i + 0.5) * w) / 4},12`, i % 2 ? C.white : C.red)), poly(`${-w * 0.26},${-h * 0.5 - 30} ${w * 0.26},${-h * 0.5 - 30} ${w * 0.26},${-h * 0.5 + 26} ${-w * 0.26},${-h * 0.5 + 26}`, C.ink), txt(0, -h * 0.5 + 15, '?', { size: 48, color: C.yel })), rect(-w / 2 - 6, -h - 12, w + 12, 14, C.brn));

/* ── 숲과 강 ── */
export const pine = (x, y, k, c = 'grn') => at(x, y, k, rect(-9, -30, 18, 30, C.brn), poly('-70,-26 70,-26 34,-84 -34,-84', C[c]), poly('0,-26 70,-26 34,-84 8,-84', D[c]), poly('-56,-72 56,-72 26,-126 -26,-126', C[c]), poly('4,-72 56,-72 26,-126 8,-126', D[c]), poly('-40,-116 40,-116 0,-182', C[c]), poly('6,-116 40,-116 0,-182', D[c]));
// 비버 집: 물 위 나뭇가지 더미
export const lodge = () => s('g', {}, poly('-150,0 -118,-52 -64,-92 0,-108 66,-90 120,-50 152,0', D.brn), ...[[-110, -14, -14], [-60, -36, 10], [10, -20, -8], [72, -34, 12], [-20, -68, -6], [40, -74, 9], [104, -12, -10], [-84, -58, -24], [-6, -96, 6]].map(([x, y, r]) => s('g', { transform: `translate(${x} ${y}) rotate(${r})` }, rect(-46, -7, 92, 13, C.brn), poly('-46,-7 -38,-7 -34,0 -38,6 -46,6 -50,0', C.org))), poly('-26,0 -26,-26 -12,-40 12,-40 26,-26 26,0', C.ink));
// 풀 수 없는 묶음. 가운데 아래가 (0, 0)
export const bundle = (n, w, h, z = 34) => s('g', {}, range(n).map(i => at(0, -i * h, 1, log('me', w, h, i))), ...[-0.24, 0.24].map(q => [rect(q * w - 4, -n * h - 2, 8, n * h + 4, C.red), rect(q * w - 6, -n * h - 5, 12, 6, D.red)]), s('g', { transform: `translate(0 ${-n * h - 4})` }, tag(n, 'me', z)));

// 헤엄치는 오리. c 몸 색
export const duck = (c = 'white') => s('g', {}, poly('-34,-8 -44,-22 -28,-20 4,-22 26,-20 20,-2 -22,-2', C[c]), poly('-22,-2 20,-2 24,-12 -30,-10', D[c]), poly('6,-18 8,-44 22,-52 34,-44 34,-32 24,-18', C[c]), poly('33,-42 50,-36 33,-31', C.org), rect(22, -44, 5, 6, C.ink));
const tuft = (x, y, k = 1) => at(x, y, k, poly('-20,0 -26,-20 -12,-8 -8,-30 0,-10 10,-26 10,-8 24,-18 18,0', C.lime), poly('0,0 0,-10 10,-26 10,-8 24,-18 18,0', C.grn));
const chip = (x, y, r) => s('g', { transform: `translate(${x} ${y}) rotate(${r})` }, poly('-13,-4 11,-6 15,2 -9,6', C.peach), poly('-9,6 15,2 14,6 -7,10', D.peach));
// 이빨로 갉아 넘긴 그루터기
export const stump = () => s('g', {}, poly('-44,0 -34,-34 -30,-52 30,-52 34,-34 46,0', C.brn), poly('30,-52 34,-34 46,0 12,0 14,-40', D.brn), poly('-30,-52 -16,-78 0,-92 14,-80 30,-52', C.peach), poly('0,-92 14,-80 30,-52 8,-52', D.peach), line('M-18 -62 -8 -70M-6 -58 2 -78M12 -60 10 -72', D.brn, 4));
// 가랜드: 줄 하나에 세모 깃발
export function bunting(xs, y, sag, size = 26) {
  return s('g', {}, xs.slice(1).map((b, j) => { const a = xs[j], n = Math.round((b - a) / (size * 1.5)), P = q => [a + (b - a) * q, y + sag * 4 * q * (1 - q)]; return [line('M' + range(17).map(i => P(i / 16).map(v => v.toFixed(1)).join(' ')).join('L'), C.brn, 4), range(n).map(i => { const [x, v] = P((i + 0.5) / n), c = ['yel', 'white', 'red'][(i + j) % 3], w = size * 0.5; return [poly(`${x - w},${v} ${x + w},${v} ${x},${v + size * 1.15}`, C[c]), poly(`${x + w * 0.2},${v} ${x + w},${v} ${x},${v + size * 1.15}`, D[c])]; })]; }));
}
const cloud = (x, y, k) => at(x, y, k, poly('-90,0 -96,-18 -66,-34 -44,-30 -28,-54 14,-58 34,-36 62,-40 92,-16 84,0', C.white), poly('-90,0 84,0 92,-16 40,-12 -30,-16 -96,-14', D.white));

export function forest(port, floor) {
  const X = port ? [-420, 1020] : [-600, 1800], y = port ? 522 : 398, w = X[1] - X[0], out = [poly(`${X[0]},${y} ${X[0]},${y - 150} ${X[0] + w * 0.16},${y - 240} ${X[0] + w * 0.33},${y - 130} ${X[0] + w * 0.52},${y - 250} ${X[0] + w * 0.7},${y - 140} ${X[0] + w * 0.86},${y - 230} ${X[1]},${y - 120} ${X[1]},${y}`, D.peach)];
  if (!port) out.unshift(cloud(-20, 176, 0.9), cloud(470, 150, 0.7), cloud(1010, 196, 1));
  out.push(poly(`${X[0]},${y} ${X[0]},${y - 70} ${X[0] + w * 0.1},${y - 120} ${X[0] + w * 0.25},${y - 60} ${X[0] + w * 0.42},${y - 136} ${X[0] + w * 0.6},${y - 70} ${X[0] + w * 0.78},${y - 130} ${X[0] + w * 0.92},${y - 74} ${X[1]},${y - 110} ${X[1]},${y}`, C.lime));
  const step = port ? 96 : 118, k0 = port ? 1.25 : 1; range(Math.ceil(w / step) + 1).forEach(i => out.push(pine(X[0] + i * step + ((i * 37) % 30), y + 4, k0 * (0.78 + ((i * 29) % 7) * 0.07))));
  out.push(rect(X[0], y, w, 60, C.water), line(`M${X[0]} ${y + 10}h${w}`, D.water, 5, { 'stroke-dasharray': '70 110', class: 'flow' }), line(`M${X[0] + 60} ${y + 26}h${w}`, D.water, 5, { 'stroke-dasharray': '46 150', class: 'flow' }));
  const g = y + 46; out.push(poly(`${X[0]},${g + 900} ${X[0]},${g + 6} ` + range(49).map(i => `${X[0] + (i * w) / 48},${g + (i % 2 ? -7 : 5)}`).join(' ') + ` ${X[1]},${g + 900}`, C.lime), poly(`${X[0]},${g + 900} ${X[0]},${g + 16} ` + range(33).map(i => `${X[0] + (i * w) / 32},${g + (i % 2 ? 12 : 22)}`).join(' ') + ` ${X[1]},${g + 900}`, floor));
  const Q = port ? [[26, 806], [578, 792], [-40, 900], [640, 870], [-120, 760], [720, 800]] : [[232, 632], [1004, 642], [352, 706], [852, 712], [-60, 700], [1250, 690], [30, 760]];
  out.push(Q.map(([a, b], i) => tuft(a, b, port ? 1.1 : 1 + (i % 2) * 0.2)), (port ? [[96, 800], [500, 806], [432, 822], [176, 846]] : [[300, 610], [880, 628], [520, 600], [690, 606], [180, 690], [980, 700]]).map(([a, b], i) => chip(a, b, (i * 47) % 60 - 30)));
  return s('g', {}, out);
}
