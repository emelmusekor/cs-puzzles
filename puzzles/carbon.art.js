// 탄소 다이어트의 그림: 하루에 고르는 물건, 펭귄, 얼음, 식구. 물건은 가로 100, 세로 84 안에 그리고 바닥이 y=0 이다.
import { C, D, s, poly, rect, circ, line, txt, obj, put } from '../js/core.js';

const g = (...k) => s('g', {}, ...k), show = (e, v) => { e.style.display = v ? '' : 'none'; return e; };
const ring = (x, y, r, c, w) => s('circle', { cx: x, cy: y, r, fill: 'none', stroke: c, 'stroke-width': w });
export const at = (el, x, y, k = 1, r = 0) => s('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, el);
export const NAME = { walk: '걷기', bike: '자전거 타기', bus: '버스 타기', car: '전기 자동차 타기', fan: '부채', efan: '선풍기', ac: '에어컨', window: '창문 열기', desk: '책상 등', lamp: '방 전등', plate: '남김없이 먹기', box: '피자 시켜 먹기', meat: '고기 구워 먹기', face: '세수', shower: '샤워', bath: '목욕', book: '책 읽기', game: '게임', tv: '텔레비전', idle: '컴퓨터 켜 두기' };

const wheel = (x, y, r) => { const w = obj({ x, y }, circ(0, 0, r, C.ink), rect(-r * 0.62, -2, r * 1.24, 4, C.grey), rect(-2, -r * 0.62, 4, r * 1.24, C.grey)); return w; };
const steam = (x, y) => { const e = obj({ x, y }, ...[-20, 0, 20].map((d, i) => line(`M${d} 0l-6 -8 10 -8 -8 -10`, i % 2 ? C.white : D.grey, 5))); show(e, false); return e; };
// on(true) 면 켜지고, tick 은 켜져 있는 동안 움직인다.
const T = (el, on, tick) => { el.on = v => { el.live = v; on?.(v); }; el.tick = t => el.live && tick?.(t); el.on(false); return el; };
const shoe = () => g(poly('-32,-8 -34,-42 -12,-44 -6,-30 18,-25 32,-13 32,-8', C.red), poly('-32,-8 -34,-42 -24,-43 -20,-8', D.red), poly('-6,-30 8,-27 -2,-13 -14,-17', C.white), rect(-34, -9, 68, 9, C.white), rect(-34, -4, 68, 4, D.grey));

export const thing = {
  walk() { const a = obj({ x: -14, y: -26, k: 0.94 }, shoe()), b = obj({ x: 12, k: 1.08 }, shoe()); return T(g(a, b), v => { put(a, { y: -26 }); put(b, { y: 0 }); }, t => { put(a, { y: -26 - 9 * Math.max(0, Math.sin(t / 130)) }); put(b, { y: -9 * Math.max(0, -Math.sin(t / 130)) }); }); },
  bike() {
    const w = [-29, 29].map(x => { const e = obj({ x, y: -20 }, ring(0, 0, 17, C.ink, 6), line('M-14 0H14M0 -14V14', D.grey, 2.5)); return e; });
    return T(g(...w, line('M-29 -20 -12 -50 18 -50 29 -20M-12 -50 2 -20 18 -50M2 -20H-29', C.red, 6), line('M18 -50 14 -66H26', C.ink, 6), line('M-12 -50 -15 -60', C.ink, 6), rect(-25, -66, 21, 7, C.ink)), null, t => w.forEach(e => put(e, { r: t / 4 })));
  },
  bus() {
    const w = [wheel(-26, -10, 11), wheel(26, -10, 11)], body = obj({}, rect(-50, -76, 100, 66, C.grn), rect(-50, -22, 100, 12, D.grn), poly('-44,-82 44,-82 50,-76 -50,-76', D.grn), ...[-43, -20, 3].map(x => rect(x, -68, 19, 22, C.water)), rect(27, -68, 18, 44, D.water), rect(-50, -40, 74, 7, C.white), rect(45, -20, 7, 8, C.yel));
    return T(g(body, ...w), v => put(body, { y: 0 }), t => { put(body, { y: -2 + 2 * Math.sin(t / 60) }); w.forEach(e => put(e, { r: t / 3 })); });
  },
  car() {
    const w = [wheel(-28, -11, 12), wheel(28, -11, 12)], body = obj({}, poly('-50,-13 -50,-36 -34,-41 -18,-66 20,-66 37,-41 50,-34 50,-13', C.sky), rect(-50, -22, 100, 10, D.sky), poly('-25,-42 -13,-59 -1,-59 -1,-42', C.water), poly('6,-42 6,-59 16,-59 28,-42', C.water), poly('3,-39 -9,-25 -1,-25 -6,-14 10,-29 2,-29', C.yel), rect(44, -33, 7, 8, C.white));
    return T(g(body, ...w), v => put(body, { y: 0 }), t => { put(body, { y: -1.5 + 1.5 * Math.sin(t / 45) }); w.forEach(e => put(e, { r: t / 2.4 })); });
  },
  fan() {
    const f = obj({ y: -4 }, rect(-5, -32, 10, 34, C.brn), poly('-20,-80 20,-80 40,-64 42,-42 24,-26 -24,-26 -42,-42 -40,-64', C.white), poly('-20,-80 20,-80 40,-64 0,-50', C.red), poly('-20,-80 0,-50 -24,-26 -42,-42 -40,-64', C.sky), poly('0,-61 9,-51 0,-41 -9,-51', C.yel));
    return T(g(f), v => put(f, { r: 0 }), t => put(f, { r: 17 * Math.sin(t / 110) }));
  },
  efan() {
    const b = obj({ y: -53 }, ...[0, 120, 240].map(r => s('g', { transform: `rotate(${r})` }, poly('0,0 -13,-14 -8,-26 9,-24 8,-8', C.sky), poly('0,0 9,-24 8,-8', D.sky))), circ(0, 0, 5, C.ink));
    return T(g(rect(-4, -28, 8, 24, D.grey), poly('-26,0 26,0 18,-9 -18,-9', C.ink), circ(0, -53, 31, C.white), ring(0, -53, 30, D.grey, 5), b), v => put(b, { r: 0 }), t => put(b, { r: t }));
  },
  ac() {
    const flap = poly('-46,-46 46,-46 50,-36 -50,-36', D.grey), led = rect(30, -72, 11, 7, C.grn), wind = [-28, 0, 28].map((x, i) => obj({ x, y: -28 }, line('M0 0l-7 9 8 9 -7 9', i % 2 ? C.sky : D.water, 6)));
    const w = g(...wind); return T(g(rect(-50, -82, 100, 36, C.white), rect(-50, -54, 100, 8, D.white), rect(-42, -73, 46, 5, D.white), led, flap, w), v => { show(w, v); show(flap, v); led.setAttribute('fill', v ? C.grn : D.grey); }, t => wind.forEach((e, i) => put(e, { y: -29 + 5 * Math.sin(t / 120 + i) })));
  },
  window() {
    const cl = obj({ x: -12, y: -58 }, poly('-12,5 -9,-3 -2,-7 6,-4 12,5', C.white)), a = obj({ x: -29 }, poly('0,-80 -19,-86 -19,4 0,-8', C.white), poly('-4,-73 -15,-77 -15,-5 -4,-14', D.water)), b = obj({ x: 29 }, poly('0,-80 19,-86 19,4 0,-8', D.white), poly('4,-73 15,-77 15,-5 4,-14', D.water));
    return T(g(rect(-29, -80, 58, 72, C.water), circ(14, -62, 9, C.yel), cl, poly('-29,-32 -8,-46 10,-32 29,-40 29,-8 -29,-8', C.lime), poly('-29,-20 4,-28 29,-18 29,-8 -29,-8', C.grn), rect(-34, -9, 68, 9, D.grey), a, b), v => [a, b].forEach(e => e.setAttribute('transform', `translate(${e.p.x} 0) scale(${v ? 1 : 0.62} 1)`)), t => put(cl, { x: -6 + 12 * Math.sin(t / 700) }));
  },
  desk() {
    const beam = poly('-4,-52 28,-40 46,0 -20,0', C.yel);
    return T(g(beam, poly('-40,0 -2,0 -8,-9 -34,-9', C.ink), line('M-21 -8 -30 -46 -2 -70', D.grey, 7), poly('-8,-80 14,-72 32,-40 -8,-54', C.org), poly('14,-72 32,-40 20,-44 4,-76', D.org)), v => show(beam, v));
  },
  lamp() {
    const beam = poly('-26,-44 26,-44 50,0 -50,0', C.yel), bulb = poly('-11,-46 11,-46 7,-33 -7,-33', C.grey);
    return T(g(beam, rect(-2.5, -88, 5, 22, C.ink), poly('-14,-68 14,-68 36,-46 -36,-46', C.red), poly('6,-68 14,-68 36,-46 18,-46', D.red), bulb), v => { show(beam, v); bulb.setAttribute('fill', v ? C.white : D.grey); });
  },
  plate() {
    const st = obj({ x: 20, y: -62 }, poly('0,-17 4,-4 17,0 4,4 0,17 -4,4 -17,0 -4,-4', C.yel));
    return T(g(poly('-22,-70 6,-70 28,-52 28,-26 6,-8 -22,-8 -42,-26 -42,-52', C.white), poly('6,-70 28,-52 28,-26 6,-8 -4,-8 16,-30 16,-50 -4,-70', D.white), poly('-16,-58 0,-58 14,-47 14,-31 0,-20 -16,-20 -29,-31 -29,-47', D.white), poly('-14,-54 -2,-54 9,-45 9,-33 -2,-24 -14,-24 -25,-33 -25,-45', C.white), line('M38 -68V-8M47 -68V-8', C.brn, 4.5), st), v => show(st, v), t => put(st, { k: 0.8 + 0.35 * Math.abs(Math.sin(t / 220)) }));
  },
  box() {
    const w = steam(0, -70); return T(g(poly('-40,-60 40,-60 2,2', C.yel), poly('16,-60 40,-60 2,2', D.yel), poly('-48,-72 48,-72 42,-56 -42,-56', C.org), rect(-46, -62, 92, 6, D.org), circ(-16, -46, 8, C.red), circ(12, -42, 8, C.red), circ(-2, -24, 7, C.red), poly('-24,-34 -19,-26 -23,-18 -28,-28', C.yel), w), v => show(w, v), t => put(w, { y: -72 - 4 * Math.abs(Math.sin(t / 260)) }));
  },
  meat() {
    const w = steam(2, -62), bone = (x, y) => g(circ(x - 5, y + 3, 7, C.white), circ(x + 4, y - 5, 7, C.white));
    return T(g(line('M-42 -10 44 -56', C.white, 10), bone(-44, -8), at(bone(0, 0), 46, -58, 1, 0), poly('-32,-46 -10,-64 18,-62 32,-42 28,-18 6,-4 -20,-8 -34,-24', C.brn), poly('18,-62 32,-42 28,-18 6,-4 14,-30', D.brn), line('M-22 -40 -8 -50M-20 -22 6 -40', C.org, 5), w), v => show(w, v), t => put(w, { y: -64 - 4 * Math.abs(Math.sin(t / 260)) }));
  },
  face() {
    const w = rect(11, -56, 10, 30, C.sky), dr = poly('16,-50 21,-41 16,-36 11,-41', C.sky);
    return T(g(poly('-12,-28 -12,-70 24,-70 24,-54 8,-54 8,-58 0,-58 0,-28', D.grey), rect(-20, -80, 28, 8, C.red), w, dr, poly('-48,-32 48,-32 34,-2 -34,-2', C.white), poly('18,-32 48,-32 34,-2 10,-2', D.white), rect(-50, -36, 100, 8, D.white)), v => { show(w, v); show(dr, !v); }, t => w.setAttribute('width', 9 + 2 * Math.sin(t / 60)));
  },
  shower() {
    const dr = [-10, 8, 26].flatMap((x, i) => [0, 1].map(k => obj({ x, y: 0 }, poly('0,-7 4,2 0,6 -4,2', C.sky))));
    return T(g(line('M-34 0V-76H4', D.grey, 8), poly('-4,-82 20,-82 34,-64 -18,-64', C.ink), rect(-40, -34, 12, 12, C.red), poly('-28,0 44,0 38,-8 -22,-8', C.pink), ...dr), v => dr.forEach(e => show(e, v)), t => dr.forEach((e, i) => put(e, { y: -54 + ((t / 9 + i * 19) % 42) })));
  },
  bath() {
    const duck = obj({ x: -16, y: -44 }, poly('-14,0 -14,-8 -4,-10 -4,-22 8,-26 14,-18 10,-8 14,0', C.yel), poly('13,-20 22,-17 13,-13', C.org), circ(7, -19, 2.2, C.ink)), bub = [0, 1, 2].map(i => obj({ x: 6 + i * 14, y: -50 }, circ(0, 0, 6 - i, C.white)));
    return T(g(...bub, duck, poly('0,-44 6,-54 16,-57 24,-54 32,-56 42,-50 44,-42 0,-42', C.pink), poly('-50,-44 50,-44 40,-6 -40,-6', C.white), poly('22,-44 50,-44 40,-6 18,-6', D.white), rect(-52, -46, 104, 8, D.white), rect(-34, -7, 10, 7, C.ink), rect(24, -7, 10, 7, C.ink)), v => bub.forEach(e => show(e, v)), t => { put(duck, { y: -44 + 2.5 * Math.sin(t / 200), r: 5 * Math.sin(t / 260) }); bub.forEach((e, i) => put(e, { y: -52 - ((t / 26 + i * 12) % 34) })); });
  },
  book() {
    const p = poly('0,-60 44,-68 44,-18 0,-8', C.white); return T(g(poly('-50,-62 0,-54 50,-62 50,-6 0,2 -50,-6', C.red), poly('0,-60 -44,-68 -44,-16 0,-6', C.white), poly('0,-60 44,-68 44,-16 0,-6', D.white), line('M-36 -56 -10 -51M-36 -44 -10 -39M-36 -32 -18 -28', D.grey, 4), poly('10,-50 36,-55 36,-29 10,-23', C.water), p), v => { show(p, v); }, t => { const k = Math.cos((t / 380) % Math.PI); p.setAttribute('transform', `scale(${k} 1)`); p.setAttribute('fill', k > 0 ? C.white : C.grey); });
  },
  game() {
    const e = obj({ y: -6 }, poly('-50,-16 -42,-56 -24,-66 24,-66 42,-56 50,-16 38,-2 22,-24 -22,-24 -38,-2', C.ink), poly('-32,-54 -24,-54 -24,-46 -16,-46 -16,-38 -24,-38 -24,-30 -32,-30 -32,-38 -40,-38 -40,-46 -32,-46', C.white), rect(-7, -52, 14, 6, D.grey));
    const b = [[28, -54, 'red'], [38, -43, 'yel'], [28, -32, 'lime'], [18, -43, 'water']].map(([x, y, c]) => circ(x, y, 5.6, C[c])); e.append(...b);
    return T(g(e), v => { put(e, { r: 0 }); b.forEach(q => q.setAttribute('r', 5.6)); }, t => { put(e, { r: 6 * Math.sin(t / 90) }); b.forEach((q, i) => q.setAttribute('r', Math.floor(t / 140) % 4 === i ? 8 : 5.6)); });
  },
  tv() {
    const a = g(rect(-42, -72, 84, 50, C.water), circ(22, -58, 8, C.yel), poly('-42,-22 -42,-40 -20,-54 0,-38 18,-48 42,-34 42,-22', C.grn)), b = g(rect(-42, -72, 84, 50, C.org), poly('0,-66 5,-52 19,-52 8,-43 12,-29 0,-37 -12,-29 -8,-43 -19,-52 -5,-52', C.white));
    return T(g(rect(-50, -80, 100, 66, C.ink), rect(-42, -72, 84, 50, D.ink), poly('-34,-68 -20,-68 -38,-34 -38,-56', C.ink), a, b, poly('-22,0 22,0 12,-14 -12,-14', C.ink)), v => { show(a, v); show(b, false); }, t => { const k = Math.floor(t / 800) % 2; show(a, !k); show(b, k); });
  },
  idle() {
    const m = obj({ x: 0, y: -52 }, poly('0,-9 9,0 0,9 -9,0', C.yel)), on = g(rect(-37, -74, 74, 44, C.sky), m);
    return T(g(rect(-43, -80, 86, 56, D.grey), rect(-37, -74, 74, 44, D.ink), on, poly('-50,0 50,0 40,-14 -40,-14', C.grey), rect(-43, -24, 86, 10, C.grey), rect(-30, -10, 60, 5, D.grey)), v => show(on, v), t => put(m, { x: 26 * Math.sin(t / 420), y: -52 + 12 * Math.sin(t / 270) }));
  },
};

// 연기(탄소 수)와 하트(즐거움 수): 가운데 (0, 0), 대략 50×40
export const smoke = (n, k = 1) => s('g', { transform: `scale(${k})` }, poly('-26,16 -30,4 -22,-6 -14,-6 -8,-18 8,-20 16,-10 26,-6 30,6 24,16', C.ink), n != null && txt(0, 12, n, { size: 30, color: C.white }));
export const heart = (n, k = 1) => s('g', { transform: `scale(${k})` }, poly('0,24 -25,2 -26,-10 -14,-20 0,-12 14,-20 26,-10 25,2', C.red), n != null && txt(0, 11, n, { size: 29, color: C.white }));
export const puff = () => poly('-12,8 -14,1 -9,-4 -6,-10 4,-11 9,-5 14,0 11,8', C.ink);
export const pop = (r1, r2, n, c) => poly(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' '), c);

// 식구 얼굴: 가운데 (0, 0), 대략 70×70. 아이는 양 갈래 머리, 할머니는 쪽진 흰머리와 안경.
export function face(who) {
  const mouth = { ok: line('M-8 17H8', C.ink, 4), happy: poly('-11,13 11,13 5,23 -5,23', C.red), sad: line('M-9 21 0 15 9 21', C.ink, 4) }, set = g(...Object.values(mouth));
  const el = who === 'gran'
    ? g(circ(0, -34, 12, C.grey), poly('-34,8 -36,-14 -22,-32 22,-32 36,-14 34,8', C.grey), poly('-27,-12 -14,-22 14,-22 27,-12 28,12 14,30 -14,30 -28,12', C.peach), ring(-12, 0, 8.5, C.ink, 3.4), ring(12, 0, 8.5, C.ink, 3.4), rect(-4, -2, 8, 3.4, C.ink), circ(-12, 0, 3, C.ink), circ(12, 0, 3, C.ink), set)
    : g(poly('-28,-14 -46,-26 -44,4 -30,6', C.brn), poly('28,-14 46,-26 44,4 30,6', C.brn), poly('-30,4 -32,-18 -18,-34 18,-34 32,-18 30,4', C.brn), poly('-26,-8 -8,-20 26,-10 28,10 14,30 -14,30 -28,10', C.peach), rect(-15, -4, 7, 10, C.ink), rect(8, -4, 7, 10, C.ink), poly('-24,8 -15,8 -17,15 -23,14', C.pink), poly('24,8 15,8 17,15 23,14', C.pink), rect(-36, -14, 8, 8, C.red), rect(28, -14, 8, 8, C.red), set);
  el.mood = m => Object.entries(mouth).forEach(([k, e]) => show(e, k === m)); el.mood('ok'); return el;
}

// 펭귄: 발바닥이 (0, 0), 대략 100×118. mood: calm | worry | happy | wet
export function penguin(umbrella) {
  const wing = d => obj({ x: 30 * d, y: -66 }, poly(`0,-8 ${16 * d},8 ${22 * d},34 ${8 * d},30`, D.ink)), L = wing(-1), R = wing(1);
  const eyes = { calm: g(rect(-16, -88, 7, 10, C.ink), rect(9, -88, 7, 10, C.ink)), worry: g(rect(-17, -89, 9, 13, C.ink), rect(8, -89, 9, 13, C.ink), rect(-15, -87, 4, 4, C.white), rect(10, -87, 4, 4, C.white), line('M-21 -95 -8 -99M21 -95 8 -99', C.ink, 4)), happy: line('M-20 -80 -13 -88 -6 -80M6 -80 13 -88 20 -80', C.ink, 4.5), wet: line('M-19 -88 -8 -80M-19 -80 -8 -88M8 -88 19 -80M8 -80 19 -88', C.ink, 4) };
  const sweat = g(poly('38,-108 44,-96 38,-89 32,-96', C.sky), poly('50,-92 54,-84 50,-79 46,-84', C.sky)), eyeset = g(...Object.values(eyes));
  const brolly = umbrella && g(line('M44 -34V-128', C.brn, 5), poly('-26,-120 -6,-146 44,-160 94,-146 114,-120 90,-127 67,-120 44,-127 21,-120 -2,-127', C.red), poly('44,-160 94,-146 114,-120 90,-127 67,-120', D.red), poly('21,-120 44,-160 67,-120 44,-127', C.yel));
  const el = g(brolly, L, R, poly('-26,0 -8,0 -10,-10 -20,-10', C.org), poly('8,0 26,0 20,-10 10,-10', C.org), poly('-24,-6 -36,-30 -32,-66 -28,-98 -14,-114 14,-114 28,-98 32,-66 36,-30 24,-6', C.ink), poly('-17,-8 -26,-32 -20,-60 20,-60 26,-32 17,-8', C.white), poly('4,-60 20,-60 26,-32 17,-8 6,-8', D.white), poly('-24,-88 -14,-98 0,-92 14,-98 24,-88 22,-70 0,-62 -22,-70', C.white), eyeset, poly('-10,-79 10,-79 0,-64', C.org), sweat);
  el.mood = m => { Object.entries(eyes).forEach(([k, e]) => show(e, k === m)); show(sweat, m === 'worry'); el.m = m; };
  el.flap = r => { put(L, { r }); put(R, { r: -r }); };
  el.mood('calm'); return el;
}

// 지붕 창에 붙는 작은 그림
export const rain = () => g(poly('-34,4 -36,-10 -24,-20 -14,-20 -6,-34 14,-34 22,-20 34,-14 34,4', C.white), poly('14,-34 22,-20 34,-14 34,4 8,4', D.white), ...[-20, -2, 16].map(x => poly(`${x},10 ${x + 7},10 ${x},28 ${x - 7},28`, C.sky)));
export const cross = (k = 1, c = C.red) => at(poly('-12,-17 0,-5 12,-17 17,-12 5,0 17,12 12,17 0,5 -12,17 -17,12 -5,0 -17,-12', c), 0, 0, k);
export const tick = (k = 1, c = C.grn) => at(poly('-16,0 -9,-7 -3,-1 10,-14 17,-7 -3,13', c), 0, 0, k);

// 하늘 창: 때에 따라 해와 달. w×h, 왼쪽 위가 (0, 0)
export function sky(when, w, h) {
  const m = Math.min(w, h * 1.1), cx = w / 2, bg = { dawn: C.peach, noon: C.water, day: C.water, dusk: C.org, night: C.sky, late: C.ink }[when];
  const half = (y, r, c) => poly(Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 8; return `${(cx + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(' '), c);
  const moon = (x, y, r, c) => poly([...Array.from({ length: 9 }, (_, i) => [0.35 * Math.PI + (1.3 * Math.PI * i) / 8, r, 0]), ...Array.from({ length: 7 }, (_, i) => [1.62 * Math.PI - (1.24 * Math.PI * i) / 6, r * 0.78, r * 0.42])].map(([a, q, d]) => `${(x + d + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`).join(' '), c);
  const star = (x, y) => poly(`${x},${y - 5} ${x + 4},${y} ${x},${y + 5} ${x - 4},${y}`, C.yel);
  const inside = {
    dawn: () => [half(h * 0.7, m * 0.34, C.yel), rect(0, h * 0.7, w, h * 0.3, C.pink)],
    noon: () => [at(pop(m * 0.42, m * 0.29, 10, C.yel), cx, h * 0.5), circ(cx, h * 0.5, m * 0.2, C.white)],
    day: () => [circ(w * 0.66, h * 0.4, m * 0.24, C.yel), poly(`${w * 0.08},${h * 0.8} ${w * 0.12},${h * 0.56} ${w * 0.32},${h * 0.42} ${w * 0.48},${h * 0.56} ${w * 0.66},${h * 0.58} ${w * 0.72},${h * 0.8}`, C.white)],
    dusk: () => [half(h * 0.68, m * 0.36, C.red), rect(0, h * 0.68, w, h * 0.32, D.org)],
    night: () => [moon(cx - 4, h * 0.5, m * 0.32, C.yel), star(w * 0.16, h * 0.3)],
    late: () => [moon(cx - 4, h * 0.5, m * 0.32, C.white), star(w * 0.14, h * 0.26), star(w * 0.84, h * 0.66), star(w * 0.86, h * 0.2)],
  }[when]();
  return g(rect(0, 0, w, h, bg), ...inside);
}
// 아직 고르지 않은 사람 자리에 놓는 머리 모양
export const shape = (who, c) => who === 'gran'
  ? g(circ(0, -34, 12, c), poly('-34,8 -36,-14 -22,-32 22,-32 36,-14 34,8 28,14 14,30 -14,30 -28,14', c))
  : g(poly('-28,-14 -46,-26 -44,4 -30,6', c), poly('28,-14 46,-26 44,4 30,6', c), poly('-30,4 -32,-18 -18,-34 18,-34 32,-18 30,4 28,10 14,30 -14,30 -28,10', c));
