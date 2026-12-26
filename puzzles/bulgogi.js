// 불고기 축제: 재료를 담으면 그 줄에 불이 흐른다. 깔때기는 하나만 와도 흘려보내고, 문은 홈이 다 차야 열린다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, press, tone, noise, sfx, ease, calm, cnt, range } from '../js/core.js';
import { food, NAME, at, hotdog, burst, flame, grill, strip, steam, puff, lantern, flag, board, guest, ban } from './bulgogi.art.js';

/* 재료는 [이름, 값]. 문(all)·깔때기(any)·촛불 덮개(not)는 [종류, 들어오는 것, …].
   outs 는 불판으로 가는 마지막 문. x 는 재료 차례를 한 칸으로 본 자리. */
export const levels = [
  { goal: '재료를 되도록 적게 담아 불판에 불을 붙이세요.', coins: 4, two: 4,
    items: [['bread', 1], ['beef', 1], ['pork', 1], ['onion', 1], ['garlic', 1]],
    nodes: { meat: { t: 'any', in: ['beef', 'pork'] }, out: { t: 'all', in: ['bread', 'meat', 'onion'] } }, outs: ['out'] },
  { goal: '돈이 모자랍니다. 불판이 꺼지지 않게 재료 두 개를 빼세요.', take: 2,
    items: ['bread', 'beef', 'pork', 'onion', 'cabbage', 'lettuce', 'soy', 'pear', 'apple', 'sesame', 'pepper', 'sugar', 'honey', 'garlic'].map(n => [n, 1]), none: ['honey'],
    nodes: { meat: { t: 'any', in: ['beef', 'pork'] }, leaf: { t: 'any', in: ['cabbage', 'lettuce'] }, fruit: { t: 'any', in: ['pear', 'apple'] }, sweet: { t: 'any', in: ['sugar', 'honey'] }, out: { t: 'all', in: ['bread', 'meat', 'onion', 'leaf', 'soy', 'fruit', 'sesame', 'pepper', 'sweet'] } }, outs: ['out'] },
  { goal: '재료마다 값이 다릅니다. 동전을 가장 적게 쓰고 불을 붙이세요.', coins: 16, two: 15,
    items: [['bread', 2], ['pork', 3], ['beef', 5], ['apple', 4], ['pear', 7], ['honey', 5], ['onion', 6], ['lettuce', 1]],
    nodes: { meat: { t: 'any', in: ['pork', 'beef'] }, fruit: { t: 'any', in: ['apple', 'pear'] }, sweet: { t: 'any', in: ['pear', 'honey', 'onion'] }, leaf: { t: 'any', in: ['onion', 'lettuce'] }, out: { t: 'all', in: ['bread', 'meat', 'fruit', 'sweet', 'leaf'] } }, outs: ['out'] },
  { goal: '두 손님의 불을 함께 켜세요. 손님마다 못 먹는 것이 있습니다.', coins: 3, two: 3, guests: [['cat', 'pear'], ['bear', 'beef']],
    items: [['pork', 1], ['beef', 1], ['lettuce', 1], ['onion', 1], ['pear', 1], ['honey', 1]],
    nodes: { meat: { t: 'any', in: ['pork', 'beef'], ports: [0, 0.8], lanes: [0, 0] }, leaf: { t: 'any', in: ['lettuce', 'onion'], ports: [1.62, 2.12], lanes: [1, 1] }, noPear: { t: 'not', in: ['pear'], ports: [2.68], lanes: [2] }, noBeef: { t: 'not', in: ['beef'], ports: [3.52], lanes: [0] }, sweet: { t: 'any', in: ['onion', 'pear', 'honey'], ports: [4.24, 4.62, 5], lanes: [1, 2, 0] }, outA: { t: 'all', in: ['meat', 'leaf', 'noPear'] }, outB: { t: 'all', in: ['noBeef', 'sweet'] } }, outs: ['outA', 'outB'] },
  { goal: '재료가 열두 가지입니다. 이번에도 동전을 가장 적게 쓰고 불을 붙이세요.', coins: 20, two: 19,
    items: [['sesame', 5], ['pepper', 1], ['garlic', 6], ['pork', 2], ['beef', 3], ['apple', 1], ['pear', 6], ['honey', 1], ['onion', 4], ['lettuce', 4], ['cabbage', 1], ['bread', 6]],
    nodes: { a1: { t: 'all', in: ['pepper', 'garlic'], row: 0, off: 0.38 }, a2: { t: 'all', in: ['garlic', 'pork'], row: 0, off: 0.38 }, a3: { t: 'all', in: ['beef', 'apple'], row: 0, off: 0.2 }, a4: { t: 'all', in: ['lettuce', 'cabbage'], row: 0, off: 0.38 },
      scent: { t: 'any', in: ['sesame', 'a1'] }, meat: { t: 'any', in: ['a2', 'beef'] }, both: { t: 'not', in: ['a3'] }, fruit: { t: 'any', in: ['apple', 'pear'] }, sweet: { t: 'any', in: ['pear', 'honey', 'onion'] }, leaf: { t: 'any', in: ['onion', 'lettuce'] }, wrap: { t: 'any', in: ['a4', 'bread'] },
      out: { t: 'all', in: ['scent', 'meat', 'both', 'fruit', 'sweet', 'leaf', 'wrap'] } }, outs: ['out'] },
];

/* ── 셈 ── */
export function value(L, on, id) {
  const n = L.nodes[id]; if (!n) return on.has(id);
  const v = n.in.map(k => value(L, on, k)); return n.t === 'any' ? v.some(Boolean) : n.t === 'not' ? !v[0] : v.every(Boolean);
}
export const works = (L, on) => L.outs.every(o => value(L, on, o));
export const cost = (L, on) => L.items.reduce((c, [n, p]) => c + (on.has(n) ? p : 0), 0);
// 이미 담은 것에 더 담아 완성하는 방법을 싼 것부터. 두 번째 값은 남은 동전.
export function plans(L, on = new Set(), left = L.coins) {
  const rest = L.items.filter(([n]) => !on.has(n) && !(L.none || []).includes(n)), out = [];
  for (let m = 0; m < 1 << rest.length; m++) { const t = new Set(on); let c = 0; rest.forEach(([n, p], i) => { if ((m >> i) & 1) { t.add(n); c += p; } }); if (c <= left && works(L, t)) out.push({ on: t, cost: cost(L, t) }); }
  return out.sort((a, b) => a.cost - b.cost || a.on.size - b.on.size);
}
// 둘째 단계: 두 개를 빼도 되는 짝
export function pairs(L) {
  const have = L.items.map(i => i[0]).filter(n => !(L.none || []).includes(n)), out = [];
  have.forEach((a, i) => have.slice(i + 1).forEach(b => { if (works(L, new Set(have.filter(n => n !== a && n !== b)))) out.push([a, b]); }));
  return out;
}

/* ── 자리 잡기 ──
   세로 화면은 휴대폰 주소창 때문에 높이가 제각각이라, 폭은 600 에 두고 높이 H 를 화면에 맞춘다. fit 이 1 이면 넉넉하고 0 이면 가장 촘촘하다. */
const deepOf = L => Object.values(L.nodes).some(q => q.row === 0), crossOf = L => Object.values(L.nodes).some(q => q.lanes);
function shelf(L, port) {
  const n = L.items.length, two = port && n > 6, P = port ? (two ? 296 / ((n - 1) / 2 + 0.92) : Math.min(118, 592 / n)) : Math.min(196, 1156 / n);
  const k = Math.min(port ? 0.98 : crossOf(L) ? 1.1 : 1.26, ((two ? 2 * P : P) * 0.92) / 100), bh = 44 * Math.max(0.88, Math.min(1.14, k)), y1 = 46 + 98 * k, y2 = y1 + bh + 12 + 98 * k;
  return { n, two, P, k, bh, y1, y2, base: (two ? y2 : y1) + bh };
}
const least = L => Math.round(shelf(L, true).base + (deepOf(L) ? 238 : crossOf(L) ? 262 : 172) + 196);
export const tall = (L, w, h) => Math.max(least(L), Math.min(960, Math.round((600 * h) / Math.max(1, w))));
function plan(L, port, W, H) {
  const B = shelf(L, port), { n, two, P, k, bh, y1, y2, base } = B, x0 = W / 2 - (P * (n - 1)) / 2, X = u => x0 + u * P, deep = deepOf(L), cross = crossOf(L);
  const fit = port ? Math.min(1, (H - least(L)) / Math.max(1, 960 - least(L))) : 1, mix = (a, b) => a + (b - a) * fit;
  const u = port ? (two ? 0.64 : 0.88) : cross ? 1 : Math.max(0.85, Math.min(1.25, P / 125)), v = port ? mix(1, deep ? 1.12 : 1.28) : deep || cross ? 1 : 1.1;
  const col = {}; L.items.forEach(([id], i) => { const y = two && i % 2 ? y2 : y1; col[id] = { x: X(i), y, out: y + bh }; });
  const G = { ...B, u, v, fit, mix, col, node: {}, pw: 15 * u, ph: 20 * v, main: port ? H - mix(196, 328) : cross ? 420 : 412, step: port ? mix(30, 40) : 36, lead: port ? mix(12, 14) : 12 };
  G.pin = 7 + G.ph; // 꽂이가 떠 있을 때 줄이 끝나는 높이
  const uses = id => Object.values(L.nodes).filter(q => q.in.includes(id)).length;
  const src = id => (G.node[id] ? { x: G.node[id].cx, y: G.node[id].out } : { x: col[id].x, y: col[id].out });
  for (const [id, q] of Object.entries(L.nodes)) {
    const last = L.outs.includes(id), S = q.in.map(src), mid = S.reduce((a, b) => a + b.x, 0) / S.length, off = P * (q.off || 0.3);
    const px = q.ports ? q.ports.map(X) : S.map((p, i) => p.x + (!G.node[q.in[i]] && uses(q.in[i]) > 1 && Math.abs(mid - p.x) > 1 ? Math.sign(mid - p.x) * off : 0));
    const hh = { any: 54, all: last ? 72 : 60, not: 78 }[q.t] * v, low = G.main - G.pin - hh, y = last ? G.main : deep ? (q.row === 0 ? base + (port ? mix(16, 26) : 14) + G.pin : low - (port ? mix(8, 34) : 18)) : q.lanes ? low - (q.t === 'not' ? 0 : 12) : base + (low - base) * (port ? 0.62 : 0.56);
    const a = Math.min(...px), b = Math.max(...px); G.node[id] = { id, ...q, last, px, S, a, b, cx: (a + b) / 2, y, out: y + hh, h: hh };
  }
  const door = G.node[L.outs[0]].cx; G.grill = port ? { x: W / 2, y: G.main + mix(106, 174), k: mix(0.7, 0.95) } : { x: L.outs.length > 1 ? W / 2 : Math.max(470, Math.min(690, door)), y: 530, k: 0.9 };
  G.ground = port ? G.main + mix(191, 290) : 638;
  return G;
}
// 꺾인 줄: 모서리를 비스듬히 자른다.
function wire(x0, y0, x1, y1, lane) {
  if (Math.abs(x0 - x1) < 1.5) return `M${x0} ${y0}V${y1}`;
  const c = Math.min(12, Math.abs(x1 - x0) / 2, Math.max(2, lane - y0), Math.max(2, y1 - lane)), d = Math.sign(x1 - x0);
  return `M${x0} ${y0}V${lane - c}L${x0 + c * d} ${lane}H${x1 - c * d}L${x1} ${lane + c}V${y1}`;
}

/* ── 소리 ── */
const whoosh = () => { noise({ t: 0.22, g: 0.12, f: 900 }); tone({ f: 240, to: 520, t: 0.18, g: 0.08 }); };
const clunk = () => { tone({ f: 190, to: 110, t: 0.08, g: 0.2 }); noise({ t: 0.04, g: 0.14, f: 1600 }); };
const sizzle = () => { for (let i = 0; i < 7; i++) noise({ t: 0.16, g: 0.09, f: 3600 + (i % 3) * 700, at: i * 0.11 }); };

export default {
  levels,
  mount(ctx, L) {
    const none = new Set(L.none || []), all = L.items.map(i => i[0]).filter(n => !none.has(n)), prices = L.items.some(i => i[1] > 1), wall = '#2A3168', fast = calm ? 4 : 1;
    ctx.goal(L.goal); ctx.stage.parentNode.style.setProperty('--hole', wall);
    const money = L.take ? ctx.pips({ n: L.take, icon: 'hand', label: '더 뺄 재료' }) : prices ? ctx.meter({ label: '동전' }) : ctx.pips({ n: L.coins, icon: 'coin', label: '남은 동전' });
    if (!L.take) ctx.actions([{ label: '처음부터', icon: 'again', on: () => { ctx.keep.on = null; ctx.again(); } }]);
    const { svg, W, H, port } = ctx.scene({ port: [600, tall(L, ctx.stage.clientWidth, ctx.stage.clientHeight)] }), G = plan(L, port, W, H), { u, v, pw, ph, mix } = G, gr = G.grill, ground = G.ground;
    const layer = () => { const e = s('g', {}); svg.append(e); return e; };
    const back = layer(), wires = layer(), boards = layer(), gates = layer(), stove = layer(), cols = layer(), cloth = layer(), top = layer(); top.setAttribute('pointer-events', 'none');
    const on = new Set(ctx.keep.on || (L.take ? all : [])), E = [], Q = {}, byId = {}, clear = () => { ctx.keep.on = ctx.keep.spare = null; };
    let left = L.coins, taken = L.take ? all.length - on.size : 0, spare = ctx.keep.spare ?? 1, busy = false, ended = false;

    /* 밤 축제의 노점 */
    for (const y of G.two ? [G.y2, G.y1] : [G.y1]) back.append(rect(-900, y - (y === G.y1 ? y : 98 * G.k + 10), W + 1800, y === G.y1 ? y + 4 : 98 * G.k + 14, C.peach), rect(-900, y - 22, W + 1800, 26, D.peach));
    for (const y of G.two ? [G.y1, G.y2] : [G.y1]) boards.append(rect(-900, y, W + 1800, 12, C.white), rect(-900, y + 12, W + 1800, 8, D.white));
    const st = port ? 60 : 75; cloth.append(...range(Math.ceil((W + 1800) / st)).map(i => poly(`${-900 + i * st},-2 ${-900 + (i + 1) * st},-2 ${-900 + (i + 1) * st},22 ${-900 + (i + 0.5) * st},36 ${-900 + i * st},22`, i % 2 ? C.white : C.red)));
    if (!port && !L.guests) back.append(at(lantern(), Math.min(-20, G.col[L.items[0][0]].x - 130), G.y1 + 40, 0.95), at(lantern(), Math.max(W + 20, G.col[L.items.at(-1)[0]].x + 130), G.y1 + 40, 0.95));

    /* 불판, 입간판, 손님 */
    const stoveArt = grill(), fire = range(7).map(i => ({ el: s('g', {}, flame(1)), x: (i - 3) * 40, h: [70, 104, 88, 132, 94, 108, 66][i], p: i * 1.7 }));
    const strips = [[-62, -14], [0, -24], [62, -14]].map(([x, y]) => s('g', { transform: `translate(${x} ${y})` }, strip()));
    stove.append(obj({ x: gr.x, y: gr.y, k: gr.k }, fire.map(f => f.el), stoveArt.el, strips));
    const who = L.guests ? L.guests.map(([k]) => guest(k === 'bear' ? 1 : 0)) : [guest(0)];
    if (L.guests) L.guests.forEach(([, id], i) => { const x = port ? (i ? W - 62 : 62) : i ? W - 74 : 74, k = port ? mix(0.66, 0.86) : 1.02; who[i].sign = obj({ x, y: ground - 176 * k - 50 * k, k: k * 0.94 }, ban(id)); stove.append(at(who[i], x, ground, k), who[i].sign); });
    else stove.append(at(who[0], port ? W - 74 : Math.min(1110, Math.max(gr.x + 300, G.node.out.b > 960 ? 0 : G.node.out.b + 90)), ground, port ? mix(0.74, 0.98) : 0.94), port ? at(flag(mix(146, 200)), 24, ground) : at(board(), gr.x - 312, ground));

    /* 줄 */
    const thin = port ? 6 : 7 * Math.min(1.15, u), fat = port ? 13 : 15 * Math.min(1.15, u), butt = { 'stroke-linecap': 'butt' }, bySrc = {};
    const hotLine = (d, w = 1) => ({ hot: line(d, C.org, fat * w, butt), core: line(d, C.yel, fat * w * 0.42, butt), head: 0, tail: 0 });
    for (const q of Object.values(G.node)) q.in.forEach((id, i) => (bySrc[id] ||= []).push({ q, i }));
    for (const [id, list] of Object.entries(bySrc)) {
      if (none.has(id)) continue; const parts = [[], [], [], []];
      for (const { q, i } of list) {
        const p = q.S[i], y1 = q.y - (q.t === 'all' ? G.pin : 0), y0 = Math.max(p.y, G.base);
        const lane = G.node[id] ? (p.y + y1) / 2 : q.lanes ? y0 + 22 + q.lanes[i] * G.step : y0 + G.lead, d = wire(p.x, p.y, q.px[i], y1, lane), e = { from: id, to: q.id, i, ...hotLine(d) };
        parts[0].push(line(d, wall, fat + 5, butt)); parts[1].push(line(d, D.grey, thin)); parts[2].push(e.hot); parts[3].push(e.core); E.push(e);
      }
      wires.append(...parts.flat());
    }
    // 어디에도 이어지지 않은 재료: 끊어진 줄
    for (const id of all) if (!bySrc[id]) {
      const c = G.col[id], y1 = G.base + (port ? mix(44, 60) : 52), d = `M${c.x} ${c.out}V${y1}`, e = { from: id, to: null, ...hotLine(d), end: { x: c.x, y: y1 } };
      wires.append(line(d, D.grey, thin), line(`M${c.x} ${y1}l-9 12M${c.x} ${y1}l1 16M${c.x} ${y1}l10 11`, D.grey, 4), e.hot, e.core); E.push(e);
    }
    // 마지막 문에서 불판으로
    L.outs.forEach((id, i) => {
      const q = G.node[id], sx = L.outs.length > 1 ? gr.x + (i ? 1 : -1) * 78 * gr.k : gr.x, d = wire(q.cx, q.out - 2, sx, gr.y - 14, q.out + (port ? mix(8, 18) : 18)), e = { from: id, to: 'pan', i, ...hotLine(d, 1.4) };
      gates.append(line(d, D.grey, thin * 1.4), e.hot, e.core); E.push(e);
    });
    for (const e of E) { e.len = Math.max(1, e.hot.getTotalLength()); drawEdge(e); }
    function drawEdge(e) {
      const a = e.tail * e.len, b = e.head * e.len, vis = b - a > 0.5; e.full = e.head === 1 && e.tail === 0;
      for (const p of [e.hot, e.core]) { p.setAttribute('opacity', vis ? 1 : 0); if (vis) p.setAttribute('stroke-dasharray', `0 ${a} ${b - a} ${e.len + 40}`); }
    }

    /* 문: 홈이 다 차야 가운데 여닫이가 열린다 */
    const toward = (now, t, step) => (t > now ? Math.min(t, now + step) : Math.max(t, now - step));
    const jig = el => { if (!calm) ctx.tween(200, k => el.setAttribute('transform', `translate(0 ${4 * Math.sin(k * Math.PI)})`)); };
    function gateAll(q) {
      const m = pw + 8 * u, bh = (q.last ? 42 : 34) * v, dh = q.h - bh, dw = (q.last ? 32 : 24) * u, go = (bh - 9 * v) * 0.84 + 7, plugs = [];
      const hole = (x, w, c) => rect(x, 0, w, dh, c), L1 = hole(-dw, dw, C.red), R1 = hole(0, dw, D.red), blaze = s('g', { opacity: 0 }, hole(-dw, 2 * dw, C.org), poly(`${-dw * 0.7},${dh} 0,0 ${dw * 0.7},${dh}`, C.yel));
      const el = s('g', {}, s('g', { transform: `translate(${q.cx} ${q.y + bh})` }, rect(-dw - 7 * u, -2, 2 * dw + 14 * u, dh + 2, D.sky), hole(-dw, 2 * dw, D.ink), blaze, L1, R1), rect(q.a - m, q.y, q.b - q.a + 2 * m, bh, C.sky), rect(q.a - m, q.y + bh - 9 * v, q.b - q.a + 2 * m, 9 * v, D.sky), q.px.map(x => rect(x - pw - 3 * u, q.y, 2 * pw + 6 * u, bh - 12 * v, D.ink)));
      gates.append(el);
      for (const x of q.px) { const p = { x, v: 0, cap: rect(-pw, -ph, 2 * pw, ph, C.white), stem: rect(-thin / 2, 0, thin, 1, D.grey), fire: rect(-fat / 2, 0, fat, 1, C.org) }; p.el = s('g', { transform: `translate(${x} ${q.y - 7})` }, p.stem, p.fire, p.cap); gates.append(p.el); plugs.push(p); }
      const S = { q, plugs, d: 0, on: false };
      S.draw = () => {
        for (const p of plugs) { const dy = go * ease.in(p.v); p.cap.setAttribute('y', dy - ph); for (const z of [p.stem, p.fire]) { z.setAttribute('y', -ph - 1); z.setAttribute('height', dy + 2); } p.fire.setAttribute('opacity', p.v > 0 && p.lit ? 1 : 0); p.cap.setAttribute('fill', p.v === 1 ? C.yel : C.white); }
        L1.setAttribute('width', dw * (1 - S.d)); R1.setAttribute('width', dw * (1 - S.d)); R1.setAttribute('x', dw * S.d); blaze.setAttribute('opacity', S.d > 0.1 ? 1 : 0);
      };
      S.step = (dt, inp) => {
        let ch = false;
        plugs.forEach((p, i) => { p.lit = inp[i]; const t = inp[i] ? 1 : 0; if (p.v === t) return; p.v = toward(p.v, t, dt / 130); ch = true; if (p.v === 1) { clunk(); if (!plugs.every(z => z.v === 1)) jig(el); } });
        const t = plugs.every(p => p.v === 1) ? 1 : 0; if (S.d !== t) { if (t && !S.d) whoosh(); S.d = toward(S.d, t, dt / (t ? 200 : 140)); ch = true; }
        S.on = S.d === 1; return ch;
      };
      return S;
    }
    // 깔때기: 어느 쪽으로 들어와도 흘려보낸다
    function gateAny(q) {
      const m = 21 * u, a = q.a - m, b = q.b + m, w = 12 * u, y = q.y, y2 = y + 8 * v, y3 = y + 42 * v, y4 = y + q.h, c = q.cx;
      const inner = k => poly(`${a + 9 * u},${y2 - 1} ${b - 9 * u},${y2 - 1} ${c + w - 3},${y3 - 3} ${c - w + 3},${y3 - 3}`, k), lit = s('g', { opacity: 0 }, inner(C.org), poly(`${c - (b - a) * 0.2},${y2 - 1} ${c + (b - a) * 0.2},${y2 - 1} ${c + 5},${y3} ${c - 5},${y3}`, C.yel), rect(c - w + 3, y3 - 4, 2 * w - 6, y4 - y3 + 4, C.yel));
      const el = s('g', {}, poly(`${a},${y} ${b},${y} ${b},${y2} ${c + w},${y3} ${c + w},${y4} ${c - w},${y4} ${c - w},${y3} ${a},${y2}`, C.grey), poly(`${b - 16 * u},${y} ${b},${y} ${b},${y2} ${c + w},${y3} ${c + w},${y4} ${c + w * 0.4},${y4} ${c + w * 0.4},${y3}`, D.grey), inner(D.ink), lit); gates.append(el);
      const S = { q, f: 0, on: false, draw: () => lit.setAttribute('opacity', S.f > 0.25 ? 1 : 0) };
      S.step = (dt, inp) => { const t = inp.some(Boolean) ? 1 : 0; if (S.f === t) return false; if (t && !S.f) { tone({ f: 330, to: 700, t: 0.12, g: 0.12 }); jig(el); } S.f = toward(S.f, t, dt / 130); S.on = S.f === 1; return true; };
      return S;
    }
    // 촛불 덮개: 불이 오면 덮개가 내려와 촛불을 끈다
    function gateNot(q) {
      const y = k => k * v, w = Math.max(0.85, Math.min(1.15, u * 1.1)), stem = rect(-thin / 2, 0, thin, 1, D.grey), hot = rect(-fat / 2, 0, fat, 1, C.org), cap = s('g', {}, poly(`${-23 * w},${y(28)} ${-17 * w},${y(8)} ${-7 * w},0 ${7 * w},0 ${17 * w},${y(8)} ${23 * w},${y(28)}`, C.grey), poly(`${7 * w},0 ${17 * w},${y(8)} ${23 * w},${y(28)} ${10 * w},${y(28)} ${8 * w},${y(10)}`, D.grey)), fl = s('g', { transform: `translate(0 ${y(63)})` }, flame(y(29), 21 * w)), smoke = line(`M0 ${y(26)}l-7 ${y(-12)} 11 ${y(-11)} -8 ${y(-13)}`, C.grey, 5);
      gates.append(s('g', { transform: `translate(${q.cx} ${q.y})` }, rect(-10 * w, y(61), 20 * w, y(12), C.white), rect(-24 * w, y(71), 48 * w, y(7), C.yel), fl, stem, hot, cap));
      const S = { q, l: 0, on: true };
      S.draw = () => { const dy = y(31) * ease.in(S.l); cap.setAttribute('transform', `translate(0 ${dy})`); for (const z of [stem, hot]) z.setAttribute('height', dy + 3); hot.setAttribute('opacity', S.l > 0 ? 1 : 0); fl.setAttribute('opacity', S.l < 0.7 ? 1 : 0); };
      S.step = (dt, inp) => { const t = inp[0] ? 1 : 0; if (S.l === t) return false; S.l = toward(S.l, t, dt / 220); if (S.l === 1) { clunk(); tone({ f: 420, to: 90, t: 0.3, g: 0.14 }); } S.on = S.l < 0.5; return true; };
      return S;
    }
    for (const q of Object.values(G.node)) (Q[q.id] = { all: gateAll, any: gateAny, not: gateNot }[q.t](q)).draw();

    /* 재료 칸 */
    const items = L.items.map(([id, price]) => {
      const c = G.col[id], k = G.k, w = (G.two ? 2 : 1) * G.P, bw = Math.min(w * 0.88, 92 * Math.max(0.9, k)), h = G.bh, gone = none.has(id), yShelf = -46 * k - 2, r = Math.min(23, h * 0.52);
      const bask = poly(`${-bw / 2},0 ${bw / 2},0 ${bw * 0.38},${h} ${-bw * 0.38},${h}`, C.brn), weave = line(`M${-bw * 0.43} ${h * 0.3}H${bw * 0.43}M${-bw * 0.39} ${h * 0.72}H${bw * 0.39}`, D.brn, 5);
      const tag = gone ? s('g', { transform: `translate(0 ${h * 0.5}) rotate(-5)` }, rect(-32, -17, 64, 34, C.white), txt(0, 10, '품절', { size: 28, color: C.red })) : prices ? s('g', { transform: `translate(0 ${h * 0.5})` }, circ(0, 0, r, C.yel), circ(0, 0, r - 4, D.yel), txt(0, r * 0.52, price, { size: r * 1.6 })) : null;
      const art = obj({ x: 0, y: yShelf, k }, !gone && food[id]()), el = s('g', { transform: `translate(${c.x} ${c.y - 4})` }, rect(-w / 2, -100 * k, w, 100 * k + h + 8, 'transparent'), s('g', { 'clip-path': 'url(#basket)' }, art), bask, weave, tag); cols.append(el);
      if (!svg.querySelector('#basket')) cols.append(s('clipPath', { id: 'basket' }, s('path', { d: `M-300 -400H300V3H${bw / 2 - 2}L${bw * 0.36} ${h}H${-bw * 0.36}L${-bw / 2 + 2} 3H-300z` })));
      const it = (byId[id] = { id, price, el, art, yShelf, yIn: yShelf + 30 * k, lit: false, gone, k, c });
      if (!gone) press(el, () => touch(it), NAME[id] + (prices ? `, 동전 ${cnt(price, '개')}` : '') + (L.take ? ', 담음' : ''));
      it.paint = () => { bask.setAttribute('fill', it.lit ? C.yel : C.brn); weave.setAttribute('stroke', it.lit ? C.org : D.brn); if (!gone) tag?.setAttribute('opacity', on.has(id) ? 0 : 1); };
      return it;
    });

    /* 불이 흐르는 모습을 그때그때 셈한다 */
    let settled = false, panOn = L.outs.map(() => false), heat = 0, time = 0, hotPan = false;
    const live = id => (Q[id] ? Q[id].on : byId[id]?.lit);
    function tick(dt) {
      time += dt; let ch = false; const q = dt * fast;
      for (const e of E) {
        const was = e.full;
        if (live(e.from)) { if (e.tail) { e.head = e.tail = 0; ch = true; } if (e.head < 1) { e.head = Math.min(1, e.head + (q * 0.62) / e.len); ch = true; } }
        else if (e.head) { e.tail = Math.min(1, e.tail + (q * 0.75) / e.len); if (e.tail >= e.head) e.head = e.tail = 0; ch = true; }
        if (ch || was !== e.full) drawEdge(e);
        if (e.end && e.full && !was) fizz(e.end);
        if (e.full) { e.core.setAttribute('stroke-dasharray', '20 10'); e.core.setAttribute('stroke-dashoffset', -((time * 0.09) % 30)); } else e.core.setAttribute('stroke-dashoffset', 0);
      }
      for (const id in Q) { const g = Q[id], inp = g.q.in.map((_, i) => E.some(e => e.to === id && e.i === i && e.full)); if (g.step(q, inp)) { ch = true; g.draw(); } }
      panOn = L.outs.map((_, i) => E.some(e => e.to === 'pan' && e.i === i && e.full));
      heat += (panOn.filter(Boolean).length / panOn.length - heat) * Math.min(1, dt / 140);
      for (const f of fire) { const mine = L.outs.length < 2 || (f.x ? panOn[f.x < 0 ? 0 : 1] : heat > 0.9), k = mine ? heat * (0.88 + 0.14 * Math.sin(time / 90 + f.p) + 0.08 * Math.sin(time / 37 + f.p * 3)) : 0; f.el.setAttribute('transform', `translate(${f.x} 22) scale(${f.h * 0.9} ${Math.max(0.001, f.h * k)})`); f.el.setAttribute('opacity', k > 0.06 ? 1 : 0); }
      if (heat > 0.4 !== hotPan) { hotPan = !hotPan; stoveArt.holes.forEach(z => z.setAttribute('fill', hotPan ? C.yel : D.ink)); }
      settled = !ch && !items.some(i => i.moving);
    }
    const calmDown = async () => { await ctx.wait(60); while (!settled) await ctx.wait(40); };
    function fizz(p) { noise({ t: 0.2, g: 0.12, f: 5200 }); const b = obj({ x: p.x, y: p.y + 6, k: 0.3 }, burst(34, 13, 7, C.yel)); top.append(b); ctx.move(b, { k: 1.2, r: 40 }, 200).then(() => ctx.move(b, { k: 0 }, 160)).then(() => b.remove()); }

    /* 담기와 빼기 */
    async function hop(it, y, land) {
      it.moving = (it.moving || 0) + 1; it.art.run = (it.art.run || 0) + 1; const y0 = it.art.p.y;
      await ctx.tween(270, k => put(it.art, { y: y0 + (y - y0) * k - Math.sin(k * Math.PI) * 36 * it.k, r: Math.sin(k * Math.PI * 2) * 6 }), ease.line);
      it.moving--; land?.();
    }
    const intoBasket = it => hop(it, it.yIn, () => { it.lit = true; it.paint(); sfx.drop(); });
    const nudge = async it => { sfx.no(); for (const x of [7, -7, 4, 0]) await ctx.move(it.art, { x }, 45); };

    async function touch(it) {
      if (ctx.over || busy || ended) return;
      if (L.take) return takeOut(it);
      if (on.has(it.id) || it.price > left) return nudge(it);
      left -= it.price; money(left); on.add(it.id); it.paint(); sfx.pick(); it.el.setAttribute('aria-label', NAME[it.id] + ', 담음');
      if (prices) { const c = obj({ x: it.c.x, y: it.c.y + 10 }, circ(0, 0, 22, C.yel), circ(0, 0, 17, D.yel), txt(0, 11, it.price, { size: 30 })); top.append(c); ctx.move(c, { y: it.c.y - 130, k: 0.5 }, 420).then(() => c.remove()); }
      const done = works(L, on), dead = !done && !plans(L, on, left).length; ended = done || dead; ctx.keep.on = [...on];
      await intoBasket(it); if (!done && !dead) return;
      await calmDown(); done ? finale(cost(L, on)) : fail();
    }
    async function takeOut(it) {
      if (!on.has(it.id)) return nudge(it);
      busy = true; on.delete(it.id); const ok = works(L, on); ctx.keep.on = ok ? [...on] : [...on, it.id]; ctx.keep.spare = ok ? spare : 0; sfx.pick(); it.lit = false; it.paint(); await hop(it, it.yShelf); await calmDown();
      if (ok) { money(L.take - ++taken); it.el.setAttribute('aria-label', NAME[it.id] + ', 뺐음'); if (taken >= L.take) { ended = true; return finale(); } busy = false; return; }
      // 불이 꺼졌다: 성냥이 남았으면 되돌리고 다시 켠다.
      who.forEach(g => g.mood('sad')); smokeUp(); sfx.no(); await blink(); await ctx.wait(260);
      if (!spare) { ended = true; clear(); return ctx.lose({ say: `${NAME[it.id]} 자리를 대신할 재료가 없습니다.` }); }
      spare--; await ctx.move(match, { x: gr.x + 20, y: gr.y - 40, r: -20, k: 1.3 }, 400, ease.inout); const b = obj({ x: gr.x + 4, y: gr.y - 96, k: 0.3 }, burst(48, 20, 8, C.yel)); top.append(b); whoosh(); await ctx.move(b, { k: 1.2, r: 30 }, 200); b.remove(); match.remove();
      on.add(it.id); await intoBasket(it); await calmDown(); who.forEach(g => g.mood('wait')); busy = false;
    }
    // 빈 홈이 깜박인다
    async function blink() {
      const marks = L.outs.flatMap(o => Q[o].plugs.filter(p => p.v < 1).map(p => rect(p.x - pw - 3 * u, Q[o].q.y, 2 * pw + 6 * u, 30 * v, C.red))); gates.append(...marks);
      for (let i = 0; i < 3; i++) { marks.forEach(m => m.setAttribute('opacity', 1)); await ctx.wait(170); marks.forEach(m => m.setAttribute('opacity', 0)); await ctx.wait(110); }
      marks.forEach(m => m.remove());
    }
    function smokeUp() { range(3).forEach(async i => { const p = obj({ x: gr.x - 60 + i * 60, y: gr.y - 30, k: 0.3 }, puff(i % 2 ? C.grey : D.grey)); top.append(p); await ctx.wait(i * 120); await ctx.move(p, { y: gr.y - 130 - i * 20, k: 1.1 + i * 0.2, r: 30 }, 700); await ctx.tween(200, k => p.setAttribute('opacity', 1 - k)); p.remove(); }); }
    async function fail() {
      const shut = Object.values(Q).find(g => g.q.t === 'not' && !g.on); let say = '동전이 모자라 불을 켤 수 없습니다.';
      who.forEach((g, i) => { if (!value(L, on, L.outs[i])) g.mood('sad'); });
      if (shut && L.guests) { const i = L.outs.findIndex(o => L.nodes[o].in.includes(shut.q.id)), b = who[i].sign, k = b.p.k; who[i].mood('sad'); say = `${i ? '곰' : '고양이'} 손님이 못 먹는 ${NAME[L.guests[i][1]]}를 넣었습니다.`; for (const r of [12, -12, 9, 0]) await ctx.move(b, { r, k: r ? k * 1.3 : k }, 100); } else if (shut) say = '소고기와 사과를 함께 넣어 촛불이 꺼졌습니다.';
      smokeUp(); sfx.no(); await blink(); await ctx.wait(200); clear(); ctx.lose({ say });
    }
    async function finale(spent) {
      while (!panOn.every(Boolean)) await ctx.wait(30);
      sizzle(); who.forEach(g => g.mood('happy')); strips.forEach(async (e, i) => { await ctx.wait(260 + i * 120); e.replaceChildren(strip(true)); });
      range(3).forEach(async i => { await ctx.wait(200 + i * 160); const o = obj({ x: gr.x - 70 + i * 70, y: gr.y - 60, k: 0.8 }, steam()); top.append(o); await ctx.move(o, { y: gr.y - 190, k: 1.4 }, 900); o.remove(); });
      await ctx.wait(320);
      await Promise.all(items.filter(i => on.has(i.id)).map(async (it, j) => { await ctx.wait(j * 60); const a = { x: it.c.x, y: it.c.y + it.yIn, k: it.k }, e = obj(a, food[it.id]()); top.append(e); it.art.setAttribute('opacity', 0); sfx.tap(); await ctx.tween(380, k => put(e, { x: a.x + (gr.x - a.x) * k, y: a.y + (gr.y - 40 - a.y) * k - Math.sin(k * Math.PI) * 70, k: a.k * (1 - 0.5 * k), r: k * 200 }), ease.line); e.remove(); }));
      whoosh(); const two = L.outs.length > 1, side = i => (two ? (i ? 1 : -1) : 0), rays = L.outs.map(() => obj({}, burst(166, 124, 16, C.yel))), plates = L.outs.map((_, i) => obj({ x: gr.x, y: gr.y - 40, k: 0.2 }, rays[i], two && poly('-124,46 124,46 92,66 -92,66', C.white), at(hotdog(), 0, -17))); top.append(...plates);
      await Promise.all(plates.map((p, i) => ctx.move(p, { x: W / 2 + side(i) * (port ? 148 : 250), y: port ? H * 0.56 : 322, k: port ? (two ? 0.86 : 1.6) : two ? 1.4 : 1.7 }, 460, ease.back))); sfx.ok(); await ctx.wait(620);
      // 불판 위로 내려앉아 켜진 회로가 다시 보인다
      rays.forEach(r => ctx.move(r, { k: 0, r: 30 }, 300, ease.in));
      await Promise.all(plates.map((p, i) => ctx.move(p, { x: two ? (port ? [146, W - 146][i] : [236, W - 236][i]) : gr.x, y: two ? ground - (port ? 40 : 50) : gr.y - 56 * gr.k, k: two ? (port ? 0.5 : 0.76) : 1.1 * gr.k }, 420, ease.inout)));
      clear(); if (L.take) return ctx.win({ stars: spare ? 3 : 2, say: '두 개를 뺐는데도 불이 켜져 있습니다.' });
      const best = plans(L)[0].cost, stars = spent <= best ? 3 : spent <= L.two ? 2 : 1;
      ctx.win({ stars, say: stars === 3 ? `동전 ${cnt(spent, '개')}로 완성했습니다. 더 적게는 안 됩니다.` : `동전 ${cnt(spent, '개')}를 썼습니다. ${cnt(best, '개')}로도 만들 수 있습니다.` });
    }

    // 성냥 하나: 불이 꺼지면 이것으로 한 번 다시 켠다
    const match = obj({ x: gr.x + (port ? 172 : 186), y: ground - 60, r: 14 }, rect(-5, -40, 10, 92, C.peach), poly('-11,-40 -7,-64 7,-64 11,-40', C.red)); if (L.take && spare) stove.append(match);

    // 처음부터 담긴 것(둘째 단계, 화면을 돌렸을 때)
    if (L.take) money(L.take - taken); else { for (const id of on) left -= byId[id].price; money(left); }
    for (const id of on) { const it = byId[id]; put(it.art, { y: it.yIn }); it.lit = true; it.paint(); }
    if (L.take) for (let i = 0; i < 160; i++) tick(50);
    ctx.loop(tick);
    if (L.take ? taken >= L.take : works(L, on)) { ended = true; finale(cost(L, on)); } else if (!L.take && on.size && !plans(L, on, left).length) { ended = true; fail(); }
    // 첫 단계는 재료가 차례로 들썩여 손이 가게 한다
    if (!ctx.index && !on.size) items.forEach(async (it, i) => { await ctx.wait(600 + i * 120); if (on.has(it.id)) return; await ctx.move(it.art, { y: it.yShelf - 18 }, 130); if (!on.has(it.id)) ctx.move(it.art, { y: it.yShelf }, 160, ease.in); });
    ctx.hint(() => ['깔때기로는 두 재료 가운데 하나만 와도 됩니다.', '깔때기로 두 줄이 내려오면 한 줄은 없어도 됩니다.', '비싼 재료 하나가 두 곳을 채울 때도 있습니다.', '덮개로 이어진 재료를 넣으면 촛불이 꺼집니다.', '마늘이 어디로 이어지는지 따라가 보세요.'][ctx.index]);
    ctx.stage.__t = { items, L, on, G, get busy() { return busy || !settled; }, get left() { return left; } };
  },
};
