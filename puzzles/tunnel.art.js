// 변신 터널의 탈것과 길가 건물. 탈것은 바퀴가 땅에 닿는 가운데가 (0, 0), 폭 약 104, 오른쪽을 본다.
import { C, D, s, poly, rect, circ, line, txt } from '../js/core.js';

export const KIND = ['자동차', '버스', '트럭', '기차'];
export const WALL = '#FFD98A';
const wheel = (x, r = 12, hub = C.grey, c = C.ink) => [circ(x, -r, r, c), circ(x, -r, r * 0.42, hub)];

const ART = [
  () => [
    poly('-31,-34 -20,-60 13,-60 32,-34', C.red), poly('-22,-36 -14,-53 -5,-53 -5,-36', C.water), poly('1,-36 1,-53 10,-53 21,-36', C.water),
    poly('-48,-12 -48,-33 -41,-38 33,-38 48,-30 50,-12', C.red), poly('-48,-22 50,-22 50,-12 -48,-12', D.red),
    rect(-48, -34, 7, 9, C.org), poly('39,-35 49,-29 49,-24 39,-24', C.yel), wheel(-27), wheel(28)],
  () => [
    poly('-52,-12 -52,-74 38,-74 51,-46 51,-12', C.sky), rect(-52, -26, 103, 14, D.sky), rect(-52, -37, 103, 6, C.white),
    ...[-46, -27, -8].map(x => rect(x, -66, 15, 22, C.water)), poly('13,-66 34,-66 44,-44 13,-44', C.water), rect(44, -28, 8, 9, C.yel), rect(-52, -28, 5, 9, C.org), wheel(-29), wheel(28)],
  () => [
    rect(-53, -76, 68, 56, C.org), rect(-53, -34, 68, 14, D.org), rect(-53, -62, 68, 9, C.white), rect(-53, -22, 98, 8, C.ink),
    poly('19,-12 19,-58 36,-58 52,-36 52,-12', C.grn), rect(19, -24, 33, 12, D.grn), poly('25,-52 34,-52 45,-36 25,-36', C.water), rect(45, -31, 7, 8, C.yel), wheel(-38), wheel(-11), wheel(34)],
  () => [
    poly('16,-50 12,-76 33,-76 29,-50', C.ink), rect(8, -84, 29, 9, C.red), poly('-7,-50 -4,-62 7,-62 10,-50', C.yel),
    poly('-12,-54 35,-54 43,-46 43,-22 -12,-22', C.ink), rect(13, -54, 6, 32, C.yel), rect(28, -54, 6, 32, C.yel),
    rect(-46, -74, 38, 56, C.ink), rect(-53, -82, 52, 9, C.red), rect(-39, -65, 24, 20, C.yel), rect(-48, -24, 92, 8, D.ink), poly('41,-26 41,-6 54,-2 47,-26', C.red), circ(44, -40, 6, C.yel),
    circ(-30, -14, 14, C.red), circ(-30, -14, 5, C.white), circ(4, -11, 11, C.red), circ(4, -11, 4, C.white), circ(28, -11, 11, C.red), circ(28, -11, 4, C.white), rect(-30, -17, 58, 5, C.grey)],
];
export const ride = t => s('g', {}, ...ART[t]());

/* ── 터널 산: 바닥 가운데가 (0, 0). back 은 탈것 뒤, front 는 탈것 앞 ── */
const at = (x, dir) => a => a.map(([u, v]) => `${x + u * dir},${v}`).join(' ');
const bigMouth = (x, dir) => { const p = at(x, dir); return [poly(p([[-34, 0], [-34, -78], [-20, -102], [26, -102], [40, -78], [40, 0]]), C.grey), poly(p([[-23, 0], [-23, -74], [-13, -91], [40, -91], [40, 0]]), D.ink)]; };
const bigPillar = (x, dir) => poly(at(x, dir)([[19, 0], [19, -91], [26, -102], [40, -78], [40, 0]]), D.grey);
const mouth = (x, dir) => { const p = at(x, dir); return [poly(p([[0, 0], [0, -70], [10, -90], [44, -90], [44, 0]]), C.grey), poly(p([[8, 0], [8, -67], [15, -81], [44, -81], [44, 0]]), D.ink)]; };
const pillar = (x, dir) => poly(at(x, dir)([[29, 0], [29, -81], [34, -90], [44, -70], [44, 0]]), D.grey);
const tree = (x, y, c, k = 1) => poly(`${x - 13 * k},${y} ${x},${y - 36 * k} ${x + 13 * k},${y}`, c);
export const hill = {
  // 큰 산(첫 단계) 폭 340, 작은 산 폭 156
  big: { w: 170, back: () => s('g', {}, ...bigMouth(-136, 1), ...bigMouth(136, -1)),
    front: () => s('g', {}, poly('-117,0 -117,-91 -110,-102 -152,-102 -128,-168 -104,-178 -62,-262 -40,-268 -2,-338 24,-300 44,-296 84,-214 104,-206 142,-102 110,-102 117,-91 117,0', C.grn), poly('24,-300 44,-296 84,-214 104,-206 142,-102 110,-102 117,-91 117,0 62,0 74,-96 40,-150 52,-214', D.grn),
      poly('-2,-338 24,-300 44,-296 58,-268 34,-276 18,-252 2,-280 -16,-254 -36,-275', C.white), poly('24,-300 44,-296 58,-268 34,-276 24,-261 30,-284', D.white), bigPillar(-136, 1), bigPillar(136, -1),
      tree(-66, -34, D.grn, 1.2), tree(-52, -128, D.grn, 1.1), tree(4, -46, D.grn, 1.2), tree(-16, -186, D.grn), tree(-24, -96, D.grn, 0.9), tree(76, -136, C.grn), tree(70, -196, C.grn, 0.8)) },
  small: { w: 78, back: () => s('g', {}, ...mouth(-78, 1), ...mouth(78, -1)),
    front: () => s('g', {}, poly('-49,0 -49,-81 -44,-90 -68,-90 -52,-128 -36,-134 -4,-196 16,-166 32,-162 54,-118 68,-90 44,-90 49,-81 49,0', C.grn), poly('16,-166 32,-162 54,-118 68,-90 44,-90 49,-81 49,0 16,0 26,-70 8,-116', D.grn),
      poly('-4,-196 16,-166 32,-162 40,-147 22,-154 11,-138 0,-158 -12,-142 -27,-153', C.white), poly('16,-166 32,-162 40,-147 22,-154 14,-143 19,-158', D.white), pillar(-78, 1), pillar(78, -1), tree(-20, -60, D.grn, 0.9), tree(-4, -14, D.grn), tree(36, -92, C.grn, 0.7)) },
};

/* ── 주차 타워: 네 층. 층 높이 fh. 세로 간판은 오른쪽에 달린다 ── */
export const FLOORS = 4;
export const tower = {
  back: fh => { const h = fh * FLOORS; return s('g', {}, rect(60, -h + 6, 10, 6, D.ink), rect(60, -h + 86, 10, 6, D.ink), rect(68, -h - 6, 52, 108, C.ink), rect(114, -h - 6, 6, 108, D.ink), txt(91, -h + 38, '주', { size: 44, color: C.yel }), txt(91, -h + 86, '차', { size: 44, color: C.yel }), poly(`-70,${-h - 8} 70,${-h - 8} 70,${-h - 18} -70,${-h - 18}`, D.sky), rect(-64, -h - 8, 128, h + 8, C.sky), rect(-54, -h, 108, h, C.grey), ...[1, 2, 3].map(i => rect(-54, -fh * i - 3, 108, 6, D.grey))); },
  front: fh => { const h = fh * FLOORS; return s('g', {}, rect(-64, -h - 8, 12, h - fh + 8, C.sky), rect(52, -h - 8, 12, h - fh + 8, D.sky), rect(-64, -fh - 6, 128, 10, D.ink), ...[0, 1, 2, 3, 4, 5].map(i => poly(`${-62 + i * 21},${-fh + 4} ${-52 + i * 21},${-fh + 4} ${-46 + i * 21},${-fh - 6} ${-56 + i * 21},${-fh - 6}`, C.yel))); },
};

/* ── 회전길: 동그란 길. 안쪽 반지름 52, 가운데 높이 76 ── */
export const ring = () => s('g', {}, poly('-62,0 -44,-40 -34,-40 -46,0', D.ink), poly('62,0 44,-40 34,-40 46,0', D.ink), circ(0, -80, 74, D.org), circ(0, -76, 74, C.org), circ(0, -76, 57, WALL),
  ...Array.from({ length: 12 }, (_, i) => { const a = ((i * 30 + 15) * Math.PI) / 180; return rect(-7, -2.5, 14, 5, C.white, { transform: `translate(${(Math.cos(a) * 65.5).toFixed(1)} ${(-76 + Math.sin(a) * 65.5).toFixed(1)}) rotate(${i * 30 + 105})` }); }), rect(-46, -8, 92, 10, C.org));

/* ── 줄 맨 뒤로 가는 고가 도로: 앞 xf, 뒤 xb, 높이 h ── */
export const bridge = (xf, xb, y, h) => s('g', {}, ...[0.25, 0.75].map(k => rect(xb + (xf - xb) * k - 5, y - h, 10, h, D.grey)), line(`M${xf + 16} ${y - 9}L${xf + 44} ${y - 44}L${xf + 44} ${y - h + 34}L${xf + 14} ${y - h}L${xb + 6} ${y - h}L${xb - 28} ${y - h + 34}L${xb - 28} ${y - 44}L${xb - 8} ${y - 9}`, D.org, 20, { 'stroke-linecap': 'butt', transform: 'translate(0 5)' }), line(`M${xf + 16} ${y - 9}L${xf + 44} ${y - 44}L${xf + 44} ${y - h + 34}L${xf + 14} ${y - h}L${xb + 6} ${y - h}L${xb - 28} ${y - h + 34}L${xb - 28} ${y - 44}L${xb - 8} ${y - 9}`, C.org, 20, { 'stroke-linecap': 'butt' }), line(`M${xf + 44} ${y - 50}L${xf + 44} ${y - h + 34}L${xf + 14} ${y - h}L${xb + 6} ${y - h}L${xb - 28} ${y - h + 34}L${xb - 28} ${y - 50}`, C.white, 4, { 'stroke-dasharray': '14 14', 'stroke-linecap': 'butt' }));

/* ── 전광판: 오른쪽 끝이 맨 앞. 달리는 쪽으로 뾰족하다 ── */
export const TIP = 54;
export function board(n, cw, ch) {
  const w = n * cw + 20, hh = ch + 28, cells = [], el = s('g', {}, rect(0, 0, w, ch + 20, C.ink), rect(0, ch + 20, w, 8, D.ink), poly(`${w - 1},0 ${w + 16},0 ${w + TIP},${hh / 2} ${w + 16},${hh} ${w - 1},${hh}`, C.red), poly(`${w - 1},${hh - 8} ${w + 21},${hh - 8} ${w + 16},${hh} ${w - 1},${hh}`, D.red), txt(w + 21, hh / 2 + 11, '앞', { size: 32, color: C.white }));
  for (let i = 0; i < n; i++) { const c = { bg: rect(3, 3, cw - 6, ch - 6, C.white), art: s('g', {}), mark: s('g', {}), x: 10 + i * cw, y: 10 }; c.el = s('g', { transform: `translate(${c.x} ${c.y})` }, c.bg, c.art, c.mark); el.append(c.el); cells.push(c); }
  return { el, cells, w, h: hh };
}
export const lead = () => s('g', {}, poly('0,-26 24,-26 52,0 24,26 0,26', C.red), poly('0,18 32,18 24,26 0,26', D.red), txt(21, 10, '앞', { size: 30, color: C.white }));
export const tick = (x, y, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, rect(-17, -16, 34, 32, C.grn), poly('-12,1 -7,-5 -2,0 8,-10 13,-5 -2,11', C.white));
export const cross = (x, y, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, rect(-17, -16, 34, 32, C.red), poly('-10,-5 -5,-10 0,-5 5,-10 10,-5 5,0 10,5 5,10 0,5 -5,10 -10,5 -5,0', C.white));

/* ── 길가 ── */
export const cloud = (x, y, k = 1, c = C.white) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, poly('-70,14 -62,-10 -36,-14 -22,-36 12,-38 28,-18 56,-16 70,14', c));
export const puff = () => poly('-26,8 -22,-10 -6,-12 0,-24 16,-20 20,-6 30,4 22,14 -18,14', C.white);
export const burst = (r, c = C.yel, n = 10) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, q = i % 2 ? r * 0.52 : r * (i % 4 ? 0.86 : 1); return `${(Math.sin(a) * q).toFixed(1)},${(-Math.cos(a) * q).toFixed(1)}`; }).join(' '), c);
// 공사 가림대: 아직 비어 있는 자리
export const barrier = (w = 124) => s('g', {}, ...[-1, 1].map(d => poly(`${d * (w / 2 - 22) - 5},0 ${d * (w / 2 - 22) - 5},-74 ${d * (w / 2 - 22) + 5},-74 ${d * (w / 2 - 22) + 5},0`, D.ink)), ...[-66, -34].flatMap(y => [rect(-w / 2, y, w, 22, C.ink), ...Array.from({ length: 4 }, (_, i) => { const x = -w / 2 + 6 + i * (w / 4), z = Math.min(w / 8 + 4, 20); return poly(`${x},${y + 22} ${x + z},${y + 22} ${x + z + 8},${y} ${x + 8},${y}`, C.yel); })]));
// 둥근 길 안내 표지
const ARROW = { in: '-9,22 -9,-4 -22,-4 0,-26 22,-4 9,-4 9,22', go: '-24,-9 2,-9 2,-22 25,0 2,22 2,9 -24,9', back: '25,22 25,-8 14,-22 -6,-22 -17,-10 -17,2 -29,2 -11,24 7,2 -5,2 -5,-5 -1,-10 9,-10 13,-5 13,22' };
export const sign = (kind, r = 40) => s('g', {}, rect(-5, 0, 10, r + 20, C.grey), circ(0, 0, r, C.white), circ(0, 0, r - 5, C.sky), poly(ARROW[kind], C.white, { class: 'arrow', transform: `scale(${r / 42})` }));
export const arrow = c => poly(ARROW.go, c);
