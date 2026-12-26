// 변신 터널: 줄지어 가는 탈것이 터널·주차 타워·회전길을 지나 전광판과 같은 줄이 되게 한다.
import { C, D, s, obj, put, poly, rect, circ, txt, press, tone, noise, range, sfx, ease, times, josa } from '../js/core.js';
import { KIND, WALL, FLOORS, ride, hill, tower, ring, bridge, board, lead, tick, cross, cloud, puff, burst, barrier, sign, arrow } from './tunnel.art.js';

// 줄은 앞에서부터 적는다. 0 자동차, 1 버스, 2 트럭, 3 기차. stars 는 별 셋, 별 둘이 되는 횟수.
export const levels = [
  { kind: 'guess', line: [2, 1, 1, 0, 0], tries: 3, stars: [1, 2], goal: '터널을 지나면 모습이 바뀝니다. 나온 뒤의 줄을 전광판에 미리 맞춰 보세요.' },
  { kind: 'build', line: [2, 1, 1, 0], want: [1, 2, 2, 3], slots: 2, tray: 'TGR', tries: 4, stars: [1, 2], goal: '빈자리 두 곳을 채워 전광판과 똑같은 줄을 만드세요.' },
  { kind: 'build', line: [1, 2, 3, 0], want: [2, 1, 3, 3], slots: 3, tray: 'TTGRR', tries: 4, stars: [1, 2], goal: '회전길은 맨 앞 차를 맨 뒤로 보냅니다. 세 곳을 채워 전광판과 똑같은 줄을 만드세요.' },
  { kind: 'yard', line: [1, 0, 1, 2, 3], want: [2, 3, 1, 3, 2], best: 7, tries: 3, goal: '이제 한 대씩 보냅니다. 주차 타워를 써서 전광판 차례대로 내보내세요.' },
  { kind: 'yard', line: [0, 1, 2, 3, 1], want: [3, 1, 2, 3, 2], best: 8, loop: true, tries: 3, goal: '고가 도로로 가면 줄 맨 뒤에 섭니다. 전광판 차례대로 내보내세요.' },
];

/* ── 셈 ── */
export const morph = t => Math.min(t + 1, 3);
const PASS = { T: a => a.map(morph), G: a => [...a].reverse(), R: a => [...a.slice(1), a[0]] };
export const after = (line, parts) => [...parts].reduce((a, k) => (PASS[k] ? PASS[k](a) : a), line);
export const wantOf = L => L.want || after(L.line, 'T');

// 한 대씩 보내기: q 기다리는 줄, t 타워(끝이 1층), k 내보낸 수. S 타워로, P 터널로, O 타워에서 나오기, B 맨 뒤로.
export function step(L, st, m) {
  const { q, t, k } = st;
  if (m === 'S') return q.length && t.length < FLOORS ? { q: q.slice(1), t: [...t, q[0]], k } : null;
  if (m === 'P') return q.length && morph(q[0]) === L.want[k] ? { q: q.slice(1), t, k: k + 1 } : null;
  if (m === 'O') return t.length && morph(t[t.length - 1]) === L.want[k] ? { q, t: t.slice(0, -1), k: k + 1 } : null;
  return L.loop && q.length > 1 ? { q: [...q.slice(1), q[0]], t, k } : null;
}
// 여기서부터 가장 적은 움직임. 안 되면 null
export function solve(L, st = { q: L.line, t: [], k: 0 }) {
  const key = x => `${x.q}|${x.t}|${x.k}`, seen = new Set([key(st)]); let now = [[st, '']];
  while (now.length) { const nx = []; for (const [x, p] of now) { if (x.k === L.want.length) return p; for (const m of 'PSOB') { const y = step(L, x, m); if (y && !seen.has(key(y))) { seen.add(key(y)); nx.push([y, p + m]); } } } now = nx; }
  return null;
}

/* ── 자리: 길은 u 하나로 잰다. 길은 여러 층이고, 오른쪽 끝으로 나가면 아래층 왼쪽에서 들어온다 ── */
function layout(L, port, stage) {
  const n = L.line.length, B = L.loop;
  const g = port ? {
    guess: { ys: [214, 612, 850], k: 1, gap: 104, head: 484, cw: 98, ch: 88, bx: 14, by: 636, hill: 300, hk: 1.1, key: [70, 8, 1.24] },
    build: { ys: [180, 514, 732], k: 0.96, gap: 106, head: 466, cw: 106, ch: 80, bx: 50, by: 536, key: [92, 6, 1.12], tray: [948, { T: 0.9, G: 0.58, R: 1 }, 48] },
    yard: { ys: B ? [204, 558, 764] : [176, 530, 738], k: 0.88, gap: 100, head: B ? 486 : 472, cw: 98, ch: 74, bx: 14, by: B ? 582 : 554, hill: 440, tw: 164, key: B ? [114, 2, 1] : [92, 6, 1.12], deck: 122, pad: [B ? 856 : 836, B ? [84, 214, 344, 506] : [130, 290, 470], 44] },
  }[L.kind] : {
    guess: { ys: [322, 606], k: 1.08, gap: 116, head: 548, cw: 113, ch: 98, bx: 552, by: 356, hill: 872, hk: 0.94, key: [18, 384, 1.38], pier: 533 },
    build: { ys: [338, 608], k: 1.06, gap: 110, head: 412, cw: 116, ch: 98, bx: 650, by: 370, key: [18, 12, 1.14], tray: [602, { T: 1, G: 0.7, R: 1.04 }, 58], pier: 624 },
    yard: { ys: [342, 608], k: 0.98, gap: 104, head: B ? 502 : 500, cw: 104, ch: 88, bx: 598, by: 388, hill: 912, tw: 690, key: [18, 10, 1.1], deck: 152, pad: [430, B ? [84, 214, 344, 492] : [120, 256, 420], 43], pier: 570 },
  }[L.kind];
  const wide = port ? 600 : 1200, tall = port ? 960 : 640, z = Math.min(stage.clientWidth / wide, stage.clientHeight / tall) || 1, m = Math.max(90, (stage.clientWidth / z - wide) / 2 + 80), len = wide + 2 * m, mid = port ? 1 : 0, last = g.ys.length - 1;
  Object.assign(g, { port, n, mid, last, m, fh: 72, inK: Math.min(0.8, g.k * 0.86), v: port ? 1.05 : 1.12, pk: port ? { T: 1.12, G: 1, R: 1.12 } : { T: 1.2, G: 1, R: 1.22 } });
  g.U = (f, x) => f * len + x + m;
  g.at = u => { const f = Math.max(0, Math.min(last, Math.floor(u / len))); return { x: u - f * len - m, y: g.ys[f] }; };
  g.start = range(n).map(i => g.U(0, g.head - i * g.gap)); g.end = g.bx + 10 + (n - 0.5) * g.cw; g.fin = range(n).map(j => g.U(last, g.end - j * g.cw));
  if (g.hill) g.hu = g.U(mid, g.hill); if (g.tw) g.tu = g.U(mid, g.tw);
  if (L.slots) g.su = range(L.slots).map(i => g.U(mid, (port ? (L.slots === 2 ? [168, 432] : [100, 300, 500]) : L.slots === 2 ? [676, 960] : [626, 830, 1034])[i]));
  return g;
}

/* ── 자동으로 달리기: 누가 언제 어디에 있는지 시간표를 먼저 다 짠다 ── */
function schedule(L, g, parts) {
  const HEAD = 310, cs = L.line.map((t, i) => ({ t, u: g.start[i], time: i * 70, seg: [], ups: [], lift: [], box: null, loop: null })), hits = [];
  let ord = cs.slice();
  const go = (c, u, min = 0) => { const d = (u - c.u) / g.v, t1 = Math.max(c.time + d, min); c.seg.push([t1 - d, t1, c.u, u]); c.time = t1; c.u = u; return t1; };
  for (const p of parts) {
    let last = -1e9;
    if (p.k === 'T') for (const c of ord) { last = go(c, p.u, last + HEAD); c.ups.push(last); hits.push({ t: last, on: 'morph', p }); }
    if (p.k === 'G') {
      ord.forEach((c, j) => { last = go(c, p.u, last + HEAD); c.box = [last, 0]; ord.slice(0, j).forEach(b => b.lift.push([last - 250, last - 70, 1])); hits.push({ t: last, on: 'lift' }); });
      let out = last + 460; ord = ord.reverse();
      ord.forEach((c, j) => { c.time = c.box[1] = out; ord.slice(j + 1).forEach(b => b.lift.push([out + 110, out + 290, -1])); hits.push({ t: out + 110, on: 'lift' }); out += 350; });
    }
    if (p.k === 'R') {
      const [a, ...rest] = ord, t0 = go(a, p.u); last = t0; for (const c of rest) last = go(c, p.u, last + HEAD);
      const t1 = last + HEAD * 0.9; a.loop = (a.loop || []).concat([[t0, t1, Math.max(1, Math.round((t1 - t0) / 640))]]); a.time = t1; hits.push({ t: t0, on: 'ring' }); ord = [...rest, a];
    }
  }
  ord.forEach((c, j) => { c.slot = j; const d = ((g.fin[j] - c.u) / g.v) * 1.2; c.seg.push([c.time, c.time + d, c.u, g.fin[j], 1]); hits.push({ t: c.time + d, on: 'park', c, j }); });
  hits.sort((a, b) => a.t - b.t);
  return { cs, hits, end: hits[hits.length - 1].t };
}
// 시각 t 에 탈것 c 가 있는 자리와 모습
function pose(g, c, t) {
  let u = c.seg[0][2]; for (const [a, b, x, y, soft] of c.seg) if (t >= a) { const k = Math.min(1, (t - a) / (b - a)); u = x + (y - x) * (soft ? (g.port ? k : 1 - (1 - k) ** 1.7) : k); }
  const p = g.at(u), q = { ...p, r: 0, k: g.k, kind: c.ups.reduce((v, a) => (t >= a ? morph(v) : v), c.t) };
  if (c.box) { const f = c.lift.reduce((v, [a, b, d]) => v + d * Math.max(0, Math.min(1, (t - a) / (b - a))), 0), w = Math.max(0, Math.min(1, (t - c.box[0] + 140) / 140, (c.box[1] + 140 - t) / 140)); q.y -= f * g.fh; q.k += (g.inK - g.k) * w; }
  for (const [a, b, n] of c.loop || []) if (t >= a && t < b) { const k = (t - a) / (b - a), th = k * n * 2 * Math.PI, w = Math.min(1, k * 7, (1 - k) * 7), r = 50 * g.pk.R; q.x += Math.sin(th) * r; q.y = p.y - (76 * g.pk.R - Math.cos(th) * r) * w; q.r = (-th * 180) / Math.PI; q.k = g.k * (1 - 0.34 * w); }
  return q;
}

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), g = layout(L, port, ctx.stage), n = g.n, want = wantOf(L), last = g.last;
    ctx.goal(L.goal);
    const left = ctx.meter({ label: '남은 기회' }), old = ctx.keep.s; let fails = old?.fails || 0; left(L.tries - fails);
    const sky = s('g', {}), back = s('g', {}), road = s('g', {}), front = s('g', { 'pointer-events': 'none' }), top = s('g', {}), fx = s('g', { 'pointer-events': 'none' });
    svg.append(sky, back, road, front, top, fx);

    /* 하늘과 길 */
    const gy = g.ys[last], up0 = g.ys[0];
    sky.append(rect(-1400, 0, 4000, gy, WALL));
    const range1 = (y, h, c) => poly(`-900,${y} -900,${y - h * 0.4} -640,${y - h} -430,${y - h * 0.45} -200,${y - h * 1.1} 40,${y - h * 0.4} 250,${y - h * 0.95} 470,${y - h * 0.34} 700,${y - h * 0.8} 900,${y - h * 0.28} 1080,${y - h * 0.86} 1300,${y - h * 0.34} 1560,${y - h} 1900,${y - h * 0.4} 2200,${y}`, c);
    if (!port) sky.append(range1(up0, 120, C.peach), range1(gy, 110, C.peach), ...({ guess: [circ(150, 78, 40, C.white), cloud(400, 92, 1), cloud(1120, 70, 0.7)], build: [circ(560, 62, 34, C.white), cloud(720, 74, 0.8)], yard: [circ(1092, 82, 38, C.white), cloud(500, 76, 0.6)] }[L.kind]));
    else sky.append(cloud(L.kind === 'guess' ? 74 : 40, up0 + 96, 0.7), cloud(560, up0 + 60, 0.5));
    for (const y of g.ys.slice(0, last)) sky.append(...(port ? [] : [-560, g.pier, 1500].map(x => rect(x, y + 20, 20, gy - y, D.yel))), rect(-1400, y, 4000, 14, C.ink), rect(-1400, y + 14, 4000, 7, D.yel));
    sky.append(rect(-1400, gy, 4000, H - gy + 4, C.ink), rect(-1400, gy, 4000, port ? 36 : 34, D.ink), ...range(24).map(i => rect(-1000 + i * 134, gy + 15, 62, 6, C.grey)));
    const key = s('g', { transform: `translate(${g.key[0]} ${g.key[1]}) scale(${g.key[2]})` }, rect(0, 0, 372, 64, C.white), rect(0, 58, 372, 6, D.white), ...[0, 1, 2, 3, 3].map((t, i) => s('g', { transform: `translate(${38 + i * 74} 50) scale(.5)` }, ride(t))), ...range(4).map(i => poly(`${68 + i * 74},24 ${79 + i * 74},32 ${68 + i * 74},40`, C.red)));
    if (!port && L.kind === 'guess') sky.append(rect(70, g.key[1] + 60, 12, gy - g.key[1] - 60, D.yel), rect(460, g.key[1] + 60, 12, gy - g.key[1] - 60, D.yel));
    sky.append(key);
    if (!L.loop) sky.append(s('g', { transform: `translate(${g.head + 58 * g.k} ${up0 - 40})` }, lead()));

    /* 전광판 */
    const bd = board(n, g.cw, g.ch), cellOf = j => bd.cells[n - 1 - j], ck = (g.cw - 18) / 112;
    put(Object.assign(bd.el, { p: { x: g.bx, y: g.by, r: 0, k: 1 } })); top.append(bd.el);
    if (!port) back.append(rect(g.bx + 8, g.by - 20, 10, 24, D.ink), rect(g.bx + bd.w - 18, g.by - 20, 10, 24, D.ink));
    const draw = (j, t) => cellOf(j).art.replaceChildren(t == null ? txt(g.cw / 2, g.ch / 2 + 19, '?', { size: 52, color: C.grey }) : s('g', { transform: `translate(${g.cw / 2} ${g.ch / 2 + 41 * ck}) scale(${ck})` }, ride(t)));
    const mark = (j, ok) => { const c = cellOf(j); c.bg.setAttribute('fill', ok == null ? C.white : ok ? C.lime : C.pink); c.mark.replaceChildren(...(ok == null ? [] : [ok ? tick(g.cw - 16, 14, 0.76) : cross(g.cw - 16, 14, 0.76)])); };
    const shakeCell = async j => { const c = cellOf(j); for (const d of [7, -7, 5, 0]) await ctx.tween(45, k => c.el.setAttribute('transform', `translate(${c.x + d * k} ${c.y})`)); c.el.setAttribute('transform', `translate(${c.x} ${c.y})`); };
    want.forEach((t, j) => draw(j, L.kind === 'guess' ? null : t));

    /* 탈것 */
    const show = (c, t) => { if (c.shown !== t) { c.shown = t; c.in.replaceChildren(ride(t)); } };
    const cars = L.line.map((t, i) => { const c = { i, t, shown: -1, in: s('g', {}), hop: 0 }; c.el = obj({ ...g.at(g.start[i]), k: g.k }, rect(-56, -92, 112, 96, 'transparent'), c.in); show(c, t); return c; });
    [...cars].reverse().forEach(c => road.append(c.el));
    ctx.loop((dt, t) => { for (const c of cars) if (!c.gone) c.in.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t / 130 + c.i * 1.3)) * 1.6 - (c.el.classList.contains('picked') ? 14 : c.hop ? Math.max(0, Math.sin(t / 190)) * 9 : 0)).toFixed(2)}) scale(${c.flip || 1} 1)`); });

    /* 반짝임과 소리 */
    const pop = async (x, y, r, col = C.yel) => { const b = obj({ x, y, k: 0.2, r: -20 }, burst(r, col)); fx.append(b); await ctx.move(b, { k: 1, r: 10 }, 150); await ctx.move(b, { k: 0, r: 40 }, 170, ease.in); b.remove(); };
    const dust = (x, y) => [-1, 1].forEach(async d => { const p = obj({ x: x + d * 40, y: y - 8, k: 0.3 }, puff()); fx.append(p); await ctx.move(p, { x: x + d * 86, y: y - 20, k: 0.9 }, 200); await ctx.move(p, { k: 0 }, 140, ease.in); p.remove(); });
    const bump = async (els) => { await Promise.all(els.map(e => ctx.move(e, { k: e.k1 * 1.07 }, 80))); await Promise.all(els.map(e => ctx.move(e, { k: e.k1 }, 150, ease.back))); };
    const ding = i => tone({ f: 523 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12), t: 0.16, g: 0.2 }), horn = () => { tone({ f: 330, t: 0.16, type: 'square', g: 0.07 }); tone({ f: 262, t: 0.26, type: 'square', g: 0.07, at: 0.18 }); }, vroom = () => { tone({ f: 90, to: 190, t: 0.34, type: 'sawtooth', g: 0.06 }); noise({ t: 0.2, g: 0.05, f: 500 }); };
    const change = t => { tone({ f: 330 * 2 ** (t / 4), to: 660 * 2 ** (t / 4), t: 0.13, g: 0.16 }); };

    const K = { svg, W, H, g, n, want, sky, back, road, front, top, fx, draw, mark, shakeCell, cellOf, cars, show, pop, dust, bump, ding, horn, vroom, change, bd, gy, old, get fails() { return fails; }, fail: () => { left(L.tries - ++fails); return L.tries - fails; },
      // 화면을 돌리면 단계가 다시 열린다. 하던 것을 남기고, 끝난 판은 비운다.
      store: snap => ctx.onEnd(() => { ctx.keep.s = ctx.over ? null : { fails, ...snap() }; }) };
    (L.kind === 'yard' ? yard : drive)(ctx, L, K);
  },
};

/* ── 1~3단계: 한꺼번에 달린다 ── */
function drive(ctx, L, K) {
  const { svg, W, g, n, want, back, road, front, top, sky, draw, cars, show, old } = K, guess = L.kind === 'guess', marks = [], mark = (j, ok) => { marks[j] = ok; K.mark(j, ok); };
  let busy = false, going = false, seen = null, go, dnd; const said = Array(n).fill(null), slots = [], parts = [];

  if (guess) {
    const p = g.at(g.hu), a = obj({ ...p, k: g.hk }, hill.big.back()), b = obj({ ...p, k: g.hk }, hill.big.front()); a.k1 = b.k1 = g.hk; back.append(a); front.append(b);
    slots.push({ u: g.hu, part: { k: 'T', pair: [a, b] } });
    want.forEach((_, j) => { const c = K.cellOf(j), name = () => c.el.setAttribute('aria-label', `앞에서 ${j + 1}번째 칸, ${said[j] == null ? '비어 있음' : KIND[said[j]]}`); if (old?.said[j] != null) draw(j, (said[j] = old.said[j])); press(c.el, async () => { if (busy || ctx.over) return; said[j] = said[j] == null ? 0 : (said[j] + 1) % 4; draw(j, said[j]); mark(j); name(); K.change(said[j]); go.disabled = said.includes(null); const q = c.art; await ctx.tween(200, k => q.setAttribute('transform', `translate(${(g.cw / 2) * (1 - k)} ${(g.ch / 2) * (1 - k)}) scale(${k})`), ease.back); }, ''); name(); });
  } else {
    /* 빈자리와 놓을 것들: 같은 것끼리 겹쳐 세워 둔다 */
    const [ty, kt, dup] = g.tray, size = { T: [78, 196], G: [70, 310], R: [76, 154] }, names = { T: '변신 터널', G: '주차 타워', R: '회전길' }, kinds = [...new Set(L.tray)], many = k => [...L.tray].filter(x => x === k).length;
    const wide = k => size[k][0] * 2 * kt[k] + (k === 'G' ? 52 * kt[k] : 0) + (many(k) - 1) * dup, area = g.port ? 600 : 620, space = (area - kinds.reduce((a, k) => a + wide(k), 0)) / (kinds.length + 1), left0 = {}; kinds.reduce((x, k) => { left0[k] = x + size[k][0] * kt[k]; return x + wide(k) + space; }, space);
    g.su.forEach((u, i) => { const p = g.at(u), w = g.port ? 176 : 196, b = s('g', { transform: `translate(${p.x} ${p.y})` }, barrier(w - 54)), el = s('g', {}, rect(p.x - w / 2, p.y - 280, w, 290, 'transparent'), b); top.append(el); slots.push({ i, u, p, el, b, hit: [p.x - w / 2, p.y - 320, w, 370], label: `빈자리 ${i + 1}`, part: null }); });
    const tray = { el: rect(0, 0, 0, 0, 'none'), hit: g.port ? [-200, ty - 190, W + 400, 260] : [-300, ty - 236, 940, 300], tray: true }; svg.prepend(tray.el);
    const body = { T: () => [hill.small.back(), hill.small.front()], G: () => [tower.back(g.fh), tower.front(g.fh)], R: () => [ring()] }, seen = {};
    [...L.tray].forEach((k, i) => { const d = (seen[k] = (seen[k] ?? -1) + 1), home = { x: left0[k] + d * dup, y: ty, k: kt[k] }, [hw, hh] = size[k]; const it = { k, i, home, pk: g.pk[k], label: names[k], in: s('g', {}, ...body[k]()), at: null }; it.el = obj(home, rect(-hw, -hh, hw * 2, hh, 'transparent'), it.in); parts.push(it); top.append(it.el); });
    const lay = async it => { if (it.at) { it.at.b.setAttribute('visibility', 'hidden'); sfx.pick(); await ctx.move(it.el, { x: it.at.p.x, y: it.at.p.y - 26, k: it.pk }, 170); await ctx.move(it.el, { y: it.at.p.y }, 90, ease.in); sfx.drop(); K.dust(it.at.p.x, it.at.p.y); } else { sfx.slide(); await ctx.move(it.el, it.home, 260); } };
    const off = it => { if (it.at) { it.at.part = null; it.at.b.removeAttribute('visibility'); it.at = null; } };
    const ready = () => { go.disabled = busy || slots.some(q => !q.part); };
    const drop = (it, q) => { const from = it.at; if (!q || q === from) { lay(it); return; } clear(); off(it); if (!q.tray) { const old = q.part; if (old) { off(old); if (from) { old.at = from; from.part = old; } lay(old); } it.at = q; q.part = it; } lay(it); ready(); };
    dnd = ctx.dnd(svg, { items: parts, slots: [...slots, tray], can: (it, q) => (q.tray ? !!it.at : q.part !== it), drop, locked: () => busy || ctx.over, lift: it => ctx.move(it.el, { k: it.at ? it.pk : Math.max(0.8, it.home.k) }, 140), tap: it => (it.at ? tray : slots.find(q => !q.part)) });
    old?.at.forEach((a, i) => { if (a == null) return; const it = parts[i], q = slots[a]; it.at = q; q.part = it; q.b.setAttribute('visibility', 'hidden'); put(it.el, { x: q.p.x, y: q.p.y, k: it.pk }); });
  }

  /* 처음에는 만질 것이 차례로 들썩이고, 하나를 집으면 놓을 수 있는 가림대가 들썩인다 */
  const wave = (t, i) => Math.max(0, Math.sin(t / 380 - i * 1.1)) ** 6;
  ctx.loop((dt, t) => {
    if (guess) { const on = !busy && !ctx.over && said.every(v => v == null); said.forEach((v, j) => { if (v == null) K.cellOf(j).art.setAttribute('transform', `translate(0 ${on ? (-wave(t, n - 1 - j) * 10).toFixed(1) : 0})`); }); return; }
    const on = !busy && !ctx.over && !K.fails && !dnd.picked && !slots.some(q => q.part); parts.forEach(it => it.in.setAttribute('transform', `translate(0 ${on ? (-wave(t, it.i) * 20).toFixed(1) : 0})`));
    slots.forEach(q => { const c = q.el.classList, up = busy ? 0 : c.contains('slot-hot') ? 26 : c.contains('slot-on') ? Math.abs(Math.sin(t / 170)) * 11 : 0; q.b.setAttribute('transform', `translate(${q.p.x} ${(q.p.y - up).toFixed(1)})`); });
  });

  /* 지난번에 나온 줄: 다시 해 볼 때 보라고 전광판 아래 남긴다 */
  const past = s('g', {}); top.append(past);
  const clear = () => { want.forEach((_, j) => mark(j)); };
  const showPast = () => past.replaceChildren(rect(g.bx, g.by + K.bd.h, K.bd.w, 56, D.ink), ...seen.map((t, j) => { const c = K.cellOf(j), x = g.bx + c.x + g.cw / 2; return [s('g', { transform: `translate(${x - 14} ${g.by + K.bd.h + 48}) scale(.5)` }, rect(-58, -90, 116, 96, C.peach), ride(t)), (t === want[j] ? tick : cross)(x + g.cw / 2 - 20, g.by + K.bd.h + 26, 0.8)]; }).flat());

  const draws = (sc, t) => sc.cs.forEach((c, i) => { const p = pose(g, c, t); show(cars[i], p.kind); put(cars[i].el, { x: p.x, y: p.y, r: p.r, k: p.k }); });
  async function run() {
    if (busy) return; busy = going = true; go.disabled = true; clear(); past.replaceChildren(); seen = null;
    const used = slots.filter(q => q.part).map(q => ({ k: q.part.k, u: q.u, pair: q.part.pair, el: q.part.el })), sc = schedule(L, g, used), over = []; if (!guess) parts.forEach(it => back.append(it.el));
    for (const p of used) if (!p.pair) { const at = g.at(p.u), f = p.k === 'T' ? hill.small.front() : p.k === 'G' ? tower.front(g.fh) : null, o = f && obj({ ...at, k: g.pk[p.k] }, f); p.el.k1 = g.pk[p.k]; if (o) { o.k1 = p.el.k1; front.append(o); over.push(o); } p.pair = o ? [p.el, o] : [p.el]; }
    K.vroom();
    let h = 0, good = 0;
    const fire = e => {
      if (e.on === 'morph') { K.bump(e.p.pair); const p = g.at(e.p.u); K.pop(p.x, p.y - (guess ? 170 * g.hk : 100 * g.pk.T), guess ? 56 : 44); K.change(h % 4); }
      if (e.on === 'lift') tone({ f: 180, to: 240, t: 0.09, type: 'square', g: 0.05 });
      if (e.on === 'ring') tone({ f: 300, to: 900, t: 0.5, g: 0.1 });
      if (e.on === 'park') { const t = after([e.c.t], used.map(p => (p.k === 'T' ? 'T' : '')).join(''))[0], ok = t === (guess ? said : want)[e.j]; if (ok) { good++; K.ding(e.j); } else { sfx.no(); K.shakeCell(e.j); } mark(e.j, ok); }
    };
    await ctx.tween(sc.end + 40, k => { const t = k * (sc.end + 40); draws(sc, t); while (h < sc.hits.length && sc.hits[h].t <= t) fire(sc.hits[h++]); }, ease.line);
    await ctx.wait(good === n ? 260 : 700);
    if (good === n) {
      cars.forEach((c, i) => { const y = c.el.p.y; ctx.move(c.el, { y: y - 26 }, 130).then(() => ctx.move(c.el, { y }, 170, ease.in)); }); K.horn(); await ctx.wait(420);
      const used1 = K.fails, best = L.stars;
      return ctx.win({ stars: used1 < best[0] ? 3 : used1 < best[1] ? 2 : 1, say: guess ? '줄 선 차례는 그대로이고 모습만 한 번씩 바뀌었습니다.' : `${times(used1 + 1)} 만에 전광판과 똑같은 줄을 만들었습니다.` });
    }
    going = false; if (!guess) seen = after(L.line, used.map(p => p.k).join('')); const rest = K.fail();
    if (!rest) return ctx.lose({ say: guess ? '터널에서 나온 줄은 전광판과 달랐습니다.' : '전광판과 다른 줄이 나왔습니다.' });
    noise({ t: 0.5, g: 0.06, f: 900 });
    await ctx.tween(900, k => draws(sc, (sc.end + 40) * (1 - k)), ease.inout);
    over.forEach(o => o.remove()); parts.forEach(it => top.append(it.el));
    if (!guess) { clear(); showPast(); }
    busy = false; go.disabled = false;
  }

  [go] = ctx.actions([{ label: '출발', main: true, icon: 'go', on: run }]); go.disabled = guess ? said.includes(null) : slots.some(q => !q.part);
  ctx.hint(() => (guess ? '맨 앞에 있는 트럭이 맨 먼저 나옵니다. 맨 오른쪽 칸부터 맞춰 보세요.' : L.slots === 2 ? '주차 타워에서는 맨 나중에 들어간 차가 맨 먼저 나옵니다.' : '같은 것을 놓아도 차례를 바꾸면 다른 줄이 나옵니다. 회전길과 주차 타워의 차례를 바꿔 보세요.'));
  if (old) { if (guess) old.marks.forEach((ok, j) => mark(j, ok)); seen = old.seen; if (seen) showPast(); if (old.going) run(); }
  K.store(() => ({ going, seen, marks: [...marks], said: [...said], at: parts.map(it => (it.at ? it.at.i : null)) }));
  ctx.stage.__t = { kind: L.kind, cars, slots, parts, said, get busy() { return busy; } };
}

/* ── 4~5단계: 한 대씩 직접 보낸다 ── */
function yard(ctx, L, K) {
  const { svg, W, g, n, want, back, road, front, top, mark, cars, show, old } = K, tp = g.at(g.tu), hp = g.at(g.hu), up = 22;
  const count = ctx.meter({ label: '움직인 횟수' }); count(0);
  let st = { q: cars.slice(), t: [], o: [] }, busy = false, wrong = null; const hist = [];
  // 줄을 바꾸고 적어 둔다. m 은 step 과 같은 글자
  const go = m => { const { q, t, o } = st, c = m === 'O' ? t[t.length - 1] : q[0]; hist.push({ m, c, st }); st = m === 'S' ? { q: q.slice(1), t: [...t, c], o } : m === 'B' ? { q: [...q.slice(1), c], t, o } : m === 'O' ? { q, t: t.slice(0, -1), o: [...o, c] } : { q: q.slice(1), t, o: [...o, c] }; count(hist.length); };
  const lost = () => ctx.lose({ say: `이 칸에는 ${josa(KIND[want[st.o.length]], '이/가')} 와야 합니다.` });

  /* 건물 */
  const tb = obj({ x: tp.x, y: tp.y - up, k: 1 }, tower.back(g.fh)), tf = obj({ x: tp.x, y: tp.y - up, k: 1 }, tower.front(g.fh)), hb = obj({ ...hp, k: g.pk.T }, hill.small.back()), hf = obj({ ...hp, k: g.pk.T }, hill.small.front()); [tb, tf, hb, hf].forEach(e => (e.k1 = e.p.k));
  back.append(rect(tp.x - 78, tp.y - up, 156, up, D.grey), rect(tp.x - 78, tp.y - up, 156, 6, C.grey)); front.append(tf, hf);
  const s0 = g.at(g.start[0]), sn = g.at(g.start[n - 1]); if (L.loop) back.append(bridge(s0.x + 30, sn.x, s0.y, g.deck));
  back.append(tb, hb);

  /* 다음에 나가야 할 칸 */
  const next = obj({ x: 0, y: g.by - 6 }, poly('-15,-20 15,-20 0,0', C.red)); top.append(next);
  const paintNext = () => { const k = st.o.length; if (k >= n) return next.setAttribute('visibility', 'hidden'); next.removeAttribute('visibility'); ctx.move(next, { x: g.bx + K.cellOf(k).x + g.cw / 2 }, 180); };
  ctx.loop((dt, t) => { next.firstChild.setAttribute('transform', `translate(0 ${(Math.sin(t / 170) * 4).toFixed(1)})`); });

  /* 탈것이 있어야 할 자리 */
  const spot = c => { let i = st.q.indexOf(c); if (i >= 0) return { ...g.at(g.start[i]), r: 0, k: g.k }; i = st.t.indexOf(c); if (i >= 0) return { x: tp.x, y: tp.y - up - (st.t.length - 1 - i) * g.fh, r: 0, k: g.inK }; return { ...g.at(g.fin[st.o.indexOf(c)]), r: 0, k: g.k }; };
  const settle = (ms = 220) => cars.forEach(c => { if (!c.away) { ctx.move(c.el, spot(c), ms); show(c, st.o.includes(c) ? morph(c.t) : c.t); } });
  const mv = (c, u) => { const p = g.at(u); put(c.el, { x: p.x, y: p.y, r: 0, k: g.k }); show(c, u >= g.hu ? morph(c.t) : c.t); };
  // 길을 따라 u0 에서 u1 까지. 산속을 지날 때 모습이 바뀐다.
  function travel(c, u0, u1, back1) {
    const tok = (c.tok = (c.tok || 0) + 1), ms = Math.abs(u1 - u0) / (g.v * (back1 ? 1.9 : 1.15)); let in1 = u0 >= g.hu; c.away = true; c.el.run = (c.el.run || 0) + 1;
    return ctx.tween(ms, k => { if (c.tok !== tok) return; const u = u0 + (u1 - u0) * k; mv(c, u); if (u >= g.hu !== in1) { in1 = !in1; K.bump([hb, hf]); K.pop(hp.x, hp.y - 100 * g.pk.T, 44); K.change(c.shown); } }, g.port ? ease.line : k => (back1 ? k : 1 - (1 - k) ** 1.5)).then(() => { if (c.tok === tok) c.away = false; return c.tok === tok; });
  }
  // 고가 도로 위의 자리 k 0~1
  function fly(c, k) {
    const x0 = s0.x, x1 = sn.x, y = s0.y, h = g.deck, P = [[x0, y, 0], [x0 + 74, y - 44, -80], [x0 + 74, y - h + 34, -90], [x0 + 40, y - h - 10, -180], [x1 + 6, y - h - 10, -180], [x1 - 28, y - h + 34, -270], [x1 - 28, y - 44, -270], [x1, y, -360]], T = [0, 0.13, 0.24, 0.36, 0.72, 0.8, 0.9, 1];
    let i = 0; while (i < 6 && k > T[i + 1]) i++; const w = (k - T[i]) / (T[i + 1] - T[i]), a = P[i], b = P[i + 1], r = a[2] + (b[2] - a[2]) * w, on = r < -90 && r > -270; c.flip = on ? -1 : 1;
    put(c.el, { x: a[0] + (b[0] - a[0]) * w, y: a[1] + (b[1] - a[1]) * w, r: on ? r + 180 : r <= -270 ? r + 360 : r, k: g.k * (1 - 0.2 * Math.sin(Math.PI * k)) });
  }

  async function act(m, from) {
    if (busy || ctx.over) return; const { q, t, o } = st, c = m === 'O' ? t[t.length - 1] : q[0];
    if (!c || (m === 'S' && t.length >= FLOORS) || (m === 'B' && q.length < 2)) { sfx.no(); if (m === 'S') K.bump([tb, tf]); settle(); return; }
    busy = true; dnd.clear(); road.append(c.el); refresh();
    if (m === 'S') {
      go(m); K.vroom();
      c.away = true; if (!from && g.port) { const u0 = g.start[0]; await ctx.tween(330, k => mv(c, u0 + (g.tu - 120 - u0) * k), ease.line); } settle(240); tone({ f: 180, to: 240, t: 0.12, type: 'square', g: 0.05 });
      if (!from && !g.port) await ctx.move(c.el, { x: tp.x - 40, y: tp.y - 4 }, 130, ease.line); await ctx.move(c.el, { x: tp.x, y: tp.y - up, k: g.inK, r: 0 }, 150); c.away = false; sfx.drop(); K.bump([tb, tf]); settle(80);
    } else if (m === 'B') {
      go(m); K.vroom(); tone({ f: 260, to: 620, t: 0.5, g: 0.08 });
      c.away = true; ctx.wait(220).then(() => settle(300)); await ctx.tween(760, k => fly(c, k), ease.inout); c.flip = 1; c.away = false; settle(60);
    } else {
      const k = o.length, ok = morph(c.t) === want[k], u0 = m === 'O' ? g.tu : g.start[0]; K.vroom();
      if (ok) go(m); else wrong = m;
      c.away = true; let u = u0;
      if (from) { u = g.hu - 130; await ctx.move(c.el, { ...g.at(u), k: g.k }, 130); } else if (m === 'O') await ctx.move(c.el, { x: tp.x + 34, y: tp.y, k: g.k }, 110), u = g.tu + 34;
      const trip = travel(c, u, g.fin[k]); if (ok) { settle(260); paintNext(); trip.then(live => live && arrive(k)); await ctx.wait(240); } else {
        await trip; mark(k, false); K.shakeCell(k); K.horn(); const rest = K.fail(); wrong = null; await ctx.wait(640);
        if (!rest) return lost();
        await travel(c, g.fin[k], u0, true); mark(k); settle(160);
      }
    }
    busy = false; refresh();
  }
  function arrive(k) { mark(k, true); K.ding(k); if (k === n - 1) finish(); }
  async function finish() {
    if (ctx.over || st.o.length < n) return; busy = true; const m = hist.length;
    st.o.forEach(c => ctx.move(c.el, { y: c.el.p.y - 26 }, 130).then(() => ctx.move(c.el, { y: c.el.p.y + 26 }, 170, ease.in))); K.horn(); await ctx.wait(420);
    ctx.win({ stars: m <= L.best ? 3 : m === L.best + 1 ? 2 : 1, say: m <= L.best ? (L.loop ? '주차 타워만으로는 만들 수 없는 차례를 완성했습니다.' : `${times(m)} 움직였습니다. 이보다 적게는 안 됩니다.`) : `${times(m)} 움직였습니다. ${times(L.best)} 만에도 됩니다.` });
  }
  async function undo() {
    if (busy || !hist.length) return; busy = true; dnd.clear(); const h = hist.pop(), { c } = h, u1 = st.o.includes(c) ? null : 0; const k = st.o.indexOf(c); st = h.st; count(hist.length); mark(k < 0 ? 0 : k, st.o.length > (k < 0 ? 0 : k) ? true : null); sfx.slide(); paintNext();
    if (u1 === null) { const u0 = h.m === 'O' ? g.tu : g.start[0]; settle(240); c.away = true; const p = c.el.p, f = g.port ? Math.max(0, g.ys.findIndex(y => Math.abs(y - p.y) < 40)) : 0; await travel(c, g.U(f, p.x), u0, true); settle(120); } else if (h.m === 'B') { c.away = true; settle(280); await ctx.tween(420, k => fly(c, 1 - k), ease.inout); c.flip = 1; c.away = false; settle(60); } else { settle(260); await ctx.wait(240); }
    busy = false; refresh();
  }

  /* 누르는 곳: 표지판, 건물, 탈것 */
  const [py, px, pr] = g.pad, kinds = L.loop ? ['B', 'S', 'P', 'O'] : ['S', 'P', 'O'], art = { B: 'back', S: 'in', P: 'go', O: 'go' }, word = { B: '맨 뒤로', S: '타워로', P: '터널로', O: '나오기' }, say = { B: '맨 앞 차를 줄 맨 뒤로', S: '맨 앞 차를 주차 타워로', P: '맨 앞 차를 터널로', O: '타워 1층 차를 터널로' }, pads = {};
  const gap = (px[1] - px[0]) / 2; if (!g.port) top.append(...[px[0] - 40, px[kinds.length - 2] + 30, px[kinds.length - 1] - 46, px[kinds.length - 1] + 36].map(x => rect(x, g.ys[0] + 20, 10, py - pr - 32 - g.ys[0] + 24, D.ink)));
  top.append(rect(px[0] - gap, py - pr - 12, px[kinds.length - 2] - px[0] + gap * 2, pr * 2 + 64, D.sky), rect(px[kinds.length - 1] - gap, py - pr - 12, gap * 2, pr * 2 + 64, D.sky));
  kinds.forEach((m, i) => { const e = s('g', { transform: `translate(${px[i]} ${py})` }, rect(-gap + 4, -pr - 8, gap * 2 - 8, pr * 2 + 56, 'transparent'), sign(art[m], pr), rect(-gap + 9, pr + 8, gap * 2 - 18, 36, C.white), txt(0, pr + 36, word[m], { size: 28 })); press(e, () => act(m), say[m]); e.arrow = e.querySelector('.arrow'); top.append(e); pads[m] = e; });
  const items = cars.map(c => ({ c, el: c.el, label: KIND[c.t] })), zone = (id, x, y, w, h, label) => ({ id, hit: [x, y, w, h], el: rect(x, y, w, h, 'transparent'), label });
  const zs = [zone('S', tp.x - 74, tp.y - up - g.fh * 4 - 18, 160, g.fh * 4 + 50, '주차 타워'), zone('P', hp.x - 96, hp.y - 236, 192, 250, '변신 터널')]; if (L.loop) zs.push(zone('B', sn.x - 40, s0.y - g.deck - 50, s0.x - sn.x + 80, 74, '고가 도로'));
  zs.forEach(z => { back.append(z.el); z.el.style.cursor = 'pointer'; z.el.addEventListener('click', () => { if (dnd.picked || busy || Date.now() - acted < 60) return; act(z.id === 'P' && !st.q.length ? 'O' : z.id); }); });
  let acted = 0;
  /* 차를 집으면 갈 수 있는 곳이 보인다: 타워의 빈 층은 노랗게, 산과 고가 도로 앞에는 화살표 */
  const free = rect(tp.x - 54, 0, 108, 0, C.yel), floors = s('g', { visibility: 'hidden', 'pointer-events': 'none' }, free, ...[1, 2, 3].map(i => rect(tp.x - 54, tp.y - up - g.fh * i - 3, 108, 6, D.yel))); back.append(floors);
  const aim = { S: obj({ x: tp.x, y: 0, r: -90, k: 0.9 }, arrow(C.red)), P: obj({ x: hp.x - 78 * g.pk.T - 25, y: hp.y - 48, k: 0.8 }, arrow(C.red)) }; if (L.loop) aim.B = obj({ x: (s0.x + sn.x) / 2, y: s0.y - g.deck + 33, r: 180, k: 0.66 }, arrow(C.red)); for (const m in aim) { aim[m].at0 = { ...aim[m].p }; K.fx.append(aim[m]); }
  const may = (c, m) => (isTop(c) ? m === 'P' : isHead(c) && (m === 'S' ? st.t.length < FLOORS : m === 'P' || st.q.length > 1)), GO = { B: [-1, 0], S: [0, -1], P: [1, 0], O: [1, 0] };
  ctx.loop((dt, t) => {
    const it = !busy && !ctx.over && dnd.picked, w = Math.sin(t / 130) * 5;
    for (const z of zs) { const on = !!it && may(it.c, z.id), e = aim[z.id], h = z.el.classList.contains('slot-hot') ? 1.35 : 1, a = e.at0; e.setAttribute('visibility', on ? 'visible' : 'hidden'); if (!on) continue; const y = z.id === 'S' ? tp.y - up - g.fh * (FLOORS + st.t.length) / 2 : a.y; put(e, { x: a.x + GO[z.id][0] * w, y: y + GO[z.id][1] * w, k: a.k * h }); }
    const s1 = !!it && may(it.c, 'S'), h1 = g.fh * (FLOORS - st.t.length); floors.setAttribute('visibility', s1 ? 'visible' : 'hidden'); if (s1) { free.setAttribute('y', tp.y - up - g.fh * FLOORS); free.setAttribute('height', h1); }
    kinds.forEach((m, i) => { const n1 = !hist.length && !it && !busy && pads[m].getAttribute('aria-disabled') !== 'true' ? Math.max(0, Math.sin(t / 300 - i * 1.2)) ** 3 * 8 : 0; pads[m].arrow.setAttribute('transform', `translate(${(GO[m][0] * n1).toFixed(1)} ${(GO[m][1] * n1).toFixed(1)}) scale(${pr / 42})`); });
  });
  const isTop = c => c === st.t[st.t.length - 1], isHead = c => c === st.q[0];
  const dnd = ctx.dnd(svg, { items, slots: zs, locked: it => ctx.over || busy || !(isTop(it.c) || isHead(it.c)), can: (it, z) => (isTop(it.c) ? z.id === 'P' : isHead(it.c)), tap: it => (isTop(it.c) ? zs[1] : undefined),
    drop: (it, z) => { acted = Date.now(); const far = Math.hypot(it.el.p.x - spot(it.c).x, it.el.p.y - spot(it.c).y) > 30; if (!z) { sfx.drop(); settle(); return; } act(z.id === 'P' && isTop(it.c) ? 'O' : z.id, far); } });
  const [un] = ctx.actions([{ label: '되돌리기', icon: 'undo', on: undo }]);
  function refresh() { const on = { S: st.q.length && st.t.length < FLOORS, P: st.q.length, O: st.t.length, B: st.q.length > 1 }; for (const m of kinds) { pads[m].setAttribute('opacity', on[m] ? 1 : 0.4); pads[m].setAttribute('aria-disabled', on[m] ? 'false' : 'true'); } un.disabled = !hist.length || busy; cars.forEach(c => { const m = !busy && (isTop(c) || isHead(c)); c.hop = !busy && isHead(c); c.el.classList.toggle('grab', m); c.el.setAttribute('tabindex', m ? 0 : -1); }); }
  if (old) { for (const m of old.moves) go(m); cars.forEach(c => { put(c.el, spot(c)); show(c, st.o.includes(c) ? morph(c.t) : c.t); }); st.o.forEach((_, k) => mark(k, true)); }
  paintNext(); refresh(); K.store(() => ({ moves: hist.map(h => h.m).join(''), wrong }));
  if (K.fails >= L.tries) lost(); else if (st.o.length === n) finish(); else if (old?.wrong) act(old.wrong);
  ctx.hint(() => { const now = { q: st.q.map(c => c.t), t: st.t.map(c => c.t), k: st.o.length }; if (!solve(L, now)) return '이대로는 전광판 차례를 맞출 수 없습니다. 되돌려 보세요.'; return L.loop ? '주차 타워만으로는 만들 수 없는 차례입니다. 한 대는 맨 뒤로 보내야 합니다.' : '맞는 차가 맨 앞에 있어도 타워에 넣어 두는 편이 나을 때가 있습니다.'; });
  ctx.stage.__t = { kind: 'yard', cars, act, get st() { return { q: st.q.map(c => c.t), t: st.t.map(c => c.t), k: st.o.length }; }, get busy() { return busy; }, get head() { return st.q[0]; }, get top() { return st.t[st.t.length - 1]; }, pads, zs, hist };
}
