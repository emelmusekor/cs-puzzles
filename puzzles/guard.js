// 야간 경비: 박물관 통로의 등을 한 번에 이어 걸으며 모두 끈다.
import { C, D, s, obj, put, poly, rect, circ, line, press, range, cnt, times, tone, noise, sfx, ease } from '../js/core.js';
import { goods, tall, eyePair, look, guardMan, beam, hammer, flag, tree, lampPost, front } from './guard.art.js';

/* ── 단계 ──
   at: 방의 [칸, 줄]. 세로 화면에서는 칸과 줄을 바꾼다.
   통로 '0R- 1L- .5': 0번 방 오른쪽 문에서 1번 방 왼쪽 문으로, 중간에 .5 자리에서 꺾는다. -는 위(왼쪽) 문, +는 아래(오른쪽) 문. */
export const levels = [
  { goal: '시작할 방을 고르고, 통로의 등을 모두 끄세요. 한 번 지난 통로는 잠깁니다.', rooms: ['dino', 'crown', 'vase', 'mummy'], at: [[0, 0], [1, 0], [0, 1], [1, 1]], ways: ['0R- 1L-', '2R+ 3L+', '0B 2T', '1B 3T', '1L+ 2R- .5'], land: [240, 172], port: [212, 214] },
  { goal: '통로가 아홉 개입니다. 어느 방에서 시작해야 모두 끌 수 있을까요?', rooms: ['paint', 'crown', 'knight', 'rocket', 'dino', 'mask'], at: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [2, 0]], ways: ['0R- 1L-', '0B 2T', '1L+ 2R- .5', '1B 3T', '2R+ 3L+', '2B 4B- 1.5', '3R 4L', '4T 5B', '1R 5L'], land: [208, 160], port: [176, 166] },
  { goal: '통로 하나는 켜 두어도 됩니다. 나머지를 모두 끄고 처음 방으로 돌아오세요.', back: true, rooms: ['moai', 'fly', 'dino', 'vase', 'mummy', 'whale', 'crown', 'knight'], at: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]], ways: ['0R- 1L-', '1L+ 4R- .5', '4R+ 5L+', '2L 5R- 1.5', '5R+ 6L+', '2R- 3L-', '2R+ 7L 2.5', '0B 4T', '1B 5T', '2B 6T', '3B 7T'], land: [174, 170], port: [176, 140] },
  { goal: '이대로는 등을 모두 끌 수 없습니다. 막힌 통로 하나를 뚫고 걸어 보세요.', rooms: ['shell', 'rocket', 'mask', 'paint', 'crown', 'moai', 'fly', 'dino'], at: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]], ways: ['0R- 1L-', '1R- 2L-', '2R- 3L-', '4R+ 5L+', '6R+ 7L+', '0B 4T', '1B 5T', '2B 6T', '3B 7T', '3L+ 6R- 2.5'], bricks: ['5R+ 6L+', '0R+ 5L- .5', '1R+ 6L- 1.5', '4B 6B- 1.5'], land: [174, 160], port: [160, 138] },
  { goal: '경비원이 둘입니다. 한 명이 막히면 다음 사람이 나머지 등을 끕니다.', men: 2, rooms: ['shell', 'mummy', 'moai', 'crown', 'dino', 'fly', 'rocket', 'mask', 'whale', 'vase', 'knight'], at: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2]], ways: ['0R 1L', '1R 2L', '3R 4L', '4R 5L', '5R 6L', '7R 8L', '8R 9L', '9R 10L', '0B 3T', '1B 4T', '2B 5T', '3B 7T', '4B 8T', '5B 9T', '6B 10T'], land: [168, 120], port: [132, 142] },
];
const TRY = 3;
// 밤에는 방의 색에 남색을 섞어 어둡게 칠한다.
const night = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(C.ink.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/* ── 셈 ── */
export const ends = w => { const m = w.match(/^(\d+)([LRTB])([-+]?) (\d+)([LRTB])([-+]?)(?: (-?[\d.]+))?$/); return { a: +m[1], sa: m[2], oa: m[3], b: +m[4], sb: m[5], ob: m[6], lane: m[7] == null ? null : +m[7] }; };
export const pairs = L => [...L.ways, ...(L.bricks || [])].map(w => { const e = ends(w); return [e.a, e.b]; });
// 지금 상태에서 남은 등을 모두 끄는 길. 없으면 null. 돌려주는 값: [{brick}|{start}|{e}, …]
export function solve(L, { used = 0, room = null, first = null, men = L.men || 1, hammer = L.bricks ? 1 : 0, open = null } = {}) {
  const E = pairs(L), n = L.ways.length, bad = new Set(), I = L.rooms.map((_, r) => E.map((e, i) => (e.includes(r) ? i : -1)).filter(i => i >= 0));
  const full = o => ((1 << n) - 1) | (o == null ? 0 : 1 << o), bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const go = (m, r, f, k, h, o) => {
    const rest = full(o) & ~m;
    if (L.back ? r === f && r != null && bits(rest) === 1 : !rest) return [];
    const key = [m, r, L.back ? f : 0, k, h, o].join(); if (bad.has(key)) return null;
    if (r == null) { for (const v of range(L.rooms.length)) { const z = go(m, v, v, k - 1, h, o); if (z) return [{ start: v }, ...z]; } bad.add(key); return null; }
    let any = false;
    for (const i of I[r]) if (rest >> i & 1) { any = true; const z = go(m | 1 << i, E[i][0] === r ? E[i][1] : E[i][0], f, k, h, o); if (z) return [{ e: i }, ...z]; }
    if (h) for (let i = n; i < E.length; i++) { const z = go(m, r, f, k, 0, i); if (z) return [{ brick: i }, ...z]; }
    if (!any && k) { const z = go(m, null, null, k, h, o); if (z) return z; }
    bad.add(key); return null;
  };
  return go(used, room, first, room == null ? men : men, hammer, open);
}

/* ── 자리 ── */
const turn = { L: 'T', T: 'L', R: 'B', B: 'R' };
function plan(L, port) {
  const [w, h] = port ? L.port : L.land, at = L.at.map(([c, r]) => (port ? [r, c] : [c, r])), W = [...L.ways, ...(L.bricks || [])].map(x => { const e = ends(x); return port ? { ...e, sa: turn[e.sa], sb: turn[e.sb] } : e; });
  const nc = Math.max(...at.map(a => a[0])) + 1, nr = Math.max(...at.map(a => a[1])) + 1, cw = port ? 46 : 38, face = port ? 19 : 14;
  const out = k => W.some(e => e.lane != null && e.sa === k && e.sb === k), pad = cw + face + 8;
  const box = port ? [8, 6, 592, 800] : [30, 4, 1170, 500], m = port ? 12 : 16;
  let x0 = box[0] + m + (out('L') ? pad : 0), x1 = box[2] - m - (out('R') ? pad : 0), y0 = box[1] + m + (out('T') ? pad : 0), y1 = box[3] - m - (out('B') ? pad - 4 : 0);
  const span = (a, b, n, z, max) => { const p = n > 1 ? Math.min(max, (b - a - z) / (n - 1)) : 0, mid = (a + b) / 2; return range(n).map(i => mid + (i - (n - 1) / 2) * p); };
  const X = span(x0, x1, nc, w, w + 250), Y = span(y0, y1, nr, h, h + (port ? 210 : 150));
  const lane = (A, z, m0) => (m0 < 0 ? A[0] - z / 2 - pad / 2 : m0 > A.length - 1 ? A[A.length - 1] + z / 2 + pad / 2 : A[Math.floor(m0)] + (A[Math.ceil(m0)] - A[Math.floor(m0)]) * (m0 % 1));
  const wall = Math.round(h * 0.31), off = w / 2 - cw / 2 - 9, side = Math.min((h - wall) / 2 - cw / 2, (cw + face) / 2 + 4);
  const T = range(at.length).map(i => W.flatMap(e => [e.a === i && e.sa === 'T' && (e.oa || '+'), e.b === i && e.sb === 'T' && (e.ob || '+')]).filter(Boolean));
  const B = range(at.length).map(i => W.flatMap(e => [e.a === i && e.sa === 'B' && (e.oa || '+'), e.b === i && e.sb === 'B' && (e.ob || '+')]).filter(Boolean));
  const rooms = at.map(([c, r], i) => { const x = X[c], y = Y[r], l = T[i].includes('-'), rr = T[i].includes('+'), lean = l === rr ? 0 : l ? 1 : -1, foot = T[i].length + B[i].length && !T[i].includes('+') && !B[i].includes('+') ? -1 : 1; return { i, x, y, w, h, wall, top: y - h / 2, bot: y + h / 2, lean, two: l && rr, spot: { x: x + foot * off, y: y + h / 2 - 20 }, rect: [x - w / 2, y - h / 2, w, h] }; });
  const door = (R, sd, o) => {
    if (sd === 'L' || sd === 'R') { const x = R.x + (sd === 'L' ? -w / 2 : w / 2), y = R.top + wall + (h - wall) / 2 + (o === '-' ? -side : o === '+' ? side : 0); return { in: { x, y }, out: { x, y }, turn: { x: R.spot.x, y } }; }
    const x = R.x + (o === '-' ? -off : off), y = sd === 'T' ? R.top : R.bot; return { in: { x, y: sd === 'T' ? R.top + wall : y }, out: { x, y }, turn: { x, y: R.spot.y } };
  };
  const ways = W.map((e, i) => {
    const a = door(rooms[e.a], e.sa, e.oa), b = door(rooms[e.b], e.sb, e.ob), across = 'LR'.includes(e.sa), mid = [];
    if (e.lane != null) { const q = across ? lane(X, w, e.lane) : lane(Y, h, e.lane) + face / 2; mid.push(across ? { x: q, y: a.out.y } : { x: a.out.x, y: q }, across ? { x: q, y: b.out.y } : { x: b.out.x, y: q }); }
    const pts = trim([rooms[e.a].spot, a.turn, a.in, a.out, ...mid, b.out, b.in, b.turn, rooms[e.b].spot]);
    return { i, a: e.a, b: e.b, pts, len: long(pts), t0: along(pts, a.out), t1: along(pts, b.out), brick: i >= L.ways.length };
  });
  const all = [...rooms.map(r => [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2]), ...ways.flatMap(z => z.pts.map(p => [p.x - cw / 2, p.y - cw / 2 - face, p.x + cw / 2, p.y + cw / 2]))];
  const slab = [Math.min(...all.map(q => q[0])) - m, box[1], Math.max(...all.map(q => q[2])) + m, box[3]];
  return { rooms, ways, slab, cw, face, w, h, wall };
}
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const trim = P => P.filter((p, i) => !i || dist(p, P[i - 1]) > 0.5);
const long = P => P.reduce((n, p, i) => (i ? n + dist(p, P[i - 1]) : 0), 0);
// 길 위의 점 p 까지 걸은 거리
const along = (P, p) => { let n = 0; for (let i = 1; i < P.length; i++) { const d = dist(P[i], P[i - 1]); if (Math.abs(dist(P[i - 1], p) + dist(p, P[i]) - d) < 0.01) return n + dist(P[i - 1], p); n += d; } return n; };
const point = (P, d) => { for (let i = 1; i < P.length; i++) { const z = dist(P[i], P[i - 1]); if (d <= z || i === P.length - 1) { const k = z ? Math.min(1, Math.max(0, d / z)) : 0; return { x: P[i - 1].x + (P[i].x - P[i - 1].x) * k, y: P[i - 1].y + (P[i].y - P[i - 1].y) * k, dx: Math.sign(Math.round(P[i].x - P[i - 1].x)), dy: Math.sign(Math.round(P[i].y - P[i - 1].y)) }; } d -= z; } };
const part = (P, a, b) => { const Q = [point(P, a)]; let n = 0; for (let i = 1; i < P.length; i++) { n += dist(P[i], P[i - 1]); if (n > a + 0.5 && n < b - 0.5) Q.push(P[i]); } Q.push(point(P, b)); return Q; };
// 손가락에 가장 가까운 길 위의 자리
const near = (P, p, lo, hi) => { let n = 0, best = { d: lo, q: 1e9 }; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], z = dist(a, b), k = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (z * z))), d = Math.max(lo, Math.min(hi, n + k * z)), c = point(P, d), q = Math.hypot(p.x - c.x, p.y - c.y); if (n + z >= lo && n <= hi && q < best.q) best = { d, q }; n += z; } return best; };
const D2 = P => 'M' + P.map(p => `${p.x} ${p.y}`).join('L');

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), G = plan(L, port), { rooms, ways, cw, face } = G, keep = ctx.keep, N = L.ways.length;
    svg.style.touchAction = 'none';
    ctx.goal(L.goal);
    const left = ctx.pips({ n: TRY, icon: 'again', label: '남은 기회' }), lit = ctx.meter({ label: '켜진 통로' });
    keep.miss = Math.min(keep.miss || 0, TRY - 1); left(TRY - keep.miss);
    const layer = () => { const e = s('g'); svg.append(e); return e; };
    const kb = port ? 1 : 0.85, floor = port ? 952 : 633;

    /* 바깥과 건물 */
    const yard = layer(), base = layer(), hall = layer(), faces = layer(), strips = layer(), lamps = layer(), doors = layer(), beams = layer(), shows = layer(), wallsFront = layer(), signs = layer(), hits = layer(), people = layer(), top = layer();
    for (const e of [people, top]) e.setAttribute('pointer-events', 'none');
    const [sx0, sy0, sx1, sy1] = G.slab, half = (sx1 - sx0) / 2, mid = (sx0 + sx1) / 2, door = { x: mid, y: floor };
    if (sx0 > 190) yard.append(tree(56, floor, 1.25), tree(sx0 - 92, floor, 0.95), tree(sx1 + 92, floor, 0.95), tree(1144, floor, 1.25), lampPost(sx0 - 26, floor, 1.15), lampPost(sx1 + 26, floor, 1.15));
    const slab = rect(sx0, sy0, sx1 - sx0, sy1 - sy0 + 2, D.sky);
    base.append(slab, rect(sx0, sy0, sx1 - sx0, 6, C.sky), rect(sx0, sy0, 6, sy1 - sy0, C.sky), rect(sx1 - 6, sy0, 6, sy1 - sy0, C.sky));
    const lobby = rect(mid - 28, sy1 + 81, 56, floor - sy1 - 94, C.yel, { opacity: 0 }); // 나갈 사람이 서면 밝아지는 문
    wallsFront.append(s('g', { transform: `translate(${mid} ${floor})` }, front(half, floor - sy1)), lobby);

    /* 방과 전시물 */
    for (const R of rooms) {
      const kind = L.rooms[R.i], c = look[kind][0], [x, y, w, h] = R.rect, foot = port ? 28 : 26, k = Math.min((h - foot + 10) / tall[kind][0], (w - (R.lean ? cw + 8 : R.two ? cw * 1.4 : 0) - 4) / tall[kind][1], 1.5);
      const body = [[rect(x, y, w, R.wall, C[c]), C[c]], [rect(x, y + R.wall, w, h - R.wall, D[c]), D[c]], [rect(x, y + R.wall - 5, w, 5, C.white), C.white]]; hall.append(...body.map(b => b[0]));
      R.dim = k => body.forEach(([e, q]) => e.setAttribute('fill', k ? night(q, k) : q));
      R.show = obj({ x: R.x + R.lean * (cw / 2 + 3), y: R.bot - foot, k }, goods[kind](), eyePair(kind)); shows.append(R.show);
      R.ring = rect(x + 4, y + 4, w - 8, h - 8, 'none', { stroke: C.yel, 'stroke-width': 8, opacity: 0 }); hall.append(R.ring);
    }

    /* 통로 */
    const butt = { 'stroke-linecap': 'butt' };
    for (const z of ways) {
      const n = Math.max(1, Math.round((z.t1 - z.t0) / 54)), st = (z.t1 - z.t0) / n;
      z.g = s('g'); z.under = s('g'); z.up = s('g'); z.at = range(n).map(k => z.t0 + (k + 0.5) * st); z.on = z.at.map(() => null); faces.append(z.under); strips.append(z.g); lamps.append(z.up);
      const flat = (P, col) => P.slice(1).map((q, i) => { const p = P[i], x = Math.min(p.x, q.x), a = Math.abs(p.x - q.x), l = i > 0, r = i < P.length - 2; return Math.abs(p.y - q.y) < 0.5 && a > 1 ? rect(x - (p.x < q.x ? l : r) * (cw / 2), p.y - cw / 2 - face, a + (l + r) * (cw / 2) + 0.6, face + 1, col) : null; }).filter(Boolean);
      z.under.append(...flat(part(z.pts, z.t0, z.t1), D.ink)); z.g.append(line(D2(part(z.pts, z.t0, z.t1)), D.ink, cw, butt));
      z.seg = z.at.map((d, k) => {
        const P = part(z.pts, z.t0 + k * st, z.t0 + (k + 1) * st + (k < n - 1 ? 0.7 : 0)), p = point(z.pts, d), r = cw / 2 - 5, r2 = r * 0.45, X = p.x, Y = p.y;
        const wall = s('g', {}, ...flat(part(z.pts, z.t0 + k * st, z.t0 + (k + 1) * st), D.org)); z.under.append(wall);
        const pool = s('g', {}, line(D2(P), D.yel, cw, butt), poly(`${X - r},${Y - r2} ${X - r2},${Y - r} ${X + r2},${Y - r} ${X + r},${Y - r2} ${X + r},${Y + r2} ${X + r2},${Y + r} ${X - r2},${Y + r} ${X - r},${Y + r2}`, C.yel)); z.g.append(pool);
        const bulb = poly(`${X},${Y - 9} ${X + 9},${Y} ${X},${Y + 9} ${X - 9},${Y}`, C.white); z.up.append(bulb);
        return { wall, pool, bulb };
      });
      // 보안 광선: 등을 끈 통로를 가로지른다.
      const Z = [], P = part(z.pts, z.t0 + 4, z.t1 - 4), all = long(P);
      for (let d = 0, k = 0; d <= all; d += 17, k++) { const p = point(P, d), a = (k % 2 ? 1 : -1) * (cw / 2 - 5); Z.push({ x: p.x + (p.dy ? a : 0), y: p.y + (p.dx ? a : 0) }); }
      z.laser = line(D2(Z), C.red, 3, { opacity: 0, ...butt }); z.up.append(z.laser);
      z.hit = line(D2(part(z.pts, z.t0, z.t1)), 'transparent', cw + (port ? 34 : 18), butt); hits.append(z.hit);
      z.doors = [z.a, z.b].map((q, k) => gate(rooms[q], point(z.pts, k ? z.t1 : z.t0))); doors.append(...z.doors.map(d => d.g));
      if (z.brick) wallUp(z);
    }
    // 문: 방마다 통로가 닿는 자리. 지나고 나면 잠긴다.
    function gate(R, p) {
      const c = cw / 2, up = Math.abs(p.y - R.top) < 1, low = Math.abs(p.y - R.bot) < 1, [x, y, w, h] = up ? [p.x - c, R.top, cw, R.wall] : low ? [p.x - c, R.bot - 8, cw, 12] : [p.x - 6, p.y - c, 12, cw];
      const leaf = up ? [rect(x + 1, y + 5, w - 2, h - 5, C.brn), rect(x + w / 2, y + 5, w / 2 - 1, h - 5, D.brn), rect(x + w / 2 - 7, y + h / 2 + 2, 4, 7, C.yel), rect(x + w / 2 + 3, y + h / 2 + 2, 4, 7, C.yel)] : low ? [rect(x + 1, y, w - 2, h, C.brn), rect(x + 1, y + h - 5, w - 2, 5, D.brn)] : [rect(x, y + 1, w, h - 2, C.brn), rect(x + w / 2, y + 1, w / 2, h - 2, D.brn)];
      const shut = s('g', { opacity: 0 }, up ? [rect(x + 1, y + 5, w - 2, h - 5, C.ink), rect(x + 6, y + h / 2, w - 12, 5, C.red)] : [rect(x + (low ? 1 : 0), y + (low ? 0 : 1), w - (low ? 2 : 0), h - (low ? 0 : 2), C.ink), low ? rect(x + 6, y + h / 2 - 2.5, w - 12, 5, C.red) : rect(x + w / 2 - 2.5, y + 6, 5, h - 12, C.red)]);
      return { g: s('g', {}, up ? rect(x - 4, y, w + 8, h, C.white) : low ? rect(x - 4, y, w + 8, h, C.white) : rect(x, y - 4, w, h + 8, C.white), leaf, shut), shut };
    }
    // 벽돌로 막힌 통로
    function wallUp(z) {
      z.wall = s('g'); strips.append(z.wall); const P = part(z.pts, z.t0, z.t1), h = 14, w = 30, seen = new Set();
      P.slice(1).forEach((q, i) => {
        const p = P[i], c = cw / 2, x0 = Math.min(p.x, q.x) - (p.y === q.y ? (i || p.x > q.x ? (p.x < q.x ? i > 0 : i < P.length - 2) * c : 0) : c), x1 = Math.max(p.x, q.x) + (p.y === q.y ? (p.x < q.x ? i < P.length - 2 : i > 0) * c : c), y0 = Math.min(p.y, q.y) - c, y1 = Math.max(p.y, q.y) + c;
        z.wall.append(rect(x0, y0, x1 - x0, y1 - y0, D.brn));
        for (let r = Math.floor(y0 / h); r * h < y1; r++) for (let k = Math.floor(x0 / w) - 1; k * w < x1; k++) {
          const a = Math.max(x0, k * w + (r % 2 ? w / 2 : 0) + 1.5), b = Math.min(x1, k * w + (r % 2 ? w / 2 : 0) + w - 1.5), t = Math.max(y0, r * h + 1.5), u = Math.min(y1, r * h + h - 1.5), id = Math.round(a) + '/' + r;
          if (b - a > 4 && u - t > 3 && !seen.has(id)) { seen.add(id); z.wall.append(rect(a, t, b - a, u - t, (r * 7 + k * 3) % 5 ? C.brn : C.org)); }
        }
      });
      const c = point(z.pts, (z.t0 + z.t1) / 2); z.mark = obj({ x: c.x, y: c.y, k: port ? 1.1 : 0.95 }, hammer()); signs.append(z.mark);
    }

    /* 상태 */
    const men = L.men || 1; let used = 0, open = null, trail = [], busy = false, now = 0, drag = null, todo = [], entering = false, tick = 0;
    const M = range(men).map(i => { const home = { x: door.x + i * 62, y: door.y + 5 }, man = guardMan(i), el = obj({ ...home, k: kb }, man), ray = obj({ ...home, k: port ? 1 : 0.92 }, beam()); ray.setAttribute('opacity', 0); beams.append(ray); people.prepend(el); return { i, el, man, ray, home, room: null, start: null, walk: null, foot: 0 }; });
    const me = () => M[now], alive = z => (!z.brick || open === z.i), free = z => alive(z) && !(used >> z.i & 1), exits = r => ways.filter(z => free(z) && (z.a === r || z.b === r)), count = () => ways.filter(free).length;
    // 나갈 차례인 사람은 불 켜진 문 가운데, 기다리는 사람은 옆 기둥 앞에 선다.
    const lineUp = (ms = 260) => M.forEach((q, i) => { q.home.x = door.x + Math.max(0, i - now) * 62; if (q.room == null && q.el.p.x !== q.home.x) ctx.move(q.el, { x: q.home.x }, ms); });
    const setLamp = (z, k, on) => { if (z.on[k] === on) return; z.on[k] = on; const q = z.seg[k]; q.pool.setAttribute('opacity', on ? 1 : 0); q.wall.setAttribute('opacity', on ? 1 : 0); q.bulb.setAttribute('fill', on ? C.white : D.sky); return true; };
    const setWay = (z, on) => { z.at.forEach((_, k) => setLamp(z, k, on)); z.laser.setAttribute('opacity', on ? 0 : 1); z.doors.forEach(d => d.shut.setAttribute('opacity', on ? 0 : 1)); };
    const showBrick = (z, shut) => { z.wall.setAttribute('opacity', shut ? 1 : 0); for (const e of [z.g, z.under, z.up, ...z.doors.map(d => d.g)]) e.setAttribute('opacity', shut ? 0 : 1); };
    const penta = [0, 2, 4, 7, 9], ding = k => tone({ f: 523 * 2 ** (penta[k % 5] / 12 + Math.floor(k / 5)), t: 0.09, g: 0.13 });
    const [undo] = ctx.actions([{ label: '되돌리기', icon: 'undo', on: back }]);
    const mat = obj({ x: 0, y: 0 }, flag()); mat.setAttribute('opacity', 0); shows.append(mat);

    /* 갈 수 있는 통로 표시 */
    const arrows = s('g', { 'pointer-events': 'none' }); signs.append(arrows); let live = [];
    function cue() {
      arrows.replaceChildren(); live = []; const m = me(), at = m.room;
      rooms.forEach(R => { R.dim(at === R.i ? 0 : 0.42); R.open = at == null && exits(R.i).length > 0; });
      M.forEach((q, i) => q.man.lamp.setAttribute('fill', i < now ? D.grey : C.yel));
      if (at != null && !busy) for (const z of exits(at)) { const o = facing(z, at), p = point(o.P, o.t0 + 13), e = obj({ x: p.x, y: p.y, r: Math.atan2(p.dy, p.dx) * 180 / Math.PI, k: port ? 1.15 : 1 }, poly('-9,-13 11,0 -9,13', C.red)); arrows.append(e); live.push({ e, p }); }
      ways.forEach(z => z.mark?.setAttribute('opacity', open == null ? 1 : 0));
      undo.disabled = !trail.length || !!trail[trail.length - 1].kept || busy;
    }
    // 방 r 에서 본 통로: 걷는 방향으로 돌려놓은 길
    const facing = (z, r) => { const f = z.a === r; return { P: f ? z.pts : [...z.pts].reverse(), t0: f ? z.t0 : z.len - z.t1, at: f ? z.at : z.at.map(v => z.len - v), to: f ? z.b : z.a, len: z.len }; };

    ctx.loop((dt, t) => {
      tick += dt; const k = Math.sin(tick / 170);
      live.forEach(({ e, p }) => put(e, { x: p.x + p.dx * (k + 1) * 3.5, y: p.y + p.dy * (k + 1) * 3.5 }));
      const m = me(), pick = m.room == null && !busy; rooms.forEach(R => R.ring.setAttribute('opacity', pick && R.open ? 0.55 + 0.45 * k : 0)); lobby.setAttribute('opacity', pick ? 0.55 + 0.45 * k : 0);
      if (pick && !(drag?.place && drag.moved)) put(m.el, { y: m.home.y - Math.max(0, Math.sin(tick / 210)) * 5 });
      if (!busy && !ctx.over) { follow(); walk(m, dt); }
    });

    /* 걷기 */
    function set(z) { const m = me(), o = facing(z, m.room); m.walk = { z, ...o, d: 0, from: m.room, goal: o.len, auto: true, k: 0 }; undo.disabled = false; arrows.replaceChildren(); live = []; m.ray.setAttribute('opacity', 1); }
    function walk(m, dt) {
      const w = m.walk; if (!w) return;
      const gap = w.goal - w.d, mv = Math.sign(gap) * Math.min(Math.abs(gap), (w.auto ? 0.6 : 1.1) * (port ? 1 : 1.1) * dt);
      pose(m, w.d += mv, mv);
      if (w.d >= w.len - 0.5) arrive(m); else if (w.d <= 0.5 && w.goal <= 0.5) { m.walk = null; m.ray.setAttribute('opacity', 0); stand(m); cue(); if (!drag?.moved) step(); }
    }
    function pose(m, d, mv) {
      const w = m.walk, p = point(w.P, d), way = mv < 0 ? -1 : 1; m.foot += Math.abs(mv);
      put(m.el, { x: p.x, y: p.y + 12 - Math.abs(Math.sin(m.foot / 11)) * 4 }); const a = Math.sin(m.foot / 11) * 30; put(m.man.legs[0], { r: a }); put(m.man.legs[1], { r: -a });
      if (p.dx) m.man.setAttribute('transform', `scale(${p.dx * way < 0 ? -1 : 1} 1)`);
      put(m.ray, { x: p.x, y: p.y, r: Math.atan2(p.dy * way, p.dx * way) * 180 / Math.PI });
      w.at.forEach((q, k) => { if (setLamp(w.z, k, q > d + 2)) { ding(way > 0 ? w.k++ : Math.max(0, --w.k)); if (d > 0) noise({ t: 0.03, g: 0.05, f: 1500 }); } });
    }
    const stand = m => { put(m.man.legs[0], { r: 0 }); put(m.man.legs[1], { r: 0 }); const R = rooms[m.room]; put(m.el, { x: R.spot.x, y: R.spot.y + 12 }); };
    function arrive(m) {
      const w = m.walk; m.walk = null; m.ray.setAttribute('opacity', 0); setWay(w.z, false); used |= 1 << w.z.i; m.room = w.to; stand(m);
      trail.forEach(q => { if (!('e' in q)) q.kept = true; }); trail.push({ e: w.z.i, man: now, from: w.from }); tone({ f: 1700, to: 320, t: 0.12, type: 'sawtooth', g: 0.035 }); lit(count()); check();
    }
    async function check() {
      const m = me(), n = count(), wall = open == null && ways.some(z => z.brick && (z.a === m.room || z.b === m.room));
      if (L.back ? n === 1 && m.room === m.start : !n) { drag = null; return won(); }
      if (!exits(m.room).length && !wall) {
        if (now < men - 1) { drag = null; now++; todo = []; sfx.pick(); lineUp(); cue(); return; }
        drag = null; return alarm(n);
      }
      cue(); if (!drag?.moved) step();
    }

    /* 누르기와 끌기 */
    function enter(R) {
      const m = me(); m.room = m.start = R.i; trail.push({ start: R.i, man: now }); busy = entering = true; todo = []; sfx.pick(); cue();
      const a = { ...m.el.p }, b = { x: R.spot.x, y: R.spot.y + 12 }; undo.disabled = true;
      ctx.tween(320, k => put(m.el, { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * 70 }), ease.inout).then(() => { busy = entering = false; sfx.drop(); if (L.back) markStart(R); cue(); step(); });
    }
    function markStart(R) { put(mat, { x: Math.max(R.rect[0] + 14, R.spot.x - 32), y: R.spot.y + 12, k: port ? 1.1 : 1 }); mat.setAttribute('opacity', 1); }
    function tapRoom(R) {
      if (entering) return void todo.push(R.i);
      if (busy || ctx.over) return; const m = me();
      if (m.room == null) { if (exits(R.i).length) return enter(R); sfx.no(); return void shake(m); }
      if (m.walk) return void todo.push(R.i);
      if (R.i === m.room) return;
      const z = exits(m.room).find(q => q.a === R.i || q.b === R.i), b = open == null && ways.find(q => q.brick && [q.a, q.b].includes(R.i) && [q.a, q.b].includes(m.room));
      if (z) set(z); else if (b) smash(b); else refuse(R.i);
    }
    const to = r => exits(me().room).find(q => q.a === r || q.b === r);
    const refuse = r => { const m = me(); sfx.no(); shake(m); ways.filter(q => used >> q.i & 1 && [q.a, q.b].includes(r) && [q.a, q.b].includes(m.room)).forEach(zap); };
    // 걷는 동안 누르거나 그은 방은 todo 에 두었다가 차례로 간다.
    function step() {
      const m = me(); while (todo.length && todo[0] === m.room) todo.shift();
      if (!todo.length || m.room == null || m.walk || busy || ctx.over) return;
      const r = todo[0], z = to(r); if (z) return set(z); todo = []; refuse(r);
    }
    function tapWay(z) {
      if (busy || ctx.over || me().walk) return;
      if (z.brick && open == null) return smash(z);
      if (me().room != null && exits(me().room).includes(z)) return set(z);
      sfx.no(); shake(me()); if (used >> z.i & 1) zap(z);
    }
    // 다시 지나려 하면 막고 있는 광선이 굵어진다.
    async function zap(z) { for (const w of [8, 3, 8, 3]) { z.laser.setAttribute('stroke-width', w); await ctx.wait(110); } }
    async function shake(m) { const at = m.room, x = at == null ? m.home.x : rooms[at].spot.x; for (const d of [6, -6, 4, 0]) { if (m.walk || m.room !== at || busy) return; await ctx.move(m.el, { x: x + d }, 45); } }
    rooms.forEach(R => { R.hit = rect(...R.rect, 'transparent'); hits.append(R.hit); press(R.hit, () => tapRoom(R), look[L.rooms[R.i]][1] + ' 방'); });
    ways.forEach(z => press(z.hit, () => tapWay(z), `${look[L.rooms[z.a]][1]} 방과 ${look[L.rooms[z.b]][1]} 방 사이 ${z.brick ? '막힌 ' : ''}통로`));

    const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const roomAt = (p, pad = 0) => rooms.find(({ rect: [x, y, w, h] }) => p.x > x - pad && p.x < x + w + pad && p.y > y - pad && p.y < y + h + pad);
    ctx.on(svg, 'pointerdown', e => {
      if (drag || busy || ctx.over || e.button) return; const p = pt(e), m = me(), place = m.room == null;
      if (place && Math.hypot(p.x - m.home.x, p.y - m.home.y + 34) > 60) return;
      drag = { id: e.pointerId, p, x: e.clientX, y: e.clientY, place, moved: false, at: m.room };
    });
    ctx.on(window, 'pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return; const o = drag.p; drag.p = pt(e);
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) { drag.moved = true; todo = []; if (drag.place) sfx.pick(); }
      if (drag.moved) { if (drag.place) put(me().el, { x: drag.p.x, y: drag.p.y + 30 }); else trace(o, drag.p); }
    });
    // 손가락이 지나간 방을 차례로 적는다. 바로 앞 방으로 되돌아오면 마지막 것을 지운다.
    function trace(o, p) {
      const n = Math.ceil(Math.hypot(p.x - o.x, p.y - o.y) / 24) || 1;
      for (let i = 1; i <= n; i++) { const R = roomAt({ x: o.x + ((p.x - o.x) * i) / n, y: o.y + ((p.y - o.y) * i) / n }); if (!R || R.i === drag.at) continue; drag.at = R.i; const S = [me().room, ...todo]; if (S.length > 1 && S[S.length - 2] === R.i) todo.pop(); else todo.push(R.i); }
    }
    const lift = e => {
      if (!drag || e.pointerId !== drag.id) return; const d = drag, m = me(); if (d.moved && !d.place && !busy && e.type === 'pointerup') { trace(d.p, (d.p = pt(e))); follow(); } drag = null; if (!d.moved) return;
      if (d.place) { const R = roomAt(d.p, 8); if (R && e.type === 'pointerup' && exits(R.i).length) enter(R); else { if (R) sfx.no(); ctx.move(m.el, m.home, 240); } return; }
      // 방 안에서 놓으면 그 방까지, 통로에서 놓으면 손가락이 절반쯤 갔을 때만 끝까지 간다.
      const w = m.walk; if (w && !w.auto) { w.auto = true; if (!todo.length) w.goal = Math.max(w.d, near(w.P, d.p, 0, w.len).d) > w.len * 0.42 ? w.len : 0; } else step();
    };
    ctx.on(window, 'pointerup', lift); ctx.on(window, 'pointercancel', lift);
    // 손가락이 간 통로로 따라 걷는다.
    function follow() {
      if (!drag?.moved || drag.place) return; const m = me(), p = drag.p; if (m.room == null) return;
      while (todo.length && todo[0] === m.room) todo.shift();
      if (todo.length) {
        const z = to(todo[0]), w = m.walk;
        if (z) { if (w && w.z !== z) { w.auto = false; w.goal = 0; return; } if (!w) set(z); m.walk.auto = false; m.walk.goal = m.walk.len; return; }
        if (w && ways.some(q => q !== w.z && free(q) && [q.a, q.b].includes(w.to) && [q.a, q.b].includes(todo[0]))) { w.auto = false; w.goal = w.len; return; }
        const r = todo[0]; todo = []; if (!w) refuse(r);
      }
      if (!m.walk) {
        if (roomAt(p) === rooms[m.room]) return;
        const c = exits(m.room).map(z => { const o = facing(z, m.room); return { z, q: near(o.P, p, o.t0, o.len).q }; }).sort((a, b) => a.q - b.q)[0];
        if (!c || c.q > 70) return; set(c.z);
      }
      const w = m.walk; w.auto = false; w.goal = near(w.P, p, Math.max(0, w.d - 170), Math.min(w.len, w.d + 170)).d; if (roomAt(p) === rooms[w.to] && w.d > w.t0) w.goal = w.len;
    }

    /* 벽 뚫기 */
    async function smash(z) {
      busy = true; open = z.i; cue(); trail.push({ brick: z.i }); const R = [...z.wall.children].map(e => ({ e, a: +e.getAttribute('x'), b: +e.getAttribute('y'), v: Math.random() * 2 - 1, u: Math.random() }));
      for (const at of [0, 0.11, 0.24]) { noise({ t: 0.09, g: 0.4, f: 500, at }); tone({ f: 130, to: 60, t: 0.1, g: 0.3, at }); }
      const c = z.mark.p, m = obj({ x: c.x, y: c.y, k: 1.3 }, hammer()); top.append(m); for (const r of [-46, 20, -46, 20]) await ctx.move(m, { r }, 75); m.remove();
      for (const e of [z.g, z.under, z.up, ...z.doors.map(d => d.g)]) e.setAttribute('opacity', 1); z.at.forEach((_, k) => setLamp(z, k, false)); z.laser.setAttribute('opacity', 0);
      await ctx.tween(420, k => R.forEach(q => q.e.setAttribute('transform', `translate(${q.v * 70 * k} ${(q.u * -60 + 130 * k) * k}) rotate(${q.v * 160 * k} ${q.a} ${q.b})`)) || z.wall.setAttribute('opacity', 1 - k * k), ease.line);
      R.forEach(q => q.e.removeAttribute('transform')); z.wall.setAttribute('opacity', 0);
      for (let k = 0; k < z.at.length; k++) { setLamp(z, k, true); ding(k); await ctx.wait(45); }
      busy = false; lit(count()); cue();
    }

    /* 되돌리기, 경보, 끝 */
    async function back() {
      const q = trail[trail.length - 1], w = me().walk; todo = []; if (busy) return;
      if (w) { w.auto = true; w.goal = 0; return; } // 걷는 중이면 돌아선다
      if (!q || q.kept) return; busy = true; trail.pop();
      if ('e' in q) {
        const z = ways[q.e]; now = q.man; const m = me(), o = facing(z, q.from); z.laser.setAttribute('opacity', 0); m.walk = { z, ...o, k: z.at.length }; m.room = q.from; sfx.slide();
        await ctx.tween(300, k => pose(m, o.len * (1 - k), -6), ease.inout); m.walk = null; m.ray.setAttribute('opacity', 0); setWay(z, true); used &= ~(1 << z.i); stand(m);
      } else if ('brick' in q) { const z = ways[q.brick]; open = null; showBrick(z, true); sfx.drop(); } else { now = q.man; const m = me(); m.room = m.start = null; mat.setAttribute('opacity', 0); await ctx.move(m.el, m.home, 260); }
      busy = false; lit(count()); lineUp(); cue();
    }
    async function alarm(n) {
      busy = true; keep.trail = []; keep.miss++; left(TRY - keep.miss); cue(); const m = me(), rest = ways.filter(free), say = obj({ x: m.el.p.x, y: m.el.p.y - 78 * kb, k: 0.2 }, poly('-24,-58 24,-58 24,-10 8,-10 0,6 -8,-10 -24,-10', C.white), rect(-4.5, -50, 9, 21, C.red), rect(-4.5, -25, 9, 9, C.red));
      top.append(say); ctx.move(say, { k: port ? 1.15 : 1 }, 160, ease.back);
      for (let k = 0; k < 4; k++) { tone({ f: 880, t: 0.15, type: 'square', g: 0.06 }); tone({ f: 660, t: 0.15, type: 'square', g: 0.06, at: 0.17 }); slab.setAttribute('fill', C.red); rest.forEach(z => z.g.setAttribute('opacity', 1)); await ctx.wait(190); slab.setAttribute('fill', D.sky); rest.forEach(z => z.g.setAttribute('opacity', 0.25)); await ctx.wait(130); }
      rest.forEach(z => z.g.setAttribute('opacity', 1)); say.remove();
      if (keep.miss >= TRY) { keep.miss = 0; return ctx.lose({ say: L.back && n < 2 ? '처음 방으로 돌아오지 못했습니다.' : `등이 켜진 통로가 ${cnt(n, '개')} 있습니다.` }); }
      // 불을 다시 켜고 처음부터
      mat.setAttribute('opacity', 0); now = 0; todo = []; M.forEach((q, i) => { q.room = q.start = null; stop(q); q.home.x = door.x + i * 62; ctx.move(q.el, q.home, 420); });
      for (const z of ways) if (used >> z.i & 1) { setWay(z, true); if (!z.brick) { sfx.tap(); await ctx.wait(28); } }
      if (open != null) { showBrick(ways[open], true); sfx.drop(); }
      used = 0; open = null; trail = keep.trail = []; await ctx.wait(200); busy = false; lit(count()); cue();
    }
    const stop = q => { q.walk = null; q.ray.setAttribute('opacity', 0); put(q.man.legs[0], { r: 0 }); put(q.man.legs[1], { r: 0 }); };
    // 모두 꺼지면 전시물이 눈을 뜬다.
    async function won() {
      busy = true; cue(); undo.disabled = true; const n = keep.miss + 1; await ctx.wait(260);
      slab.setAttribute('fill', C.ink); rooms.forEach(R => R.dim(0.66)); noise({ t: 0.2, g: 0.2, f: 300 }); tone({ f: 200, to: 70, t: 0.3, g: 0.2 }); await ctx.wait(380);
      for (const R of rooms) { R.show.querySelector('.eyes').setAttribute('opacity', 1); ding(R.i); const y = R.show.p.y; ctx.move(R.show, { y: y - 14 }, 90).then(() => ctx.move(R.show, { y }, 150, ease.in)); await ctx.wait(70); }
      await ctx.wait(420); keep.miss = 0; keep.trail = []; ctx.win({ stars: 4 - n, say: n > 1 ? `${times(n)} 만에 모두 껐습니다.` : '한 번에 모두 껐습니다.' });
    }

    ways.forEach(z => { if (z.brick) { setWay(z, true); showBrick(z, true); } else setWay(z, true); });
    // 화면을 돌리면 걷던 데까지 다시 놓는다
    for (const q of (trail = keep.trail ||= [])) {
      if ('brick' in q) { open = q.brick; showBrick(ways[open], false); continue; }
      now = q.man; const m = me();
      if ('e' in q) { const z = ways[q.e]; used |= 1 << z.i; setWay(z, false); m.room = z.a === q.from ? z.b : z.a; } else { m.room = m.start = q.start; if (L.back) markStart(rooms[q.start]); }
      stand(m);
    }
    lit(count()); if (me().room != null) check(); else cue(); lineUp(0);
    ctx.hint(() => L.men ? '문이 홀수 개인 방을 모두 찾아보세요.' : L.bricks ? '문이 홀수 개인 방이 몇 곳인가요? 통로를 하나 뚫으면 문이 늘어납니다.' : L.back ? '처음 방으로 돌아오려면 방마다 문이 짝수 개여야 합니다.' : '방마다 문을 세어 보세요. 들어갔다 나오면 문을 두 개 씁니다.');
    ctx.stage.__t = { L, rooms, ways, M, tapRoom, get at() { return me().room; }, get used() { return used; }, get open() { return open; }, get now() { return now; }, get busy() { return busy || !!me().walk; }, point, miss: () => keep.miss };
  },
};
