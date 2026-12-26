// 딸기 가게 물건들. 모두 가운데가 (0, 0), 크기는 대략 100×100.
import { C, D, s, poly, rect, circ, line } from '../js/core.js';

export const berry = (x = 0, y = 0, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, poly('-34,-18 -14,-30 14,-30 34,-18 30,8 4,40 -4,40 -30,8', C.red), poly('10,-30 14,-30 34,-18 30,8 4,40 0,40 14,6', D.red), poly('-26,-30 -8,-28 0,-42 8,-28 26,-30 14,-18 0,-14 -14,-18', C.grn), ...[[-16, -4], [2, 4], [-6, 18], [16, -8]].map(([a, b]) => rect(a, b, 4, 6, C.yel)));
export const goods = {
  berry: () => berry(0, 2, 1.1),
  cake: () => s('g', {}, poly('-48,6 40,-20 48,-14 48,34 -48,44', C.white), poly('-48,18 48,2 48,14 -48,30', C.pink), poly('-48,6 40,-20 48,-14 -48,14', C.pink), berry(12, -34, 0.62)),
  milk: () => s('g', {}, poly('-28,-22 0,-48 28,-22 28,46 -28,46', C.pink), poly('10,-38 28,-22 28,46 10,46', D.pink), rect(-28, -26, 56, 6, C.white), berry(-8, 14, 0.52)),
  tang: () => s('g', {}, rect(-3, -50, 6, 100, C.brn), berry(0, -30, 0.62), berry(0, 0, 0.62), berry(0, 28, 0.62)),
  jam: () => s('g', {}, rect(-34, -26, 68, 72, C.red), rect(14, -26, 20, 72, D.red), rect(-38, -42, 76, 18, C.white), rect(-26, -4, 42, 30, C.white), berry(-5, 12, 0.3)),
  ice: () => s('g', {}, poly('-26,2 26,2 0,52', C.org), line('M-14 6 6 38M14 6 -6 38', D.org, 4), poly('-34,4 -32,-24 -12,-44 14,-44 33,-24 34,4 20,12 -4,6 -22,12', C.pink), poly('14,-44 33,-24 34,4 20,12 18,-16', D.pink)),
  mochi: () => s('g', {}, poly('-46,34 -44,0 -24,-24 22,-24 44,0 46,34', C.white), poly('8,-24 22,-24 44,0 46,34 8,34', C.pink), berry(24, 12, 0.5)),
  tart: () => s('g', {}, poly('-48,2 48,2 36,38 -36,38', C.org), poly('16,2 48,2 36,38 12,38', D.org), berry(-26, -10, 0.56), berry(0, -16, 0.6), berry(26, -10, 0.56), poly('-48,2 48,2 44,10 -44,10', D.brn)),
  juice: () => s('g', {}, poly('-28,-26 28,-26 20,46 -20,46', C.red), poly('8,-26 28,-26 20,46 6,46', D.red), poly('-32,-34 32,-34 30,-22 -30,-22', C.white), line('M6 -34 14 -56 28 -58', C.sky, 6)),
};
// 토끼 머리: 가운데 (0, 0), 대략 100×130
export const rabbit = (mood = 'smile') => s('g', {}, poly('-34,-28 -42,-88 -26,-94 -10,-34', C.white), poly('34,-28 42,-88 26,-94 10,-34', C.white), poly('-30,-38 -34,-80 -27,-82 -18,-40', C.pink), poly('30,-38 34,-80 27,-82 18,-40', C.pink), poly('-46,2 -36,-30 -14,-42 14,-42 36,-30 46,2 34,30 14,42 -14,42 -34,30', C.white), poly('14,-42 36,-30 46,2 34,30 14,42 24,0', D.white),
  mood === 'smile' ? [rect(-24, -10, 8, 14, C.ink), rect(16, -10, 8, 14, C.ink)] : [line('M-28 -4 -18 -12M-28 -12 -18 -4M18 -4 28 -12M18 -12 28 -4', C.ink, 4)], poly('-7,8 7,8 0,16', C.pink), mood === 'smile' ? line('M-10 20 0 26 10 20', C.ink, 4) : line('M-10 28 0 20 10 28', C.ink, 4));
// 토끼 몸통: 머리 뒤에 놓는다. tray 면 왼쪽으로 팔을 뻗어 접시를 든다.
export const body = tray => s('g', {}, poly('-34,30 34,30 50,128 -50,128', C.white), poly('12,30 34,30 50,128 20,128', D.white), tray ? poly('-26,48 -22,74 -98,44 -98,18', D.white) : poly('-30,46 -8,104 -30,112 -46,62', D.white), poly('34,48 48,64 34,112 14,104', C.white), poly('-14,40 14,40 0,56', C.red));
// 물건 모양만 한 가지 색으로: 진열대의 빈 자리에 쓴다.
export function shape(name, color) { const g = goods[name](); g.querySelectorAll('*').forEach(e => { for (const a of ['fill', 'stroke']) if (e.hasAttribute(a) && e.getAttribute(a) !== 'none') e.setAttribute(a, color); }); return g; }
