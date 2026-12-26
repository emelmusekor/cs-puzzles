// 캡스 락의 그림: 글쇠, 등, 테이프, 타자기, 영어 공책 종이, 걷는 고양이, 낱말 그림.
import { C, D, s, poly, rect, circ, line, txt, obj, put } from '../js/core.js';
import { catHead } from '../js/art.js';

export const g = (...k) => s('g', {}, ...k);
export const show = (e, v) => { e.style.display = v ? '' : 'none'; return e; };
export const at = (el, x, y, k = 1, r = 0) => s('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, el);
export const burst = (r1, r2, n, c) => poly(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' '), c);
export const arrow = (c = C.ink) => poly('0,-17 19,3 9,3 9,16 -9,16 -9,3 -19,3', c); // 시프트
export const lockArrow = (c = C.ink) => g(poly('0,-19 19,0 9,0 9,8 -9,8 -9,0 -19,0', c), rect(-9, 12, 18, 6, c)); // 캡스 락
export const backArrow = (c = C.ink) => poly('-26,0 -6,-18 -6,-7 26,-7 26,7 -6,7 -6,18', c); // 지우기
export const paw = (c = C.ink, k = 1) => s('g', { transform: `scale(${k})` }, poly('-11,2 0,-6 11,2 12,11 5,15 -5,15 -12,11', c), poly('-17,-7 -11,-9 -8,-3 -13,1', c), poly('-7,-16 -1,-16 0,-9 -6,-8', c), poly('7,-16 1,-16 0,-9 6,-8', c), poly('17,-7 11,-9 8,-3 13,1', c));

// 글쇠: 가운데가 (0, 0), 윗면 w×h, 옆면 높이 dep. down(true) 면 내려간다.
export function cap(w, h, dep, face, label) {
  const c = 9, p = y => `${-w / 2 + c},${-h / 2 + y} ${w / 2 - c},${-h / 2 + y} ${w / 2},${-h / 2 + c + y} ${w / 2},${h / 2 - c + y} ${w / 2 - c},${h / 2 + y} ${-w / 2 + c},${h / 2 + y} ${-w / 2},${h / 2 - c + y} ${-w / 2},${-h / 2 + c + y}`;
  const skin = poly(p(0), C[face]), top = obj({}, skin, label), el = g(poly(p(dep), D[face]), top);
  el.top = top; el.dep = dep; el.down = (v, hold) => { el.isDown = v; put(top, { y: v ? dep - 2 : 0 }); skin.setAttribute('fill', v && hold ? C[hold] : C[face]); }; return el;
}
// 등: 꺼지면 어둡고 켜지면 노란 빛살이 돈다
export function lamp(r) {
  const rays = burst(r * 1.75, r * 1.2, 10, C.org), oct = (q, c) => poly(Array.from({ length: 8 }, (_, i) => `${(q * Math.cos((Math.PI * (i + 0.5)) / 4)).toFixed(1)},${(q * Math.sin((Math.PI * (i + 0.5)) / 4)).toFixed(1)}`).join(' '), c), off = oct(r * 0.74, D.grey), on = g(oct(r * 0.74, C.yel), poly(`${-r * 0.4},${-r * 0.1} ${-r * 0.1},${-r * 0.42} ${r * 0.08},${-r * 0.3} ${-r * 0.24},${r * 0.06}`, C.white));
  const el = g(rays, oct(r, C.ink), off, on); el.on = v => { el.v = v; show(rays, v); show(on, v); show(off, !v); }; el.on(false); return el;
}
export const tape = w => g(poly(`${-w / 2},-17 ${-w / 2 + 6},-10 ${-w / 2},-3 ${-w / 2 + 6},4 ${-w / 2},11 ${-w / 2 + 5},19 ${w / 2 - 4},19 ${w / 2},12 ${w / 2 - 6},5 ${w / 2},-2 ${w / 2 - 6},-9 ${w / 2},-17`, C.peach), poly(`${-w / 2 + 5},11 ${w / 2 - 1},11 ${w / 2 - 4},19 ${-w / 2 + 5},19`, D.peach));
export const spring = h => line(`M-16 0 ${Array.from({ length: 5 }, (_, i) => `L${i % 2 ? -16 : 16} ${((i + 1) * h) / 5}`).join('')}`, D.grey, 6);

// 네 줄 영어 공책: 가로 w, 글자 크기 fs, 밑줄 자리가 y=0
export const staff = (w, fs) => g(rect(-w / 2, -fs * 0.68 - 2, w, 3, C.water), rect(-w / 2, -fs * 0.51 - 1, w, 2.4, C.water), rect(-w / 2, 1, w, 4, C.pink), rect(-w / 2, fs * 0.24, w, 3, C.water));

// 옆으로 걷는 고양이: 발바닥 y=0, 왼쪽을 본다. 대략 130×100
export function walkCat() {
  const leg = x => obj({ x, y: -30 }, poly('-8,0 8,0 7,30 -7,30', C.ink), rect(-9, 24, 16, 6, C.white)), legs = [leg(-20), leg(-4), leg(30), leg(46)], tail = obj({ x: 52, y: -52 }, poly('0,4 -4,-8 14,-44 26,-46 12,-4', C.ink));
  const heads = { open: catHead(), happy: catHead({ look: 'happy', eye: 'yel' }), shut: catHead({ look: 'shut' }) }, head = g(...Object.values(heads));
  const el = g(tail, ...legs, poly('-32,-56 -10,-62 40,-62 58,-52 58,-30 44,-24 -26,-24 -36,-34', C.ink), poly('-10,-26 44,-26 44,-24 -26,-24', D.ink), at(head, -76, -98, 0.68));
  el.look = v => Object.entries(heads).forEach(([k, e]) => show(e, k === v)); el.pose = i => legs.forEach((q, k) => put(q, { r: ((k + i) % 2 ? 1 : -1) * 16 })); el.tail = r => put(tail, { r }); el.look('open'); el.pose(0); return el;
}
// 앉은 고양이: 발바닥 y=0, 대략 110×170
export function sitCat() {
  const heads = { open: catHead(), happy: catHead({ look: 'happy', eye: 'yel' }), shut: catHead({ look: 'shut' }) }, head = obj({ x: -50, y: -176 }, ...Object.values(heads)), tail = obj({ x: 34, y: -14 }, poly('0,6 0,-8 26,-14 36,-40 48,-38 40,0 10,14', D.ink));
  const el = g(tail, poly('-22,-94 22,-94 42,-34 40,0 -40,0 -42,-34', C.ink), poly('-14,-58 14,-58 17,0 -17,0', D.ink), rect(-34, -10, 26, 10, C.white), rect(8, -10, 26, 10, C.white), poly('-26,-98 26,-98 22,-86 -22,-86', C.red), circ(0, -84, 6, C.yel), head);
  el.look = v => Object.entries(heads).forEach(([k, e]) => show(e, k === v)); el.tail = r => put(tail, { r }); el.head = head; el.look('open'); return el;
}

// 낱말 그림: 가운데가 (0, 0), 대략 120×120
export const pic = {
  cat: () => at(catHead({ c: 'org', eye: 'white', stripe: 'white' }), -56, -52, 1.12),
  tomato: () => g(poly('-56,2 -48,-26 -22,-40 22,-40 48,-26 56,2 46,34 20,50 -20,50 -46,34', C.red), poly('22,-40 48,-26 56,2 46,34 20,50 34,4', D.red), poly('-36,-16 -22,-26 -24,-4 -36,4', C.white), poly('0,-34 -30,-44 -14,-50 -8,-62 6,-62 10,-50 30,-46 14,-36 18,-22 2,-32 -14,-20', C.grn)),
  carrot: () => g(poly('-8,-34 -30,-62 -10,-58 -2,-70 6,-58 26,-64 10,-34', C.grn), poly('-26,-38 26,-38 30,-22 4,64 -6,64 -30,-22', C.org), poly('26,-38 30,-22 4,64 -2,64 12,-38', D.org), poly('-28,-14 -8,-10 -26,-6', D.org), poly('24,6 6,10 20,16', C.brn), poly('-18,22 -2,26 -14,30', D.org)),
  star: () => g(poly('-52,56 -46,10 -20,18 -10,-4 8,12 32,4 22,28 44,44 14,48 2,64 -14,50', C.red), poly('8,12 32,4 22,28 44,44 14,48 2,64 -4,40', D.red), poly('-6,30 36,-46 46,-40 6,38', C.brn), poly('36,-46 40,-66 58,-70 60,-54 46,-40', C.ink), circ(-6, 32, 8, C.yel), circ(-26, 38, 5, C.white), line('M-14 40 48 -52', C.white, 2.5)),
};

/* ── 책상 위와 벽의 물건: 바닥이 y=0 ── */
const gon = (x, y, r, n, a = 0) => Array.from({ length: n }, (_, i) => `${(x + r * Math.cos(a + (2 * Math.PI * i) / n)).toFixed(1)},${(y + r * Math.sin(a + (2 * Math.PI * i) / n)).toFixed(1)}`).join(' ');
export const prop = {
  yarn: () => g(line('M22 -6 50 -3 62 -14 80 -4', D.red, 6), poly(gon(-4, -42, 42, 11), C.red), ...['M-34 -62 16 -6', 'M-18 -78 34 -24', 'M-42 -40 -12 -6', 'M-30 -22 18 -72', 'M-6 -8 34 -52'].map((d, i) => line(d, i < 3 ? D.red : C.pink, 5))),
  tomatoes: () => g(at(pic.tomato(), 36, -40, 0.72), at(pic.tomato(), -28, -44, 0.86), at(pic.tomato(), 8, -22, 0.46)),
  carrots: () => g(at(pic.carrot(), 24, -30, 0.92, 74), at(pic.carrot(), 6, -56, 0.92, 100), at(pic.carrot(), -6, -20, 0.86, 92)),
  mug: () => g(at(g(rect(-6, -70, 12, 70, C.org), poly('-6,-70 0,-88 6,-70', C.peach), poly('-2.4,-81 0,-88 2.4,-81', C.ink)), -16, -34, 1, -10), at(g(rect(-6, -78, 12, 78, C.sky), poly('-6,-78 0,-96 6,-78', C.peach), poly('-2.4,-89 0,-96 2.4,-89', C.ink)), 14, -34, 1, 8), poly('-40,-66 34,-66 30,0 -36,0', C.grn), poly('12,-66 34,-66 30,0 12,0', D.grn), line('M34 -54 54 -54 50 -18 32 -18', D.grn, 9)),
  amp: () => { const cone = obj({ y: -56 }, circ(0, 0, 44, C.grey), circ(0, 0, 34, D.grey), circ(0, 0, 13, C.ink)), el = g(rect(-50, -8, 20, 14, D.ink), rect(30, -8, 20, 14, D.ink), rect(-66, -146, 132, 140, C.ink), rect(-58, -138, 116, 30, C.org), ...[-40, -14, 12, 38].map(x => circ(x, -123, 8, C.ink)), cone); el.cone = cone; return el; },
  ink: () => g(poly('-84,2 -66,-12 -20,-18 26,-12 40,2 14,14 -58,14', C.org), poly('-58,14 -84,2 -80,8 -58,19 14,19 40,2 14,14', D.org), poly('-8,-56 -2,-62 50,-62 56,-56 56,-6 50,0 -2,0 -8,-6', C.water), poly('-8,-26 56,-26 56,-6 50,0 -2,0 -8,-6', C.org), rect(-24, -46, 18, 32, C.grey), rect(-24, -22, 18, 8, C.org), rect(8, -54, 32, 9, C.white), poly('-74,-26 -54,-30 -46,-4 -66,0', C.ink)),
};
// 벽의 창문과 달
export const night = () => g(rect(-92, -98, 184, 196, C.white), rect(-78, -84, 156, 168, C.ink), poly(gon(26, -34, 32, 12), C.yel), poly(gon(40, -44, 27, 12), C.ink), ...[[-50, -56, 7], [-34, 30, 6], [46, 42, 8]].map(([x, y, r]) => at(burst(r, r * 0.4, 4, C.white), x, y)), rect(-4, -84, 8, 168, C.white), rect(-78, 2, 156, 8, C.white), rect(-104, 92, 208, 16, D.white));
// 구겨진 종이 뭉치
export const wad = () => g(poly('-58,-14 -40,-46 -8,-58 30,-50 56,-22 58,14 38,46 4,58 -34,48 -56,18', C.white), poly('-8,-58 30,-50 12,-20 -18,-26', D.white), poly('56,-22 58,14 24,10 12,-20', D.white), poly('38,46 4,58 -10,30 24,10', D.grey), poly('-56,18 -34,48 -10,30 -30,4', D.white), line('M-44 -20 L-22 -10', C.water, 4), line('M-2 2 L10 26', C.pink, 4), line('M30 -34 L40 -16', C.sky, 5));
