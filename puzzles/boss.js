// 대장 고양이: 두 마리씩 마주 보게 해서 대장과 꼴찌(또는 2등)를 찾는다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, tone, noise, range, sfx, ease, times, josa } from '../js/core.js';
import { CATS, TOP, body, head, bust, crown, box, cushion, dish, tiles, wall, bench, spark, bolt } from './boss.art.js';

// want 는 찾을 고양이: B 대장, L 꼴찌, S 2등. best 는 가장 적은 대결 수, max 는 할 수 있는 대결 수.
export const levels = [
  { cats: 4, want: 'B', best: 3, max: 5, goal: '고양이 둘을 만나게 하면 약한 쪽이 하악질합니다. 대장을 찾아 왕관을 씌우세요.' },
  { cats: 4, want: 'BL', best: 4, max: 6, first: 4, goal: '이번에는 꼴찌도 찾으세요. 대장에게 왕관을, 꼴찌에게 상자를 주세요.' },
  { cats: 6, want: 'BL', best: 7, max: 9, goal: '여섯 마리입니다. 대장과 꼴찌를 아홉 번 안에 찾으세요.' },
  { cats: 8, want: 'BL', best: 10, max: 12, goal: '여덟 마리 중에서 대장과 꼴찌를 찾으세요. 하나씩 따로 찾으면 횟수가 모자랍니다.' },
  { cats: 8, want: 'BS', best: 9, max: 11, goal: '대장과 2등을 찾으세요. 진 고양이 발 앞에는 이긴 고양이의 얼굴이 남습니다.' },
];

/* ── 셈. R 은 지금까지의 대결 [[이긴 고양이, 진 고양이], …] ── */
export const lostTo = (R, a) => [...new Set(R.filter(r => r[1] === a).map(r => r[0]))];
export const wonOver = (R, a) => [...new Set(R.filter(r => r[0] === a).map(r => r[1]))];
// a 보다 약하다고 이미 정해진 고양이 모두
export function below(R, a, seen = new Set()) { wonOver(R, a).forEach(b => { if (!seen.has(b)) { seen.add(b); below(R, b, seen); } }); return seen; }
// 아직 그 자리에 맞을 수 있는 고양이들. 2등은 대장이 하나로 정해진 뒤에만 따진다.
export function maybe(n, R, k) {
  const all = range(n), B = all.filter(a => !lostTo(R, a).length);
  if (k === 'B') return B; if (k === 'L') return all.filter(a => !wonOver(R, a).length);
  return B.length > 1 ? all : all.filter(a => a !== B[0] && lostTo(R, a).every(x => x === B[0]));
}
// 대장과 2등: 진 적 없는 고양이마다 '그 고양이에게만 진' 고양이 수를 적은 목록 → 앞으로 필요한 대결 수
const memo = new Map();
function rest(c) {
  c = [...c].sort((a, b) => b - a); if (c.length < 2) return Math.max(0, c[0] - 1);
  const key = c.join(), old = memo.get(key); if (old !== undefined) return old;
  const less = i => rest(c.map((v, z) => v - (z === i))), out = (j, i) => rest(c.map((v, z) => v + (z === i)).filter((_, z) => z !== j)); let r = Infinity;
  c.forEach((v, i) => { if (v > 1) r = Math.min(r, 1 + less(i)); c.forEach((w, j) => {
    if (i < j) { r = Math.min(r, 1 + Math.max(out(j, i), out(i, j))); if (v && w) r = Math.min(r, 1 + Math.max(less(i), less(j))); }
    if (i !== j && v) r = Math.min(r, 1 + Math.max(less(i), out(j)));
  }); });
  memo.set(key, r); return r;
}
// 앞으로 적어도 몇 번 더 붙여 보아야 정해지는가
export function left(L, R) {
  const all = range(L.cats), B = maybe(L.cats, R, 'B');
  if (L.want === 'B') return B.length - 1;
  if (L.want === 'BS') return rest(B.map(b => all.filter(a => { const l = lostTo(R, a); return l.length === 1 && l[0] === b; }).length));
  const fresh = B.filter(a => !wonOver(R, a).length).length; return Math.ceil((3 * fresh) / 2) + (B.length - fresh) + (maybe(L.cats, R, 'L').length - fresh) - 2;
}
// 두 마리를 붙이면 누가 이기는가. 이미 정해진 사이면 그대로, 아직이면 찾는 데 더 오래 걸리는 쪽. [이긴, 진]
export function judge(L, R, a, b, rnd = Math.random) {
  if (below(R, a).has(b)) return [a, b]; if (below(R, b).has(a)) return [b, a];
  const p = left(L, [...R, [a, b]]), q = left(L, [...R, [b, a]]); return (p === q ? rnd() < 0.5 : p > q) ? [a, b] : [b, a];
}
// 고른 것이 맞는가. 다른 고양이도 될 수 있으면 틀린 것이 된다. { ok } 또는 { ok, k 틀린 자리, mine, real, sure 하나로 정해져 있었는가, fit 고른 것도 될 수 있었는가 }
export function verdict(L, R, pick, rnd = Math.random) {
  for (const k of L.want) { const c = maybe(L.cats, R, k), o = c.filter(x => x !== pick[k] && !(k === 'S' && x === pick.B)); if (o.length) return { ok: false, k, mine: pick[k], real: o[Math.floor(rnd() * o.length)], sure: c.length === 1, fit: c.includes(pick[k]) }; }
  return { ok: true };
}
export const starsOf = (L, used) => (used <= L.best ? 3 : used === L.best + 1 ? 2 : 1);

/* ── 자리: 담 위(up) · 평상(mid) · 바닥(down). 세로 화면에서 여섯 마리부터는 담이 두 층 ── */
function layout(n, port) {
  if (!port) { const [x0, gap, k] = n < 5 ? [140, 245, 1.12] : n < 7 ? [104, 168, 1.04] : [76, 126, 0.92]; return { banks: [{ up: 250, mid: 424, down: 600 }], at: i => [x0 + i * gap, 0], gap, k, hats: [[1104, 250], [1104, 604], [1104, 424]], hk: 1.06, cy: 325, ph: 440, K: 3, off: 236, say: 132 }; }
  if (n < 5) return { banks: [{ up: 292, mid: 520, down: 754 }], at: i => [72 + i * 146, 0], gap: 146, k: 1.14, hats: [[180, 912], [420, 916], [420, 912]], hk: 1.25, cy: 470, ph: 460, K: 2.3, off: 148, say: 112 };
  const c = n / 2, gap = c < 4 ? 196 : 146; return { banks: [{ up: 204, mid: 312, down: 420 }, { up: 592, mid: 700, down: 808 }], at: i => [(c < 4 ? 98 : 78) + (i % c) * gap, Math.floor(i / c)], gap, k: 0.95, hats: [[180, 936], [420, 940], [420, 936]], hk: 1.1, cy: 460, ph: 460, K: 2.3, off: 148, say: 112 };
}

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), g = layout(L.cats, port), keep = ctx.keep, R = keep.s?.R || [], N = L.cats; if (port && L.want === 'B') g.hats[0][0] = W / 2;
    ctx.goal(L.goal);
    const count = ctx.meter({ label: '대결', unit: '번' }), scenery = s('g', {}), halo = s('g', { 'pointer-events': 'none' }), yard = s('g', {}), marks = s('g', { 'pointer-events': 'none' }), top = s('g', {}), over = s('g', {}), fx = s('g', { 'pointer-events': 'none' });
    svg.append(scenery, halo, yard, marks, top, over, fx);
    let busy = false, quit = false, now = 0, eye = null, eyeT = -9e9, hurry = 1;

    /* 골목 */
    const ground = (y, h) => rect(-1400, y, 4000, h, '#A5552B');
    const wires = (x, y) => [line(`M-1400 ${y + 40}L${x} ${y}L2600 ${y + 46}`, D.brn, 3), line(`M-1400 ${y + 62}L${x} ${y + 26}L2600 ${y + 70}`, D.brn, 3), rect(x - 8, 4, 16, g.banks[0].up, D.brn), rect(x - 48, y - 6, 96, 10, D.brn), ...[-40, 40].map(d => rect(x + d - 5, y - 18, 10, 14, C.white))];
    scenery.append(circ(port ? 452 : 634, g.banks[0].up - 26, port ? 104 : 140, C.org), poly(port ? '-400,300 -400,120 30,84 170,122 170,300' : '-900,300 -900,170 120,96 330,150 330,300', D.peach), poly(port ? '520,300 520,60 700,60 1400,60 1400,300' : '1040,300 1040,70 1190,70 1190,120 2400,120 2400,300', D.peach), ...range(port ? 4 : 6).map(i => rect((port ? 540 : 1064) + (i % 2) * (port ? 26 : 44) + (i > 3 ? 160 : 0), (port ? 84 : 96) + (Math.floor(i / 2) % 2) * 40 + (i > 3 ? 56 : 0), port ? 12 : 18, port ? 18 : 22, C.yel)), ...wires(port ? 268 : 962, port ? 40 : 44));
    g.banks.forEach((b, i) => {
      if (i) scenery.append(wall(-1400, 2600, g.banks[0].down - 6, b.up, C.peach, D.peach), rect(-1400, g.banks[0].down - 14, 4000, 34, C.grey), rect(-1400, g.banks[0].down + 14, 4000, 8, D.grey));
      scenery.append(wall(-1400, 2600, b.up, b.mid + 10), rect(-1400, b.mid + 10, 4000, b.down - b.mid - 24, D.lime), tiles(-1424, 2600, b.up), bench(port ? -420 : -600, port ? 1020 : 1800, b.mid, b.down - 14));
    });
    const low = g.banks.at(-1); scenery.append(ground(low.down - 16, 1400), ...range(9).map(i => { const x = -160 + i * 190 + (i % 3) * 24, y = low.down + (port ? 60 + (i % 2) * 40 : 20 + (i % 2) * 14); return poly(`${x},${y} ${x + 26},${y - 5} ${x + 44},${y + 2} ${x + 30},${y + 8} ${x + 6},${y + 8}`, C.brn); }));
    if (!port && L.want !== 'BL') scenery.append(s('g', { transform: `translate(${g.hats[1][0]} ${g.hats[1][1]}) scale(${g.hk})` }, dish()));
    if (!port && L.want !== 'BS') scenery.append(s('g', { transform: 'translate(1104 318) rotate(-3)' }, rect(-72, 0, 144, 58, C.white), rect(-72, 52, 144, 6, D.white), txt(0, 40, '고양이길', { size: 34, font: 'brush', color: C.sky })));

    /* 고양이 */
    const cats = range(N).map(i => {
      const [x, b] = g.at(i), id = i + (L.first || 0), c = { i, id, cat: true, x, bank: g.banks[b], name: CATS[id].name, pose: '', look: '', a: 0, up: 0, blink: 800 + i * 700, skin: s('g', {}), zz: null };
      c.pad = rect(-56, -186, 120, 192, 'transparent'); c.el = obj({ x, y: 0, k: g.k }, c.pad, c.skin); c.slot = { el: c.el, cat: c, hit: [0, 0, 0, 0] }; c.card = s('g', {}); marks.append(c.card); yard.append(c.el); return c;
    });
    const lost = c => lostTo(R, c.i), won = c => wonOver(R, c.i);
    const place = c => (L.want === 'BL' && won(c).length && lost(c).length ? 'nap' : lost(c).length ? 'down' : won(c).length ? 'up' : 'mid');
    const yOf = c => c.bank[place(c) === 'nap' ? 'mid' : place(c)];
    function dress(c, pose, look) { if (c.pose === pose && c.look === look) return; c.pose = pose; c.look = look; const b = body(c.id, pose, look); c.skin.replaceChildren(b); c.b = b; if (pose === 'loaf') { c.zz = obj({ x: 34, y: -78 }, txt(0, 0, '쿨', { size: 32, font: 'brush' })); c.skin.append(c.zz); } }
    const STATE = { mid: '아직 대결하지 않음', up: '이기기만 함', down: '짐', nap: '이기기도 하고 지기도 함' };
    function seat(c) { // 자리와 읽을 이름, 발 앞의 얼굴
      const y = yOf(c); c.slot.hit = [c.x - g.gap / 2, y - 184 * g.k, g.gap, 196 * g.k]; c.el.setAttribute('aria-label', `${c.name}, ${STATE[place(c)]}`); c.card.replaceChildren();
      if (L.want === 'BS') lost(c).forEach((a, z, all) => { const w = 44, q = port ? 1.24 : 1, gap = Math.min(w * q + 4, (g.gap - w * q) / Math.max(1, all.length - 1)); c.card.append(s('g', { transform: `translate(${c.x + (z - (all.length - 1) / 2) * gap} ${y + (port ? -8 : 20)}) scale(${q})` }, rect(-w / 2, -w / 2, w, w, C.yel), rect(-w / 2, w / 2 - 4, w, 4, D.yel), s('g', { transform: 'translate(-18 -17) scale(.36)' }, head(CATS[cats[a].id], 'open')))); });
      return y;
    }

    /* 왕관과 상자 */
    const KIND = { B: { name: '왕관', art: () => crown(L.want === 'BS' ? 1 : 0), home: 0 }, L: { name: '종이 상자', art: f => box(f), home: 1 }, S: { name: '2등 왕관', art: () => crown(2), home: 2 } };
    const hats = [...L.want].map(k => {
      const K = KIND[k], [x, y] = g.hats[K.home], h = { k, hat: true, on: keep.s?.hats?.[k] ?? null, label: K.name, hx: x, hy: y, skin: s('g', {}, K.art(false)), full: false }; if (k !== 'L') scenery.append(s('g', { transform: `translate(${x} ${y}) scale(${g.hk})` }, cushion()));
      h.el = obj({ x, y: y - (k === 'L' ? 0 : 16 * g.hk), k: g.hk }, rect(-62, k === 'L' ? -104 : -78, 124, k === 'L' ? 112 : 92, 'transparent'), h.skin); h.home = { ...h.el.p }; top.append(h.el); return h;
    });
    const spot = h => { if (h.on === null) return h.home; const c = cats[h.on], p = c.el.p; return h.k === 'L' ? { x: p.x, y: p.y + 4, k: p.k } : { x: p.x + TOP.sit[0] * p.k, y: p.y + TOP.sit[1] * p.k - c.up, k: p.k * 0.86 }; };
    const fill = h => { const f = h.on !== null; if (h.k === 'L' && h.full !== f) { h.full = f; h.skin.replaceChildren(box(f)); } };
    async function fly(h, ms = 260) { const f = { ...h.el.p }, tok = (h.tok = (h.tok || 0) + 1); h.fly = true; fill(h); await ctx.tween(ms, k => { if (h.tok !== tok) return; const p = spot(h); put(h.el, { x: f.x + (p.x - f.x) * k, y: f.y + (p.y - f.y) * k - Math.sin(Math.PI * k) * 40, k: f.k + (p.k - f.k) * k }); }); if (h.tok === tok) h.fly = false; }
    const off = c => hats.forEach(h => { if (h.on === c.i) { h.on = null; fly(h); } });

    /* 끌어서 마주 보게 하기 */
    const met = (a, b) => R.some(r => (r[0] === a.i && r[1] === b.i) || (r[0] === b.i && r[1] === a.i));
    const dnd = ctx.dnd(svg, {
      items: [...cats, ...hats], slots: cats.map(c => c.slot), locked: it => ctx.over || busy || (it.cat && R.length >= L.max),
      can: (it, q) => !busy && q.cat !== it, lift: it => { if (it.cat) off(it); else it.tok = (it.tok || 0) + 1, it.fly = false; ready(); },
      drop: (it, q) => { if (it.hat) { hats.forEach(h => { if (q && h !== it && h.on === q.cat.i) { h.on = null; fly(h); } }); it.on = q ? q.cat.i : null; if (q) sfx.drop(); fly(it, 200); ready(); store(); } else if (!q) back(it); else if (met(it, q.cat)) { nope(it, q.cat); } else duel(it, q.cat); },
    });
    cats.forEach(c => c.el.setAttribute('aria-label', c.name));
    const back = c => ctx.move(c.el, { x: c.x, y: yOf(c), k: g.k }, 260);
    // 이미 붙어 본 사이: 서로 고개를 돌린다
    async function nope(a, b) { sfx.no(); back(a); for (const d of [9, -9, 6, 0]) await ctx.tween(50, k => { b.shy = d * k; }); b.shy = 0; }
    const ready = () => { go.disabled = busy || ctx.over || hats.some(h => h.on === null); };
    const store = () => { if (!quit && !ctx.over) keep.s = { R: [...R], hats: Object.fromEntries(hats.map(h => [h.k, h.on])) }; };

    /* 대결 */
    const T = ms => ms * hurry, clip = s('clipPath', { id: 'boss-ring' }, rect(-1400, -900, 4000, 900 + g.cy + g.ph / 2)); svg.prepend(clip); ctx.on(svg, 'pointerdown', () => { if (busy) hurry = 0.4; });
    async function clash(a, b, loser) {
      const y0 = g.cy - g.ph / 2, y1 = g.cy + g.ph / 2, cx = W / 2, [l, r] = a.el.p.x === b.el.p.x ? (a.x <= b.x ? [a, b] : [b, a]) : a.el.p.x < b.el.p.x ? [a, b] : [b, a], far = port ? 700 : 1300;
      const side = (c, d) => {
        const bg = poly(d < 0 ? `-1400,${y0} ${cx + 44},${y0} ${cx - 44},${y1} -1400,${y1}` : `2600,${y0} ${cx + 44},${y0} ${cx - 44},${y1} 2600,${y1}`, d < 0 ? C.yel : C.pink), x = cx + d * g.off, rays = obj({ x, y: g.cy - 6, k: 0 }, spark(port ? 250 : 330, 14, C.yel)), face = obj({ x, y: g.cy - 6, k: g.K }), nm = s('g', { transform: `translate(${port ? cx + d * 200 : cx + d * 452} ${y1 - 34})` }, poly('-92,-34 100,-34 92,28 -100,28', C.ink), txt(0, 14, c.name, { size: port ? 44 : 48, font: 'brush', color: C.white }));
        const wear = look => { const f = bust(c.id, look); face.replaceChildren(f); if (look === 'stare') f.pups.setAttribute('transform', `translate(${-d * 5} 0)`); }; wear('stare');
        return { c, d, x, bg, rays, face, wear, el: obj({ x: d * far }, bg, s('g', { 'clip-path': 'url(#boss-ring)' }, rays, face), nm) };
      };
      const A = side(l, -1), B = side(r, 1), S = [A, B], lo = S.find(q => q.c === loser), hi = S.find(q => q !== lo), z = obj({ x: cx, y: g.cy, k: 0 }, bolt(C.ink), s('g', { transform: 'translate(-5 -5)' }, bolt(C.white)));
      over.replaceChildren(A.el, B.el, rect(-1400, y0 - 10, 4000, 12, C.white), rect(-1400, y1 - 2, 4000, 12, C.white), z); [a, b].forEach(c => { c.el.setAttribute('visibility', 'hidden'); c.card.setAttribute('visibility', 'hidden'); });
      sfx.slide(); await Promise.all(S.map(q => ctx.move(q.el, { x: 0 }, 190)));
      tone({ f: 92, to: 120, t: 0.42, type: 'sawtooth', g: 0.05 }); ctx.move(z, { k: port ? 1.1 : 1.5 }, 160, ease.back);
      await ctx.tween(T(460), k => { S.forEach(q => put(q.face, { x: q.x - q.d * k * 14 + Math.sin(k * 70 + q.d) * 2.5 })); put(z, { r: Math.sin(k * 50) * 5 }); }, ease.line);
      lo.bg.setAttribute('fill', C.red); lo.wear('hiss'); hi.wear('smug'); z.remove(); noise({ t: 0.5, g: 0.2, f: 4200 }); noise({ t: 0.3, g: 0.12, f: 6400, at: 0.05 }); ctx.move(lo.rays, { k: 1, r: 12 }, 160);
      const say = obj({ x: lo.x + lo.d * (port ? 10 : 214), y: port ? y0 + 6 : y0 + 74, k: 0.4, r: lo.d * 9 }, txt(7, 7, '하악', { size: g.say, font: 'brush', color: C.ink }), txt(0, 0, '하악', { size: g.say, font: 'brush', color: C.white })); over.append(say); ctx.move(say, { k: 1 }, 150, ease.back);
      await ctx.tween(T(680), k => { const q = Math.max(0, 1 - k * 1.6); put(lo.face, { x: lo.x + lo.d * 16 * k + Math.sin(k * 60) * 9 * q, k: g.K * (1.06 + 0.1 * q) }); put(hi.face, { x: hi.x - hi.d * 26 * Math.min(1, k * 3), r: -hi.d * 4 * Math.min(1, k * 3) }); }, ease.line);
      ctx.move(say, { k: 0 }, 120, ease.in); await Promise.all(S.map(q => ctx.move(q.el, { x: q.d * far }, 170, ease.in))); over.replaceChildren();
    }
    // 무대에서 제자리로 뛰어내린다
    async function land(c, d) {
      const y = seat(c), f = { x: W / 2 + d * 130, y: g.cy + 90, k: g.k * 1.5 }, high = 70; c.el.setAttribute('visibility', 'visible'); put(c.el, f); c.air = true;
      await ctx.tween(360, k => put(c.el, { x: f.x + (c.x - f.x) * k, y: f.y + (y - f.y) * k - Math.sin(Math.PI * k) * high, k: f.k + (g.k - f.k) * k }), ease.inout); c.air = false; c.card.setAttribute('visibility', 'visible');
      const p = obj({ x: c.x, y: y - 6, k: 0.3 }, poly('-60,4 -44,-10 -20,-6 0,-16 22,-6 46,-11 60,4', C.white)); fx.append(p); sfx.drop(); ctx.move(p, { k: 1.1 }, 120).then(() => ctx.move(p, { k: 0 }, 140)).then(() => p.remove());
    }
    async function duel(a, b) {
      const f = document.activeElement; busy = true; hurry = 1; [a, b].forEach(off); ready(); const r = judge(L, R, a.i, b.i), w = cats[r[0]], l = cats[r[1]], d = w.el.p.x < l.el.p.x ? -1 : 1; await clash(a, b, l); R.push(r); count(R.length, L.max);
      await Promise.all([land(w, d), land(l, -d)]); busy = false; hurry = 1; if (R.length >= L.max) ctx.goal(`대결을 모두 했습니다. ${L.want === 'B' ? '대장을' : L.want === 'BL' ? '대장과 꼴찌를' : '대장과 2등을'} 정하세요.`); ready(); store(); if ((f === a.el || f === b.el) && document.activeElement === document.body) f.focus({ preventScroll: true });
    }

    /* 정하기 */
    async function declare() {
      if (busy || ctx.over) return; busy = true; ready(); const v = verdict(L, R, Object.fromEntries(hats.map(h => [h.k, h.on]))); await ctx.wait(200);
      if (v.ok) {
        const c = cats[hats[0].on], y = c.el.p.y, ray = obj({ x: c.x, y: y - 96 * g.k, k: 0 }, spark(156, 16, C.red, C.pink)); halo.append(ray); ctx.move(ray, { k: g.k, r: 30 }, 420, ease.back); cats.forEach(o => { o.joy = true; });
        for (const f of [523, 659, 784]) { tone({ f, t: 0.16, g: 0.16 }); await ctx.tween(210, k => put(c.el, { y: y - Math.sin(Math.PI * k) * 34 }), ease.line); }
        quit = true; keep.s = null; ctx.win({ stars: starsOf(L, R.length), say: `${times(R.length)} 만에 찾았습니다. ${R.length <= L.best ? '이보다 적게는 안 됩니다.' : `${times(L.best)} 만에도 됩니다.`}` }); return;
      }
      const a = cats[v.mine], b = cats[v.real], h = hats.find(q => q.k === v.k), l = v.k === 'L' ? b : a, d = a.el.p.x < b.el.p.x ? -1 : 1; h.on = null; fly(h); await ctx.wait(260); hats.forEach(q => q.on === b.i && (q.on = null, fly(q)));
      await clash(a, b, l); R.push([l === a ? b.i : a.i, l.i]); await Promise.all([land(a, d), land(b, -d)]); h.on = b.i; await fly(h, 320); quit = true; keep.s = null;
      const rule = { B: ['대장', '한 번도 지지 않은'], L: ['꼴찌', '한 번도 이기지 못한'], S: ['2등', '대장에게만 진'] }[v.k], nm = josa(rule[0], '은/는');
      ctx.lose({ say: v.sure ? `${nm} ${josa(b.name, '이었습니다/였습니다')}.` : v.fit ? `${rule[1]} 고양이가 또 있었습니다.` : `${nm} ${rule[1]} 고양이입니다.` });
    }
    const [go] = ctx.actions([{ label: '정했어요', main: true, icon: 'check', on: declare }, { label: '처음부터', icon: 'again', on: () => { quit = true; keep.s = null; ctx.again(); } }]);

    /* 눈길, 꼬리, 졸음 */
    ctx.on(svg, 'pointermove', e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); eye = [p.x, p.y]; eyeT = now; });
    const near = (v, m) => Math.max(-m, Math.min(m, v));
    ctx.loop((dt, t) => {
      now = t; const p = dnd.picked, held = p?.el.classList.contains('dragging'), look = p ? [p.el.p.x, p.el.p.y - (p.cat ? 120 * g.k : 30)] : t - eyeT < 1600 ? eye : null, hot = held && p.cat && cats.find(c => c.el.classList.contains('slot-hot'));
      cats.forEach((c, i) => {
        const mine = p === c, old = p?.cat && !mine && met(p, c), st = place(c), hat = hats.find(h => h.on === c.i && p !== h), drag = mine && held; let pose = 'sit', face = { up: 'smug', mid: 'open', down: 'sad', nap: 'shut' }[st];
        if (st === 'nap' && !hat && !mine && !c.air) pose = 'loaf'; if (hat) face = hat.k === 'L' ? 'happy' : 'smug'; if (c.joy) face = hat ? 'happy' : 'open'; if (c.air) face = st === 'down' ? 'sad' : 'smug'; if (mine) face = 'open'; if (drag) { pose = 'hang'; face = 'wide'; } if (c === hot) { face = 'stare'; pose = 'sit'; }
        if (t > c.blink) { if (t > c.blink + 130) c.blink = t + 1800 + Math.random() * 3600; else if (face === 'open' || face === 'sad') face = 'shut'; } dress(c, pose, face);
        c.up += ((mine && !held ? 16 : c === hot ? 10 : p && !mine && !old && pose !== 'loaf' ? Math.abs(Math.sin(t / 210 + i * 0.8)) * 10 : !ctx.index && !R.length && !p && !busy ? Math.max(0, Math.sin(t / 380 - i * 1.1)) ** 6 * 16 : 0) - c.up) * 0.25; const vx = c.px === undefined ? 0 : c.el.p.x - c.px; c.px = c.el.p.x; c.a += ((drag ? near(-vx * 2.6, 40) : 0) - c.a) * 0.16;
        c.skin.setAttribute('transform', `translate(${(c.shy || 0).toFixed(1)} ${(-c.up).toFixed(1)}) rotate(${(c.a + (c === hot ? Math.sin(t / 40) * 1.6 : 0)).toFixed(2)} 0 ${drag ? -110 : 0})` + (pose === 'loaf' ? ` scale(1 ${(1 + Math.sin(t / 620 + c.i) * 0.025).toFixed(3)})` : ''));
        if (c.b.tail && pose !== 'loaf') c.b.tail.setAttribute('transform', pose === 'hang' ? `rotate(${(Math.sin(t / 170) * 14).toFixed(1)} 0 46)` : `rotate(${(Math.sin(t / (st === 'down' ? 900 : 480) + c.i * 1.3) * 5 - 2).toFixed(1)} 34 -6)`);
        if (pose === 'loaf' && c.zz) { const q = (t / 2200 + c.i * 0.37) % 1; put(c.zz, { x: 30 + q * 16, y: -66 - q * 26, k: c.joy || q > 0.92 ? 0 : 0.5 + q * 0.6, r: -8 + q * 14 }); }
        if (c.b.pups) { let dx = 0, dy = 0; if (look && !mine) { const ex = look[0] - c.el.p.x, ey = look[1] - (c.el.p.y - 124 * g.k), m = Math.hypot(ex, ey) || 1; dx = (ex / m) * Math.min(5, m / 14); dy = face === 'smug' ? 0 : (ey / m) * Math.min(4, m / 14); if (old) { dx = ex > 0 ? -5 : 5; dy = 0; } } c.ex = (c.ex || 0) + (dx - (c.ex || 0)) * 0.3; c.ey = (c.ey || 0) + (dy - (c.ey || 0)) * 0.3; c.b.pups.setAttribute('transform', `translate(${c.ex.toFixed(1)} ${c.ey.toFixed(1)})`); }
      });
      hats.forEach((h, i) => { if (h.fly || h === p) return; const q = spot(h); if (h.on === null) { const z = R.length && !busy && !ctx.over ? Math.max(0, Math.sin(t / 420 - i * 1.4)) ** 8 * 12 : 0; put(h.el, { ...q, y: q.y - z, r: 0 }); } else { h.el.setAttribute('visibility', cats[h.on].el.getAttribute('visibility') || 'visible'); put(h.el, { ...q, r: h.k === 'L' ? 0 : -4 }); } });
    });

    cats.forEach(c => put(c.el, { y: seat(c) })); hats.forEach(fill); count(R.length, L.max); ready(); ctx.onEnd(store);
    ctx.hint(() => left(L, R) ? ['한 번 진 고양이는 대장이 될 수 없습니다. 아직 지지 않은 고양이끼리 만나게 해 보세요.', '둘씩 짝지어 만나게 한 다음, 이긴 고양이끼리 만나고 진 고양이끼리 만나게 해 보세요.', '아직 대결하지 않은 고양이끼리 먼저 만나면 한 번에 이긴 쪽과 진 쪽을 모두 알 수 있습니다.', '이긴 적도 있고 진 적도 있는 고양이는 잠이 듭니다. 깨어 있는 고양이만 만나게 해 보세요.', '2등은 대장에게만 집니다. 대장의 얼굴 하나만 놓인 고양이끼리 만나게 해 보세요.'][ctx.index]
      : { B: '이제 정할 수 있습니다. 한 번도 지지 않은 고양이에게 왕관을 씌우세요.', BL: '이제 정할 수 있습니다. 한 번도 이기지 못한 고양이가 꼴찌입니다.', BS: '이제 정할 수 있습니다. 2등은 대장에게만 진 고양이입니다.' }[L.want]);
    ctx.stage.__t = { cats, hats, R, L, get busy() { return busy; } };
  },
};
