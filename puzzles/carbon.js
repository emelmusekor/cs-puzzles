// 탄소 다이어트: 하루에 할 일을 하나씩 고른다. 고른 만큼 얼음이 녹고, 지붕 창에 붙은 조건을 모두 지켜야 한다.
import { C, D, s, poly, rect, line, txt, obj, put, press, sfx, tone, noise, cnt, times, josa, range, sum, rng, ease, calm } from '../js/core.js';
import { NAME, thing, smoke, heart, puff, pop, face, shape, penguin, rain, cross, tick, sky, at } from './carbon.art.js';

/* ── 셈 ── */
export const CO = { walk: 1, bike: 2, bus: 3, car: 4, fan: 2, efan: 3, ac: 5, window: 1, desk: 3, lamp: 5, plate: 2, box: 4, meat: 5, face: 1, shower: 3, bath: 5, book: 1, game: 3, tv: 4, idle: 3 };
export const JOY = {
  kid: { walk: 2, bike: 3, bus: 2, car: 3, fan: 1, efan: 2, ac: 4, window: 1, desk: 2, lamp: 2, plate: 1, box: 2, meat: 4, face: 0, shower: 1, bath: 4, book: 2, game: 4, tv: 3 },
  gran: { walk: 3, bus: 2, car: 3, fan: 3, efan: 3, ac: 1, book: 2, game: 0, tv: 3 },
};
const ROOM = {
  go: { name: '외출', set: ['walk', 'bus', 'car'], wall: [C.peach, D.peach] }, ride: { name: '외출', set: ['bike', 'bus', 'car'], wall: [C.peach, D.peach] },
  heat: { name: '더위', set: ['fan', 'efan', 'ac'], wall: [C.yel, D.yel] }, light: { name: '불빛', set: ['window', 'desk', 'lamp'], wall: [D.water, C.sky] },
  eat: { name: '식사', set: ['plate', 'box', 'meat'], wall: [C.lime, D.lime] }, wash: { name: '씻기', set: ['face', 'shower', 'bath'], wall: [C.water, D.water] }, play: { name: '놀이', set: ['book', 'game', 'tv'], wall: [C.pink, D.pink] },
};
// ice 얼음 장수(탄소는 이보다 적어야 한다), joy 사람마다 채울 즐거움, ban 함께 못 하는 둘, tries 고칠 수 있는 횟수
export const levels = [
  { goal: '할 일 네 가지를 고르세요. 얼음이 다 녹으면 안 됩니다.', ice: 10, pick: 4, items: ['car', 'walk', 'ac', 'fan', 'lamp', 'idle', 'plate'] },
  { goal: '즐거움 9를 채우고 얼음도 남기세요. 고른 것은 세 번까지 바꿀 수 있습니다.', ice: 10, who: ['kid'], joy: [9], rooms: ['go', 'heat', 'eat', 'play'], ban: [], tries: 3 },
  { goal: '비가 옵니다. 지붕 창에 붙은 조건도 모두 지키세요.', ice: 11, who: ['kid'], joy: [9], rooms: ['go', 'heat', 'light', 'play'], ban: [['rain', 'walk'], ['ac', 'window']], tries: 3 },
  { goal: '할머니 몫도 함께 고르세요. 둘이 같은 것을 고르면 얼음이 한 번만 녹습니다.', ice: 16, who: ['kid', 'gran'], joy: [10, 9], rooms: ['go', 'heat', 'play'], ban: [], tries: 4 },
  { goal: '조건을 모두 지키는 하루는 하나뿐입니다. 찾아보세요.', ice: 17, who: ['kid'], joy: [13], rooms: ['ride', 'heat', 'light', 'eat', 'wash', 'play'], ban: [['rain', 'bike'], ['ac', 'window'], ['meat', 'face'], ['window', 'book']], tries: 4 },
];
export const setOf = (L, r) => ROOM[L.rooms[r]].set;
// P[사람][때] = 고른 것(없으면 null). 첫 단계는 P[0] 이 고른 것 목록이다.
export const carbon = (L, P) => (L.pick ? sum(P[0].map(x => CO[x])) : sum(range(L.rooms.length).map(r => sum([...new Set(P.map(p => p[r]).filter(Boolean))].map(x => CO[x])))));
export const joy = (L, P, p) => sum(P[p].filter(Boolean).map(x => JOY[L.who[p]][x]));
export const clash = (L, P) => (L.ban || []).filter(([a, b]) => P.some(p => (a === 'rain' || p.includes(a)) && p.includes(b)));
export const full = (L, P) => (L.pick ? P[0].length === L.pick : P.every(p => p.every(Boolean)));
export const good = (L, P) => full(L, P) && carbon(L, P) < L.ice && !clash(L, P).length && (L.pick ? true : L.who.every((_, p) => joy(L, P, p) >= L.joy[p]));
export const starsOf = (L, P, used) => (L.pick ? (carbon(L, P) === Math.min(...answers(L).map(a => carbon(L, a))) ? 3 : 2) : used === 0 ? 3 : used <= (L.tries > 3 ? 2 : 1) ? 2 : 1);
export function answers(L) {
  const out = [];
  if (L.pick) { const n = L.items.length; for (let m = 0; m < 1 << n; m++) { const p = L.items.filter((_, i) => (m >> i) & 1); if (p.length === L.pick && good(L, [p])) out.push([p]); } return out; }
  const R = L.rooms.length, P = L.who.map(() => Array(R).fill(null));
  (function go(p, r) { if (p === P.length) { if (good(L, P)) out.push(P.map(q => [...q])); return; } for (const x of setOf(L, r)) { P[p][r] = x; r + 1 < R ? go(p, r + 1) : go(p + 1, 0); } P[p][r] = null; })(0, 0);
  return out;
}

const GLOW = { fan: 'water', efan: 'water', ac: 'water', window: 'yel', plate: 'yel', meat: 'yel', face: 'lime', shower: 'lime', bath: 'lime', book: 'yel', game: 'yel', tv: 'yel', idle: 'yel' };

/* ── 자리 잡기: 세로 화면은 폭 600 에 두고 높이를 화면에 맞춘다 ── */
const ROWS = { 2: [170, 214], 3: [150, 166], 4: [96, 124], 6: [80, 92] }, rowsOf = L => (L.pick ? 2 : L.rooms.length), ROOF = 98;
const least = L => (rowsOf(L) === 6 ? 170 : 216) + ROOF + rowsOf(L) * ROWS[rowsOf(L)][0] + 8;
export const tall = (L, w, h) => Math.max(least(L), Math.min(960, Math.round((600 * h) / Math.max(1, w))));
function plan(L, port, H) {
  const n = rowsOf(L), fit = port ? Math.min(1, (H - least(L)) / (960 - least(L))) : 1, wet = (L.ban || []).some(b => b[0] === 'rain');
  if (!port) { const y0 = 112, rh = 492 / n; return { port, n, wet, hx: 474, hw: 716, y0, rh, tw: 100, cx: 226, wy: 498, k: 0.98, top: wet ? 188 : 176, w0: 176, w1: 92, brolly: wet, land: 604, skyTop: -140, skyL: -160, skyR: 474 }; }
  const rh = ROWS[n][0] + (ROWS[n][1] - ROWS[n][0]) * fit, th = H - ROOF - n * rh - 8, k = (n === 6 ? 0.56 : 0.7) + (n === 6 ? 0.32 : 0.18) * fit;
  return { port, n, wet, hx: 8, hw: 584, y0: th + ROOF, rh, tw: 78, cx: 176, wy: th - 14, k, top: 124 * k + 4, w0: 156, w1: 84, brolly: false, land: th + 60, skyTop: -140, skyL: -160, skyR: 760 };
}

/* ── 소리 ── */
const crack = i => { noise({ t: 0.06, g: 0.16, f: 2600 - i * 90 }); tone({ f: 620 - i * 24, to: 380 - i * 14, t: 0.08, g: 0.1 }); };
const freeze = i => tone({ f: 700 + i * 40, to: 900 + i * 50, t: 0.07, g: 0.09, type: 'sine' });
const splash = () => { noise({ t: 0.5, g: 0.3, f: 700 }); noise({ t: 0.3, g: 0.2, f: 1800, at: 0.08 }); tone({ f: 300, to: 70, t: 0.35, g: 0.2 }); };

export default {
  levels,
  mount(ctx, L) {
    ctx.goal(L.goal);
    const pips = L.tries ? ctx.pips({ n: L.tries, icon: 'again', label: '바꿀 수 있는 횟수' }) : null;
    const { svg, H, port } = ctx.scene({ port: [600, tall(L, ctx.stage.clientWidth, ctx.stage.clientHeight)] }), G = plan(L, port, H), N = L.ice, R = rng(N * 7 + G.n), fs = port ? 30 : 28;
    const people = L.who || ['kid'], rows = L.pick ? 2 : L.rooms.length, two = people.length > 1;
    const P = ctx.keep.P?.map(p => [...p]) || (L.pick ? [[]] : people.map(() => Array(rows).fill(null)));
    let left = ctx.keep.left ?? L.tries ?? 0, busy = false; const note = () => { ctx.keep.P = P.map(p => [...p]); ctx.keep.left = left; }, forget = () => { ctx.keep.P = null; ctx.keep.left = null; };
    pips?.(left);
    const layer = () => { const e = s('g', {}); svg.append(e); return e; }, live = [];
    const back = layer(), seaBack = layer(), ice = layer(), seaFront = layer(), rainL = layer(), home = layer(), fly = layer();

    /* 하늘과 바다 */
    const slabH = (G.wy - G.top) / N, yAt = i => G.wy - i * slabH;
    const zig = (y, c, amp, step, x0, x1) => { const p = []; for (let x = x0, i = 0; x <= x1; x += step / 2, i++) p.push(`${x},${y + (i % 2 ? amp : -amp)}`); return obj({}, poly(`${x0},${y + 900} ${p.join(' ')} ${x1},${y + 900}`, c)); };
    if (!G.wet) back.append(port ? at(g(at(pop(58, 42, 12, C.yel), 0, 0), at(pop(32, 32, 6, C.white), 0, 0)), 476, 84, 1) : at(g(pop(70, 51, 12, C.yel), pop(36, 36, 6, C.white)), 66, 70));
    else back.append(at(rain(), port ? 470 : 76, port ? 84 : 84, port ? 2.5 : 2.2), at(rain(), port ? 380 : 408, port ? 52 : 60, port ? 1.4 : 1.6), !port && at(rain(), -60, 60, 1.5));
    const w1 = zig(G.wy - 12, D.water, 7, 74, -900, port ? 1500 : 600), w2 = zig(G.wy + 5, C.sky, 8, 90, -900, port ? 1500 : 600);
    seaBack.append(w1); seaFront.append(w2);
    if (port) seaFront.append(rect(-900, G.land, 2400, 1200, C.lime)); else seaFront.append(poly(`470,${G.land - 4} 1700,${G.land - 4} 1700,1400 90,1400 150,820 290,730 380,650`, C.lime));

    /* 얼음: 한 장이 탄소 하나 */
    const edge = range(N + 1).map(i => { const w = G.w0 + (G.w1 - G.w0) * Math.pow(i / N, 0.85), j = i && i < N ? 1 : 0.2; return { l: w + (R() * 20 - 12) * j, r: w + (R() * 20 - 12) * j, m: -w * 0.1 + R() * 26, q: w * (0.2 + 0.3 * R()) }; }), slabs = range(N).map(i => {
      const h = slabH, e0 = edge[i], e1 = edge[i + 1], cut = Math.max(1.6, h * 0.13);
      const l = obj({}, poly(`${-e0.l},${h} ${-e1.l},0 ${e1.m + 0.6},0 ${e0.m + 0.6},${h}`, C.white), rect(-e0.l, h - cut, e0.l + e0.m + 0.6, cut, C.water)), r = obj({}, poly(`${e0.m},${h} ${e1.m},0 ${e1.r},0 ${e0.r},${h}`, C.white), poly(`${e0.q},${h} ${e1.q},0 ${e1.r},0 ${e0.r},${h}`, D.white), rect(e0.m, h - cut, e0.r - e0.m, cut, C.water));
      return { e: s('g', { transform: `translate(${G.cx} ${yAt(i) - h})` }, l, r), l, r, on: true, run: 0 };
    });
    ice.append(poly(`${G.cx - G.w0 - 6},${G.wy} ${G.cx + G.w0 + 8},${G.wy} ${G.cx + G.w0 * 0.72},${G.wy + 60} ${G.cx - G.w0 * 0.6},${G.wy + 60}`, C.water), ...slabs.map(q => q.e));
    const bird = penguin(G.brolly), body = obj({ x: 34 * (port ? 0.9 : 1), k: G.k }, bird), num = txt(0, -50, N, { size: port ? 40 : 40 }), sign = obj({ x: port ? -50 : -56, k: port ? Math.max(0.8, G.k) : 1 }, rect(-3.5, -30, 7, 34, C.brn), rect(-33, -84, 66, 56, C.white), rect(-33, -34, 66, 6, D.white), num), top = obj({ x: G.cx, y: yAt(N) }, sign, body);
    ice.append(top);
    const drops = G.wet ? range(port ? 26 : 30).map(i => { const e = obj({ x: 0, y: 0 }, poly('5,0 10,0 0,26 -5,26', D.water)); e.x0 = G.skyL + 60 + R() * (G.skyR - G.skyL); e.v = 0.42 + R() * 0.16; e.t0 = R() * 900; rainL.append(e); return e; }) : [];

    let shown = N, aim = N, gap = 0, clock = 0, flakes = [];
    const mood = () => bird.m !== 'happy' && bird.m !== 'wet' && bird.mood(shown <= Math.max(2, N * 0.18) ? 'worry' : 'calm');
    const settleAt = () => ctx.move(top, { y: yAt(shown) }, calm ? 0 : 120, ease.in);
    function drop(i) {
      const q = slabs[i], y = G.wy - (yAt(i) - slabH), run = ++q.run; q.on = false; crack(i);
      for (const [e, d] of [[q.l, -1], [q.r, 1]]) ctx.move(e, { x: d * (90 + (i % 3) * 22), y: y + 24, r: d * 50 }, 430, ease.in).then(() => { if (q.run === run) e.style.display = 'none'; });
    }
    function build(i) { const q = slabs[i]; q.on = true; q.run++; freeze(i); for (const [e, d] of [[q.l, -1], [q.r, 1]]) { e.style.display = ''; put(e, { x: d * 60, y: -40, r: d * 20 }); ctx.move(e, { x: 0, y: 0, r: 0 }, 190); } }
    ctx.loop(dt => {
      clock += dt; put(w1, { x: Math.sin(clock / 1100) * 16 }); put(w2, { x: Math.sin(clock / 900 + 2) * 20 }); live.forEach(e => e.tick(clock));
      drops.forEach(e => { const y = (clock * e.v + e.t0 * 7) % G.wy; put(e, { y, x: e.x0 - y * 0.18, k: Math.min(1, y / 70) }); });
      flakes.forEach(e => { const y = ((clock * e.v + e.t0) % (G.wy - G.skyTop + 60)) + G.skyTop; put(e, { y, x: e.x0 + 14 * Math.sin(clock / 300 + e.t0) }); });
      if (bird.m === 'happy') bird.flap(70 + 26 * Math.sin(clock / 90)); else if (bird.m === 'wet') bird.flap(96 + 20 * Math.sin(clock / 70)); else bird.flap(bird.m === 'worry' ? 22 + 14 * Math.sin(clock / 70) : 3 + 3 * Math.sin(clock / 420));
      if (shown !== aim && (gap -= dt) <= 0) { gap = shown > aim ? 95 : 60; if (shown > aim) drop(--shown); else build(shown++); num.textContent = shown; settleAt(); mood(); }
    });
    const settled = async () => { while (shown !== aim) await ctx.wait(40); await ctx.wait(140); };

    /* 집 */
    const { hx, hw, y0, rh, tw } = G, x0 = hx + 8 + tw, tileW = (hw - tw - 16) / 3;
    home.append(!port && rect(hx + hw * 0.06, y0 - ROOF - 26, 46, 60, C.brn), !port && rect(hx + hw * 0.06 + 32, y0 - ROOF - 26, 14, 60, D.brn),
      poly(`${hx - (port ? 8 : 20)},${y0} ${hx + (port ? 2 : 6)},${y0 - ROOF + 4} ${hx + hw - (port ? 2 : 6)},${y0 - ROOF + 4} ${hx + hw + (port ? 8 : 20)},${y0}`, C.red), rect(hx - (port ? 8 : 20), y0 - 9, hw + (port ? 16 : 40), 12, D.red), rect(hx, y0 + 3, hw, rows * rh + 5, C.white));

    /* 지붕 창 */
    const panes = [];
    function pane(w, art) { const h = 74, bg = rect(-w / 2, -h / 2, w, h, C.water), ok = g(rect(w / 2 - 25, -h / 2 - 7, 32, 32, C.white), at(tick(0.86), w / 2 - 9, -h / 2 + 9)), e = obj({ y: y0 - 50 }, rect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, C.white), bg, art, ok); ok.style.display = 'none'; const q = { e, w, bg, art, set(v) { if (q.v === v) return; q.v = v; bg.setAttribute('fill', { on: C.yel, bad: D.red, off: C.water }[v]); ok.style.display = v === 'on' ? '' : 'none'; q.x?.setAttribute('fill', v === 'bad' ? C.white : C.red); q.n?.setAttribute('fill', v === 'bad' ? C.white : C.ink); } }; panes.push(q); home.append(e); return q; }
    const spread = gapX => { const all = sum(panes.map(q => q.w)) + gapX * (panes.length - 1); let x = hx + hw / 2 - all / 2; panes.forEach(q => { put(q.e, { x: x + q.w / 2 }); x += q.w + gapX; }); };
    const buzz = async q => { q.set('bad'); sfx.no(); const x = q.e.p.x; for (const d of [9, -9, 7, -7, 4, 0]) await ctx.move(q.e, { x: x + d }, 55, ease.line); };
    if (L.pick) range(L.pick).forEach(() => { const slot = g(); const q = pane(port ? 104 : 124, slot); q.slot = slot; });
    else {
      people.forEach((w, p) => { const n = txt(two ? 56 : 20, 12, '', { size: port ? (L.ban.length > 2 ? 30 : 34) : 36 }), q = pane(two ? (port ? 224 : 250) : port ? (L.ban.length > 2 ? 124 : 146) : L.ban.length > 2 ? 144 : 170, g(two && at(face(w), port ? -74 : -82, 4, port ? 0.7 : 0.8), at(heart(null), two ? -16 : port && L.ban.length > 2 ? -41 : -48, 0, port && L.ban.length > 2 ? 0.7 : 1), n)); if (port && L.ban.length > 2) n.setAttribute('x', 19); q.n = n; q.joy = p; });
      L.ban.forEach(b => { const small = L.ban.length > 2, w = port ? (small ? 98 : 146) : small ? 118 : 156, d = small ? (port ? 29 : 36) : port ? 43 : 46, k = small ? (port ? 0.38 : 0.44) : 0.56, x = cross(small ? 0.6 : 0.86), pic = (id, px) => (id === 'rain' ? at(rain(), px, 3, k * 1.25) : at(still(id), px, 42 * k, k)); const q = pane(w, g(pic(b[0], -d), pic(b[1], d), x)); q.x = x.firstChild; q.ban = b; });
    }
    spread(port ? (panes.length > 4 ? 12 : 16) : 22);
    function still(id) { const e = thing[id](); e.on(true); e.tick(0); return e; }

    /* 방과 물건 */
    const tiles = [];
    const names = L.pick ? { car: '전기 자동차', walk: '걷기', ac: '에어컨', fan: '부채', lamp: '낮에 불 켜기', idle: '컴퓨터 켜 두기', plate: '남김없이 먹기' } : null;
    function tile(id, r, x, y, w, h) {
      const t = { id, r, x, y, w, h, seats: [] }, art = thing[id](), foot = y + h - 9; live.push(art); t.art = art;
      const burst = pop(62, 44, 12, C[GLOW[id] || 'white']); burst.style.display = 'none'; t.burst = burst;
      if (names) {
        t.k = Math.min((h - 104) / 88, (w * 0.8) / 104); t.at = [x + w * 0.47, y + h - 52]; t.puff = [x + w * 0.76, y + 30];
      } else if (two) { t.k = Math.min((h * 0.5 - 6) / 88, (w * 0.56) / 104); t.at = [x + w * 0.36, y + h * 0.53]; t.puff = [x + w * 0.8, y + h * 0.27]; }
      else if (h > 100 || w < 180) { t.k = Math.min((h - 18) / 90, (w * 0.56) / 104); t.at = [x + w * 0.325, foot]; t.puff = [x + w * 0.81, y + h * 0.29]; t.joy = [x + w * 0.81, y + h * 0.71]; }
      else { t.k = Math.min((h - 14) / 90, (w * 0.44) / 104); t.at = [x + w * 0.23, foot]; t.puff = [x + w * 0.585, y + h * 0.5]; t.joy = [x + w * 0.865, y + h * 0.5]; }
      const nk = port ? 1 : h > 100 ? 1.08 : 0.96;
      t.o = obj({ x: t.at[0], y: t.at[1], k: t.k }, art); t.cloud = obj({ x: t.puff[0], y: t.puff[1], k: port && !names && !two ? 0.96 : nk }, smoke(CO[id]));
      const el = s('g', {}, rect(x, names ? y : y - 5, w, names ? h : h + 5, 'transparent'), at(burst, t.at[0], t.at[1] - 40 * t.k, t.k * 1.12), t.o, t.cloud);
      if (names) el.append(rect(x, y + h - 46, w, 46, r ? D.water : D.peach), txt(x + w / 2, y + h - 15, names[id], { size: port ? (names[id].length > 6 ? 25 : 28) : 28, font: 'text' }));
      if (t.joy) { t.heart = obj({ x: t.joy[0], y: t.joy[1], k: nk * (port ? 0.96 : 1) }, heart(JOY.kid[id])); el.append(t.heart); }
      if (two) {
        press(el, () => { if (busy || ctx.over) return; sfx.tap(); t.seats.forEach((q, i) => ctx.wait(i * 90).then(() => hop(q.o, 10))); }, NAME[id]); el.removeAttribute('role'); el.removeAttribute('tabindex');
        people.forEach((who, p) => {
          // 아직 안 정한 자리에는 얼굴, 고른 자리에는 크게 웃는 얼굴, 안 고른 자리에는 머리 모양만
          const sw = w / 2 - 5, sx = x + 4 + p * (w / 2 + 1), sy = y + h * 0.55, sh = h * 0.45 - 8, cx = sx + (port ? 20 : 27), cy = sy + sh * 0.44, k = port ? 0.52 : 0.64, f = face(who), wait = face(who);
          const no = at(shape(who, ROOM[L.rooms[r]].wall[1]), cx, cy, k), may = at(wait, cx, cy, k), yes = g(at(pop(60, 45, 12, C.white), cx, cy, k * 1.15), at(f, cx, cy, k * 1.2)), o = obj({}, no, may, yes, at(heart(JOY[who][id]), sx + sw - 27, sy + sh - 17, port ? 1 : 0.95));
          const seat = s('g', {}, rect(x + (p * w) / 2, y + h * 0.44, w / 2, h * 0.56, 'transparent'), o); t.seats.push({ el: seat, o, f, set(v, open) { yes.style.display = v ? '' : 'none'; may.style.display = !v && open ? '' : 'none'; no.style.display = !v && !open ? '' : 'none'; } });
          press(seat, e => { e.stopPropagation?.(); choose(p, r, id); }, `${who === 'kid' ? '아이' : '할머니'}, ${NAME[id]}, 탄소 ${CO[id]}, 즐거움 ${JOY[who][id]}`); el.append(seat);
        });
      } else press(el, () => choose(0, r, id), names ? `${names[id]}, 탄소 ${CO[id]}` : `${NAME[id]}, 탄소 ${CO[id]}, 즐거움 ${JOY.kid[id]}`);
      t.el = el; tiles.push(t); return el;
    }
    if (L.pick) {
      [[0, 4, C.peach], [4, 7, C.water]].forEach(([a, b, c], r) => { const y = y0 + 5 + r * rh, n = b - a, w = (hw - 14) / n; home.append(rect(hx + 7, y, hw - 14, rh - 5, c)); L.items.slice(a, b).forEach((id, i) => home.append(tile(id, r, hx + 7 + i * w, y, w, rh - 5))); });
    } else L.rooms.forEach((key, r) => {
      const q = ROOM[key], y = y0 + 5 + r * rh, h = rh - 5, when = { 3: ['dawn', 'noon', 'night'], 4: ['dawn', 'noon', 'dusk', 'night'], 6: ['dawn', 'noon', 'day', 'dusk', 'night', 'late'] }[rows][r], ww = tw - 14, wh = h - 14, lab = 34;
      const win = obj({ x: hx + 12 + ww / 2, y: y + 7 + wh / 2 }, rect(-ww / 2 - 3, -wh / 2 - 3, ww + 6, wh + 6, C.white), at(sky(when, ww, wh - lab), -ww / 2, -wh / 2), txt(0, wh / 2 - 7, q.name, { size: fs }));
      home.append(rect(hx + 7, y, hw - 14, h, q.wall[0]), rect(hx + 7, y + h - 11, hw - 14, 11, q.wall[1]), win); q.win = win; (home.wins ||= []).push(win);
      q.set.forEach((id, i) => home.append(tile(id, r, x0 + i * tileW, y, tileW, h)));
    });

    /* 보이는 것 맞추기 */
    const has = (id, r) => (L.pick ? P[0].includes(id) : P.some(p => p[r] === id));
    function paint(quick) {
      for (const t of tiles) {
        const v = has(t.id, t.r), done = !L.pick && P.every(p => p[t.r]); if (t.art.live !== v) t.art.on(v); t.burst.style.display = v ? '' : 'none';
        const k = t.k * (v ? 1.06 : done ? 0.82 : 1); if (quick) put(t.o, { k }); else if (Math.abs(t.o.p.k - k) > 0.001 && !t.jump) ctx.move(t.o, { k }, 160);
        t.seats.forEach((q, p) => q.set(P[p][t.r] === t.id, !P[p][t.r])); t.el.setAttribute('aria-pressed', v);
      }
      for (const q of panes) {
        if (q.slot) { const i = panes.indexOf(q), id = P[0][i]; if (q.id !== id) { q.id = id; q.slot.replaceChildren(...(id ? [at(still(id), 0, 27, 0.64)] : [])); } q.set(id ? 'on' : 'off'); }
        else if (q.joy != null) { const v = joy(L, P, q.joy); q.n.textContent = `${v}/${L.joy[q.joy]}`; if (q.v !== 'bad') q.set(v >= L.joy[q.joy] ? 'on' : 'off'); }
        else if (q.v !== 'bad') { const [a, b] = q.ban, free = id => { const r = L.rooms.findIndex(k => ROOM[k].set.includes(id)); return P.every(p => p[r] && p[r] !== id); }; q.set((a !== 'rain' && free(a)) || free(b) ? 'on' : 'off'); }
      }
    }
    async function hop(o, d = 16) { const y = o.p.y; if (o.hop) return; o.hop = true; await ctx.move(o, { y: y - d }, 90); await ctx.move(o, { y }, 120, ease.in); o.hop = false; }
    async function wag(o) { const x = o.p.x; if (o.wag) return; o.wag = true; for (const d of [8, -8, 6, -6, 0]) await ctx.move(o, { x: x + d }, 55, ease.line); o.wag = false; }
    // 구름은 얼음으로, 하트는 지붕 창으로 날아간다
    function send(t, art, from, to, n) {
      range(n).forEach(async i => { await ctx.wait(i * 70); const e = obj({ x: from[0], y: from[1], k: 0.6 }, art()); fly.append(e); const up = 60 + 26 * (i % 3), dx = (i % 2 ? 1 : -1) * 14; await ctx.tween(420, k => put(e, { x: from[0] + (to[0] + dx - from[0]) * k, y: from[1] + (to[1] - from[1]) * k - up * Math.sin(Math.PI * k), k: 0.6 + 0.8 * Math.sin(Math.PI * k) }), ease.inout); e.remove(); });
    }
    async function together(t) { sfx.ok(); wag(t.cloud); const e = obj({ x: t.x + t.w / 2, y: t.y + t.h * 0.5, k: 0.4 }, poly('-52,-22 52,-26 48,22 -50,20', C.yel), txt(0, 11, '함께', { size: 34 })); fly.append(e); await ctx.move(e, { y: t.y + t.h * 0.3, k: 1.1 }, 260, ease.back); await ctx.wait(700); await ctx.move(e, { y: t.y - 10, k: 0.3 }, 200, ease.in); e.remove(); }
    const spend = () => { left--; pips?.(left); };

    async function choose(p, r, id) {
      if (busy || ctx.over) return;
      const t = tiles.find(q => q.id === id), was = L.pick ? null : P[p][r];
      if (L.pick) {
        if (P[0].includes(id)) { P[0].splice(P[0].indexOf(id), 1); sfx.pick(); aim = Math.max(0, N - carbon(L, P)); gap = 60; note(); paint(); return; }
      } else if (was === id) { sfx.tap(); hop(two ? t.seats[p].o : t.o, 8); return; }
      if (L.pick) P[0].push(id); else P[p][r] = id;
      const bad = clash(L, P), over = carbon(L, P) >= N, undo = () => { if (L.pick) P[0].splice(P[0].indexOf(id), 1); else P[p][r] = was; };
      if (was && !left && !bad.length && !over) { undo(); sfx.no(); wag(t.o); return; }
      if (bad.length) { // 함께 못 하는 것: 창이 붉어지고 고른 것이 되돌아온다
        undo(); busy = true; const qs = panes.filter(q => bad.includes(q.ban)); wag(t.o); tiles.filter(q => bad.some(b => b.includes(q.id)) && has(q.id, q.r)).forEach(q => wag(q.o));
        if (!left) { qs.forEach(buzz); await ctx.wait(700); faces('sad'); return lose(banSay(bad[0])); }
        spend(); note(); await Promise.all(qs.map(buzz)); await ctx.wait(260); qs.forEach(q => q.set('off')); paint(); busy = false; return;
      }
      if (was && !over) spend(); if (!over) note(); sfx.drop(); tone({ f: 330 + CO[id] * 20, to: 520, t: 0.09, g: 0.14, at: 0.05 });
      paint(); hop(t.o, 16); if (two) hop(t.seats[p].o, 10);
      if (two && P[1 - p][r] === id) together(t); else send(t, puff, t.puff, [G.cx, yAt(shown) - 10], CO[id]);
      const jp = panes.find(q => q.joy === p); if (jp) { const from = t.joy || [t.x + t.w * (0.25 + p * 0.5), t.y + t.h * 0.75]; send(t, () => heart(null, 0.6), from, [jp.e.p.x, jp.e.p.y], JOY[people[p]][id]); }
      const last = full(L, P); gap = 330; aim = Math.max(0, N - carbon(L, P)); if (over || last) busy = true;
      if (over) {
        await settled(); await fall(); if (L.pick || !left) return lose('얼음이 다 녹아 펭귄이 물에 빠졌습니다.');
        spend(); undo(); note(); paint(); aim = N - carbon(L, P); bird.mood('calm'); sfx.pick(); await settled(); hop(body, 26); busy = false; return;
      }
      if (last) { await settled(); await judge(); }
    }
    async function fall() { bird.mood('wet'); splash(); sprinkle(); num.textContent = 0; await ctx.move(top, { y: G.wy + 46 }, 260, ease.in); for (const d of [30, 48, 38]) await ctx.move(top, { y: G.wy + d }, 230, ease.inout); }
    function sprinkle() { range(9).forEach(async i => { const a = -Math.PI * (0.12 + (0.76 * i) / 8), e = obj({ x: G.cx + 10, y: G.wy - 6, k: 1 }, poly('0,-13 8,4 0,12 -8,4', i % 2 ? C.white : C.sky)); ice.append(e); const v = 110 + (i % 3) * 34; await ctx.tween(620, k => put(e, { x: G.cx + 10 + Math.cos(a) * v * k, y: G.wy - 6 + Math.sin(a) * v * 1.2 * k + 190 * k * k, k: 1.5 - k }), ease.line); e.remove(); }); }
    const faces = m => tiles.forEach(t => t.seats.forEach(q => q.f.mood(m)));
    const banSay = ([a, b]) => (a === 'rain' ? `비 오는 날에는 ${b === 'walk' ? '걸어갈' : '자전거를 탈'} 수 없습니다.` : `${josa(NAME[a], '과/와')} ${josa(NAME[b], '은/는')} 함께 고를 수 없습니다.`);
    async function lose(say) {
      if (bird.m === 'wet') { // 떠다니는 얼음 조각에 다시 올라온다
        const floe = obj({ x: G.cx + 6, y: G.wy + 40 }, poly('-70,0 -52,-14 60,-14 78,0 58,14 -56,14', C.white), poly('30,-14 60,-14 78,0 58,14 24,14', D.white)); ice.insertBefore(floe, top); sign.style.display = 'none'; ctx.move(floe, { y: G.wy - 2 }, 420); await ctx.move(top, { y: G.wy - 14 }, 420, ease.back); bird.mood('worry');
      } else bird.mood('worry');
      forget(); ctx.lose({ say });
    }
    async function judge() {
      const short = L.pick ? [] : people.map((_, p) => L.joy[p] - joy(L, P, p)).map((v, p) => [p, v]).filter(([, v]) => v > 0);
      if (short.length) {
        await ctx.wait(260); const qs = short.map(([p]) => panes.find(q => q.joy === p)); short.forEach(([p]) => tiles.forEach(t => t.seats[p]?.f.mood('sad'))); await Promise.all(qs.map(buzz)); await ctx.wait(420);
        if (!left) { const [p, v] = short[0]; return lose(`${two ? (p ? '할머니의 ' : '아이의 ') : ''}즐거움이 ${v} 모자랍니다. 더 바꿀 수 없습니다.`); }
        qs.forEach(q => q.set('off')); faces('ok'); paint(); busy = false; return;
      }
      // 아침부터 밤까지 차례로 한 번씩 뛰고, 펭귄이 춤춘다
      const used = (L.tries || 0) - left, stars = starsOf(L, P, used); faces('happy');
      const steps = L.pick ? P[0].map(id => [tiles.find(t => t.id === id)]) : range(rows).map(r => tiles.filter(t => t.r === r && has(t.id, r)));
      for (const [i, ts] of steps.entries()) { tone({ f: 392 * 2 ** (i / 6), t: 0.16, g: 0.18 }); if (home.wins) hop(home.wins[i], 8); if (L.pick) hop(panes[i].e, 10); await Promise.all(ts.map(t => hop(t.o, 20))); }
      bird.mood('happy'); flakes = range(26).map(i => { const e = obj({ x: 0, y: -200 }, poly('0,-8 6,0 0,8 -6,0', C.white)); e.x0 = G.skyL + ((i * 83) % (G.skyR - G.skyL)); e.v = 0.1 + (i % 4) * 0.03; e.t0 = i * 137; rainL.append(e); return e; }); drops.forEach(e => (e.style.display = 'none'));
      hop(body, 40).then(() => hop(body, 30)); await ctx.wait(620); forget();
      const rest = N - carbon(L, P); ctx.win({ stars, say: L.pick ? (stars === 3 ? `얼음 ${cnt(rest, '장을')} 남겼습니다. 가장 많이 남기는 방법입니다.` : `얼음 ${cnt(rest, '장을')} 남겼습니다. 더 남기는 방법이 있습니다.`) : used ? `${times(used)} 바꾸고 조건을 모두 지켰습니다.` : '한 번도 바꾸지 않고 조건을 모두 지켰습니다.' });
    }

    ctx.hint(() => (L.pick ? '구름에 적힌 수만큼 얼음이 녹습니다.' : two ? '할머니의 즐거움을 먼저 보세요. 때마다 가장 큰 하트를 골라야 9가 됩니다.' : rows === 6 ? '구름이 가장 작은 것으로 채운 하루에서 시작하세요. 남는 얼음을 어디에 쓸지 정하면 됩니다.' : L.ban.length ? '비 오는 날에는 걸을 수 없습니다. 에어컨과 창문 열기는 함께 고를 수 없습니다.' : '구름이 작은 것을 먼저 고르고, 남는 얼음으로 즐거움을 늘려 보세요.'));
    // 돌아왔을 때는 녹은 채로 시작한다
    aim = shown = Math.max(0, N - carbon(L, P)); slabs.forEach((q, i) => { if (i >= shown) { q.on = false; [q.l, q.r].forEach(e => (e.style.display = 'none')); } }); num.textContent = shown; put(top, { y: yAt(shown) }); mood(); paint(true);
    if (!P[0].some(Boolean) && !ctx.index) tiles.forEach(async (t, i) => { await ctx.wait(500 + i * 110); if (!has(t.id, t.r)) hop(t.o, 14); });
    if (full(L, P)) { busy = true; settled().then(judge); }
    ctx.stage.__t = { L, P, tiles, get busy() { return busy || shown !== aim; }, get left() { return left; }, get shown() { return shown; } };
  },
};
const g = (...k) => s('g', {}, ...k);
