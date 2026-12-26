// 열매 가게 그림: 열매, 얼굴, 받침, 로봇, 바구니, 트럭, 물감 통, 붓.
import { C, D, s, poly, rect, circ, line, range, txt } from '../js/core.js';

const pts = (a, r = 1, ry = r) => a.map(([x, y]) => `${+(x * r).toFixed(1)},${+(y * ry).toFixed(1)}`).join(' ');
const at = (x, y, k, ...g) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...g);

/* ── 열매 ── */
// 색은 옅은 것부터 짙은 것까지 여섯 가지. 밝기도 차례로 어두워진다.
export const RAMP = ['white', 'yel', 'org', 'red', 'brn', 'ink'];
const BODY = [[0, -1], [0.6, -0.84], [0.95, -0.34], [0.97, 0.2], [0.7, 0.72], [0.25, 0.96], [-0.25, 0.96], [-0.7, 0.72], [-0.97, 0.2], [-0.95, -0.34], [-0.6, -0.84]];
const SIDE = [[0.6, -0.84], [0.95, -0.34], [0.97, 0.2], [0.7, 0.72], [0.25, 0.96], [-0.02, 0.96], [0.42, 0.55], [0.62, 0.05], [0.52, -0.46]];
// taste: 1 단맛, 0 쓴맛, null 아직 모름
export function face(r, taste, color = C.ink) {
  const w = Math.max(2.4, r * 0.13), L = d => line(d.replace(/-?[\d.]+/g, n => (n * r).toFixed(1)), color, w);
  if (taste == null) return s('g', {}, L('M-0.5 0H-0.2M0.2 0H0.5M-0.08 0.42H0.08'));
  if (taste) return s('g', {}, poly(pts([[-0.46, -0.3], [-0.24, -0.3], [-0.24, 0.02], [-0.46, 0.02]], r), color), poly(pts([[0.46, -0.3], [0.24, -0.3], [0.24, 0.02], [0.46, 0.02]], r), color), poly(pts([[-0.48, 0.2], [0.48, 0.2], [0.26, 0.6], [-0.26, 0.6]], r), color));
  return s('g', {}, L('M-0.54 -0.34 L-0.24 -0.14 L-0.54 0.06M0.54 -0.34 L0.24 -0.14 L0.54 0.06M-0.4 0.56 L-0.2 0.34 L0 0.54 L0.2 0.34 L0.4 0.56'));
}
export const disc = (r, c) => s('g', {}, poly(pts(BODY, r), C[RAMP[c - 1]]), poly(pts(SIDE, r), D[RAMP[c - 1]]));
export const fruit = (r, c, taste) => s('g', {}, line(taste === 0 ? `M0 ${-r * 0.9}L${-r * 0.1} ${-r * 1.22}L${r * 0.22} ${-r * 1.34}` : `M0 ${-r * 0.9}L${r * 0.12} ${-r * 1.24}`, D.brn, Math.max(3, r * 0.16)), taste ? poly(pts([[0.06, -0.94], [0.34, -1.4], [0.9, -1.34], [0.6, -0.92]], r), C.grn) : null, disc(r, c), face(r, taste, c > 4 ? C.white : C.ink));

/* ── 열매 밑에 까는 종이: 단맛은 둥근 꽃잎, 쓴맛은 뾰족한 가시. 얼굴이 작아도 둘레만 보고 안다. ── */
const ring = (n, f) => range(n).flatMap(i => f.map(([d, k]) => { const t = ((i + d) * 2 * Math.PI) / n; return [Math.sin(t) * k, -Math.cos(t) * k]; }));
const petal = ring(7, [[-0.3, 1], [-0.12, 1.14], [0.12, 1.14], [0.3, 1], [0.5, 0.8]]), spike = ring(10, [[0, 1.34], [0.5, 0.8]]);
export const paper = (r, taste) => poly(pts(taste == null ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : taste ? petal : spike, r), taste == null ? C.white : taste ? D.pink : D.water);

/* ── 바구니: 가운데 위 가장자리가 (0, 0) ── */
export function basket(w, h, taste) {
  const c = taste ? 'pink' : 'water', b = w * 0.4, n = 6, rows = 3;
  const X = (u, v) => (-w / 2 + (w / 2 - b) * v) + u * (w - 2 * (w / 2 - b) * v);
  const weave = range(rows).flatMap(j => range(n).filter(i => (i + j) % 2).map(i => { const v0 = j / rows, v1 = (j + 1) / rows, q = (u, v) => `${X(u, v).toFixed(1)},${(v * h).toFixed(1)}`; return poly([q(i / n, v0), q((i + 1) / n, v0), q((i + 1) / n, v1), q(i / n, v1)].join(' '), D[c]); }));
  const back = poly(`${-w / 2 + 6},0 ${w / 2 - 6},0 ${w / 2 - 14},26 ${-w / 2 + 14},26`, D.brn);
  const sign = s('g', { transform: `translate(0 ${h * 0.56})` }, poly(pts(taste ? petal : spike, h * 0.4), C.white), face(h * 0.36, taste));
  return { back, front: s('g', {}, poly(`${-w / 2},0 ${w / 2},0 ${b},${h} ${-b},${h}`, C[c]), weave, rect(-w / 2 - 7, -8, w + 14, 18, C.brn), rect(-w / 2 - 7, 4, w + 14, 6, D.brn), sign) };
}

/* ── 로봇: 가슴 화면 가운데가 (0, 0) ── */
export function robot(leg, color) {
  const eye = x => { const p = circ(x, -168, 11, C.ink), lid = rect(x - 27, -196, 54, 0, D.sky); return { g: s('g', {}, circ(x, -168, 27, C.white), p, lid), p, lid, x }; };
  const eyes = [eye(-38), eye(38)], seen = s('g', {}), mouth = line('M-22 -118H22', C.white, 7);
  const g = s('g', {},
    rect(-24, 140, 48, leg + 14, C.grey), rect(8, 140, 16, leg + 14, D.grey), poly(`-80,${150 + leg} 80,${150 + leg} 100,${174 + leg} 80,${198 + leg} -80,${198 + leg} -100,${174 + leg}`, C.ink), [-58, 0, 58].map(x => circ(x, 174 + leg, 13, C.grey)),
    rect(-5, -262, 10, 44, D.sky), poly('-13,-268 0,-284 13,-268 0,-252', C.red),
    poly('-74,-52 74,-52 84,-38 84,150 -84,150 -84,-38', C.sky), poly('56,-52 74,-52 84,-38 84,150 56,150', D.sky),
    rect(-26, -92, 52, 42, C.grey), rect(8, -92, 18, 42, D.grey),
    poly('-86,-222 86,-222 98,-208 98,-104 86,-90 -86,-90 -98,-104 -98,-208', C.sky), poly('70,-222 86,-222 98,-208 98,-104 86,-90 70,-90', D.sky),
    eyes.map(e => e.g), mouth,
    rect(-62, -44, 124, 94, C.ink), rect(-55, -37, 110, 80, C.water), seen,
    range(4).map(i => circ(-44 + i * 28, color ? 66 : 80, 5 + i * 2.6, C.white)), color && range(6).map(i => rect(-57 + i * 19, 86, 17, 15, C[RAMP[i]])));
  const look = (x, y) => { const m = Math.hypot(x, y + 168) || 1; eyes.forEach(e => { e.p.setAttribute('cx', e.x + (x / m) * 13); e.p.setAttribute('cy', -168 + ((y + 168) / m) * 13); }); };
  const mood = m => { mouth.setAttribute('d', m === 'glad' ? 'M-28 -126L-14 -112H14L28 -126' : m === 'sad' ? 'M-28 -108L-14 -120H14L28 -108' : 'M-22 -118H22'); eyes.forEach(e => e.lid.setAttribute('height', m === 'sad' ? 18 : 0)); };
  // 로봇 눈에 비친 열매: 크기와 색만 있고 얼굴이 없다.
  const show = (r, c) => seen.replaceChildren(...(r ? [s('g', { transform: 'translate(0 3)' }, disc(r, c))] : []));
  const count = t => seen.replaceChildren(txt(0, 17, t, { size: 40 }));
  return { g, look, mood, show, count };
}

/* ── 트럭: 바닥 가운데가 (0, 0), 오른쪽을 본다 ── */
export const truck = () => s('g', {}, rect(-150, -74, 176, 50, C.red), rect(-150, -34, 176, 10, D.red), ...range(4).map(i => rect(-138 + i * 42, -66, 8, 28, D.red)),
  poly('34,-104 88,-104 122,-62 132,-58 132,-24 34,-24', C.white), poly('46,-94 82,-94 106,-62 46,-62', C.ink), rect(34, -34, 98, 10, D.white), rect(120, -52, 12, 12, C.yel),
  circ(-104, -20, 21, C.ink), circ(-104, -20, 8, C.grey), circ(84, -20, 21, C.ink), circ(84, -20, 8, C.grey));

/* ── 물감 통과 붓 ── */
export const can = taste => { const c = taste ? 'pink' : 'water'; return s('g', {}, rect(-44, -36, 88, 80, C.white), rect(26, -36, 18, 80, D.white), rect(-44, -36, 88, 16, C[c]), poly('-30,-22 -12,-22 -12,2 -18,10 -24,2 -30,2', C[c]), rect(-50, -44, 100, 12, D.grey), at(2, 18, 1, poly(pts(taste ? petal : spike, 25), taste ? D.pink : D.water), face(20, taste, C.white))); };
export const brush = taste => { const c = taste ? 'pink' : 'water'; return s('g', { transform: 'rotate(28)' }, poly('-13,-34 13,-34 11,-10 0,4 -11,-10', C[c]), poly('4,-34 13,-34 11,-10 0,4', D[c]), rect(-14, -52, 28, 20, C.grey), poly('-9,-52 9,-52 7,-132 -7,-132', C.yel), poly('2,-52 9,-52 7,-132 2,-132', D.yel)); };

/* ── 손잡이: 움직일 수 있는 쪽마다 화살표가 있는 노란 표 ── */
export const grip = (w, h, dir) => s('g', {}, poly(dir === 'h' ? `${-w / 2},${-h / 2 + 12} 0,${-h / 2 - 10} ${w / 2},${-h / 2 + 12} ${w / 2},${h / 2} ${-w / 2},${h / 2}` : `${-w / 2},${-h / 2} ${w / 2},${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}`, C.yel), rect(-w / 2, h / 2 - 7, w, 7, D.yel),
  ...{ h: ['-24,4 -7,-9 -7,17', '24,4 7,-9 7,17'], v: ['0,-24 -14,-6 14,-6', '0,20 -14,2 14,2'], x: ['0,-26 -11,-12 11,-12', '0,21 -11,7 11,7', '-28,-2 -14,-13 -14,9', '28,-2 14,-13 14,9'] }[dir].map(p => poly(p, C.ink)));

/* ── 잘못 담긴 열매에 붙는 표 ── */
export const cross = () => s('g', {}, poly('-26,-11 -11,-26 11,-26 26,-11 26,11 11,26 -11,26 -26,11', C.red), line('M-10 -10 10 10M10 -10 -10 10', C.white, 9));

/* ── 차양: 줄무늬 천 ── */
export const awning = (x0, x1, h, n) => s('g', {}, ...range(n).map(i => { const w = (x1 - x0) / n, x = x0 + i * w; return poly(`${x},0 ${x + w},0 ${x + w},${h - 14} ${x + w / 2},${h} ${x},${h - 14}`, i % 2 ? C.white : C.grn); }), rect(x0, 0, x1 - x0, 7, D.grn));
