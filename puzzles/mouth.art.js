// 로봇 그림: 입속이 보이는 옆얼굴, 입술을 비추는 거울, 손잡이, 배터리, 장 볼 것.
import { C, D, s, obj, put, poly, rect, circ, line, path, txt, range } from '../js/core.js';

/* ── 움직이는 도형: 두 모양의 점을 섞는다 ── */
const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const mix = (a, b, k) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k]);
const TONGUE = {
  fh: [[212, 440], [208, 366], [246, 306], [316, 272], [380, 246], [426, 250], [462, 296], [446, 334], [392, 372], [300, 428]],
  bh: [[212, 440], [194, 356], [212, 280], [256, 242], [316, 244], [356, 290], [404, 338], [398, 364], [352, 392], [290, 432]],
  fl: [[212, 462], [208, 414], [246, 380], [312, 358], [380, 340], [430, 348], [464, 384], [450, 414], [394, 440], [300, 458]],
  bl: [[212, 466], [190, 406], [210, 352], [258, 326], [318, 340], [362, 380], [410, 412], [404, 430], [352, 448], [290, 462]],
};
const LIP = { flat: [[482, 268], [506, 268], [520, 278], [518, 294], [500, 298], [478, 292]], round: [[480, 254], [528, 250], [572, 264], [578, 292], [548, 308], [478, 296]], flatLow: [[480, 340], [502, 336], [520, 342], [522, 358], [506, 368], [480, 366]], roundLow: [[478, 338], [546, 326], [576, 340], [572, 368], [530, 382], [480, 372]] };

/* ── 로봇 머리: 대략 600×500, 오른쪽을 본다. set({b, r, l, n}) 는 0~1 사이 값 ── */
export function robot(nosy) {
  const tongue = poly('', C.pink), under = poly('', D.pink), up = poly('', C.red), upS = poly('', D.red), low = poly('', C.red), lowS = poly('', D.red);
  const jaw = s('g', {}, poly('196,420 232,436 300,440 392,424 452,384 462,352 494,350 510,372 508,436 474,484 330,506 206,500', C.sky), poly('508,436 474,484 330,506 206,500 200,462 324,476 452,454 508,404', D.sky), poly('454,336 486,336 490,372 450,376', C.white), low, lowS);
  // 코로 통하는 길: 마지막 단계에만 보인다
  const flap = obj({ x: 246, y: 218 }, poly('-9,-7 9,-7 9,30 2,48 -7,48 -11,24', C.pink), poly('2,48 -7,48 -9,34 6,36', D.pink));
  const jawA = s('g', {}, poly('-22,-13 34,-22 118,-42 122,-24 34,-6 -20,0', C.yel)), jawB = s('g', {}, poly('-22,13 34,22 118,42 122,24 34,6 -20,0', D.yel));
  const clip = obj({ x: 540, y: 216 }, jawB, jawA, circ(40, 0, 15, C.ink), circ(40, 0, 7, C.grey));
  const pupil = obj({}, circ(0, 0, 19, C.ink), rect(4, -12, 8, 8, C.white)), lid = s('g', {}), bulb = poly('-15,-6 -7,-18 9,-18 16,-5 11,11 -10,12', C.red);
  const g = s('g', {},
    rect(118, 440, 122, 110, D.sky), ...[462, 490, 518].map(y => rect(106, y, 146, 13, C.grey)),
    poly('150,190 470,200 478,300 470,380 452,440 300,480 168,470', D.ink), tongue, under, jaw,
    poly('56,72 90,18 432,18 474,58 480,176 542,198 552,222 536,238 492,246 492,276 456,274 440,246 384,220 302,212 238,226 204,268 194,350 196,470 86,470 56,404', C.sky),
    poly('56,72 90,18 132,18 112,72 112,404 134,470 86,470 56,404', D.sky), poly('480,176 542,198 552,222 536,238 492,246 512,222 484,206', D.sky),
    nosy && [poly('214,226 240,196 304,182 420,184 482,204 532,214 538,228 516,232 470,220 412,200 304,198 246,212', D.ink), flap],
    line(nosy ? 'M454 270 L440 243 384 217 302 209 244 222' : 'M454 270 L440 243 384 217 302 209 238 223 206 262', C.pink, 9), poly('456,268 490,268 488,308 460,308', C.white), rect(472, 268, 4, 40, D.white), up, upS,
    poly('300,34 396,34 442,66 456,118 430,158 372,172 306,162 270,122 274,68', D.sky), circ(364, 104, 56, C.white), pupil, lid,
    circ(180, 150, 48, C.yel), circ(180, 150, 34, D.yel), ...[-14, 0, 14].map(d => rect(158, 146 + d, 44, 7, C.ink)),
    rect(222, -26, 9, 42, C.grey), s('g', { transform: 'translate(226 -34)' }, bulb), poly('192,18 204,0 250,0 262,18', C.grey),
    !nosy && poly('410,190 444,184 450,200 418,208', C.pink), ...[[82, 376], [84, 424], [148, 42], [252, 330 - 292]].map(p => circ(...p, 7, C.grey)), nosy && clip);
  const R = { g, clip, bulb: on => bulb.setAttribute('fill', on ? C.yel : C.red), look(x, y) { put(pupil, { x: 364 + x, y: 104 + y }); }, eye(mode) { lid.replaceChildren(...(mode === 'shut' ? [circ(364, 104, 57, C.sky), line('M314 108 340 120 388 120 414 108', C.ink, 8)] : mode === 'x' ? [circ(364, 104, 57, C.white), line('M338 78 390 130M390 78 338 130', C.ink, 11)] : [])); },
    set({ b, r, l, n = 0 }) {
      const drop = l * 52, open = l * (7.4 + 3.8 * b), t = mix(mix(TONGUE.fh, TONGUE.bh, b), mix(TONGUE.fl, TONGUE.bl, b), l); tongue.setAttribute('points', pts(t)); under.setAttribute('points', pts([t[7], t[8], t[9], t[0], [t[0][0], t[0][1] - 26], [t[9][0], t[9][1] - 34], [t[8][0] - 6, t[8][1] - 22]]));
      jaw.setAttribute('transform', `rotate(${open.toFixed(2)} 176 330)`);
      const a = mix(LIP.flat, LIP.round, r), q = mix(LIP.flatLow, LIP.roundLow, r).map(([x, y]) => [x, y - drop * 0.28 * r]); up.setAttribute('points', pts(a)); upS.setAttribute('points', pts([a[2], a[3], a[4], a[5], [a[4][0] - 14, a[4][1] - 12]])); low.setAttribute('points', pts(q)); lowS.setAttribute('points', pts([q[2], q[3], q[4], q[5], [q[4][0] - 12, q[4][1] - 13]]));
      put(flap, { r: (1 - n) * 78 }); put(clip, { x: 538 + n * 24, y: 218 - n * 8, r: -22 - n * 6, k: 0.88 }); jawA.setAttribute('transform', `rotate(${n * 21 - 4} 40 0)`); jawB.setAttribute('transform', `rotate(${4 - n * 21} 40 0)`);
    } };
  // 손잡이 i 를 당기면 움직이는 자리에 그쪽을 가리키는 화살이 잠깐 선다. [가로, 세로, 기울기]
  R.arrow = (i, to, low) => { const [x, y, r] = [[316, low ? 404 : 340, to ? 180 : 0], [to ? 612 : 566, low ? 334 : 306, to ? 0 : 180], [316, low ? 366 : 336, to ? 90 : -90], [612, 168, to ? -40 : 140]][i], e = obj({ x, y, r, k: 0.5 }, poly('-34,-11 2,-11 2,-27 36,0 2,27 2,11 -34,11', D.yel, { transform: 'translate(0 5)' }), poly('-34,-11 2,-11 2,-27 36,0 2,27 2,11 -34,11', C.yel)); g.append(e); return e; };
  R.look(8, 2); R.set({ b: 0, r: 0, l: 0 }); return R;
}

/* ── 손거울: 앞에서 본 입술 ── */
// [혀 뒤로, 입술 둥글게, 혀 낮게] 마다: 입술 너비·높이, 벌어진 너비·높이, 윗니, 아랫니, 혀끝
const FRONT = { '000': [61, 21, 48, 9, 8, 8, 0], 100: [46, 19, 31, 4, 3, 0, 0], '001': [58, 37, 44, 23, 11, 0, 21], 101: [49, 55, 34, 41, 12, 0, 14], '010': [38, 29, 19, 7, 0, 0, 4], 110: [29, 31, 10, 10, 0, 0, 0], '011': [36, 51, 21, 34, 5, 0, 22], 111: [31, 54, 16, 38, 5, 0, 12] };
export function mirror() {
  const [lips, lipsD, hole, teeth, low, tip] = [C.red, D.red, D.ink, C.white, D.white, C.pink].map(c => poly('', c)), oct = (w, h) => [[-w, 0], [-w * 0.62, -h * 0.82], [-w * 0.16, -h], [0, -h * 0.86], [w * 0.16, -h], [w * 0.62, -h * 0.82], [w, 0], [w * 0.55, h * 0.86], [0, h], [-w * 0.55, h * 0.86]];
  const g = s('g', {}, poly('-17,92 17,92 20,190 0,204 -20,190', C.yel), poly('4,92 17,92 20,190 0,204', D.yel), poly('-88,-40 -48,-94 48,-94 88,-40 88,42 48,96 -48,96 -88,42', C.yel), poly('48,-94 88,-40 88,42 48,96 30,96 70,40 70,-38 34,-94', D.yel), poly('-72,-34 -40,-78 40,-78 72,-34 72,36 40,80 -40,80 -72,36', C.water), poly('-60,-30 -36,-64 -14,-64 -60,2', C.white), lips, lipsD, hole, teeth, low, tip);
  return { g, set({ b, r, l }) {
    const at = i => Object.entries(FRONT).reduce((q, [k, v]) => q + v[i] * (+k[0] ? b : 1 - b) * (+k[1] ? r : 1 - r) * (+k[2] ? l : 1 - l), 0), [w, h, hw, hh, up, dn, tg] = range(7).map(at), o = oct(w, h);
    lips.setAttribute('points', pts(o)); lipsD.setAttribute('points', pts([o[6], o[7], o[8], o[9], [0, h * 0.7]])); hole.setAttribute('points', pts([[-hw, 0], [-hw * 0.6, -hh], [hw * 0.6, -hh], [hw, 0], [hw * 0.6, hh], [-hw * 0.6, hh]]));
    const row = (d, n) => { const x = q => hw * (1 - (0.4 * q) / hh), a = hh, z = Math.max(0, hh - n); return pts([[-x(a), d * a], [x(a), d * a], [x(z), d * z], [-x(z), d * z]]); }; teeth.setAttribute('points', row(-1, up)); low.setAttribute('points', row(1, dn)); tip.setAttribute('points', pts([[-hw * 0.52, hh], [-hw * 0.42, hh - tg], [hw * 0.42, hh - tg], [hw * 0.52, hh]]));
  } };
}

/* ── 손잡이 머리에 그리는 작은 그림 ── */
export const mark = { tongue: () => s('g', {}, poly('-21,9 -18,-9 -4,-15 13,-9 22,3 14,11 -4,14', C.pink), poly('-4,14 14,11 22,3 8,3 -8,7', D.pink)), lips: () => s('g', {}, poly('-23,0 -12,-12 -4,-14 0,-10 4,-14 12,-12 23,0 12,12 0,15 -12,12', C.red), poly('-15,0 0,-4 15,0 0,5', D.ink)), nose: () => s('g', {}, poly('-8,-17 4,-17 20,8 16,16 -14,16 -14,8', C.sky), poly('0,8 11,8 11,16 0,16', D.ink)) };

// 손잡이 하나: axis 'h' 는 왼쪽·오른쪽, 'v' 는 위·아래. set(0|1)
export function lever({ axis, icon, names, w, h }) {
  const v = axis === 'v', len = v ? h * 0.36 : w * 0.38, words = names.map(() => s('g', {}));
  const knob = obj({}, poly('-38,-31 -28,-41 28,-41 38,-31 38,31 28,41 -28,41 -38,31', C.yel), poly('28,-41 38,-31 38,31 28,41 -28,41 -36,33 22,33 28,26', D.yel), mark[icon]());
  const cx = v ? -Math.max(w * 0.17, 37) : 0, at = k => (v ? { x: cx, y: (k ? 1 : -1) * (len / 2 + 2) } : { x: (k ? 1 : -1) * (len / 2 + 6), y: h * 0.13 });
  const slot = v ? s('g', {}, rect(cx - 15, -h * 0.4, 30, h * 0.8, D.ink)) : s('g', {}, rect(-w * 0.41, h * 0.13 - 15, w * 0.82, 30, D.ink));
  const g = s('g', {}, rect(-w / 2, -h / 2, w, h, C.white), rect(-w / 2, h / 2 - 9, w, 9, D.white), ...[[-1, -1], [1, -1]].map(([a, b]) => circ(a * (w / 2 - 13), b * (h / 2 - 13), 5, C.grey)), slot, ...words, knob);
  const say = k => names.forEach((n, i) => { const on = i === k, x = v ? Math.max(w * 0.25, 41) : (i ? 1 : -1) * w * 0.25, y = v ? (i ? 1 : -1) * h * 0.23 + 11 : -h * 0.27 + 6; words[i].replaceChildren(on && rect(x - 35, y - 28, 70, 38, C.ink), txt(x, y, n, { size: 31, color: on ? C.white : D.grey })); });
  return { g, knob, at, say, axis, set(k) { put(knob, at(k)); say(k); } };
}
// 작게 그린 손잡이 셋: 소리마다 손잡이가 어디 있는지 보여 준다. 지금 손잡이와 자리가 같은 것만 노랗다(match).
// wide 가 있으면(세로 화면) 그 너비로 위아래로 쌓고, 없으면 옆으로 늘어놓는다. 줄마다 앞에 붙일 그림은 codeHead.
const STACK = [[13, 26], [41, 26], [73, 34]];
export function code(bits, { k = 1, wide = 0 } = {}) {
  const cells = [0, 1, 2].map(i => {
    const [y, h] = wide ? STACK[i] : [0, 34], w = wide || 34, x = wide ? 0 : (i - 1) * 38, d = (i ? bits[i] : 1 - bits[i]) ? 1 : -1, kw = i === 2 ? w * 0.5 : wide ? w * 0.42 : 13, kh = i === 2 ? h * 0.42 : h - 8;
    const knob = i === 2 ? rect(-(wide ? kw : 26) / 2, d > 0 ? h / 2 - 3 - kh : 3 - h / 2, wide ? kw : 26, kh, C.yel) : rect(d > 0 ? w / 2 - 4 - kw : 4 - w / 2, -kh / 2, kw, kh, C.yel), e = obj({ x, y }, rect(-w / 2, -h / 2, w, h, C.ink), knob); e.knob = knob; e.k0 = 1; return e;
  });
  const el = obj({ k }, ...cells); el.cells = cells; el.match = now => cells.forEach((e, i) => e.knob.setAttribute('fill', now[i] === bits[i] ? C.yel : D.grey)); return el;
}
export const codeHead = (i, k = 1) => obj({ k }, mark[i === 1 ? 'lips' : 'tongue'](), i !== 1 && poly(i ? '34,-21 45,-7 38,-7 38,7 45,7 34,21 23,7 30,7 30,-7 23,-7' : '-21,24 -8,15 -8,21 8,21 8,15 21,24 8,33 8,27 -8,27 -8,33', C.ink));

/* ── 배터리: 등에 멘 통 ── */
// marks: 별 셋·둘로 쓸 수 있는 칸 수. 그다음 칸에 별을 그려 두어, 그 칸을 쓰면 별도 꺼진다.
export function battery(n, w, h, marks = []) {
  const cell = (h - 26) / n, tall = cell - (n > 12 ? 3 : 5), cells = range(n).map(i => rect(10, 14 + i * cell, w - 20, tall, C.lime)), num = txt(w / 2, h + 34, n, { size: 36 }), r = Math.min(12, tall * 0.56);
  const stars = marks.map(m => { const e = poly(range(10).map(i => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.44 : r; return `${(w / 2 + Math.cos(a) * q).toFixed(1)},${(14 + m * cell + tall / 2 + 1 + Math.sin(a) * q).toFixed(1)}`; }).join(' '), C.white); e.i = m; return e; });
  return { cells, g: s('g', {}, rect(w * 0.3, -14, w * 0.4, 16, C.grey), rect(0, 0, w, h, C.ink), rect(w - 9, 0, 9, h, D.ink), ...cells, ...stars, rect(w / 2 - 34, h + 4, 68, 42, C.white), num), left(k, hot = 0) { cells.forEach((c, i) => c.setAttribute('fill', i >= n - k ? (k <= n * 0.25 ? C.red : C.lime) : i >= n - k - hot ? C.yel : D.ink)); stars.forEach(e => e.setAttribute('fill', e.i >= n - k ? C.white : D.sky)); num.textContent = k; } };
}

/* ── 말풍선: tail 은 꼬리 끝, base 는 꼬리가 붙는 자리(가로 비율) ── */
export function bubble(noise, w = 250, h = 176, tail = [-140, 144], base = [-0.34, -0.08], bend = '') {
  const P = a => a.map(([x, y]) => `${(x * w).toFixed(1)},${(y * h).toFixed(1)}`).join(' '), [a, b] = base, foot = `${b * w},${h * 0.46} ${bend} ${tail} ${bend && `${a * w + 2},${tail[1] - 14}`} ${a * w},${h * 0.46}`;
  if (!noise) return s('g', {}, poly(P([[-0.5, -0.36], [-0.38, -0.5], [0.4, -0.5], [0.5, -0.38], [0.5, 0.34], [0.38, 0.48], [-0.4, 0.48], [-0.5, 0.3]]), C.white), poly(foot, C.white));
  return s('g', {}, poly(P([[-0.56, -0.12], [-0.42, -0.22], [-0.47, -0.52], [-0.25, -0.4], [-0.08, -0.62], [0.06, -0.41], [0.28, -0.6], [0.34, -0.34], [0.58, -0.3], [0.45, -0.02], [0.58, 0.24], [0.37, 0.28], [0.34, 0.55], [0.12, 0.4], [-0.04, 0.6], [-0.18, 0.4], [-0.42, 0.56], [-0.4, 0.26], [-0.58, 0.2]]), D.ink), poly(foot, D.ink));
}
// 소리 카드를 꽂는 자리: 손잡이 쪽으로 뾰족한 빈 말풍선
export const socket = (w, h, side) => s('g', {}, rect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, D.sky), poly(side === 'left' ? `${-w / 2 - 5},-15 ${-w / 2 - 22},0 ${-w / 2 - 5},15` : `-15,${-h / 2 - 5} 0,${-h / 2 - 22} 15,${-h / 2 - 5}`, D.sky), txt(0, h * 0.24, '?', { size: h * 0.66, color: C.white }));

/* ── 방에 놓인 것: 글자 나무토막, 장바구니. 바닥 가운데가 (0, 0) ── */
const block = (x, y, r, t, c, d) => s('g', { transform: `translate(${x} ${y}) rotate(${r})` }, poly('30,-60 44,-70 44,-10 30,0', d), poly('-30,-60 30,-60 44,-70 -16,-70', C.white), rect(-30, -60, 60, 60, c), rect(-22, -52, 44, 44, C.white), txt(0, -17, t, { size: 40, color: c }));
export const blocks = () => s('g', {}, block(-40, 0, 0, 'ㄱ', C.org, D.org), block(40, 0, 0, 'ㅏ', C.sky, D.sky), block(-6, -60, -4, 'ㄴ', C.grn, D.grn));
// 바구니: 산 것은 앞판과 손잡이 사이에 꽂힌다.
export function basket() {
  const inside = s('g', {}), at = (x, y, k, f) => s('g', { transform: `translate(${x} ${y}) scale(${k}) rotate(${x * 0.35})` }, f);
  const g = s('g', {}, line('M-58 -62 -34 -128 34 -128 58 -62', C.brn, 12), inside, poly('-78,-66 78,-66 62,0 -62,0', C.org), poly('44,-66 78,-66 62,0 34,0', D.org), ...[-46, -22].map(y => poly(`${-78 + (y + 66) * 0.24},${y} ${78 - (y + 66) * 0.24},${y} ${77 - (y + 66) * 0.24},${y + 7} ${-77 + (y + 66) * 0.24},${y + 7}`, C.brn)), rect(-84, -74, 168, 14, C.brn));
  const spot = i => [-50 + (i % 5) * 25 + (i > 4 ? 12 : 0), i % 2 ? -92 : -84];
  return { g, spot, add(f, i) { inside.append(at(...spot(i), 0.62, f)); } };
}

/* ── 장 볼 것: 가운데 (0, 0), 대략 90×90 ── */
export const food = {
  파: () => s('g', { transform: 'rotate(24)' }, poly('-7,44 -9,6 9,6 7,44', C.white), poly('2,6 9,6 7,44 2,44', D.white), poly('-9,8 -26,-44 -14,-46 0,-6 2,-52 14,-50 8,-4 26,-36 32,-28 9,8', C.grn), poly('2,8 8,-4 26,-36 32,-28 9,8', D.grn), line('M-6 46 -10 54M0 46 0 56M6 46 10 54', D.white, 3)),
  배: () => s('g', {}, rect(-3, -48, 6, 20, C.brn), poly('-14,-32 12,-32 36,-12 42,14 26,40 -26,40 -42,14 -36,-12', C.yel), poly('12,-32 36,-12 42,14 26,40 4,40 22,14 16,-10', D.yel), poly('3,-44 26,-54 30,-40 12,-34', C.grn), ...[[-20, 4], [-10, 22], [-2, -8]].map(p => rect(...p, 5, 5, D.yel))),
  배추: () => s('g', {}, poly('-24,42 -44,0 -34,-34 -8,-46 20,-44 42,-20 44,8 24,42', C.lime), poly('20,-44 42,-20 44,8 24,42 8,42 24,4', D.lime), poly('-14,42 -24,4 -8,-22 12,-22 24,4 14,42', C.white), poly('4,42 6,-22 12,-22 24,4 14,42', D.white), poly('-34,-34 -8,-46 -14,-20 -30,-8', C.grn), poly('20,-44 42,-20 26,-10 12,-24', C.grn)),
  무: () => s('g', {}, poly('-26,-14 26,-14 32,10 16,38 0,54 -16,38 -32,10', C.white), poly('8,-14 26,-14 32,10 16,38 0,54 14,12', D.white), poly('-26,-14 26,-14 30,0 -30,0', C.lime), poly('-6,-12 -30,-46 -18,-50 0,-22 4,-56 16,-54 8,-22 28,-42 34,-32 10,-12', C.grn)),
  주스: () => s('g', {}, poly('-30,-22 30,-22 22,48 -22,48', C.org), poly('10,-22 30,-22 22,48 8,48', D.org), poly('-34,-32 34,-32 32,-20 -32,-20', C.white), line('M8 -32 16 -54 32 -56', C.sky, 6), poly('-12,2 0,-6 12,2 8,18 -8,18', C.yel)),
  키위: () => s('g', {}, poly('-42,0 -30,-30 0,-42 30,-30 42,0 30,30 0,42 -30,30', C.brn), poly('-34,0 -24,-24 0,-34 24,-24 34,0 24,24 0,34 -24,24', C.lime), poly('-12,0 -8,-9 0,-12 8,-9 12,0 8,9 0,12 -8,9', C.white), ...range(8).map(i => rect(-2.5, -25, 5, 9, C.ink, { transform: `rotate(${i * 45 + 22})` }))),
};
export function pane(svg) {
  const R = robot(), g = (x, y, k, e) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, e); R.set({ b: 1, r: 0, l: 1 }); 
  svg.append(rect(0, 0, 240, 150, '#FFC2D1'), rect(0, 128, 240, 22, D.pink), g(-6, 16, 0.268, R.g), g(192, 48, 0.32, bubble(false)), txt(192, 62, '아', { size: 44 }));
}
