// 비빔밥: 재료를 냄비·도마·싱크대·프라이팬에 나누어 올려 손님이 떠나기 전에 완성한다.
import { C, D, s, obj, put, poly, rect, circ, txt, press, tone, noise, range, sum, sfx, ease } from '../js/core.js';
import { FOOD, TOOLS, SEAT, food, tool, knife, stream, steam, icon, bowl, guest, badge, spoon, pots, pie } from './bibim.art.js';

// 재료마다 거칠 도구와 분. P 냄비, K 도마, S 싱크대, F 프라이팬. who 는 T 호랑이, R 토끼의 재료.
export const levels = [
  { items: 'green:P10K5 carrot:K5F10 egg:F5', limits: [25], best: 15, goal: '재료를 알맞은 도구에 올리고 요리를 시작하세요. 호랑이는 25분까지 기다립니다.' },
  { items: 'green:P10K5 lettuce:S5K5 fern:S10P10 egg:F5 carrot:K5F10', limits: [30], best: 20, goal: '네 도구를 모두 함께 써서 30분 안에 비빔밥을 완성하세요.' },
  { items: 'carrot:K15F5 zuc:K15F15 mush:K5F15 green:P10K5 egg:F5', limits: [50], best: 40, goal: '도마를 쓸 재료가 많습니다. 어떤 것부터 썰지 차례를 잘 정하세요.' },
  { items: 'sprout:P15 green:P15K5 radish:K5P15 carrot:K10F10 mush:K10F15', pick: 'PKF', limits: [40], best: 35, extra: 'P', goal: '도구를 하나 더 빌릴 수 있습니다. 하나를 골라 40분 안에 완성하세요.' },
  { items: 'sprout:S10P10 fern:S15P15 carrot:K5F15 zuc:K5F10 radish:K5P10 green:P5K5', who: 'RTTRRT', limits: [30, 50], best: 40, goal: '손님이 둘입니다. 호랑이는 30분, 토끼는 50분까지 기다립니다.' },
];

/* ── 셈 ── */
export const parse = t => t.split(' ').map(x => { const [id, r] = x.split(':'); return { id, steps: r.match(/[PKSF]\d+/g).map(a => [a[0], +a.slice(1)]) }; });
export const toolsOf = (L, extra) => (L.pick ? ['P', 'K', 'F', extra] : ['P', 'K', 'S', 'F']);
export const ownerOf = (L, i) => (L.who ? 'TR'.indexOf(L.who[i]) : 0);
// 가장 빠른 차례. 쉬는 도구는 줄에 있는 것 하나를 바로 시작한다. { end 걸린 시간, ways 가짓수, seq [시각, 도구, 재료] }
export function solve(L, extra = L.extra) {
  const jobs = parse(L.items), T = toolsOf(L, extra).filter(Boolean), due = jobs.map((_, i) => L.limits[ownerOf(L, i)]), memo = new Map();
  const go = (t, at, busy, tb) => {
    const key = [t, at, busy.map(b => Math.max(0, b - t)), tb.map(b => Math.max(0, b - t))].join('|'), old = memo.get(key); if (old) return old;
    let r = { end: Infinity, ways: 0, seq: [] };
    const q = T.findIndex((k, z) => tb[z] <= t && jobs.some((j, a) => at[a] < j.steps.length && busy[a] <= t && j.steps[at[a]][0] === k));
    if (q < 0) { const nx = Math.min(...busy.filter(b => b > t)); r = nx === Infinity ? { end: t, ways: 1, seq: [] } : go(nx, at, busy, tb); }
    else jobs.forEach((j, a) => {
      if (at[a] >= j.steps.length || busy[a] > t || j.steps[at[a]][0] !== T[q]) return; const e = t + j.steps[at[a]][1]; if (at[a] === j.steps.length - 1 && e > due[a]) return;
      const x = go(t, at.map((v, z) => v + (z === a)), busy.map((v, z) => (z === a ? e : v)), tb.map((v, z) => (z === q ? e : v)));
      if (x.end < r.end) r = { end: x.end, ways: x.ways, seq: [[t, q, a], ...x.seq] }; else if (x.end === r.end) r.ways += x.ways;
    });
    memo.set(key, r); return r;
  };
  return go(0, jobs.map(() => 0), jobs.map(() => 0), T.map(() => 0));
}
export const starsOf = (L, t) => (t <= L.best ? 3 : t <= L.best + 5 ? 2 : 1);

/* ── 자리 ── */
function layout(L, port) {
  const two = !!L.who, wide = L.items.split(' ').length < 5;
  return port ? { cells: [[150, 304, 430], [450, 304, 430], [150, 574, 700], [450, 574, 700]], cw: 298, gap: 94, tw: wide ? 116 : 84, rh: 33, fs: 30, fk: 1, tx: 78, ty: two ? -134 : -142, tray: [300, 950, 592, 246], paper: [4, 962, 592, 248], wide: [4, 712, 592, 248], foot: 41, lab: 28, guests: two ? [[70, 0.74, 206, 0.76], [360, 0.74, 500, 0.76]] : [[112, 0.84, 300, 0.92]], gy: 150, by: 148, clock: two ? [276, 40, 33] : [478, 74, 50], mini: [72, 0.68] }
    : { cells: [[121, 240, 402], [343, 240, 402], [565, 240, 402], [787, 240, 402]], cw: 220, gap: 74, tw: wide ? 100 : 70, rh: 30, fs: 27, fk: 1, tx: 68, ty: -141, tray: [908, 626, 560, 196], paper: [18, 430, 592, 204], wide: [18, 430, 1164, 204], foot: 50, lab: 28, guests: two ? [[972, 0.94, 970, 0.78], [1118, 0.94, 1118, 0.78]] : [[1050, 1.06, 1050, 1.08]], gy: 234, by: 388, clock: [692, 54, 46], mini: [54, 0.53] };
}

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), g = layout(L, port), jobs = parse(L.items), LIM = Math.max(...L.limits), MS = jobs.length < 5 ? 370 : 310, keep = ctx.keep;
    ctx.goal(L.goal);
    const watch = ctx.meter({ label: '시간', unit: '분' });
    const bg = s('g', {}), zones = s('g', {}), back = s('g', {}), mid = s('g', {}), front = s('g', { 'pointer-events': 'none' }), top = s('g', {}), tags = s('g', { 'pointer-events': 'none' }), fx = s('g', { 'pointer-events': 'none' });
    svg.append(bg, zones, back, mid, front, top, tags, fx);
    let T = 0, on = false, run = false, hops = 0, now = 0, extra = null, start0 = null;

    /* 주방 */
    const slab = (y, y2) => [rect(-1400, y - 10, 4000, y2 - y + 14, C.grey), rect(-1400, y - 10, 4000, 5, C.white), rect(-1400, y2 + 4, 4000, 10, D.grey)];
    if (port) bg.append(rect(-1400, g.gy, 4000, 9, C.brn), rect(-1400, g.gy + 9, 4000, 5, D.brn), ...slab(304, 430), ...slab(574, 700), rect(-1400, 714, 4000, 260, D.red));
    else bg.append(...slab(240, 402), rect(-1400, 416, 4000, 230, C.red), ...range(12).map(i => rect(-1300 + i * 330, 416, 8, 230, D.red)));
    if (!port) { const set = (e, x) => s('g', { transform: `translate(${x} 60) scale(.9)` }, e); bg.append(rect(30, 60, 400, 11, C.brn), rect(30, 71, 400, 5, D.brn), set(pots.jang(), 110), set(pots.oil(), 204), set(pots.bowls(), 280), set(pots.oil(), 372)); }
    let hand = null, area = null, rest = null;
    if (g.clock) { const [x, y, r] = g.clock; hand = obj({ x, y }, poly(`-3,6 -3,${-r + 14} 0,${-r + 6} 3,${-r + 14} 3,6`, C.ink)); bg.append(circ(x, y, r, C.ink), circ(x, y, r - 7, C.white), s('g', { transform: `translate(${x} ${y})` }, (area = pie(r - 7, LIM * 6, C.lime)), ...range(12).map(i => rect(-1.5, -r + 9, 3, 6, C.ink, { transform: `rotate(${i * 30})` }))), hand, circ(x, y, 5, C.red), (rest = s('g', { visibility: 'hidden', transform: `translate(${x} ${y}) scale(${r / 50})` }, circ(0, 0, 25, C.ink), rect(-11, -13, 8, 26, C.white), rect(3, -13, 8, 26, C.white)))); }

    /* 손님과 그릇 */
    const guests = g.guests.map(([x, k, bx, bk], i) => {
      const id = i ? 'rabbit' : 'tiger', own = jobs.filter((_, a) => ownerOf(L, a) === i), face = s('g', {}), el = obj({ x, y: g.gy, k }, face), b = bowl(own.map(j => j.id)), bel = obj({ x: bx, y: g.by, k: bk }, b.el, txt(0, -10 / bk, `${L.limits[i]}분`, { size: (bk < 0.9 ? 28 : 31) / bk, color: C.white }));
      const o = { i, id, el, face, bowl: b, bel, bx, bk, need: own.length, got: 0, lim: L.limits[i], mood: '', name: i ? '토끼' : '호랑이', set(m) { if (o.mood !== m) { o.mood = m; face.replaceChildren(guest[id](m)); } } };
      o.set('wait'); if (port) bg.prepend(el); else bg.append(el); (port ? bg : back).append(bel); return o;
    });
    if (!port) bg.append(...slab(240, 402).slice(0, 1).map(() => rect(890, 230, 1700, 10, C.grey)), rect(890, 230, 1700, 5, C.white));

    /* 도구 넷 */
    const kinds = toolsOf(L, null), Q = g.cells.map(([x, y, ly], i) => {
      const el = s('g', {}, rect(x - g.cw / 2, y - 156, g.cw, ly - y + 160, 'transparent'), rect(x - g.cw / 2 + 7, y + 14, g.cw - 14, ly - y - 14, D.white));
      zones.append(el); return { i, t: null, x, y, ly, el, hit: [x - g.cw / 2, y - 160, g.cw, ly - y + 164], label: '빈자리', line: [], b: obj({ x, y }), f: obj({ x, y }) };
    });
    Q.forEach(q => { back.append(q.b); front.append(q.f); });
    function build(q, t) {
      q.t = t; q.label = t ? TOOLS[t] : '빈자리'; q.el.setAttribute('aria-label', q.label); q.b.replaceChildren(); q.f.replaceChildren(); q.knife = q.stream = q.fire = null; if (!t) return;
      q.b.append(s('g', {}, tool[t].back())); q.f.append(s('g', {}, tool[t].front())); q.fire = q.b.querySelector('.fire'); q.fire?.setAttribute('visibility', 'hidden');
      if (t === 'K') q.f.append((q.knife = obj({ x: 30, y: -14 }, knife())));
      if (t === 'S') q.b.append((q.stream = s('g', { visibility: 'hidden' }, stream())));
      if (t === 'P') q.f.append(...(q.puffs = range(3).map(() => s('g', { visibility: 'hidden' }, steam()))));
    }
    kinds.forEach((t, i) => build(Q[i], t));

    /* 재료 쟁반과 시간표. 쟁반이 비면 시간표가 그 자리까지 넓어진다 */
    const [tx0, ty0, trw, trh] = g.tray, paper = s('g', {}), segs = []; let open = 0, X = null, nowBar = null, P = null, held = false, idle = 0;
    const dish = s('g', {}, rect(tx0 - trw / 2, ty0 - trh + 8, trw, trh, C.water), rect(tx0 - trw / 2, ty0, trw, 8, D.water), rect(tx0 - trw / 2, ty0 - trh + 8, trw, 7, D.water)); bg.append(dish, paper);
    function sheet(k) {
      open = k; dish.setAttribute('visibility', k > 0.99 ? 'hidden' : 'visible'); paper.setAttribute('visibility', port && !k ? 'hidden' : 'visible'); const [px, py, pw, ph] = g.paper.map((v, i) => v + (g.wide[i] - v) * k), row = (ph - g.foot) / 4, x0 = px + 54, ppm = (pw - 74) / (LIM + 3), ry = i => py + 6 + i * row, base = py + ph - 12, big = port ? 32 : 36;
      X = t => x0 + t * ppm; P = { ppm, row, ry }; nowBar = s('g', {}, rect(-1, ry(0), 3, row * 4, C.sky), rect(2, ry(0), 28, 26, C.sky), s('g', { class: 'go' }, poly(`10,${ry(0) + 5} 24,${ry(0) + 13} 10,${ry(0) + 21}`, C.white)), s('g', { class: 'rest' }, rect(8, ry(0) + 5, 6, 16, C.white), rect(18, ry(0) + 5, 6, 16, C.white))); flag(); segs.forEach(o => { o.el = o.pic = null; });
      paper.replaceChildren(rect(px, py, pw, ph, C.white), rect(px, py + ph - 6, pw, 6, D.white), ...range(Math.floor(LIM / 5) + 1).map(i => rect(X(i * 5) - 1, ry(0), 2, row * 4, D.white)), ...range(5).map(i => rect(px + 6, ry(i) - 1, pw - 12, 2, D.white)),
        ...Q.filter(q => q.t).map(q => s('g', { transform: `translate(${px + 28} ${ry(q.i) + row / 2}) scale(${Math.min(port ? 1.3 : 1.1, row / 29).toFixed(2)})` }, icon[q.t]())), ...segs.map(bar), ...range(Math.floor(LIM / 10)).filter(i => !L.limits.includes(i * 10 + 10)).map(i => txt(X(i * 10 + 10), base, i * 10 + 10, { size: g.lab })), nowBar,
        ...guests.map(o => [rect(X(o.lim) - 2, ry(0), 5, row * 4 + 4, C.red), txt(X(o.lim) + 13, base, o.lim, { size: g.lab, color: C.red }), rect(X(o.lim) - big - 3, base + 7 - big, big + 1, big, C.ink), s('g', { transform: `translate(${X(o.lim) - big / 2 - 3} ${base + 9 - big / 2}) scale(${big / 40})` }, badge[o.id]())]).flat());
    }
    const flag = () => { nowBar.setAttribute('transform', `translate(${X(T)} 0)`); nowBar.querySelector('.go').setAttribute('visibility', on && !held ? 'inherit' : 'hidden'); nowBar.querySelector('.rest').setAttribute('visibility', on && !held ? 'hidden' : 'inherit'); };
    // 한 도구가 한 재료를 맡은 동안의 띠. 왼쪽 끝에 재료 그림
    function bar(o) { const f = FOOD[jobs[o.a].id]; o.el = s('g', {}, rect(0, P.ry(o.q) + 3, 0, P.row - 6, f.bar || f.c)); grow(o, o.t1); return o.el; }
    function grow(o, t) {
      o.t1 = t; const w = (o.t1 - o.t0) * P.ppm, r = o.el.firstChild, x = X(o.t0) + 1; r.setAttribute('x', x); r.setAttribute('width', Math.max(0, w - 2)); if (o.pic || w < 38) return;
      const h = P.row - 6, k = Math.min(1, h / 70), y = P.ry(o.q) + 3; o.pic = s('g', {}, rect(x + 3, y + 3, 32, h - 6, C.white), s('g', { transform: `translate(${x + 19} ${y + h / 2 + 33 * Math.min(0.42, k)}) scale(${Math.min(0.42, k)})` }, food(jobs[o.a].id))); o.el.append(o.pic);
    }
    sheet(0);

    /* 재료 */
    const sp = Math.min(port ? 190 : 170, trw / jobs.length), big = port ? Math.min(1.45, sp / (g.tw + 5)) : jobs.length < 4 ? 1.35 : jobs.length < 5 ? 1.2 : 1.1, hy = port ? ty0 - trh / 2 + 6 + big * 66 : ty0 - 2;
    const items = jobs.map((j, i) => {
      const it = { ...j, i, step: 0, left: j.steps[0][1], done: '', at: null, ready: false, m: 0, hop: 0, wig: [0, 0, 0], seat: SEAT.P, who: ownerOf(L, i), home: { x: tx0 + (i - (jobs.length - 1) / 2) * sp, y: hy, k: big } };
      it.body = s('g', {}); it.tag = s('g', {}); it.pad = rect(-36, -132, 72, 132, 'transparent'); it.el = obj({ ...it.home }, it.pad, it.body); tags.append(it.tag); return it;
    });
    const need = it => it.steps[it.step]?.[0], cooking = it => !!it.at && it.at.line[0] === it && !it.ready && it.left < it.steps[it.step][1];
    function draw(it) {
      const n = it.steps.length - it.step, w = g.tw; it.body.replaceChildren(food(it.id, it.done)); it.tag.replaceChildren();
      it.steps.slice(it.step).forEach(([k, d], r) => { const y = r * g.rh, first = !r, num = txt(w / 2 - (g.tw > 90 ? 36 : g.tw * 0.29), y + g.rh / 2 + g.fs * 0.35, g.tw > 90 ? d + '분' : d, { size: g.fs }); it.tag.append(rect(-w / 2, y, w, g.rh - 2, it.ready && first ? C.yel : first ? C.white : D.white)); if (first) { it.bar = rect(-w / 2, y, 0, g.rh - 2, C.lime); it.num = num; it.tag.append(it.bar); } it.tag.append(s('g', { transform: `translate(${-w / 2 + g.rh * 0.56} ${y + g.rh / 2 - 1}) scale(${g.rh / 37})` }, icon[k]()), num); });
      if (L.who) it.tag.append(s('g', { transform: `translate(${-w / 2 + 6} -9)` }, badge[it.who ? 'rabbit' : 'tiger']()));
      it.el.setAttribute('aria-label', FOOD[it.id].name + it.steps.slice(it.step).map(([k, d]) => `, ${TOOLS[k]} ${d}분`).join('') + (L.who ? `, ${it.who ? '토끼' : '호랑이'} 그릇` : '')); it.label = it.el.getAttribute('aria-label'); it.n = n; pose(it);
    }
    function pose(it) {
      const a = it.m, l = (p, q) => p + (q - p) * a, [sx, sy, sk] = it.seat, [wx, wy, wr] = it.wig, y0 = -it.n * g.rh;
      it.body.setAttribute('transform', `translate(${(l(0, sx) + wx).toFixed(1)} ${(l(y0 - 2, sy) + wy - it.hop).toFixed(1)}) rotate(${wr.toFixed(1)}) scale(${l(g.fk, sk).toFixed(3)})`);
      const e = it.el.p; it.tag.setAttribute('transform', `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) scale(${e.k}) translate(${l(0, g.tx).toFixed(1)} ${(l(y0, g.ty) - it.hop * 0.6).toFixed(1)})`);
    }
    const count = it => { const d = it.steps[it.step]?.[1]; if (!d) return; it.num.textContent = Math.ceil(it.left - 1e-6) + (g.tw > 90 ? '분' : ''); it.bar.setAttribute('width', g.tw * (1 - it.left / d)); };

    /* 자리 옮기기 */
    const spot = it => { const q = it.at; if (!q) return { ...it.home, m: 0 }; const j = q.line.indexOf(it); if (!j) return { x: q.x, y: q.y, k: 1, m: 1 }; const n = q.line.length - 1, gap = Math.min(g.gap + (g.tw > 90 ? 30 : 0), (g.cw - 4) / n); return { x: q.x + (j - 1 - (n - 1) / 2) * gap, y: q.ly, k: 1, m: 0 }; };
    async function go(it, ms) {
      const p = spot(it), f = { ...it.el.p, m: it.m }; if (Math.abs(f.x - p.x) + Math.abs(f.y - p.y) + Math.abs(f.k - p.k) + Math.abs(f.m - p.m) < 0.01) { if (it.el.parentNode !== mid) mid.append(it.el); return; }
      const tok = (it.tok = (it.tok || 0) + 1), high = Math.min(46, Math.hypot(f.x - p.x, f.y - p.y) * 0.2); if (p.m) it.seat = SEAT[it.at.t]; it.wig = [0, 0, 0]; it.el.run = (it.el.run || 0) + 1; hops++;
      await ctx.tween(ms, k => { if (it.tok !== tok) return; put(it.el, { x: f.x + (p.x - f.x) * k, y: f.y + (p.y - f.y) * k, k: f.k + (p.k - f.k) * k }); it.m = f.m + (p.m - f.m) * k; it.hop = Math.sin(Math.PI * k) * high; pose(it); });
      hops--; if (it.tok !== tok) return; mid.append(it.el); const w = p.m ? [-92, -146, 200, 152] : [-g.tw / 2 - 2, -it.n * g.rh - 66, g.tw + 4, it.n * g.rh + 66]; ['x', 'y', 'width', 'height'].forEach((a, i) => it.pad.setAttribute(a, w[i]));
      if (p.m) tone({ f: 200, to: 130, t: 0.08, g: 0.16 });
    }
    const settle = (ms = 230) => { if (on && !open && items.every(it => it.gone || it.at)) { sfx.slide(); open = 0.01; ctx.tween(380, sheet); } items.forEach(it => !it.gone && dnd?.picked !== it && go(it, ms)); if (btn) btn.disabled = !on && (!Q.some(q => q.line.length) || (L.pick && !extra)); store(); };
    const leave = it => { if (it.at) it.at.line = it.at.line.filter(x => x !== it); it.at = null; };
    function place(it, q, j) { leave(it); if (it.ready) { it.ready = false; draw(it); } const lo = q.line[0] && (cooking(q.line[0]) || q.line[0].ready) ? 1 : 0; q.line.splice(Math.max(lo, Math.min(j, q.line.length)), 0, it); it.at = q; }
    const wait = q => sum(q.line.map(x => (x.ready ? 0 : x.left)));

    /* 갈 곳 알려 주기 */
    const marks = Q.map(q => { const e = obj({ x: q.x, y: q.y + 62 }, poly('0,-26 24,2 9,2 9,26 -9,26 -9,2 -24,2', C.red)); fx.append(e); return e; });
    const point = t => { const it = dnd?.picked || items.find(x => x.ready && !x.gone), k = it && !ctx.over && need(it); Q.forEach((q, i) => { const go = !!k && q.t === k; q.el.lastChild.setAttribute('fill', go ? C.yel : D.white); marks[i].setAttribute('visibility', go && !q.line.some((x, j) => j && x !== it) ? 'visible' : 'hidden'); put(marks[i], { y: q.y + 62 + Math.sin(t / 130) * 6 }); }); };
    const nope = async it => { sfx.no(); for (const d of [8, -8, 5, 0]) await ctx.tween(45, k => { it.wig = [d * k, 0, 0]; pose(it); }); };

    let btn = null, viaTap = false;
    const trayQ = { el: rect(0, 0, 0, 0, 'none'), hit: port ? [-300, 708, 1200, 270] : [616, 420, 900, 240], tray: true }; svg.prepend(trayQ.el);
    const dnd = ctx.dnd(svg, {
      items, slots: [...Q, trayQ], locked: it => ctx.over || it.gone || cooking(it),
      can: (it, q) => (q.tray ? !!it.at && !it.ready && !open : q.t === need(it)),
      lift: it => { it.tok = (it.tok || 0) + 1; top.append(it.el); const m0 = it.m, k0 = it.el.p.k; it.hop = 0; ctx.tween(110, k => { if (it === dnd.picked) { it.m = m0 * (1 - k); put(it.el, { k: k0 + (Math.min(k0, 1.1) - k0) * k }); pose(it); } }); },
      tap: it => { viaTap = true; if (it.at && !it.ready) return open ? it.at : trayQ; return Q.filter(q => q.t === need(it)).sort((a, b) => wait(a) - wait(b))[0]; },
      drop: (it, q) => {
        const tap = viaTap, p = it.el.p; viaTap = false;
        if (!q) { const w = Q.find(z => z.t && z.t !== need(it) && Math.abs(p.x - z.x) < g.cw / 2 && p.y > z.y - 120 && p.y < z.ly + 60); if (w && w !== it.at) nope(it); settle(); return; }
        if (q.tray) { leave(it); sfx.slide(); settle(); return; }
        const others = q.line.filter(x => x !== it), j = tap ? (q === it.at && !it.ready ? 0 : 99) : !others.length ? 0 : p.y - it.n * g.rh < q.y + 6 && p.y < q.y + 80 ? 0 : 1 + others.slice(1).filter(x => x.el.p.x < p.x).length;
        place(it, q, j); sfx.drop(); settle();
      },
    });
    items.forEach(it => { draw(it); top.append(it.el); });

    /* 빌릴 도구 */
    let minis = [], swap = null;
    if (L.pick) {
      const q = Q[3], [mw, mk] = g.mini;
      minis = [...L.pick].map((t, i) => { const spot = { x: q.x + [-mw, mw, 0][i], y: i < 2 ? q.y + 2 : q.ly - 10 }, e = obj({ ...spot, k: mk }, rect(-96, -160, 192, 168, 'transparent'), rect(-92, 4, 184, 14, C.brn), tool[t].back(), tool[t].front()); e.querySelector('.fire')?.remove(); press(e, () => borrow(t), `${TOOLS[t]} 하나 더`); e.y0 = spot.y; top.append(e); return e; });
      swap = s('g', { visibility: 'hidden' }, rect(-54, -30, 108, 60, 'transparent'), rect(-46, -20, 92, 38, C.white), rect(-46, 14, 92, 4, D.white), txt(0, 9, '바꾸기', { size: g.lab })); const w = s('g', { transform: port ? `translate(${q.x - g.cw / 2 + 50} ${q.y - 112})` : `translate(${q.x} 420)` }, swap); press(swap, () => borrow(null), '빌린 도구 바꾸기'); top.append(w);
    }
    async function borrow(t, quiet) {
      if (on || ctx.over) return; const q = Q[3]; q.line.slice().forEach(leave); extra = t; build(q, t); sheet(open); minis.forEach(e => e.setAttribute('visibility', t ? 'hidden' : 'visible')); swap.setAttribute('visibility', t ? 'visible' : 'hidden'); settle();
      if (t && !quiet) { sfx.pick(); for (const e of [q.b, q.f]) { put(e, { k: 0.4 }); ctx.move(e, { k: 1 }, 260, ease.back); } }
    }

    /* 시작과 끝 */
    let quit = false; const store = () => { if (!ctx.over && !quit) keep.s = { T, on, extra, start0, lines: Q.map(q => q.line.map(x => x.i)), items: items.map(({ step, left, done, ready, gone }) => ({ step, left, done, ready, gone })), segs: segs.map(({ q, a, t0, t1 }) => ({ q, a, t0, t1 })) }; };
    const fresh = () => ({ T: 0, on: false, extra, start0: null, lines: start0 || Q.map(() => []), items: [], segs: [] });
    function buttons() { [btn] = ctx.actions([on ? { label: '처음부터', icon: 'again', on: () => { keep.s = fresh(); quit = true; ctx.again(); } } : { label: '요리 시작', main: true, icon: 'go', on: begin }]); }
    function begin() { if (on) return; on = true; start0 = Q.map(q => q.line.map(x => x.i)); swap?.setAttribute('visibility', 'hidden'); buttons(); tone({ f: 880, t: 0.3, g: 0.14 }); tone({ f: 1175, t: 0.4, g: 0.12, at: 0.12 }); settle(); }

    const pop = async (x, y, r = 40, col = C.yel) => { const b = obj({ x, y, k: 0.2 }, poly(range(16).map(i => { const a = (i / 16) * 6.283, q = i % 2 ? r * 0.55 : r; return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; }).join(' '), col)); fx.append(b); await ctx.move(b, { k: 1, r: 20 }, 130); await ctx.move(b, { k: 0, r: 45 }, 170, ease.in); b.remove(); };
    function finish(q) {
      const it = q.line[0]; it.cur = null; it.done += q.t; it.step++; it.wig = [0, 0, 0]; pop(q.x + it.seat[0], q.y + it.seat[1] - 40); tone({ f: 1047, t: 0.24, g: 0.18 }); tone({ f: 1568, t: 0.3, g: 0.1, at: 0.05 });
      if (it.step >= it.steps.length) { leave(it); it.gone = true; serve(it); settle(); } else { it.left = it.steps[it.step][1]; it.ready = true; draw(it); it.el.focus({ preventScroll: true }); }
      store();
    }
    async function serve(it) {
      const o = guests[it.who]; it.body.replaceChildren(food(it.id, it.done)); it.tag.replaceChildren(); it.n = 0; it.el.setAttribute('pointer-events', 'none'); it.el.removeAttribute('tabindex'); top.append(it.el); it.tok = (it.tok || 0) + 1; const f = { ...it.el.p }, m0 = it.m, end = ++o.got === o.need, all = guests.every(x => x.got === x.need); if (all) done();
      await ctx.tween(430, k => { put(it.el, { x: f.x + (o.bx - f.x) * k, y: f.y + (g.by - 60 * o.bk - f.y) * k, k: 1 - 0.3 * k }); it.m = m0 * (1 - k); it.hop = Math.sin(Math.PI * k) * 70; pose(it); }, ease.inout);
      it.el.remove(); it.tag.remove(); o.bowl.add(it.id); sfx.drop(); await ctx.move(o.bel, { k: o.bk * 1.08 }, 80); ctx.move(o.bel, { k: o.bk }, 140, ease.back); if (end) feast(o);
    }
    async function feast(o) { o.set('happy'); const e = obj({ x: o.bx + 40 * o.bk, y: g.by - 70 * o.bk, k: o.bk, r: 20 }, spoon()); (port ? bg : back).append(e); for (const _ of range(3)) { await ctx.move(e, { y: g.by - 128 * o.bk, r: -20 }, 170); tone({ f: 300, to: 200, t: 0.07, g: 0.12 }); await ctx.move(e, { y: g.by - 70 * o.bk, r: 20 }, 150); } }
    async function done() {
      const t = Math.round(T); run = false; on = false; keep.s = fresh(); quit = true; btn.disabled = true; await ctx.wait(1500);
      ctx.win({ stars: starsOf(L, t), say: `${t}분 만에 완성했습니다. ${t <= L.best ? '이보다 빨리는 안 됩니다.' : `${L.best}분 만에도 됩니다.`}` });
    }
    async function gone(o) {
      run = false; on = false; keep.s = fresh(); quit = true; btn.disabled = true; o.set('mad'); tone({ f: 220, to: 110, t: 0.5, type: 'sawtooth', g: 0.08 }); await ctx.wait(420);
      ctx.move(o.el, { x: port && !o.i ? -400 : port ? 1000 : 1500 }, 620, ease.in); await ctx.wait(560); ctx.lose({ say: `${o.name}가 기다리다 떠났습니다.` });
    }

    /* 시계 */
    const show = () => { const v = Math.floor(T + 1e-6); watch(v, Math.min(LIM, ...guests.filter(o => o.got < o.need).map(o => o.lim))); hand && put(hand, { r: T * 6 }); flag(); guests.forEach(o => { if (o.got < o.need && on) o.set(T > o.lim * 0.72 ? 'mad' : 'wait'); }); };
    ctx.loop((dt, t) => {
      now = t; const act = Q.filter(q => q.line[0] && !q.line[0].ready), hold = !on || ctx.over || hops > 0 || dnd.picked || items.some(x => x.ready && !x.gone); run = !hold && act.length > 0;
      if (run) {
        const d = Math.min(dt / MS, ...act.map(q => q.line[0].left)); T += d; const end = [];
        for (const q of act) { const it = q.line[0]; if (!it.cur) { it.cur = { q: q.i, a: it.i, t0: T - d, t1: T }; segs.push(it.cur); nowBar.before(bar(it.cur)); } it.left -= d; if (it.left < 1e-6) { it.left = 0; end.push(q); } count(it); grow(it.cur, T); }
        if (end.length) T = Math.round(T); end.forEach(q => { grow(q.line[0].cur, T); finish(q); });
        const late = guests.find(o => o.got < o.need && T > o.lim + 1e-3); show(); if (late) gone(late);
      }
      idle = on && !run && !ctx.over ? idle + dt : 0; if (idle > 220 !== held) { held = idle > 220; flag(); rest?.setAttribute('visibility', held ? 'visible' : 'hidden'); area?.setAttribute('fill', held ? C.grey : C.lime); }
      // 도구와 재료의 움직임
      for (const q of Q) {
        if (!q.t) continue; const it = q.line[0], hot = on && it && !it.ready && hops === 0, w = hot && run; q.fire?.setAttribute('visibility', hot && cooking(it) ? 'visible' : 'hidden'); if (w && q.fire) q.fire.setAttribute('transform', `translate(0 -14) scale(1 ${(0.9 + 0.22 * Math.abs(Math.sin(t / 90 + q.i))).toFixed(2)}) translate(0 14)`);
        q.stream?.setAttribute('visibility', w ? 'visible' : 'hidden');
        if (q.knife) { const c = w ? Math.abs(Math.sin(t / 95)) : 0.25, p = it && w ? 1 - it.left / it.steps[it.step][1] : 0; put(q.knife, w ? { x: 34 - p * 48, y: -14 - c * 48, r: c * 7 } : { x: it && it.m > 0.5 ? 34 : 14, y: -14, r: 0 }); if (w && c < 0.16 && t - (q.hit || 0) > 200) { q.hit = t; noise({ t: 0.03, g: 0.09, f: 2600 }); if (p > 0.5 && !it.half) { it.half = true; it.body.replaceChildren(food(it.id, it.done + 'K')); } } }
        q.puffs?.forEach((e, i) => { const k = ((t / 1100 + i / 3) % 1); e.setAttribute('visibility', w ? 'visible' : 'hidden'); if (w) e.setAttribute('transform', `translate(${-34 + i * 22 + Math.sin(k * 6 + i) * 6} ${-128 - k * 54}) scale(${(0.5 + k * 0.9).toFixed(2)})`); });
        if (it && it.m === 1 && it !== dnd.picked && !it.gone) { it.wig = it.ready ? [0, -Math.abs(Math.sin(t / 170)) * 14, 0] : !w ? [0, 0, 0] : q.t === 'F' ? [0, -Math.max(0, Math.sin(t / 150)) * 26, Math.sin(t / 150) * 9] : q.t === 'P' ? [0, Math.sin(t / 130) * 3, Math.sin(t / 210) * 3] : q.t === 'S' ? [Math.sin(t / 80) * 2, 0, 0] : [0, 0, 0]; pose(it); }
        if (w && (q.t === 'F' || q.t === 'P') && t - (q.hit || 0) > 260) { q.hit = t; if (q.t === 'F') noise({ t: 0.2, g: 0.025, f: 5200 }); else tone({ f: 150 + Math.random() * 90, to: 260, t: 0.05, g: 0.03 }); }
      }
      if (dnd.picked) pose(dnd.picked); point(t);
      if (minis.length && !extra) minis.forEach((e, i) => put(e, { y: e.y0 - Math.max(0, Math.sin(t / 260 - i * 0.9)) * 7 }));
    });

    /* 하던 것 잇기 */
    const old = keep.s; buttons();
    if (old) {
      if (old.extra) borrow(old.extra, true);
      old.items.forEach((o, i) => { Object.assign(items[i], o); if (o.gone) { items[i].el.remove(); items[i].tag.remove(); const u = guests[items[i].who]; u.got++; u.bowl.add(items[i].id); if (u.got === u.need) u.set('happy'); } });
      old.lines.forEach((l, i) => l.forEach(a => { if (!items[a].gone) { items[a].at = Q[i]; Q[i].line.push(items[a]); } })); T = old.T; on = old.on; start0 = old.start0;
      old.segs.forEach(o => { const n = { ...o }, it = items[o.a]; segs.push(n); if (it.at === Q[o.q] && cooking(it) && Math.abs(o.t1 - T) < 1e-6) it.cur = n; }); if (on) buttons(); if (on && items.every(it => it.gone || it.at)) open = 1; sheet(open);
    }
    ctx.onEnd(store);
    items.forEach(it => { if (!it.gone) { draw(it); count(it); } }); settle(1); show(); if (!old) watch(0, Math.min(...L.limits));
    ctx.hint(() => L.hint || ['재료 아래 적힌 첫 그림이 먼저 갈 도구입니다. 세 재료를 모두 올려 두고 시작해 보세요.', '싱크대를 쓸 재료가 둘입니다. 씻은 뒤에 할 일이 더 오래 걸리는 것을 먼저 씻어 보세요.', '프라이팬이 쉬는 시간이 없어야 빠릅니다. 빨리 썰고 오래 볶는 재료를 먼저 썰어 보세요.', '도구마다 일할 시간을 모두 더해 보세요. 가장 오래 일할 도구가 하나 더 있어야 합니다.', '고사리는 싱크대와 냄비를 더하면 30분입니다. 한 번도 기다리지 않게 하고, 냄비가 빌 때 무를 넣으세요.'][ctx.index]);
    ctx.stage.__t = { items, Q, get T() { return T; }, get on() { return on; }, get run() { return run; }, get hops() { return hops; }, trayQ };
  },
};
