// 민요 가락: 개구리가 화살표를 따라 뛰면 노래가 된다.
import { C, D, s, obj, put, poly, rect, txt, line, press, range, sfx, tone, noise, ease, cnt, josa, rng, calm, audioCtx } from '../js/core.js';
import { POND, frog, stone, shade, plank, pad, lotus, reeds, willow, koi, ripple, note, prints } from './folk.art.js';

/* ── 셈 ── */
export const ROWS = ['미', '레', '도', '라', '솔']; // 높은 음부터
export const HZ = { 솔: 392, 라: 440, 도: 523.25, 레: 587.33, 미: 659.26 };
export const ARROWS = { 도: '레라', 레: '도미', 미: '레도', 솔: '라미', 라: '솔도' };
export const goes = (a, b) => ARROWS[a].includes(b);
export const ALL = Object.keys(ARROWS).flatMap(a => [...ARROWS[a]].map(b => a + b));
// 처음으로 화살표가 없는 자리(뛰어 닿을 음의 차례). 끝까지 갈 수 있으면 -1
export const firstBad = (song, has = goes) => { for (let i = 1; i < song.length; i++) if (!has(song[i - 1], song[i])) return i; return -1; };
export const pairs = song => new Set([...song].slice(1).map((c, i) => song[i] + c));
export const meets = (song, lag) => [...song].some((c, i) => i >= lag && c === song[i - lag]);

export const levels = [
  { kind: 'walk', start: '솔', end: '도', n: 8, goal: '화살표를 따라 뛰어 여덟째 음을 ‘도’에서 끝내세요. 연꽃을 모두 피우면 더 좋습니다.' },
  { kind: 'fix', songs: ['솔미레미라미도라', '솔라솔라도미레도'], goal: '개구리가 물에 빠지지 않도록 음 하나만 고치세요.' },
  { kind: 'draw', songs: ['솔라솔라도레도레', '도레미레미레도라', '솔미도레도레미레', '레미도레미도레도'], max: 10, goal: '화살표가 떠내려갔습니다. 노래대로 뛸 수 있게 돌과 돌을 이으세요.', goal2: '노래대로 뛸 수 있게 돌과 돌을 이으세요. 놓은 화살표를 누르면 치워집니다.' },
  { kind: 'walk', once: true, n: 11, goal: '화살표는 한 번 밟으면 가라앉습니다. 시작할 돌을 골라 열 개를 모두 밟으세요.' },
  { kind: 'walk', once: true, n: 11, start: '솔', lag: 2, goal: '친구가 두 음 뒤에서 똑같이 따라옵니다. 부딪치지 않고 화살표를 모두 밟으세요.' },
];

/* ── 소리: 가야금처럼 줄을 튕긴 떨림을 계산해 만든다 ── */
const strings = new Map();
function twang(ac, f) {
  const sr = ac.sampleRate, key = f + '/' + sr; if (strings.has(key)) return strings.get(key);
  const N = Math.round(sr / f), n = Math.round(sr * 1.4), b = ac.createBuffer(1, n, sr), y = b.getChannelData(0), r = rng(Math.round(f)), x = new Float32Array(N);
  for (let i = 0, p = 0; i < N; i++) x[i] = p = p * 0.45 + (r() * 2 - 1) * 0.55;
  const cut = Math.round(N / 6), hold = 0.9965 ** (392 / f); let top = 0;
  for (let i = 0; i < n; i++) { y[i] = (i < N ? x[i] - x[(i + N - cut) % N] : 0) + (i > N ? hold * 0.5 * (y[i - N] + y[i - N - 1]) : 0); }
  for (let i = 0; i < n; i++) { y[i] *= Math.min(1, i / 40) * Math.min(1, (n - i) / (sr * 0.2)); top = Math.max(top, Math.abs(y[i])); }
  for (let i = 0; i < n; i++) y[i] /= top || 1;
  strings.set(key, { b, rate: (f * (N + 0.5)) / sr }); return strings.get(key);
}
export function pluck(ac, out, f, at = 0, g = 0.5) {
  const { b, rate } = twang(ac, f), t = ac.currentTime + at, q = ac.createBufferSource(), v = ac.createGain(), o = ac.createOscillator(), w = ac.createGain();
  q.buffer = b; q.playbackRate.setValueAtTime(rate * 1.016, t); q.playbackRate.exponentialRampToValueAtTime(rate, t + 0.05);
  o.frequency.value = 5.4; w.gain.setValueAtTime(0, t + 0.16); w.gain.linearRampToValueAtTime(rate * 0.006, t + 0.5); o.connect(w).connect(q.playbackRate);
  v.gain.value = g; q.connect(v).connect(out); q.start(t); o.start(t); q.stop(t + 1.3); o.stop(t + 1.3);
}
const voice = (name, g = 0.5) => { const a = audioCtx(); if (a) pluck(a.ac, a.out, HZ[name], 0, g); };

/* ── 자리: 가로 화면과 세로 화면 ── */
const LAND = { at: { 라: [168, 254], 도: [404, 118], 레: [796, 118], 미: [1032, 254], 솔: [600, 346] }, k: 1, fk: 0.9, strip: { x: 66, y: 452, w: 1068, h: 172, row: 32, lab: 74, tail: 44 }, home: [[62, 428], [186, 436]], hk: 0.7, bud: { 라: [-112, 20], 도: [-122, 26], 레: [122, 26], 미: [112, 20], 솔: [136, 74] },
  up: { 도레: 1, 레도: 1 }, via: { 미도: [930, 288, 514, 196], 도미: [504, 238, 920, 330], 라레: [270, 288, 686, 196], 레라: [696, 238, 280, 330] } };
const PORT = { at: { 라: [104, 330], 도: [166, 116], 레: [434, 116], 미: [496, 330], 솔: [300, 512] }, k: 0.86, fk: 0.84, strip: { x: 18, y: 654, w: 564, h: 288, row: 50, lab: 46, tail: 30 }, home: [[80, 596], [520, 596]], hk: 0.84, bud: { 라: [-70, -28], 도: [-104, 20], 레: [104, 20], 미: [70, -28], 솔: [-110, 30] },
  up: { 도레: 4, 레도: 4 }, via: { 미도: [404, 346, 240, 208], 도미: [214, 240, 378, 378], 라레: [196, 346, 360, 208], 레라: [386, 240, 222, 378] } };

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), P = port ? PORT : LAND, K = ctx.keep, [back, wood, rocks, crew, page, fx] = range(6).map(() => s('g', {})), clear = () => { for (const k in K) delete K[k]; };
    ctx.goal(L.goal); svg.append(back, wood, rocks, crew, page, fx); fx.setAttribute('pointer-events', 'none');

    /* 연못 */
    const spot = n => ({ x: P.at[n][0], y: P.at[n][1] + 4 }), fish = [obj({}, koi('org')), obj({}, koi('red'))];
    back.append(rect(-700, H - (port ? 324 : 196), W + 1400, port ? 334 : 202, POND.deep));
    back.append(...(port ? [[300, 210, 50], [40, 210, 36], [560, 470, 40], [70, 470, 44]] : [[600, 60, 60], [40, 90, 70], [1190, 120, 60], [330, 330, 50], [880, 356, 60], [600, 218, 40]]).map(a => ripple(...a)), ...fish, ...P.home.map(([x, y], i) => (i && !L.lag ? null : pad(x, y, port ? 0.95 : 0.86))).filter(Boolean));
    if (port) { if (!L.lag) back.append(reeds(566, 640, 0.6)); } else back.append(reeds(-46, 330, 0.95), reeds(1242, 470, 1.05), willow(1226, 4));
    if (!calm) ctx.loop((_, t) => fish.forEach((f, i) => { const a = t / 5200 + i * 2.6, rx = port ? 100 : 200, ry = port ? 84 : 34, x = W / 2 + Math.cos(a) * rx, y = (port ? 318 : 262) + Math.sin(a) * ry; put(f, { x, y, r: (Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx) * 180) / Math.PI, k: port ? 0.62 : 0.7 }); }));
    else fish.forEach((f, i) => put(f, { x: W / 2 + (i ? 90 : -90), y: port ? 330 : 262, k: 0.6 }));

    /* 돌과 연꽃 */
    const R = {};
    for (const n of ['도', '레', '라', '미', '솔']) {
      const [x, y] = P.at[n], [bx, by] = P.bud[n], bud = obj({ x: x + bx, y: y + by, k: port ? 0.78 : 0.9 }, lotus(false)), el = obj({ x, y, k: P.k }, stone(n));
      R[n] = { n, x, y, el, bud, bloom(on = true, ms = 260) { if (!!bud.on === on) return; bud.on = on; bud.replaceChildren(lotus(on)); const k = bud.p.k; put(bud, { k: 0.3 }); ctx.move(bud, { k }, ms, ease.back); }, k: P.k, dip() { ctx.move(el, { x, y: y + 9, k: R[n].k }, 70).then(() => ctx.move(el, { x, y, k: R[n].k }, 200, ease.back)); } };
      back.append(obj({ x, y, k: P.k }, shade())); rocks.append(bud, el);
    }
    if (L.kind !== 'walk' || L.once) Object.values(R).forEach(r => { r.bud.on = true; r.bud.replaceChildren(lotus(true)); });

    /* 화살표 */
    const planks = {}, edge = (n, dx, dy) => { const m = Math.hypot(dx, dy), a = 104 * P.k, b = 62 * P.k; return 1 / Math.hypot(dx / m / a, dy / m / b); };
    const ends = (a, b) => { if (P.via[a + b]) return P.via[a + b]; const p = P.at[a], q = P.at[b], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy), u = dx / m, v = dy / m, o = port ? 19 : 21, up = P.up[a + b] ?? 16; const f = edge(a, dx, dy), g = edge(b, dx, dy); return [p[0] + u * f - v * o, p[1] + up + v * f + u * o, q[0] - u * g - v * o, q[1] + up - v * g + u * o]; };
    const addPlank = ab => { const q = ends(ab[0], ab[1]), e = plank(...q); e.key = ab; e.seg = q; planks[ab] = e; wood.append(e); return e; };
    const light = n => { for (const k in planks) if (!planks[k].sunk) planks[k].tint(...(k[0] === n ? [C.yel, D.yel] : [C.brn, D.brn])); };
    const sink = k => { const e = planks[k]; e.sunk = true; e.tint(POND.deep, POND.deep); };
    const rise = () => { for (const k in planks) planks[k].sunk = false; light(''); };

    /* 악보 두루마리 */
    const Z = P.strip, y0 = Z.y + Z.h / 2 - Z.row * 2, rowY = n => y0 + ROWS.indexOf(n) * Z.row, sheet = s('g', {}), notes = []; let cols = 8;
    const colX = i => Z.x + Z.lab + ((Z.w - Z.lab - Z.tail) / cols) * (i + 0.5);
    page.append(rect(Z.x + 6, Z.y, Z.w - 12, Z.h, C.white), sheet, ...[Z.x - 8, Z.x + Z.w - 18].flatMap(x => [rect(x, Z.y - 10, 26, Z.h + 20, C.brn), rect(x + 17, Z.y - 10, 9, Z.h + 20, D.brn), rect(x + 5, Z.y - 20, 16, 12, D.brn), rect(x + 5, Z.y + Z.h + 8, 16, 12, D.brn)]));
    const S = {
      open(n, ghost) { cols = n; notes.length = 0; sheet.replaceChildren(...ROWS.map(r => rect(Z.x + Z.lab - 14, rowY(r) - 2, Z.w - Z.lab - 12, 4, D.white)), ...ROWS.map(r => txt(Z.x + Z.lab / 2 + 8, rowY(r) + 10, r, { size: port ? 30 : 27, font: 'brush', color: D.grey }))); if (ghost) sheet.append(s('g', { transform: `translate(${colX(n - 1)} ${rowY(ghost)}) scale(${port ? 1.1 : 1})` }, note(ghost, true))); },
      add(i, n, pop = true) { notes[i]?.el.remove(); const k = port ? Math.min(1.12, (Z.w - Z.lab - Z.tail) / cols / 50) : 1, el = obj({ x: colX(i), y: rowY(n), k }, note(n)); notes[i] = { el, n, k }; sheet.append(el); if (pop) { put(el, { k: k * 0.4 }); ctx.move(el, { k }, 220, ease.back); } },
      jump(i) { const q = notes[i]; if (!q) return; const y = rowY(q.n); ctx.move(q.el, { y: y - 16 }, 90).then(() => ctx.move(q.el, { y }, 170, ease.in)); },
      async shake(i) { const q = notes[i]; if (!q) return; for (const d of [-9, 9, -7, 6, 0]) await ctx.move(q.el, { x: colX(i) + d }, 55); },
      load(song, ghost) { S.open(song.length, ghost); [...song].forEach((n, i) => S.add(i, n, false)); },
      async turn(fn) { const cx = Z.x + Z.w / 2, f = k => sheet.setAttribute('transform', `translate(${cx * (1 - k)} 0) scale(${k} 1)`); await ctx.tween(150, k => f(1 - k)); fn(); await ctx.tween(190, k => f(Math.max(0.01, k))); sheet.removeAttribute('transform'); },
    };

    /* 개구리 */
    const frogs = [];
    const mk = (c, [x, y]) => { const g = s('g', {}), F = { c, g, home: { x, y: y - 6, k: P.hk }, at: null, turn: 0, el: obj({ x, y: y - 6, k: P.hk }, g) }; F.pose = (p, left) => { F.now = p; g.replaceChildren(frog(c, p)); left ? g.setAttribute('transform', 'scale(-1 1)') : g.removeAttribute('transform'); }; F.pose('sit'); crew.append(F.el); frogs.push(F); return F; };
    const A = mk('lime', P.home[L.lag ? 1 : 0]), B = L.lag ? mk('org', P.home[0]) : null;
    if (!calm) (async () => { for (;;) { await ctx.wait(1900 + Math.random() * 1800); for (const f of frogs) if (f.now === 'sit') { f.pose('blink'); const t = f.turn; ctx.wait(130).then(() => f.now === 'blink' && f.turn === t && f.pose('sit')); } } })();

    // 포물선으로 뛴다. to 는 {x, y}
    async function fly(F, to, ms, high) {
      const a = { ...F.el.p }, k1 = to.k || P.fk, left = to.x < a.x, dir = left ? -1 : 1, lift = high ?? 46 + Math.abs(to.x - a.x) * 0.08; F.turn++; F.pose('leap', left); F.el.run = (F.el.run || 0) + 1; F.el.parentNode.append(F.el); tone({ f: 210, to: 360, t: 0.08, g: 0.07 });
      await ctx.tween(ms, k => put(F.el, { x: a.x + (to.x - a.x) * k, y: a.y - 34 + (to.y - a.y) * k - lift * 4 * k * (1 - k), r: dir * (k - 0.5) * 56, k: a.k + (k1 - a.k) * k }), ease.line);
      put(F.el, { x: to.x, y: to.y, r: 0, k: k1 });
    }
    async function hop(F, n, ms = 270) { F.at = n; await fly(F, spot(n), ms); land(F, n); }
    function land(F, n) { F.pose('sing'); const t = F.turn; voice(n, F === A ? 0.5 : 0.36); R[n].dip(); ctx.move(F.el, { y: spot(n).y + 9 }, 70).then(() => ctx.move(F.el, { y: spot(n).y }, 180, ease.back)); ctx.wait(330).then(() => F.turn === t && F.now === 'sing' && F.pose('sit')); }
    const goHome = async F => { F.at = null; await fly(F, F.home, 300); F.pose('sit'); };
    function splash(x, y) {
      noise({ t: 0.3, g: 0.2, f: 900 }); tone({ f: 300, to: 90, t: 0.2, g: 0.12, type: 'sine' });
      range(11).forEach(i => { const a = -Math.PI * (0.08 + 0.084 * i), v = 80 + ((i * 53) % 60), d = obj({ x, y }, poly('0,-17 10,5 0,15 -10,5', i % 3 ? C.white : C.water)); fx.append(d); ctx.tween(560, k => put(d, { x: x + Math.cos(a) * v * 1.4 * k, y: y + Math.sin(a) * v * 2.2 * k + 230 * k * k, k: 1.1 - 0.7 * k }), ease.line).then(() => d.remove()); });
      [0, 1].forEach(i => { const w = obj({ x, y: y + 4, k: 0.4 }, poly('-80,0 -40,-20 44,-18 82,0 40,20 -44,20', i ? POND.lite : C.white)); crew.prepend(w); ctx.move(w, { k: 1.25 + i * 0.1 }, 520).then(() => w.remove()); });
    }
    // 화살표가 없는 쪽으로 뛰면 물에 빠졌다가 돌아온다.
    async function fall(F, n) { const p = spot(F.at), q = spot(n), m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + 34 }; await fly(F, m, 300, 90); splash(m.x, m.y); F.pose('wet'); await ctx.wait(760); const b = F.at; await fly(F, spot(b), 280, 60); F.pose('sit'); }

    let touched = !!calm; const nudge = async (fn, first = 1600) => { await ctx.wait(first); while (!touched && !ctx.over) { await fn(); await ctx.wait(2600); } };
    ctx.on(svg, 'pointerdown', () => { touched = true; });
    const left = n => (left.f ||= ctx.pips({ n: 3, icon: 'dot', label: '남은 기회' }))(n);
    let life = K.life ?? 3; left(life);
    const lost = () => { K.life = --life; left(life); return life <= 0; };
    const end = (won, o) => { clear(); won ? ctx.win(o) : ctx.lose(o); };
    ({ walk, fix, draw })[L.kind]();

    /* 1·4·5단계: 돌을 눌러 뛴다 */
    function walk() {
      let path = [], busy = true, next = null; const has = ab => planks[ab] && !planks[ab].sunk;
      ALL.forEach(addPlank); S.open(L.n, L.end);
      const heads = L.lag ? [obj({ x: 0, y: Z.y + 2, k: 0.62 }, frog('org', 'peek')), obj({ x: 0, y: Z.y + 2, k: 0.62 }, frog('lime', 'peek'))] : []; heads.forEach(h => { h.setAttribute('visibility', 'hidden'); page.prepend(h); });
      const head = (h, i) => { if (!h) return; h.setAttribute('visibility', i < 0 ? 'hidden' : 'visible'); if (i >= 0) ctx.move(h, { x: colX(i) }, 200); };
      const tally = ctx.meter({ label: L.once ? '화살표' : '연꽃' }), score = () => (L.once ? tally(Math.max(0, path.length - 1), L.n - 1) : tally(new Set(path).size, 5)); score();
      // 한 번 부딪친 뒤(또는 도움말을 본 뒤)에는 친구가 다음에 뛸 돌에 주황 발자국이 보인다
      const print = L.lag && obj({ x: 0, y: 0, k: 1 }, prints('org')), trail = () => { if (!print) return; const n = K.seen && path.length >= L.lag && path.length < L.n && path[path.length - L.lag]; if (!n) return print.remove(); if (print.parentNode === R[n].el) return; R[n].el.append(print); put(print, { k: 0.3 }); ctx.move(print, { k: 1 }, 220, ease.back); };
      const put1 = (n, quiet) => { path.push(n); K.path = path.join(''); S.add(path.length - 1, n, !quiet); if (!L.once) R[n].bloom(true, quiet ? 0 : 260); head(heads[1], path.length - 1); if (L.lag) head(heads[0], path.length - 1 - L.lag); light(n); score(); trail(); };
      for (const n in R) press(R[n].el, () => tap(n), `${n} 돌`);
      const saved = K.path || L.start || '';
      (async () => {
        [...saved].forEach((n, i) => { if (i && L.once) sink(saved[i - 1] + n); });
        if (saved.length > 1) { [...saved].forEach(n => put1(n, true)); A.at = saved.at(-1); put(A.el, spot(A.at)); if (B && saved.length > L.lag) { B.at = saved.at(-1 - L.lag); put(B.el, spot(B.at)); } }
        else if (saved) { await ctx.wait(320); await hop(A, saved); put1(saved); }
        busy = false; if (next) tap(next); nudge(async () => { for (const n of path.length ? ARROWS[path.at(-1)] : '솔라도레미') { if (touched || busy) return; R[n].dip(); await ctx.wait(path.length ? 260 : 130); } });
      })();

      async function tap(n) {
        if (ctx.over) return; if (busy) { next = n; return; } next = null;
        const from = path.at(-1);
        if (from && !has(from + n)) { if (n === from) { voice(n); R[n].dip(); return; } if (L.once) { sfx.no(); for (const d of [-7, 7, -4, 0]) await ctx.move(R[n].el, { x: R[n].x + d }, 45); return; } busy = true; await fall(A, n); if (lost()) return end(false, { say: '개구리가 세 번 물에 빠졌습니다.' }); busy = false; return; }
        busy = true;
        const mate = B && path.length >= L.lag ? path[path.length - L.lag] : null;
        if (mate === n) return crash(n);
        if (from && L.once) { planks[from + n].sunk = true; ctx.wait(150).then(() => sink(from + n)); }
        await Promise.all([hop(A, n), mate && hop(B, mate)]); put1(n);
        if (path.length === L.n) return finish();
        if (!R[n] || (L.once && ![...ARROWS[n]].some(b => has(n + b)))) return stuck();
        busy = false; if (next) tap(next);
      }
      async function crash(n) {
        const i = path.length; S.add(i, n); head(heads[1], i); head(heads[0], i - L.lag); // 악보에서 같은 음 위에 둘이 선다
        const p = spot(n), pow = obj({ x: p.x, y: p.y - 70, k: 0.2 }, poly('0,-86 20,-40 64,-62 46,-16 92,2 44,20 58,66 14,42 -12,86 -24,40 -70,56 -46,12 -90,-10 -42,-24 -56,-66 -14,-42', C.yel));
        await Promise.all([fly(A, { x: p.x + 34, y: p.y - 50 }, 260), fly(B, { x: p.x - 34, y: p.y - 50 }, 260)]); fx.append(pow); noise({ t: 0.12, g: 0.3, f: 500 }); tone({ f: 180, to: 60, t: 0.2, type: 'square', g: 0.1 }); await ctx.move(pow, { k: 1 }, 130, ease.back); S.shake(i); S.shake(i - L.lag); await ctx.wait(200); pow.remove();
        const m = [A, B].map((f, i) => ({ x: Math.max(60, Math.min(W - 60, p.x + (i ? -150 : 150) * P.k)), y: p.y + 74 })); await Promise.all([A, B].map((f, i) => fly(f, m[i], 280, 40))); m.forEach(q => splash(q.x, q.y)); [A, B].forEach(f => f.pose('wet')); S.shake(i); await S.shake(i - L.lag); await ctx.wait(560); K.seen = 1;
        again('뒤따라온 친구와 같은 돌에서 부딪쳤습니다.');
      }
      async function stuck() {
        const rest = ALL.filter(has); A.pose('glum'); A.turn++; sfx.no(); for (const k of range(4)) { rest.forEach(ab => planks[ab].tint(...(k % 2 ? [C.brn, D.brn] : [C.red, D.red]))); await ctx.wait(200); }
        await ctx.wait(260); again(`화살표가 ${cnt(rest.length, '개')} 남았습니다.${path[0] === '솔' ? '' : ' 다른 돌에서 시작해 보세요.'}`);
      }
      async function again(say) {
        const over = lost(); K.path = ''; if (over) return end(false, { say });
        await Promise.all(frogs.map(goHome)); rise(); path = []; S.open(L.n, L.end); heads.forEach(h => head(h, -1)); next = null; score(); trail();
        if (L.start) { await hop(A, L.start); put1(L.start); } busy = false;
      }
      async function finish() {
        const last = path.at(-1);
        if (L.end && last !== L.end) { await ctx.wait(350); A.pose('glum'); A.turn++; await S.shake(L.n - 1); return end(false, { say: `여덟째 음이 ${josa(last, '이었습니다/였습니다')}. ‘도’에서 끝나야 합니다.` }); }
        await ctx.wait(420);
        if (L.lag) { // 돌림노래로 다시 부른다
          await Promise.all(frogs.map(goHome)); rise(); const T = 250;
          for (const i of range(L.n + L.lag)) { const a = path[i], b = path[i - L.lag]; light(a || ''); head(heads[1], a ? i : -1); head(heads[0], b ? i - L.lag : -1); if (a) S.jump(i); await Promise.all([a && hop(A, a, T), b && hop(B, b, T), !a && i === L.n && fly(A, A.home, T).then(() => A.pose('sit'))]); await ctx.wait(70); }
        } else for (const i of range(L.n)) { S.jump(i); voice(path[i]); R[path[i]].dip(); if (i % 2 === 0) A.pose('sing'); else A.pose('sit'); await ctx.wait(190); }
        A.pose('sing'); A.turn++;
        if (L.once) return end(true, { stars: life, say: L.lag ? '부딪치지 않고 열 개를 모두 밟는 길은 이것 하나뿐입니다.' : '솔에서 시작해 도에서 끝났습니다. 다른 돌에서는 열 개를 다 밟을 수 없습니다.' });
        const f = new Set(path).size; end(true, { stars: Math.max(1, 3 - (f < 5) - (life < 3)), say: f === 5 ? '다섯 돌을 모두 지나는 가락을 지었습니다.' : `가락을 지었습니다. 연꽃 다섯 송이 가운데 ${cnt(f, '송이')}가 피었습니다.` });
      }
      ctx.hint(() => (L.lag ? ((K.seen = 1), trail(), '친구가 다음에 뛸 돌은 내가 방금 떠난 돌입니다. 주황 발자국으로 표시했습니다.') : L.once ? '들어오는 화살표보다 나가는 화살표가 많은 돌을 찾아보세요.' : '‘도’로 들어가는 화살표는 어느 돌에서 나올까요?'));
      ctx.stage.__t = { R, planks, get path() { return path.join(''); }, get busy() { return busy; } };
    }

    // 노래대로 뛰어 본다. 빠진 자리를 돌려준다(끝까지 가면 -1, 그만두면 null).
    let run = 0;
    async function sing(song, has) {
      const me = ++run;
      for (let i = 0; i < song.length; i++) {
        if (i && !has(song[i - 1], song[i])) { S.shake(i); await fall(A, song[i]); return me === run ? i : null; }
        S.jump(i); await hop(A, song[i], 250); if (me !== run) return null; light(song[i]); await ctx.wait(90); if (me !== run) return null;
      }
      return -1;
    }

    /* 2단계: 음 하나를 위아래로 끌어 고친다 */
    function fix() {
      let k = K.song || 0, base, cur, spotAt = -1, busy = true, d = null; ALL.forEach(addPlank);
      const [go] = ctx.actions([{ label: '뛰어 보기', main: true, icon: 'go', on: test }]); go.disabled = true;
      for (const n in R) press(R[n].el, () => { voice(n); R[n].dip(); }, `${n} 돌`);
      const lay = () => { S.load(cur); const cw = colX(1) - colX(0); cur.forEach((n, i) => { const h = rect(colX(i) - cw / 2, Z.y, cw, Z.h, 'transparent', { role: 'slider', tabindex: 0, 'aria-label': `${i + 1}째 음`, 'aria-valuetext': n, class: 'grab' }); h.addEventListener('pointerdown', e => { if (busy || ctx.over) return; e.preventDefault(); d = { i, id: e.pointerId }; h.focus({ preventScroll: true }); aim(e); }); h.addEventListener('keydown', e => { const v = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (v && !busy) { e.preventDefault(); set(i, ROWS[Math.max(0, Math.min(4, ROWS.indexOf(cur[i]) + v))]); } }); sheet.append(h); notes[i].hit = h; }); };
      const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), aim = e => set(d.i, ROWS[Math.max(0, Math.min(4, Math.round((at(e).y - y0) / Z.row)))]);
      const show = (i, n) => { cur[i] = n; const q = notes[i]; q.n = n; q.el.replaceChildren(note(n)); q.hit.setAttribute('aria-valuetext', n); ctx.move(q.el, { y: rowY(n), k: n === base[i] ? q.k : q.k * 1.16 }, 130); };
      function set(i, n) { if (cur[i] === n) return; if (spotAt >= 0 && spotAt !== i) show(spotAt, base[spotAt]); spotAt = i; show(i, n); voice(n); if (n === base[i]) spotAt = -1; go.disabled = spotAt < 0; K.edit = spotAt < 0 ? null : [i, n]; }
      ctx.on(window, 'pointermove', e => d && d.id === e.pointerId && aim(e)); for (const t of ['pointerup', 'pointercancel']) ctx.on(window, t, () => { d = null; });
      async function load(demo) { base = [...L.songs[k]]; cur = [...base]; spotAt = -1; go.disabled = true; lay(); if (demo) { await ctx.wait(300); await sing(cur, goes); light(''); } busy = false; touched = !!calm; nudge(async () => { for (const i of range(cur.length)) { if (touched || busy) return; S.jump(i); await ctx.wait(70); } }, 250); }
      async function test() {
        busy = true; go.disabled = true; const r = await sing(cur, goes); light('');
        if (r >= 0) { if (lost()) return end(false, { say: '세 번 모두 물에 빠졌습니다.' }); busy = false; go.disabled = false; return; }
        A.pose('sing'); sfx.ok(); await ctx.wait(500);
        if (++k < L.songs.length) { K.song = k; K.edit = null; await S.turn(() => S.load(L.songs[k])); return load(true); }
        end(true, { stars: life, say: '두 노래를 모두 끝까지 불렀습니다.' });
      }
      const e = K.edit; load(!e).then(() => e && set(...e));
      ctx.hint(() => '개구리가 빠진 자리에서 앞의 음과 뒤의 음을 함께 보세요.');
      ctx.stage.__t = { R, notes, rowY, svg, get busy() { return busy; }, get song() { return cur.join(''); }, get k() { return k; } };
    }

    /* 3단계: 돌에서 돌로 끌어 화살표를 놓는다 */
    function draw() {
      let k = K.song || 0, sel = null, d = null, busy = false; const have = ctx.meter({ label: '화살표' }), count = () => { const n = Object.keys(planks).length; have(n, L.max); K.drawn = Object.keys(planks); return n; };
      (K.drawn || []).forEach(k => lay(k)); if (count()) ctx.goal(L.goal2); const lx = Z.x + Z.w - (port ? 116 : 130), label = txt(lx, Z.y - 13, '', { size: 34, font: 'brush', color: C.white }); page.append(rect(lx - 82, Z.y - 48, 164, 50, C.red), label);
      const title = () => (label.textContent = `${'첫째 둘째 셋째 넷째'.split(' ')[k]} 노래`), ghost = s('g', { 'pointer-events': 'none' }); wood.append(ghost); title(); S.load(L.songs[k]);
      const [go] = ctx.actions([{ label: '노래하기', main: true, icon: 'go', on: test }]);
      const size = (n, k) => { const r = R[n]; r.k = P.k * k; ctx.move(r.el, { x: r.x, y: r.y, k: r.k }, 130, ease.back); }, pick = n => { if (sel) size(sel, 1); sel = n; if (n) { size(n, 1.12); voice(n, 0.34); } };
      // 화살표 둘이 나란히 놓인 곳에서는 누른 자리에 가까운 것을 치운다
      const far = (p, [a, b, c, e]) => { const u = c - a, v = e - b, q = Math.max(0, Math.min(1, ((p.x - a) * u + (p.y - b) * v) / (u * u + v * v))); return Math.hypot(p.x - a - u * q, p.y - b - v * q); };
      function lay(ab) { const e = addPlank(ab), [x1, y1, x2, y2] = e.seg; e.hit = line(`M${x1} ${y1} ${x2} ${y2}`, 'transparent', 66); e.append(e.hit); return press(e, ev => { if (ctx.over || d?.moved) return; off(ev.clientX == null ? ab : Object.keys(planks).sort((m, n) => far(at(ev), planks[m].seg) - far(at(ev), planks[n].seg))[0]); }, `${ab[0]}에서 ${ab[1]}로 가는 화살표 치우기`); }
      function off(ab) { planks[ab].remove(); delete planks[ab]; sfx.slide(); count(); }
      async function full() { sfx.no(); ctx.goal('화살표는 열 개까지 놓을 수 있습니다. 놓은 화살표를 누르면 치워집니다.'); for (const q of range(4)) { Object.values(planks).forEach(e => e.tint(...(q % 2 ? [C.brn, D.brn] : [C.red, D.red]))); await ctx.wait(110); } }
      function join(a, b) {
        pick(null); ghost.replaceChildren(); const ab = a + b;
        if (planks[ab]) return off(ab);
        if (count() >= L.max) return full();
        ctx.goal(L.goal2); const e = lay(ab); sfx.drop(); count(); ctx.tween(200, q => e.setAttribute('transform', `translate(0 ${-26 * (1 - q)})`), ease.back); if (A.at === a && busy) light(a);
      }
      const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), near = p => Object.values(R).filter(r => Math.abs(p.x - r.x) < 104 * P.k + 14 && p.y > r.y - 62 && p.y < r.y + 96).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      for (const n in R) { press(R[n].el, () => { if (ctx.over || d?.moved) return; if (!sel) pick(n); else if (sel === n) pick(null); else join(sel, n); }, `${n} 돌`); R[n].el.classList.add('grab'); R[n].el.addEventListener('pointerdown', e => { if (ctx.over || e.button) return; e.preventDefault(); d = { n, id: e.pointerId, x: e.clientX, y: e.clientY }; }); }
      ctx.on(window, 'pointermove', e => {
        if (!d || d.id !== e.pointerId) return; if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return; d.moved = true; pick(d.n); }
        const p = at(e), o = P.at[d.n], q = near(p), to = q && q.n !== d.n ? ends(d.n, q.n) : null, dx = p.x - o[0], dy = p.y - o[1] - 16, r = edge(d.n, dx || 1, dy); ghost.replaceChildren(...(to ? [plank(...to, [C.yel, D.yel])] : Math.hypot(dx, dy) > r + 24 ? [plank(o[0] + (dx / Math.hypot(dx, dy)) * r, o[1] + 16 + (dy / Math.hypot(dx, dy)) * r, p.x, p.y, [C.white, D.white])] : []));
        if ((q?.n || '') !== (d.over || '')) { d.over = q?.n; if (to) voice(q.n, 0.34); }
      });
      for (const t of ['pointerup', 'pointercancel']) ctx.on(window, t, e => { if (!d || d.id !== e.pointerId) return; const m = d; if (!m.moved) { d = null; return; } ghost.replaceChildren(); const q = t === 'pointerup' && near(at(e)); if (q && q.n !== m.n) join(m.n, q.n); else { pick(null); sfx.slide(); } ctx.wait(0).then(() => { if (d === m) d = null; }); });
      async function test() {
        busy = true; go.disabled = true; const r = await sing(L.songs[k], (a, b) => !!planks[a + b]); light('');
        if (r >= 0) { if (lost()) return end(false, { say: '개구리가 세 번 물에 빠졌습니다.' }); busy = false; go.disabled = false; return; }
        A.pose('sing'); sfx.ok(); await ctx.wait(420); K.song = ++k; await S.turn(() => { title(); S.load(L.songs[k]); });
        if (k < L.songs.length - 1) { busy = false; go.disabled = false; return; }
        await ctx.wait(500); if ((await sing(L.songs[k], (a, b) => !!planks[a + b])) !== -1) return; A.pose('sing'); A.turn++;
        end(true, { stars: life, say: '넷째 노래는 화살표를 더 놓지 않고 바로 불렀습니다.' });
      }
      if (!count()) nudge(async () => { const [x1, y1, x2, y2] = ends(L.songs[k][0], L.songs[k][1]); await ctx.tween(620, q => touched || (q > 0.2 && ghost.replaceChildren(plank(x1, y1, x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, [C.white, D.white]))), ease.inout); await ctx.wait(260); if (!touched) ghost.replaceChildren(); });
      ctx.hint(() => '악보에서 나란한 두 음마다 화살표가 하나씩 있어야 합니다.');
      ctx.stage.__t = { R, planks, get busy() { return busy; }, get k() { return k; } };
    }
  },
};
