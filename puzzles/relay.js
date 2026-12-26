// 번역 릴레이: 편지를 가게에서 가게로 보내 잘못 옮긴 낱말을 가장 적게 만든다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, press, range, rng, shuffle, sum, cnt, josa, tone, noise, sfx, ease } from '../js/core.js';
import { shop, mast, ledge, block, mail, reader, hands, names } from './relay.art.js';
import { wood } from './seoul.art.js';

/* ── 단계 ── 줄: [가게, 가게, 낱말 100개 가운데 잘못 옮기는 수]. marks 는 별 셋·둘·하나를 받는 가장 큰 수 */
const five = [['en', 'fr', 10], ['en', 'es', 15], ['en', 'ja', 41], ['fr', 'es', 5], ['fr', 'ko', 20], ['fr', 'ja', 23], ['es', 'ko', 10], ['es', 'ja', 25], ['ko', 'ja', 30]];
const nine = [['en', 'de', 23], ['de', 'ru', 3], ['fr', 'ar', 23], ['ar', 'zh', 21], ['es', 'ko', 10], ['ko', 'ja', 30], ['en', 'fr', 10], ['de', 'ar', 13], ['ru', 'zh', 4], ['fr', 'es', 5], ['ar', 'ko', 9], ['zh', 'ja', 9], ['de', 'fr', 4], ['de', 'zh', 10], ['fr', 'ko', 20], ['ar', 'ja', 6]];
export const levels = [
  { goal: '영어 편지를 한국어로 보내세요. 줄에 적힌 수만큼 낱말이 잘못 옮겨집니다.', from: 'en', to: 'ko', wires: five, marks: [25, 30, 40] },
  { goal: '영어 편지를 일본어로 보내세요. 바로 보내면 낱말 41개가 잘못됩니다.', from: 'en', to: 'ja', wires: five, marks: [33, 40, 40] },
  { goal: '바로 보내기보다 거쳐서 보내는 편이 나은 두 가게를 이으세요. 세 쌍입니다.', pairs: 3, tries: 3, wires: five },
  { goal: '답장을 보낼 차례입니다. 일본어 편지를 영어로 보내세요.', from: 'ja', to: 'en', wires: nine, marks: [30, 33, 39] },
  { goal: '한국어 편지를 모든 가게에 보내세요. 잘못된 낱말의 합이 가장 작아야 합니다.', from: 'ko', all: true, wires: nine, marks: [139, 150, 175] },
];

/* ── 셈 ── */
export const shops = L => [...new Set(L.wires.flatMap(w => [w[0], w[1]]))];
export const wireOf = (L, a, b) => L.wires.find(w => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a));
export const next = (L, a) => L.wires.filter(w => w[0] === a || w[1] === a).map(w => [w[0] === a ? w[1] : w[0], w[2]]);
// a 에서 b 로 가는 모든 길(같은 가게는 한 번만), 잘못되는 수가 적은 것부터
export function paths(L, a, b) { const out = []; const go = (v, n, p) => { if (v === b) return void out.push({ n, p }); for (const [w, k] of next(L, v)) if (!p.includes(w)) go(w, n + k, [...p, w]); }; go(a, 0, [a]); return out.sort((x, y) => x.n - y.n || x.p.length - y.p.length); }
export const direct = (L, a, b) => wireOf(L, a, b)?.[2] ?? null;
export const around = (L, a, b) => paths(L, a, b).find(q => q.p.length > 2);
export const better = (L, a, b) => { const d = direct(L, a, b); return d == null || around(L, a, b).n < d; };
export const goodPairs = L => shops(L).flatMap((a, i, z) => z.slice(i + 1).map(b => [a, b])).filter(([a, b]) => better(L, a, b));
// 한 곳에서 모든 가게로: 가게마다 가장 적은 수와 바로 앞 가게
export function reach(L, from) { const n = { [from]: 0 }, prev = {}, open = new Set(shops(L)); while (open.size) { const v = [...open].filter(q => q in n).sort((a, b) => n[a] - n[b])[0]; open.delete(v); for (const [w, k] of next(L, v)) if (!(w in n) || n[v] + k < n[w]) { n[w] = n[v] + k; prev[w] = v; } } return { n, prev, total: sum(Object.values(n)) }; }
export const stars = (L, n) => (n <= L.marks[0] ? 3 : n <= L.marks[1] ? 2 : n <= L.marks[2] ? 1 : 0);

/* ── 동네 ── 가게 자리(바닥 가운데), 숫자표 자리(0~1), 줄을 매단 곳(0 지붕 위 기둥, 1 왼쪽 처마, 2 오른쪽 처마) */
const TOWN = {
  small: {
    land: { k: 1.1, fs: 28, at: { fr: [154, 197], ja: [127, 608], en: [224, 388], es: [518, 424], ko: [781, 546] }, tag: { 'en-fr': 0.45, 'en-es': 0.32, 'en-ja': 0.55, 'fr-es': 0.62, 'fr-ko': 0.55, 'fr-ja': 0.5, 'es-ko': 0.51, 'es-ja': 0.19, 'ko-ja': 0.73 }, hook: { 'en-fr': '22', 'en-es': '21', 'en-ja': '11', 'fr-es': '21', 'fr-ko': '00', 'fr-ja': '11', 'es-ko': '21', 'es-ja': '12', 'ko-ja': '12' } },
    port: { k: 1, fs: 28, at: { en: [147, 213], fr: [329, 442], ja: [494, 186], es: [86, 569], ko: [485, 653] }, tag: { 'en-fr': 0.35, 'en-es': 0.63, 'en-ja': 0.32, 'fr-es': 0.39, 'fr-ko': 0.54, 'fr-ja': 0.29, 'es-ko': 0.22, 'es-ja': 0.42, 'ko-ja': 0.23 }, hook: { 'en-fr': '20', 'en-es': '11', 'en-ja': '00', 'fr-es': '10', 'fr-ko': '20', 'fr-ja': '01', 'es-ko': '21', 'es-ja': '01', 'ko-ja': '22' } },
  },
  big: {
    land: { k: 0.95, fs: 29, at: { en: [103, 194], de: [418, 195], ru: [726, 176], fr: [243, 380], ar: [536, 418], zh: [791, 343], es: [111, 611], ko: [413, 611], ja: [761, 610] }, tag: { 'en-de': 0.69, 'de-ru': 0.66, 'fr-ar': 0.31, 'ar-zh': 0.31, 'es-ko': 0.51, 'ko-ja': 0.48, 'en-fr': 0.56, 'de-ar': 0.64, 'ru-zh': 0.38, 'fr-es': 0.69, 'ar-ko': 0.8, 'zh-ja': 0.56, 'de-fr': 0.45, 'de-zh': 0.37, 'fr-ko': 0.62, 'ar-ja': 0.54 }, hook: { 'en-de': '00', 'de-ru': '00', 'fr-ar': '21', 'ar-zh': '21', 'es-ko': '01', 'ko-ja': '21', 'en-fr': '20', 'de-ar': '21', 'ru-zh': '22', 'fr-es': '10', 'ar-ko': '10', 'zh-ja': '22', 'de-fr': '10', 'de-zh': '21', 'fr-ko': '21', 'ar-ja': '20' } },
    port: { k: 0.88, fs: 32, at: { en: [110, 154], de: [298, 200], ru: [510, 159], fr: [86, 447], ar: [274, 406], zh: [493, 385], es: [81, 667], ko: [317, 670], ja: [503, 639] }, tag: { 'en-de': 0.21, 'de-ru': 0.72, 'fr-ar': 0.78, 'ar-zh': 0.28, 'es-ko': 0.2, 'ko-ja': 0.79, 'en-fr': 0.45, 'de-ar': 0.64, 'ru-zh': 0.6, 'fr-es': 0.66, 'ar-ko': 0.86, 'zh-ja': 0.67, 'de-fr': 0.67, 'de-zh': 0.76, 'fr-ko': 0.4, 'ar-ja': 0.71 }, hook: { 'en-de': '20', 'de-ru': '01', 'fr-ar': '01', 'ar-zh': '20', 'es-ko': '20', 'ko-ja': '01', 'en-fr': '11', 'de-ar': '22', 'ru-zh': '22', 'fr-es': '22', 'ar-ko': '20', 'zh-ja': '22', 'de-fr': '10', 'de-zh': '20', 'fr-ko': '21', 'ar-ja': '20' } },
  },
};
const len = P => P.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
const along = (P, d) => { for (let i = 1; i < P.length; i++) { const z = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= z || i === P.length - 1) { const q = z ? Math.max(0, Math.min(1, d / z)) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q]; } d -= z; } };
const nearest = (P, x, y) => { let best = 1e9, at = 0, d = 0; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], dx = b[0] - a[0], dy = b[1] - a[1], z = Math.hypot(dx, dy) || 1, k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (z * z))), q = Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); if (q < best - 0.01) { best = q; at = d + z * k; } d += z; } return { q: best, d: at }; };
const inside = (q, p, z = 0) => p.x > q[0] - z && p.x < q[0] + q[2] + z && p.y > q[1] - z && p.y < q[1] + q[3] + z;
const tint = ['#D6E0F8', '#C8D4F0', '#EFF4FF'];

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), M = TOWN[L.wires.length > 9 ? 'big' : 'small'][port ? 'port' : 'land'], K = M.k, at = M.at, ids = shops(L), keep = ctx.keep, mode = L.pairs ? 'pairs' : L.all ? 'all' : 'one';
    const layer = pass => { const e = s('g'); svg.append(e); if (pass) e.setAttribute('pointer-events', 'none'); return e; }, back = layer(true), towers = layer(true), ties = layer(true), street = layer(), cable = layer(true), tags = layer(), panel = layer(true), top = layer(true);
    let busy = false, muted = 0, touched = false; ctx.goal(L.goal);

    /* 뒷동네: 옅은 집들이 언덕을 따라 늘어선다 */
    const r = rng(9), row = (y, h) => { for (let x = -340 - r() * 60; x < W + 340;) { const w = 58 + r() * 52, hh = h * (0.62 + r() * 0.5), a = tint[r() < 0.5 ? 0 : 1], gable = r() < 0.55; back.append(rect(x, y - hh, w, hh + 40, a), gable ? poly(`${x - 5},${y - hh} ${x + w + 5},${y - hh} ${x + w / 2},${y - hh - 26}`, tint[a === tint[0] ? 1 : 0]) : rect(x - 3, y - hh - 7, w + 6, 8, tint[a === tint[0] ? 1 : 0]), ...range(Math.floor(w / 27)).flatMap(i => range(2).map(j => (r() < 0.75 ? rect(x + 10 + i * 25, y - hh + 14 + j * 26, 12, 15, tint[2]) : null))).filter(Boolean)); x += w + 2 + r() * 8; } };
    for (let y = 120, i = 0; y < H + 90; y += 92, i++) row(y, 92);

    /* 가게 */
    const S = {}, fold = M.fs, hookAt = (id, p) => [at[id][0] + [0, -76, 76][p] * K, at[id][1] + [-164, -100, -100][p] * K], rest = id => [at[id][0] + 37 * K, at[id][1] - 58 * K];
    const used = new Set(L.wires.flatMap(([a, b]) => [a + M.hook[`${a}-${b}`][0], b + M.hook[`${a}-${b}`][1]]));
    for (const id of [...ids].sort((a, b) => at[a][1] - at[b][1])) {
      const [x, y] = at[id], art = shop(id, fold), body = obj({ x: 0, y: 0, k: K }, used.has(id + 0) && mast(-90), art, ...[1, 2].filter(p => used.has(id + p)).map(p => { const d = p === 1 ? -1 : 1; return s('g', {}, line(`M${d * 58} -100H${d * 76}`, C.brn, 6), circ(d * 76, -100, 6, C.ink), circ(d * 76, -100, 2.4, C.grey)); }));
      towers.append(s('g', { transform: `translate(${x} ${y}) scale(${K})` }, block(140, (H + 330 - y) / K, ids.indexOf(id))));
      const g = obj({ x, y }, s('g', { transform: `scale(${K})` }, ledge()), rect(-76 * K, -150 * K, 152 * K, 172 * K, 'transparent'), body); street.append(g); S[id] = { id, x, y, el: g, body, art, box: [x - 72 * K, y - 148 * K, 144 * K, 166 * K] }; press(g, () => tap(id), names[id] + ' 가게');
    }
    /* 줄과 숫자표 */
    const wires = L.wires.map(([a, b, n]) => {
      const id = `${a}-${b}`, [pa, pb] = [...M.hook[id]].map(Number), p = hookAt(a, pa), q = hookAt(b, pb), z = Math.hypot(q[0] - p[0], q[1] - p[1]), sag = 8 + z * 0.07, c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag], P = range(21).map(i => { const t = i / 20, u = 1 - t; return [u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]; });
      const rope = line('M' + P.map(v => v.map(v => v.toFixed(1)).join(' ')).join('L'), C.ink, 4, { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); cable.append(rope);
      const [x, y] = along(P, len(P) * M.tag[id]), w = port ? 56 : 54, card = obj({ x, y }, rect(-38, -30, 76, 80, 'transparent'), rect(-w / 2, -4, w, 42, C.white), rect(-w / 2, 33, w, 5, D.white), txt(0, 27, n, { size: 30, color: C.red }), rect(-5, -16, 10, 17, C.yel), rect(1, -16, 4, 17, D.yel));
      tags.append(card); const e = { id, a, b, n, P, rope, card, x, y }; press(card, () => pull(e), `${josa(names[a], '과/와')} ${names[b]} 사이 ${n}`); return e;
    });
    const wire = (a, b) => wires.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)), other = (e, a) => (e.a === a ? e.b : e.a), lanes = {}, lane = (e, a) => (lanes[e.id + a] ??= (() => {
      const A = rest(a), B = rest(other(e, a)), P = [A, ...(e.a === a ? e.P : [...e.P].reverse()), B], S = [0], T = [0], dx = B[0] - A[0], dy = B[1] - A[1], n = dx * dx + dy * dy, all = len(P);
      for (let i = 1; i < P.length; i++) { S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); T.push(Math.max(T[i - 1], Math.min(1, ((P[i][0] - A[0]) * dx + (P[i][1] - A[1]) * dy) / n))); }
      return { A, B, P, S, T, dx, dy, n, L: all, a: S[1], b: S[S.length - 2] };
    })());
    const part = (q, d) => Math.max(0, Math.min(1, (d - q.a) / (q.b - q.a)));

    /* 맨 아래 길가의 나무 */
    const trees = s('g', { 'pointer-events': 'none' }); street.append(trees); for (let x = -330; x < W + 340; x += 64 + r() * 46) trees.append(wood(x, H + (port ? 12 : 74) + r() * 10, 0.95 + r() * 0.35, r() < 0.4 ? 'lime' : 'grn')); trees.append(rect(-400, H + (port ? 20 : 82), W + 800, 400, '#9CABCB'));

    /* 큰 편지: 낱말 100개. set(n) 으로 잘못된 낱말을 늘린다 */
    function sheet(x, y, w, h, o = {}) {
      const g = obj({ x, y }), fs = port ? 28 : 27, head = o.head ?? fs + 16, cw = (w - 24) / 10, ch = (h - head - 12) / 10, q = rng(o.seed || 3), label = txt(14, fs + 7, o.label || '잘못된 낱말', { size: fs, anchor: 'start' }), num = txt(w - 14, fs + 9, '0', { size: fs + 8, anchor: 'end', color: C.red }), none = txt(w / 2, h / 2 + 20, '', { size: fs });
      g.append(poly(`0,0 ${w},0 ${w},${h} 0,${h}`, C.white), o.band && rect(0, 0, 8, h, C[o.band]), rect(0, h - 6, w, 6, D.white), rect(12, head - 4, w - 24, 3, C.grey), label, num);
      const cell = range(100).map(i => { const cx = 12 + (i % 10) * cw, cy = head + 4 + Math.floor(i / 10) * ch, z = cw * (0.5 + q() * 0.32), t = Math.max(5, ch * 0.42), a = rect(cx + 1, cy + (ch - t) / 2, z, t, C.ink), u = (cw - 5) / 5, b = line(`M${(cx + 1).toFixed(1)} ${(cy + ch * 0.82).toFixed(1)}` + range(5).map(k => `l${u.toFixed(1)} ${(k % 2 ? 1 : -1) * ch * 0.66}`).join(''), C.red, Math.max(2.8, ch * 0.16)); b.style.display = 'none'; g.append(a, b); return { a, b }; });
      const order = shuffle(range(100), rng(o.seed || 3)); let now = 0; g.append(none);
      g.set = (n, text) => { n = Math.max(0, Math.min(100, Math.round(n))); while (now < n) { const c = cell[order[now++]]; c.a.style.display = 'none'; c.b.style.display = ''; } while (now > n) { const c = cell[order[--now]]; c.a.style.display = ''; c.b.style.display = 'none'; } num.textContent = text ?? n; }; g.none = t => { none.textContent = t; cell.forEach(c => (c.a.style.display = t ? 'none' : '')); if (t) num.textContent = ''; }; g.name = t => (label.textContent = t); return g;
    }
    const person = (x, y, w, h, o) => { const k = o.r / 60, face = reader(o), page = sheet(x, y, w, h, o); put(face, { x: x + w / 2, y: y - 18 * k }); const c = o.shirt || 'grn', m = x + w / 2, b = y + h, hy = y + h * 0.46, sleeve = (q, d) => poly(`${q + d * 30},${hy - 74 * k} ${q - d * 10},${hy - 34 * k} ${q - d * 22},${hy + 16 * k} ${q - d * 4},${hy + 20 * k} ${q + d * 30},${hy}`, d > 0 ? C[c] : D[c]);
      panel.append(...(o.bare ? [] : [poly(`${m - 92 * k},${b - 20} ${m + 92 * k},${b - 20} ${m + 88 * k},${b + 52 * k} ${m - 88 * k},${b + 52 * k}`, C[c]), poly(`${m + 52 * k},${b - 20} ${m + 92 * k},${b - 20} ${m + 88 * k},${b + 52 * k} ${m + 56 * k},${b + 52 * k}`, D[c]), poly(`${m - 88 * k},${b + 52 * k} ${m + 88 * k},${b + 52 * k} ${m + 82 * k},${H + 300} ${m + 12 * k},${H + 300} ${m},${b + 100 * k} ${m - 12 * k},${H + 300} ${m - 82 * k},${H + 300}`, C.ink), poly(`${m + 50 * k},${b + 52 * k} ${m + 88 * k},${b + 52 * k} ${m + 82 * k},${H + 300} ${m + 50 * k},${H + 300}`, D.ink)]), sleeve(x, 1), sleeve(x + w, -1), face, page, hands(x, x + w, hy, o.hand || 1)); const e = { face, page, n: 0, set(n, t) { e.n = n; page.set(n, t); face.mood(n > 33 ? 2 : n > 15 ? 1 : 0); face.look(((n % 5) - 2) * 1.6); } }; return e; };
    let reads, duo;
    if (mode === 'pairs' && !port) { const b = block(316, H + 300, 0); b.setAttribute('transform', 'translate(1043 20)'); panel.append(b, rect(873, 2, 340, 12, C.white), rect(873, 14, 340, 8, C.grey), ...[106, 396].flatMap(y => [rect(948, y - 78, 190, 90, C.white), rect(957, y - 69, 172, 80, '#FFE9A8'), rect(957, y - 69, 172, 12, C.yel)])); }
    if (mode === 'pairs') duo = port ? [person(14, 772, 276, 176, { r: 34, label: '바로', band: 'sky', shirt: 'sky', hand: 0.7, seed: 5 }), person(310, 772, 276, 176, { r: 34, label: '거쳐서', band: 'org', shirt: 'org', hair: 'ink', hand: 0.7, seed: 8 })] : [person(908, 106, 270, 200, { r: 40, label: '바로', band: 'sky', shirt: 'sky', hand: 0.8, bare: true, seed: 5 }), person(908, 396, 270, 200, { r: 40, label: '거쳐서', band: 'org', shirt: 'org', hair: 'ink', hand: 0.8, bare: true, seed: 8 })];
    else reads = port ? person(118, 748, 364, 206, { r: 42, hand: 0.9 }) : person(906, 196, 276, 330, { r: 60 });

    /* 편지 한 통: 가게 앞에 걸려 있다가 줄을 타고 미끄러진다 */
    const post = (id, n = 0, band) => { const [x, y] = rest(id), e = mail(K * 1.06, band); put(e, { x, y }); e.bad(n); top.append(e); return e; };
    const hop = async (id, h = 10) => { const e = S[id].body; await ctx.move(e, { y: -h, k: K }, 90); ctx.move(e, { y: 0, k: K }, 150, ease.in); };
    const work = id => { const m = S[id].art.man; ctx.tween(420, k => { put(m.pen, { r: Math.sin(k * 26) * 16 }); put(m.head, { r: Math.sin(k * 13) * 6 }); }, ease.line); range(4).forEach(i => noise({ t: 0.03, g: 0.1, f: 2600, at: i * 0.07 })); };
    const shake = async e => { const x = e.p.x; for (const d of [6, -6, 4, 0]) await ctx.move(e, { x: x + d }, 50); }, glow = e => { e.hot = true; e.rope.setAttribute('stroke', C.org); e.rope.setAttribute('stroke-width', 9); }, dim = e => { e.hot = false; e.rope.setAttribute('stroke', C.ink); e.rope.setAttribute('stroke-width', 4); };
    const tick = (() => { let m = 0; return n => { if (n !== m) { if (n > m) { noise({ t: 0.025, g: 0.07, f: 3200 }); if (n % 3 === 0) tone({ f: 620 - n * 4, t: 0.03, g: 0.04 }); } m = n; } }; })();
    const clear = () => { for (const k in keep) delete keep[k]; };

    /* 한 통을 보내기(1·2·4단계)와 모든 가게에 보내기(5단계): 편지를 손으로 끌면 줄을 따라간다 */
    const start = () => (mode === 'one' ? keep.trail?.[keep.trail.length - 1] || L.from : L.from), has = {}, letters = {}, sent = []; let cur = mode === 'pairs' ? null : start(), bead = null;
    const base = id => (mode === 'one' ? keep.n || 0 : has[id]), ends = () => (mode === 'one' ? cur && [cur] : Object.keys(has)), goes = a => wires.filter(e => (e.a === a || e.b === a) && (mode === 'one' || !(other(e, a) in has)));
    // 지금 보낼 수 있는 줄은 굵어지고, 편지가 갈 쪽으로 흰 점이 흐른다.
    const flow = s('g'); cable.append(flow); let run = 0;
    const open = on => { const G = on && mode !== 'pairs' ? ends().flatMap(a => goes(a).filter(e => !e.hot).map(e => [e, a])) : []; wires.forEach(e => e.hot || e.rope.setAttribute('stroke-width', G.some(g => g[0] === e) ? 9 : 4)); flow.replaceChildren(...G.map(([e, a]) => line('M' + (e.a === a ? e.P : [...e.P].reverse()).map(v => v.map(n => n.toFixed(1)).join(' ')).join('L'), C.white, 4, { 'stroke-dasharray': '1 17', 'stroke-linecap': 'round' }))); };
    ctx.loop(dt => { if (flow.firstChild) flow.setAttribute('stroke-dashoffset', -(run = (run + dt / 22) % 18)); });
    const can = (b, on) => { b.disabled = !on; b.style.visibility = on ? '' : 'hidden'; };
    const glide = (el, [x, y], dt) => { const k = dt == null ? 1 : 1 - Math.exp(-dt / 45), dx = (x - el.p.x) * k; put(el, { x: el.p.x + dx, y: el.p.y + (y - el.p.y) * k, r: dt == null ? 0 : Math.max(-16, Math.min(16, dx * -1.1)) }); };
    const place = (B, d, dt) => { B.d = Math.max(0, Math.min(B.q.L, d)); const n = base(B.from) + Math.round(B.e.n * part(B.q, B.d)); glide(B.el, along(B.q.P, B.d), dt); B.el.bad(n); reads.set(n); tick(n); };
    const hold = (from, e) => ({ from, e, q: lane(e, from), d: 0, el: mode === 'one' ? letters.one : post(from, base(from)) });
    async function slide(B, to, ms) { busy = true; const d0 = B.d; await ctx.tween(ms ?? 220 + Math.abs(to - d0) * 1.5, k => place(B, d0 + (to - d0) * k), ease.inout); busy = false; }
    async function fly(B, e) { busy = true; B.e = e; B.q = lane(e, B.from); const [x, y] = rest(other(e, B.from)); await ctx.move(B.el, { x, y, r: 0 }, 170); busy = false; arrive(B); } // 가게 위에서 놓으면 그 가게로 간다
    async function drop(B, up) { // 줄의 절반을 넘겨 놓으면 도착하고, 그 밖에는 제자리로 돌아온다
      bead = null; if (up && B.on && B.d > B.q.L * 0.5) { await slide(B, B.q.L); arrive(B); } else { await slide(B, 0); if (mode === 'all') { B.el.remove(); reads.set(base(B.from)); } }
    }
    function arrive(B) {
      const a = B.from, b = other(B.e, a), n = base(a) + B.e.n; put(B.el, { r: 0 }); glow(B.e); hop(b); work(b); sfx.drop();
      if (mode === 'one') { keep.n = n; (keep.trail ||= [L.from]).push(b); cur = b; reads.set(n); can(again, true); if (b === L.to || n > L.marks[2]) return void finish(n, b === L.to); open(true); return b; }
      has[b] = n; sent.push([a, b]); keep.sent = sent; letters[b] = B.el; seat(b); total(); can(undo, true); if (Object.keys(has).length === ids.length) return void finish(sum(Object.values(has)), true); open(true); return b;
    }
    async function finish(n, came) {
      busy = true; open(false); const k = came ? stars(L, n) : 0; await ctx.wait(350); if (mode === 'one') reads.face.mood(k === 3 ? 0 : k ? 1 : 2); if (k) { for (let i = 0; i < 2; i++) { hop(came && L.to ? L.to : L.from, 18); await ctx.wait(230); } if (mode === 'all') ids.forEach((id, i) => ctx.wait(i * 60).then(() => hop(id, 14))); }
      clear();
      if (mode === 'all') return k ? ctx.win({ stars: k, say: k === 3 ? `모두 합쳐 ${n}개뿐입니다. 더 줄일 수 없습니다.` : `모두 합쳐 ${n}개가 잘못되었습니다.` }) : ctx.lose({ say: `모두 합쳐 ${n}개나 잘못되었습니다.` });
      k ? ctx.win({ stars: k, say: k === 3 ? `잘못된 낱말이 ${n}개뿐입니다. 더 줄일 수 없습니다.` : `낱말 ${n}개가 잘못되었습니다.` }) : ctx.lose({ say: `낱말 ${n}개가 잘못되어 읽을 수 없습니다.` });
    }
    // 한 줄을 끝까지 보낸다(누르기)
    async function send(e, from) { if (busy || bead) return; touched = true; const B = hold(from, e); tone({ f: 300, to: 520, t: 0.16, g: 0.14 }); await slide(B, B.q.L); arrive(B); }
    function pull(e) { if (busy || bead || ctx.over || performance.now() - muted < 90 || mode === 'pairs') return; const o = ends().filter(a => goes(a).includes(e)); if (o.length === 1) send(e, o[0]); else { sfx.no(); shake(e.card); } }
    function tap(id) {
      if (busy || bead || ctx.over || performance.now() - muted < 90) return;
      if (mode === 'pairs') return pick(id);
      const o = ends().flatMap(a => goes(a).filter(e => other(e, a) === id).map(e => [e, a]));
      if (o.length === 1) return send(...o[0]);
      if (o.length) { sfx.pick(); o.forEach(([e]) => nudge(e)); return; }
      if (ends().includes(id)) { sfx.pick(); goes(id).forEach(nudge); return; }
      sfx.no(); shake(S[id].body); if (mode === 'one') goes(cur).filter(e => !e.hot).forEach(nudge); // 이어진 줄이 없으면 갈 수 있는 줄을 알려 준다
    }
    const nudge = async e => { await ctx.move(e.card, { k: 1.35 }, 130); ctx.move(e.card, { k: 1 }, 260, ease.back); };

    /* 5단계: 편지를 받은 가게는 불이 켜지고 잘못된 수를 문 앞에 건다 */
    const lamp = (id, on) => S[id].art.querySelector('.lit').setAttribute('fill', on ? C.yel : D.grey), sumUp = mode === 'all' && ctx.meter({ label: '모두 합쳐', unit: '개' }), total = () => sumUp?.(sum(Object.values(has)));
    function seat(id) { const e = letters[id], n = has[id]; lamp(id, true); e.badge?.remove(); if (id === L.from) return; e.badge = s('g', {}, rect(-24, 14, 48, 38, C.red), txt(0, 43, n, { size: 30, color: C.white })); e.append(e.badge); }
    const [undo] = mode === 'all' ? ctx.actions([{ label: '되돌리기', icon: 'undo', on: () => { if (busy || bead || !sent.length) return; const [a, b] = sent.pop(); keep.sent = sent; delete has[b]; letters[b].remove(); delete letters[b]; lamp(b, false); dim(wire(a, b)); total(); reads.set(has[a]); can(undo, sent.length); open(true); } }]) : [];
    const [again] = mode === 'one' ? ctx.actions([{ label: '처음부터', icon: 'again', on: async () => { if (busy || bead || cur === L.from && !keep.n) return; busy = true; wires.forEach(dim); clear(); cur = L.from; can(again, false); letters.one.bad(0); reads.set(0); const [x, y] = rest(cur); open(true); await ctx.move(letters.one, { x, y, r: 0 }, 320, ease.inout); busy = false; } }]) : [];

    /* 3단계: 두 가게를 이으면 바로 가는 편지와 거쳐 가는 편지가 함께 떠난다 */
    let first = null, thread = null; const found = (keep.found ||= []), tried = (keep.tried ||= []), key = (a, b) => [a, b].sort().join('-');
    const okLeft = mode === 'pairs' && ctx.pips({ n: L.pairs, icon: 'check', label: '찾은 짝' }), lives = mode === 'pairs' && ctx.pips({ n: L.tries, icon: 'cross', label: '틀린 짝' });
    // 고른 가게에는 편지가 나온다
    let bud = null;
    const select = id => { if (first) ctx.move(S[first].body, { k: K, y: 0 }, 120); first = id; bud?.remove(); bud = null; if (id) { touched = true; bud = post(id); put(bud, { k: K * 0.4 }); ctx.move(bud, { k: K * 1.06 }, 180, ease.back); ctx.move(S[id].body, { k: K * 1.09, y: -4 }, 140, ease.back); sfx.pick(); } };
    function pick(id) { if (!first) return select(id); if (first === id) return select(null); const a = first; select(null); duel(a, id); }
    // 두 가게 사이의 노란 줄. 끄는 동안은 가게 밖에서만 보이고, 찾은 짝은 가게 뒤로 지나간다
    const arc = (a, b, whole) => { const p = [S[a].x, S[a].y - 60 * K], q = [S[b].x, S[b].y - 60 * K], c = [(p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.12, (p[1] + q[1]) / 2 - Math.abs(q[0] - p[0]) * 0.12], P = range(41).map(i => { const t = i / 40, u = 1 - t; return [0, 1].map(k => u * u * p[k] + 2 * u * t * c[k] + t * t * q[k]); }), out = P.filter(([x, y]) => whole || ![a, b].some(id => inside(S[id].box, { x, y }))); return 'M' + (out.length > 1 ? out : P).map(v => v.map(n => n.toFixed(1)).join(' ')).join('L'); };
    const tie = (a, b) => ties.append(line(arc(a, b, true), C.yel, 12, { 'stroke-linecap': 'round' }));
    async function duel(a, b) {
      const id = key(a, b); if (found.includes(id) || tried.includes(id)) { sfx.no(); shake(S[a].body); shake(S[b].body); return; }
      busy = true; wires.forEach(dim); const d = wire(a, b), v = around(L, a, b), legs = v.p.slice(1).map((q, i) => ({ e: wire(v.p[i], q), from: v.p[i] })), run = [post(a, 0, 'sky'), post(a, 0, 'org')]; duo.forEach(z => { z.page.none(''); z.set(0); }); hop(a); tone({ f: 300, to: 560, t: 0.18, g: 0.14 });
      if (!d) duo[0].page.none('이어진 줄이 없습니다'); const one = d && lane(d, a), many = legs.map(l => ({ ...l, q: lane(l.e, l.from) })), all = sum(many.map(m => m.q.L)); let stage = -1;
      await ctx.tween(1500 + legs.length * 260, k => {
        if (d) { const [x, y] = along(one.P, one.L * Math.min(1, k * 1.15)); put(run[0], { x, y }); const n = Math.round(d.n * part(one, one.L * Math.min(1, k * 1.15))); run[0].bad(n); duo[0].set(n); } else put(run[0], { r: Math.sin(k * 40) * 9 });
        let z = all * k, n = 0, i = 0; while (i < many.length - 1 && z > many[i].q.L) { z -= many[i].q.L; n += many[i].e.n; i++; } if (i !== stage) { if (stage >= 0) { work(many[i].from); hop(many[i].from, 6); glow(many[i - 1].e); } stage = i; } const [x, y] = along(many[i].q.P, z), m = n + Math.round(many[i].e.n * part(many[i].q, z)); put(run[1], { x, y }); run[1].bad(m); duo[1].set(m); tick(m);
      }, ease.line);
      glow(many[many.length - 1].e); hop(b); sfx.drop(); await ctx.wait(420); const win = better(L, a, b); duo[0].face.mood(!d || (win && d.n > v.n) ? 2 : 0); duo[1].face.mood(win || v.n === d?.n ? 0 : 2); 
      await ctx.wait(260); if (win) { found.push(id); tie(a, b); okLeft(found.length); sfx.ok(); hop(a, 16); hop(b, 16); } else { tried.push(id); lives(tried.length); sfx.no(); shake(S[a].body); shake(S[b].body); }
      await ctx.wait(win ? 500 : 800); run.forEach(e => e.remove()); wires.forEach(dim); busy = false;
      judge();
    }
    function judge() {
      if (found.length === L.pairs) { clear(); ctx.win({ stars: Math.max(1, 3 - tried.length), say: '거치는 편이 나은 세 쌍을 모두 찾았습니다.' }); } else if (tried.length >= L.tries) { clear(); ctx.lose({ say: found.length ? `세 번 틀렸습니다. 찾은 짝은 ${cnt(found.length, '쌍')}입니다.` : '세 번 틀렸습니다.' }); }
    }

    /* 손가락 */
    const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), shopAt = p => ids.find(id => inside(S[id].box, p));
    let pen = null;
    ctx.on(svg, 'pointerdown', e => { if (busy || ctx.over || pen || e.button) return; const p = pt(e), id = shopAt(p); if (!id) return; if (mode !== 'pairs' && !ends().includes(id)) return; pen = { id, pid: e.pointerId, x: e.clientX, y: e.clientY, p }; });
    ctx.on(window, 'pointermove', e => {
      if (!pen || e.pointerId !== pen.pid || ctx.over || busy) return; const p = pt(e);
      if (!pen.moved) { if (Math.hypot(e.clientX - pen.x, e.clientY - pen.y) < 8) return; pen.moved = touched = true; sfx.pick(); if (mode === 'pairs') { select(pen.id); thread = line('', C.yel, 12, { 'stroke-linecap': 'round' }); cable.prepend(thread); } else { const [x, y] = rest(pen.id); pen.dx = x - pen.p.x; pen.dy = y - pen.p.y; } }
      if (mode === 'pairs') { const o = shopAt(p); pen.to = o && o !== pen.id ? o : null; thread.setAttribute('d', pen.to ? arc(pen.id, pen.to) : `M${S[pen.id].x} ${S[pen.id].y - 60 * K}L${p.x} ${p.y}`); return; }
      pen.at = p; drive(0);
    });
    // 편지는 줄에 꿰인 채 손가락을 따라간다. 손가락이 줄에서 멀어지면 가게로 돌아온다
    const near = (e, a, x, y) => { const q = lane(e, a), k = Math.max(0, Math.min(1, ((x - q.A[0]) * q.dx + (y - q.A[1]) * q.dy) / q.n)); return { e, q, k, off: Math.min(Math.hypot(x - q.A[0] - q.dx * k, y - q.A[1] - q.dy * k), nearest(e.P, x, y).q) }; };
    const upTo = ({ q, k }) => { let i = 1; while (i < q.P.length - 1 && q.T[i] < k) i++; const z = q.T[i] - q.T[i - 1]; return q.S[i - 1] + (q.S[i] - q.S[i - 1]) * (z > 0 ? Math.min(1, (k - q.T[i - 1]) / z) : 1); };
    function drive(dt) {
      const p = pen.at, x = p.x + pen.dx, y = p.y + pen.dy, home = rest(pen.id); if (Math.hypot(x - home[0], y - home[1]) < 30) pen.skip = null;
      const G = goes(pen.id).filter(e => e !== pen.skip);
      const F = G.map(e => near(e, pen.id, x, y)).sort((a, b) => a.off - b.off), now = bead && F.find(f => f.e === bead.e), f = now && F[0].off > now.off - (bead.d > bead.q.a + 40 ? 40 : 14) ? now : F[0], on = !!f && f.off < 92 && f.k > 0, box = G.find(e => inside(S[other(e, pen.id)].box, p, -8));
      if (dt) { pen.stay = box && pen.last && Math.hypot(p.x - pen.last.x, p.y - pen.last.y) < 2 ? (pen.stay || 0) + dt : 0; pen.last = p; }
      const hit = box && ((on && f.e === box) || pen.stay > 160) && box; // 줄을 따라 들어왔거나 가게 위에서 멈췄을 때 도착한다
      if (hit) { const B = bead || hold(pen.id, hit), to = other(hit, pen.id), [X, Y] = rest(to); B.e = hit; B.q = lane(hit, pen.id); bead = null; const more = arrive(B); if (more) { pen.id = more; pen.skip = hit; } else pen = null; if (!more || mode === 'all') ctx.move(B.el, { x: X, y: Y, r: 0 }, 150); return; }
      if (!bead) { if (!on) { if (mode === 'one') glide(letters.one, home, dt); return; } bead = hold(pen.id, f.e); }
      if (on && bead.e !== f.e) { bead.e = f.e; bead.q = f.q; }
      bead.on = on; place(bead, on ? upTo(f) : 0, dt);
    }
    if (mode !== 'pairs') ctx.loop(dt => { if (pen?.moved && !busy && !ctx.over) drive(dt); });
    const lift = e => {
      if (!pen || e.pointerId !== pen.pid) return; const q = pen, up = e.type === 'pointerup'; pen = null; if (!q.moved) return; muted = performance.now();
      if (mode === 'pairs') { thread.remove(); thread = null; select(null); if (q.to && up) duel(q.id, q.to); return; }
      const box = up && q.at && goes(q.id).find(e => e !== q.skip && inside(S[other(e, q.id)].box, q.at));
      if (box) { const B = bead || hold(q.id, box); bead = null; fly(B, box); } else if (bead) drop(bead, up); else if (mode === 'one') { const [x, y] = rest(cur); ctx.move(letters.one, { x, y, r: 0 }, 120); }
    };
    ctx.on(window, 'pointerup', lift); ctx.on(window, 'pointercancel', lift);

    /* 시작: 처음 만지기 전에는 편지가 흔들린다 */
    const wave = e => ctx.loop((_, t) => { if (touched) { if (!busy && !bead) put(e, { r: 0 }); return false; } const q = t % 2200; put(e, { r: q < 900 ? Math.sin(q / 70) * 11 * (1 - q / 900) : 0 }); });
    if (mode === 'one') {
      letters.one = post(cur, keep.n || 0); reads.set(keep.n || 0); can(again, keep.n); wave(letters.one); (keep.trail || []).forEach((id, i, t) => i && glow(wire(t[i - 1], id))); open(true);
      const x = at[L.to][0], y = at[L.to][1] - 98 * K, pin = obj({ x, y: y - 20 }, poly('-20,-30 20,-30 20,-14 34,-14 0,16 -34,-14 -20,-14', C.org), poly('0,-30 20,-30 20,-14 34,-14 0,16', D.org)); top.prepend(pin); ctx.loop((_, t) => { if (ctx.over) { pin.style.display = 'none'; return false; } put(pin, { y: y - 22 + Math.sin(t / 210) * 7 }); });
      ctx.hint(() => { const b = paths(L, cur, L.to)[0]?.p[1]; return b && `${names[b]} 가게로 먼저 보내 보세요.`; });
      if (cur === L.to || keep.n > L.marks[2]) finish(keep.n, cur === L.to); // 도착하자마자 화면을 돌린 경우
    } else if (mode === 'all') {
      ids.forEach(id => lamp(id, false)); has[L.from] = 0; letters[L.from] = post(L.from); seat(L.from); for (const [a, b] of keep.sent || []) { has[b] = has[a] + wire(a, b).n; letters[b] = post(b, has[b]); glow(wire(a, b)); seat(b); sent.push([a, b]); } total(); reads.set(0); can(undo, sent.length); open(true); wave(letters[L.from]);
      ctx.hint(() => { const q = reach(L, L.from), id = ids.filter(i => !(i in has) && q.prev[i] in has).sort((a, b) => q.n[a] - q.n[b])[0]; return id && `${names[id]} 편지는 ${q.n[id]}개까지 줄일 수 있습니다.`; });
      if (sent.length === ids.length - 1) finish(sum(Object.values(has)), true);
    } else {
      okLeft(found.length); lives(tried.length); found.forEach(k => tie(...k.split('-')));
      let idle = 1000; ctx.loop(dt => { if (touched || found.length || tried.length) return false; if ((idle -= dt) > 0) return; idle = 2800; ids.forEach((id, i) => ctx.wait(i * 130).then(() => touched || hop(id, 10))); }); // 만지기 전에는 가게들이 차례로 들썩인다
      ctx.hint(() => { const q = goodPairs(L).find(q => !found.includes(key(...q))); return q && `${names[q[0]]} 가게에서 다른 가게로 가는 길을 살펴보세요.`; });
      ctx.wait(300).then(judge);
    }
    ctx.stage.__t = { L, S, wires, lane, rest, along, busy: () => busy, cur: () => cur, n: () => keep.n || 0, has, found, tried, jump: id => { cur = id; keep.n = 0; keep.trail = null; const [x, y] = rest(id); put(letters.one, { x, y, r: 0 }); } };
  },
};
