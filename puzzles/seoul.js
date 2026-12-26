// 서울 시티 투어: 정해진 시간 안에 명소를 이어 점수를 가장 많이 모은다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, press, range, rng, josa, tone, noise, sfx, ease } from '../js/core.js';
import { STAR } from '../js/art.js';
import { place, names, tall, bus, car, peak, wood, flat, duck } from './seoul.art.js';

/* ── 단계 ── 길: [곳, 곳, 분, 다리인가]. marks 는 별 하나·둘·셋을 받는 점수 */
const old = [['G', 'B', 10], ['G', 'I', 15], ['B', 'D', 20], ['I', 'D', 25], ['B', 'N', 30], ['D', 'N', 15]], point = { B: 80, I: 70, D: 60, N: 90 };
export const levels = [
  { goal: '경복궁에서 출발해 50분 안에 점수를 가장 많이 모으세요.', near: true, limit: 50, marks: [130, 170, 230], roads: old, score: point },
  { goal: '115분 동안 점수를 가장 많이 모으세요. 모든 곳에 갈 수는 없습니다.', limit: 115, marks: [290, 330, 370], roads: [...old, ['G', 'H', 25], ['H', 'Y', 20, 1], ['N', 'Y', 25, 1], ['D', 'S', 20], ['N', 'S', 20]], score: { ...point, H: 40, Y: 60, S: 40 } },
  { goal: '이번에는 135분 안에 경복궁으로 돌아와야 합니다.', back: true, limit: 135, marks: [400, 490, 510], roads: [...old, ['G', 'H', 30], ['H', 'Y', 10, 1], ['N', 'Y', 20, 1], ['D', 'S', 25], ['N', 'S', 25], ['N', 'F', 25], ['F', 'Y', 15], ['S', 'F', 25]], score: { ...point, H: 80, Y: 90, S: 100, F: 100 } },
  { goal: '분수 쇼는 90분, 밤 시장은 100분이 지나야 시작합니다. 일찍 가면 기다려야 합니다.', limit: 140, marks: [460, 520, 570], open: { F: 90, M: 100 }, roads: [...old, ['G', 'H', 30], ['H', 'Y', 10, 1], ['N', 'Y', 20, 1], ['D', 'S', 15], ['N', 'S', 20], ['N', 'F', 20], ['F', 'Y', 25], ['S', 'M', 20], ['F', 'M', 30, 1], ['D', 'M', 30]], score: { ...point, H: 90, Y: 90, S: 50, F: 100, M: 90 } },
  { goal: '80분이 지나면 차가 몰려 다리를 건너는 데 두 배가 걸립니다.', limit: 165, marks: [500, 590, 630], jam: { at: 80, x: 2 }, roads: [...old, ['G', 'H', 25], ['H', 'W', 15], ['W', 'Y', 30, 1], ['H', 'Y', 15, 1], ['N', 'Y', 20, 1], ['D', 'S', 20], ['N', 'S', 20], ['S', 'K', 20, 1], ['S', 'J', 25, 1], ['K', 'J', 20], ['Y', 'K', 25], ['N', 'K', 25, 1]], score: { ...point, H: 60, Y: 80, S: 50, W: 80, K: 100, J: 110 } },
];

/* ── 셈 ── */
export const roadOf = (L, a, b) => L.roads.find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
export const cost = (L, r, t) => r[2] * (r[3] && L.jam && t >= L.jam.at ? L.jam.x : 1);
// 길을 따라가며 닿는 때와 점수를 센다. legs: [{to, from, go, at, wait}]
export function ride(L, route) {
  let t = 0, score = 0; const legs = [];
  for (let i = 1; i < route.length; i++) { const r = roadOf(L, route[i - 1], route[i]), go = cost(L, r, t), get = L.score[route[i]] || 0; let at = t + go; const wait = Math.max(0, (L.open?.[route[i]] || 0) - at); at += wait; score += get; legs.push({ from: route[i - 1], to: route[i], road: r, start: t, go, wait, at, get, score }); t = at; }
  return { t, score, legs, ok: t <= L.limit, home: !L.back || (route.length > 2 && route[route.length - 1] === 'G') };
}
export function every(L) {
  const next = {}, out = []; for (const [a, b] of L.roads) { (next[a] ||= []).push(b); (next[b] ||= []).push(a); }
  const go = path => { const q = ride(L, path); if (!q.ok) return; if (q.home && path.length > 1) out.push({ path, ...q }); if (L.back && path.length > 1 && path[path.length - 1] === 'G') return; for (const w of next[path[path.length - 1]]) if (!path.includes(w) || (L.back && w === 'G' && path.length > 2)) go([...path, w]); };
  go(['G']); return out.sort((a, b) => b.score - a.score || a.t - b.t);
}

/* ── 지도 ── 명소 자리(바닥 가운데)와 길의 굽은 곳, 시간표 자리(0~1) */
const MAP = {
  near: {
    land: { k: 1.42, at: { G: [196, 262], B: [501, 176], I: [396, 453], D: [1008, 302], N: [743, 587] }, sign: { GB: 0.56, GI: 0.5, BD: 0.44, ID: 0.68, BN: 0.24, DN: 0.62 }, river: [[-400, 716], [200, 676], [620, 698], [1000, 668], [1600, 698]], wide: 74, brook: [[290, 548], [520, 524], [820, 440], [1130, 414], [1600, 452]], peaks: [[352, 168, 1.45], [806, 158, 1.75, true], [-60, 190, 1.7]], board: [1000, 486] },
    port: { k: 1.42, at: { G: [189, 210], B: [435, 176], I: [189, 504], D: [480, 540], N: [228, 766] }, sign: { GB: 0.53, GI: 0.26, BD: 0.4, ID: 0.6, BN: 0.36, DN: 0.62 }, river: [[-300, 926], [150, 900], [420, 926], [900, 894]], wide: 74, brook: [[56, 606], [240, 596], [420, 634], [760, 610]], peaks: [[322, 140, 0.95]], board: [430, 660] },
  },
  far: {
    land: { k: 1, at: { W: [89, 196], H: [254, 351], G: [397, 139], B: [600, 121], I: [510, 300], D: [823, 132], N: [682, 407], S: [928, 344], M: [1120, 256], Y: [340, 576], F: [650, 590], K: [890, 590], J: [1099, 557] }, bend: { NF: [[687, 471], [610, 517]], SM: [[1012, 357], [1063, 302]], FM: [[828, 508], [1026, 456]], WY: [[142, 343], [225, 470]] }, sign: { GB: 0.5, GI: 0.44, BD: 0.45, ID: 0.61, BN: 0.25, DN: 0.41, GH: 0.44, HY: 0.35, NY: 0.53, DS: 0.43, NS: 0.43, NF: 0.32, FY: 0.63, SF: 0.39, SM: 0.55, FM: 0.77, DM: 0.58, HW: 0.51, WY: 0.31, SK: 0.34, SJ: 0.51, KJ: 0.52, YK: 0.78, NK: 0.46 }, river: [[-420, 120], [-60, 225], [89, 318], [200, 420], [330, 455], [470, 480], [560, 545], [650, 578], [740, 545], [830, 470], [930, 440], [1020, 400], [1110, 345], [1210, 310], [1640, 240]], wide: 62, brook: [[236, 434], [224, 540], [288, 634], [424, 632], [506, 556], [512, 508]], peaks: [[500, 108, 1.1], [205, 100, 0.95], [712, 106, 0.95, true], [992, 118, 1.25], [186, 690, 1.25], [1020, 698, 1.2]], ducks: [[-20, 262, 0.8], [1190, 320, 0.8], [760, 540, 0.66]], board: [1008, 12], word: [396, 479, 10] },
    port: { k: 0.88, at: { W: [93, 197], H: [125, 460], G: [295, 117], B: [500, 113], I: [273, 310], D: [519, 370], N: [239, 545], S: [490, 545], M: [510, 706], Y: [81, 770], F: [266, 780], K: [308, 908], J: [533, 898] }, bend: { GI: [[358, 189], [319, 250]], GH: [[230, 227], [174, 342]], DS: [[511, 429], [434, 476]], FY: [[204, 777], [139, 842]], SM: [[497, 599], [403, 665]], DM: [[577, 484], [574, 596]], WY: [[10, 386], [14, 578]] }, sign: { GB: 0.48, GI: 0.39, BD: 0.31, ID: 0.56, BN: 0.35, DN: 0.53, GH: 0.46, HY: 0.51, NY: 0.53, DS: 0.42, NS: 0.52, NF: 0.31, FY: 0.62, SF: 0.35, SM: 0.62, FM: 0.49, DM: 0.24, HW: 0.49, WY: 0.16, SK: 0.55, SJ: 0.23, KJ: 0.53, YK: 0.53, NK: 0.7 }, river: [[-300, 500], [0, 592], [110, 624], [190, 700], [266, 764], [380, 776], [520, 768], [640, 740], [900, 690]], wide: 58, brook: [[40, 610], [-16, 700], [-18, 830], [92, 868], [198, 836], [216, 726]], peaks: [[72, 92, 0.9]], ducks: [[576, 762, 0.6]], board: [16, 888], word: [448, 784, 0] },
  },
};
const D2 = P => 'M' + P.map(p => p.join(' ')).join('L');
const span = P => P.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
const spot = (P, k) => { let d = span(P) * k; for (let i = 1; i < P.length; i++) { const z = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= z || i === P.length - 1) { const q = z ? Math.min(1, d / z) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q, P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]]; } d -= z; } };
const cut = (P, a, b) => { const n = 24; return range(n + 1).map(i => spot(P, a + ((b - a) * i) / n).slice(0, 2)); };
const off = (P, w) => { const up = [], dn = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], z = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / z, ny = (b[0] - a[0]) / z; up.push([p[0] - nx * w, p[1] - ny * w]); dn.unshift([p[0] + nx * w, p[1] + ny * w]); }); return [...up, ...dn]; };
const off2 = (P, x, y) => Math.min(...P.slice(1).map((q, i) => { const p = P[i], dx = q[0] - p[0], dy = q[1] - p[1], k = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - p[0] - dx * k, y - p[1] - dy * k); }));

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), M = MAP[L.near ? 'near' : 'far'][port ? 'port' : 'land'], ids = [...new Set(L.roads.flatMap(r => [r[0], r[1]]))], at = M.at, keep = ctx.keep;
    let route = (keep.route ||= ['G']), live = false, fast = false, pen = null, muted = 0;
    const tip = every(L)[0].path;
    ctx.goal(L.goal); ctx.hint(() => `${josa(names[tip[1]], '을/를')} 지나 ${names[tip[2]]}에 가 보세요.`);
    const clock = ctx.meter({ label: '시간', unit: '분' }), tally = ctx.meter({ label: '점수' });
    const layer = () => { const e = s('g'); svg.append(e); return e; };
    const land = layer(), roads = layer(), ribbon = layer(), city = layer(), queue = layer(), signs = layer(), cars = layer(), top = layer(); for (const e of [land, roads, ribbon, queue, signs, cars, top]) e.setAttribute('pointer-events', 'none');
    const fs = port ? 28 : 27, w = port ? 17 : 16, inside = (q, x, y, p = 0) => x > q[0] - p && x < q[0] + q[2] + p && y > q[1] - p && y < q[1] + q[3] + p;

    /* 길: 강을 건너는 곳은 다리, 만나지 않고 엇갈리는 곳은 고가 도로 */
    const ways = L.roads.map(r => {
      const id = r[0] + r[1], P = [at[r[0]], ...(M.bend?.[id] || []), at[r[1]]], g = s('g'), base = line(D2(P), C.white, w, { 'stroke-linejoin': 'round' }); roads.append(g);
      const wet = range(61).map(i => i / 60).filter(k => { const p = spot(P, k); return off2(M.river, p[0], p[1]) < M.wide / 2 + 6; });
      if (r[3] && wet.length) g.append(line(D2(cut(P, wet[0], wet[wet.length - 1])), C.grey, w + 16, { 'stroke-linecap': 'butt' }));
      g.append(base); return { r, id, P, g, base, len: span(P), wet };
    });
    ways.forEach((a, i) => ways.slice(0, i).forEach(b => { if ([a.r[0], a.r[1]].some(q => q === b.r[0] || q === b.r[1])) return; for (let k = 1; k < 80; k++) { const p = spot(a.P, k / 80); if (off2(b.P, p[0], p[1]) < 5) { const c = 34 / a.len, over = line(D2(cut(a.P, k / 80 - c * 1.4, k / 80 + c * 1.4)), C.white, w); roads.append(line(D2(cut(a.P, k / 80 - c, k / 80 + c)), C.grey, w + 14, { 'stroke-linecap': 'butt' }), over); (a.over ||= []).push(over); return; } } }));
    const wayOf = (a, b) => ways.find(z => z.r === roadOf(L, a, b)), lane = (a, b) => { const z = wayOf(a, b); return z.r[0] === a ? z.P : [...z.P].reverse(); };

    /* 명소 */
    const spots = {}, park = { x: at.G[0] - 61 * M.k - 46, y: at.G[1] + 2 };
    for (const id of [...ids].sort((a, b) => at[a][1] - at[b][1])) {
      const [x, y] = at[id], art = place[id](), g = obj({ x, y }), get = L.score[id], nw = names[id].length * fs * 0.93 + 18 - (names[id].includes(' ') ? 14 : 0), sw = get ? fs * 1.36 + 16 : 0, tw = nw + sw, h = fs + 10;
      const bg = rect(-tw / 2, 8, nw, h, C.white), label = txt(-tw / 2 + nw / 2, 8 + h * 0.78, names[id], { size: fs });
      const icon = obj({ x: 0, y: 4, k: M.k }, art), z = (spots[id] = { id, x, y, el: g, icon, bg, label, box: [x - 60 * M.k, y - tall[id] * M.k, 120 * M.k, tall[id] * M.k + 4], plate: [x - tw / 2, y + 8, tw, h] });
      g.append(rect(-62 * M.k, -tall[id] * M.k, 124 * M.k, tall[id] * M.k + h + 14, 'transparent'), icon, bg, label, get && rect(-tw / 2 + nw, 8, sw, h, C.yel), get && txt(tw / 2 - sw / 2, 8 + h * 0.78, get, { size: fs }));
      if (L.open?.[id]) { z.show = art.querySelector('.open'); z.show.style.display = 'none'; const ty = -tall[id] * M.k - (id === 'F' ? 34 : 38); z.tagBg = rect(-74, ty, 148, fs + 8, C.ink); z.tag = txt(0, ty + (fs + 8) * 0.78, '', { size: fs, color: C.white }); g.append(z.tagBg, z.tag); z.tagBox = [x - 74, y + ty, 148, fs + 8]; }
      city.append(g); press(g, () => tap(id), names[id] + (get ? ` ${get}점` : ''));
    }

    /* 시간표 */
    for (const z of ways) { const [x, y] = spot(z.P, M.sign?.[z.id] ?? 0.5); z.at = [x, y]; z.bg = rect(0, 0, 0, fs + 8, C.grn); z.tx = txt(x, y + fs * 0.33, '', { size: fs, color: C.white }); z.sign = obj({ x: 0, y: 0 }, z.bg, z.tx); signs.append(z.sign); price(z, z.r[2]); }
    function price(z, m, hot) { const n = `${m}분`, bw = n.length * fs * 0.62 + 18, [x, y] = z.at; z.cost = m; z.tx.textContent = n; z.bg.setAttribute('x', x - bw / 2); z.bg.setAttribute('y', y - fs * 0.62 - 3); z.bg.setAttribute('width', bw); z.bg.setAttribute('fill', hot ? C.red : C.grn); z.box = [x - bw / 2, y - fs * 0.62 - 3, bw, fs + 8]; }

    /* 땅: 골목길, 강, 산, 빈 곳을 채우는 나무와 아파트 */
    scenery();
    function scenery() {
      const r = rng(L.near ? 5 : 11), R = off(M.river, M.wide / 2).map(p => p.map(v => Math.round(v)).join()).join(' ');
      const alley = range(26).map(i => { const a = i % 2 ? 0.34 : -1.18, x = -500 + ((i * 137) % 2200), y = -120 + ((i * 211) % 1100), n = 260 + r() * 520; return `M${x} ${y}l${(Math.cos(a) * n).toFixed()} ${(Math.sin(a) * n).toFixed()}`; }).join('');
      land.append(line(alley, '#D2F0DA', 5), poly(R, C.water), M.brook && line(D2(M.brook), C.water, L.near ? 20 : 15));
      range(L.near ? 9 : 12).forEach(i => { const p = spot(M.river, (i + 0.5) / (L.near ? 9 : 12)), d = (r() - 0.5) * M.wide * 0.5; if (M.word && Math.abs(p[0] - M.word[0]) < 64 && Math.abs(p[1] + d - M.word[1] + 11) < 32) return; land.append(line(`M${p[0] - 14} ${p[1] + d}l9 -5 9 5 9 -5 9 5`, C.white, 3)); });
      land.append(...(M.peaks || []).map(q => peak(...q)));
      if (M.word) land.append(txt(M.word[0], M.word[1], '한강', { size: 32, color: C.white, transform: `rotate(${M.word[2]} ${M.word[0]} ${M.word[1]})` }));
      const full = [...Object.values(spots).flatMap(z => [z.box, z.plate, z.tagBox]), ...ways.map(z => z.box), [park.x - 50, park.y - 70, 100, 80], M.word && [M.word[0] - 40, M.word[1] - 34, 80, 44], [M.board[0] - 6, M.board[1] - 6, 200, 60], ...(M.peaks || []).map(([x, y, k]) => [x - 80 * k, y - 60 * k, 160 * k, 60 * k])].filter(Boolean);
      const free = q => !full.some(b => q[0] < b[0] + b[2] + 5 && q[0] + q[2] > b[0] - 5 && q[1] < b[1] + b[3] + 5 && q[1] + q[3] > b[1] - 5) && [0.1, 0.5, 0.9].every(a => [0.1, 0.55, 1].every(b => { const x = q[0] + q[2] * a, y = q[1] + q[3] * b; return off2(M.river, x, y) > M.wide / 2 + 12 && (!M.brook || off2(M.brook, x, y) > 18) && ways.every(z => off2(z.P, x, y) > w / 2 + 9); }));
      const things = [];
      for (let i = 0; i < 900 && things.length < (port ? 26 : 34); i++) {
        const x = -130 + r() * (W + 200), y = 60 + r() * (H - 60), south = off2(M.river, x, y - 400) < off2(M.river, x, y + 400) || M.river.every(p => p[1] < y), big = south && r() < 0.42, k = big ? 0.92 : 0.62 + r() * 0.34, bw = big ? 66 : 40 * k, bh = big ? 42 : 50 * k, q = [x - (big ? 0 : bw / 2), y - bh, bw, bh];
        if (!free(q)) continue; full.push(q); things.push([y, big ? flat(x, y, k) : wood(x, y, k, r() < 0.4 ? 'lime' : 'grn')]);
      }
      land.append(...things.sort((a, b) => a[0] - b[0]).map(t => t[1]));
      const boats = (M.ducks || []).filter(([x, y]) => ways.every(z => off2(z.P, x, y - 8) > 34) && !full.some(b => inside(b, x, y - 10, 24))).map(([x, y, k]) => { const e = obj({ x, y }, duck(0, 0, k)); land.append(e); return { e, x, y }; });
      if (boats.length) ctx.loop((_, t) => boats.forEach((b, i) => put(b.e, { x: b.x + Math.sin(t / 2600 + i * 2) * 16, y: b.y + Math.sin(t / 620 + i) * 2 })));
    }

    /* 다리를 메운 차 */
    const jams = ways.filter(z => z.r[3] && L.jam).map(z => {
      const a = Math.max(0.08, (z.wet[0] ?? 0.3) - 0.12), b = Math.min(0.92, (z.wet[z.wet.length - 1] ?? 0.7) + 0.12), room = range(40).map(i => spot(z.P, a + ((b - a) * i) / 39)).filter(([x, y]) => !inside(z.box, x, y - 4, 13) && !Object.values(spots).some(q => inside(q.box, x, y - 4, 6) || inside(q.plate, x, y - 4, 12))), seats = [];
      for (const p of room) if (seats.length < 4 && seats.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 27)) seats.push(p);
      const g = s('g', {}, ...seats.map(([x, y], i) => obj({ x, y: y + 7, k: 1.1 }, car(['org', 'white', 'sky', 'yel'][(i + Math.round(z.len)) & 3])))); g.style.display = 'none'; queue.append(g); return { z, g };
    });
    const rush = on => jams.forEach(({ z, g }) => { const show = on ? '' : 'none'; if (g.style.display === show) return; g.style.display = show; if (on) [...g.children].forEach((c, i) => { const y = (c.y0 ??= c.p.y); put(c, { y: y - 26 }); ctx.move(c, { y }, 260 + i * 70, ease.back); }); });

    /* 별 눈금 */
    const bw = port ? 150 : 180, step = [0, 0.34, 0.67, 1], fill = rect(0, 34, 0, 16, C.red), stars = L.marks.map((_, i) => obj({ x: bw * step[i + 1] - 15, y: 14, k: 1 }, s('g', { transform: 'translate(-15 -15) scale(1.25)' }, poly(STAR, C.grey))));
    const gauge = obj({ x: M.board[0], y: M.board[1] }, rect(-8, -8, bw + 16, 66, C.ink), rect(0, 34, bw, 16, D.ink), fill, ...stars); gauge.style.display = 'none'; top.append(gauge);
    const share = v => { const m = [0, ...L.marks]; for (let i = 1; i < 4; i++) if (v < m[i]) return step[i - 1] + ((step[i] - step[i - 1]) * (v - m[i - 1])) / (m[i] - m[i - 1]); return 1; };
    let shown = 0;
    const level = v => { fill.setAttribute('width', bw * share(v)); while (shown < 3 && v >= L.marks[shown]) { const e = stars[shown++]; e.querySelector('polygon').setAttribute('fill', C.yel); put(e, { k: 1.9 }); ctx.move(e, { k: 1 }, 420, ease.back); sfx.star(shown - 1); } };

    /* 버스 */
    const rider = bus(), face = s('g', {}, rider), man = obj({ ...park, k: port ? 0.8 : 0.78 }, face); cars.append(man);
    const turn = d => Math.abs(d) > 1 && face.setAttribute('transform', d < 0 ? 'scale(-1 1)' : 'scale(1 1)');
    const cheer = (h = 12) => rider.crowd.forEach(async (e, i) => { await ctx.wait(i * 45); await ctx.move(e, { y: -58 - h }, 110); ctx.move(e, { y: -58 }, 150, ease.in); });
    const hop = async (id, h = 14) => { const e = spots[id].icon; await ctx.move(e, { y: 4 - h }, 110); ctx.move(e, { y: 4 }, 170, ease.in); };

    /* 노선 */
    const [back, start] = ctx.actions([{ label: '되돌리기', icon: 'undo', on: () => trim(route.length - 1) }, { label: '출발', icon: 'go', main: true, on: run }]);
    // 눕힌 휴대폰은 왼쪽 칸이 좁아 되돌리기를 그림만으로 둔다.
    if (innerHeight < 500 && innerWidth > innerHeight) { back.setAttribute('aria-label', '되돌리기'); back.lastChild.remove(); }
    const rubber = line('', C.red, 8, { 'stroke-dasharray': '2 15' }); let flow = null;
    ctx.loop((_, t) => { flow?.setAttribute('stroke-dashoffset', -(t / 26) % 26); });
    const last = () => route[route.length - 1], shut = () => L.back && route.length > 1 && last() === 'G';
    // 지금 있는 곳에서 갈 수 있는 길만 노랗게 칠한다.
    const light = on => ways.forEach(z => { const a = last(), b = z.r[0] === a ? z.r[1] : z.r[1] === a ? z.r[0] : null, c = on && b && can(b) ? C.yel : C.white; [z.base, ...(z.over || [])].forEach(e => e.setAttribute('stroke', c)); });
    const can = id => !shut() && ride(L, route).t <= L.limit && !!roadOf(L, last(), id) && (!route.includes(id) || (L.back && id === 'G' && route.length > 2));
    function paint(fresh) {
      const q = ride(L, route), late = {}; ribbon.replaceChildren(); flow = s('g');
      q.legs.forEach((g, i) => {
        const P = lane(g.from, g.to), k = Math.max(0, Math.min(1, (L.limit - g.start) / g.go)), draw = z => { const a = Math.min(z, k); red.setAttribute('d', a > 0 ? D2(cut(P, 0, a)) : ''); dash.setAttribute('d', a > 0 ? D2(cut(P, 0, a)) : ''); grey.setAttribute('d', z > k ? D2(cut(P, k, z)) : ''); };
        const red = line('', C.red, 10, { 'stroke-linejoin': 'round' }), grey = line('', C.ink, 6, { 'stroke-dasharray': '3 13' }), dash = line('', C.white, 4, { 'stroke-dasharray': '3 23', 'stroke-linecap': 'butt' });
        ribbon.append(red, grey); flow.append(dash); if (g.at > L.limit) late[g.to] = 1; draw(1);
        if (fresh && i === q.legs.length - 1) ctx.tween(190, draw);
      });
      ribbon.append(flow, rubber); rubber.setAttribute('d', ''); light(true);
      for (const id of ids) { const z = spots[id], on = route.includes(id); z.bg.setAttribute('fill', late[id] ? C.grey : on ? C.red : C.white); z.label.setAttribute('fill', on && !late[id] ? C.white : C.ink);
        if (z.tag) { const g = q.legs.find(g => g.to === id); z.tag.textContent = g?.wait ? `${g.wait}분 기다림` : `${L.open[id]}분부터`; z.tagBg.setAttribute('fill', g?.wait ? C.org : g ? C.grn : C.ink); z.tag.setAttribute('fill', g?.wait ? C.ink : C.white); } }
      const busy = !!L.jam && q.t >= L.jam.at; if (L.jam) { for (const z of ways) { const g = q.legs.find(g => g.road === z.r); if (g) price(z, g.go, g.go > z.r[2]); else price(z, cost(L, z.r, q.t), z.r[3] && busy); } rush(busy); }
      clock(q.t, L.limit); tally(q.legs.reduce((n, g) => n + (g.at > L.limit ? 0 : g.get), 0)); back.disabled = start.disabled = route.length < 2; back.style.display = route.length < 2 ? 'none' : ''; return q;
    }
    function add(id) { route.push(id); keep.route = route; const q = paint(true), n = route.length; tone({ f: 330 * 2 ** (Math.min(n, 9) / 7), to: 440 * 2 ** (Math.min(n, 9) / 7), t: 0.12, g: 0.2 }); if (q.t > L.limit) { tone({ f: 180, to: 130, t: 0.2, type: 'square', g: 0.07, at: 0.1 }); shake(id); } else { hop(id); cheer(7); } }
    function trim(n) { if (n < 1) return; route.length = n; keep.route = route; tone({ f: 420, to: 260, t: 0.1, g: 0.16 }); paint(); }
    async function shake(id) { const e = spots[id].icon; for (const x of [7, -7, 5, 0]) await ctx.move(e, { x }, 55); }
    function nope(id) { sfx.no(); shake(id); for (const z of ways) { const o = z.r[0] === last() ? z.r[1] : z.r[1] === last() ? z.r[0] : null; if (o && can(o)) { const e = line(D2(z.P), C.yel, w + 12, { 'stroke-linejoin': 'round' }); ribbon.prepend(e); ctx.wait(620).then(() => e.remove()); hop(o, 9); } } }
    function tap(id) {
      if (live || ctx.over || performance.now() - muted < 90) return;
      if (can(id)) return add(id);
      const i = route.lastIndexOf(id);
      if (i > 0 && i === route.length - 1) return trim(i);
      if (i >= 0 && !(L.back && id === 'G')) return i + 1 < route.length ? trim(i + 1) : nope(id);
      nope(id);
    }

    /* 손가락으로 길을 긋는다 */
    const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const under = (p, r) => { let b = null, bd = r; for (const id of ids) { const z = spots[id], d = Math.hypot((p.x - z.x) * 0.9, p.y - (z.y - 24 * M.k)); if (d < bd) { bd = d; b = id; } } return b; };
    // 지나가는 동안은 그림 가운데로 가야, 손을 뗄 때는 조금 떨어져도 이어진다. 옆을 스친 곳은 잡지 않는다.
    const join = (p, near) => { const id = under(p, 60 * near * Math.min(1.2, M.k)); if (!id || id === last()) return; if (can(id)) add(id); else if (id === route[route.length - 2]) trim(route.length - 1); };
    ctx.on(svg, 'pointerdown', e => { if (live) { fast = true; return; } if (ctx.over || pen || e.button) return; const p = pt(e), id = inside([park.x - 48, park.y - 70, 96, 80], p.x, p.y) ? 'G' : Object.values(spots).find(z => inside(z.box, p.x, p.y, 4) || inside(z.plate, p.x, p.y, 4))?.id; if (id) pen = { id, pid: e.pointerId, x: e.clientX, y: e.clientY }; });
    ctx.on(window, 'pointermove', e => {
      if (!pen || e.pointerId !== pen.pid || live || ctx.over) return;
      if (!pen.moved) { if (Math.hypot(e.clientX - pen.x, e.clientY - pen.y) < 9) return; pen.moved = true; const i = route.lastIndexOf(pen.id); if (i >= 0) { if (i + 1 < route.length) trim(i + 1); } else if (can(pen.id)) add(pen.id); else { nope(pen.id); pen = null; return; } }
      const p = pt(e); join(p, 0.8);
      const [x, y] = at[last()]; rubber.setAttribute('d', shut() ? '' : `M${x} ${y}L${p.x} ${p.y}`);
    });
    const lift = e => { if (!pen || e.pointerId !== pen.pid) return; if (pen.moved) { if (e.type === 'pointerup' && !live && !ctx.over) join(pt(e), 1); muted = performance.now(); rubber.setAttribute('d', ''); } pen = null; };
    ctx.on(window, 'pointerup', lift); ctx.on(window, 'pointercancel', lift);

    /* 달리기 */
    const roll = (P, ms, each) => { const n = span(P); return ctx.tween(ms, k => { const [x, y, dx] = spot(P, k); turn(dx); put(man, { x, y: y + 5 + Math.sin((k * n) / 7) * 1.5 }); rider.wheels.forEach(q => put(q, { r: k * n * 4 })); each?.(k); }, ease.line); };
    const pop = async (id, n) => { const z = spots[id], y = z.y - tall[id] * M.k * 0.62, e = obj({ x: z.x, y, k: 0.3 }, poly('0,-44 14,-26 36,-32 32,-10 50,4 30,16 28,38 6,30 -12,42 -20,22 -44,20 -34,0 -46,-20 -24,-22 -18,-42 -4,-28', C.yel), txt(0, 14, '+' + n, { size: 38 })); top.append(e); await ctx.move(e, { k: 1 }, 190, ease.back); await ctx.wait(300 * pace()); await ctx.move(e, { y: y - 40, k: 0.2 }, 160, ease.in); e.remove(); };
    const pace = () => (fast ? 0.35 : 1);
    async function run() {
      if (live || route.length < 2) return; live = true; back.disabled = start.disabled = true; [back, start].forEach(b => (b.style.visibility = 'hidden')); light(false); const q = ride(L, route), per = L.near ? 46 : 30;
      gauge.style.display = ''; put(gauge, { y: M.board[1] - 90 }); ctx.move(gauge, { y: M.board[1] }, 300, ease.back); level(0); rush(false); if (L.jam) ways.forEach(z => { if (!q.legs.some(g => g.road === z.r)) price(z, z.r[2]); });
      let score = 0, now = 0; tally(0); clock(0, L.limit); cheer(16); noise({ t: 0.3, g: 0.12, f: 240 }); tone({ f: 90, to: 160, t: 0.35, type: 'sawtooth', g: 0.05 }); await ctx.wait(260);
      const tick = m => { if (Math.floor(m) === now) return; now = Math.floor(m); clock(now, L.limit); if (now % 5 === 0) tone({ f: 1500, t: 0.02, g: 0.04 }); if (L.jam && now >= L.jam.at && jams[0]?.g.style.display) { rush(true); ways.forEach(z => { if (z.r[3] && !q.legs.some(g => g.road === z.r)) price(z, z.r[2] * L.jam.x, true); }); tone({ f: 392, t: 0.16, type: 'square', g: 0.05 }); tone({ f: 330, t: 0.2, type: 'square', g: 0.05, at: 0.18 }); } };
      await roll([[man.p.x, man.p.y], at.G], 260);
      for (const g of q.legs) {
        const P = lane(g.from, g.to), end = Math.min(1, (L.limit - g.start) / g.go);
        await roll(end < 1 ? cut(P, 0, Math.max(0.02, end)) : P, Math.max(200, g.go * end * per * pace()), k => tick(g.start + g.go * end * k));
        if (end < 1) return late(`${names[g.to]}까지 ${g.start + g.go - L.limit}분이 모자랐습니다.`);
        if (g.wait) { const z = spots[g.to], t0 = g.start + g.go, room = Math.min(g.wait, L.limit - t0); z.tagBg.setAttribute('fill', C.org); await ctx.tween(room * per * 0.8 * pace(), k => { tick(t0 + room * k); z.tag.textContent = `${Math.ceil(g.wait - room * k)}분 기다림`; put(man, { y: at[g.to][1] + 5 + Math.sin(k * 14) }); }, ease.line); if (room < g.wait) return late(`${josa(names[g.to], '이/가')} 시작하기 ${g.at - L.limit}분 전에 시간이 끝났습니다.`); }
        const z = spots[g.to]; if (z.show) { z.show.style.display = ''; z.tag.textContent = '시작'; z.tagBg.setAttribute('fill', C.yel); z.tag.setAttribute('fill', C.ink); noise({ t: 0.5, g: 0.12, f: 1400 }); }
        hop(g.to, 18); cheer(18); noise({ t: 0.05, g: 0.2, f: 4200 }); if (g.get) { sfx.ok(); pop(g.to, g.get); const from = score; score += g.get; ctx.tween(300 * pace(), k => { tally(Math.round(from + g.get * k)); level(from + g.get * k); }); }
        await ctx.wait(420 * pace());
      }
      await ctx.wait(380); clock(q.t, L.limit); tally(score); const n = L.marks.filter(m => score >= m).length;
      if (!q.home) { sfx.no(); hop('G', 16); await ctx.wait(500); return ctx.lose({ say: '경복궁으로 돌아오지 못했습니다.' }); }
      if (!n) { rider.crowd.forEach(e => ctx.move(e, { y: -48 }, 400)); await ctx.wait(500); return ctx.lose({ say: `별을 받으려면 ${L.marks[0]}점이 필요합니다.` }); }
      route.forEach((id, i) => ctx.wait(i * 90).then(() => hop(id, 20))); cheer(24); ctx.win({ stars: n, say: n === 3 ? `가장 높은 ${score}점을 모았습니다.` : `${score}점을 모았습니다.` });
    }
    async function late(say) {
      clock(L.limit, L.limit); const { x, y } = man.p, bell = obj({ x, y: y - 96, k: 0.3 }, poly('-30,-22 -18,-38 -4,-30 -22,-12', C.ink), poly('30,-22 18,-38 4,-30 22,-12', C.ink), poly('-20,18 -28,32 -20,34 -10,24', C.ink), poly('20,18 28,32 20,34 10,24', C.ink), circ(0, 0, 28, C.red), circ(0, 0, 20, C.white), line('M0 -13V0H10', C.ink, 5)); top.append(bell);
      rider.crowd.forEach(e => ctx.move(e, { y: -48 }, 300)); await ctx.move(bell, { k: 1.25 }, 170, ease.back);
      for (let i = 0; i < 9; i++) { if (i % 3 === 0) [0, 0.07, 0.14].forEach(at => tone({ f: 1320, t: 0.05, type: 'square', g: 0.05, at })); await ctx.move(bell, { r: i % 2 ? -13 : 13 }, 70); } await ctx.move(bell, { r: 0 }, 60);
      ctx.lose({ say });
    }

    paint();
    if (L.near) { let wait = 1600; ctx.loop(dt => { if (route.length > 1 || live) return false; if ((wait -= dt) > 0) return; wait = 2600; ids.filter(can).forEach(id => hop(id, 12)); cheer(8); }); }
    ctx.stage.__t = { L, ways, spots, park, route: () => route, live: () => live, plan: () => ride(L, route), lane, spot, busBox: [park.x, park.y - 30] };
  },
};
