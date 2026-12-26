// 내일 날씨: 이어진 두 날을 세어 내일 팔 물건을 고른다. 날씨는 0 맑음, 1 흐림, 2 비.
import { C, D, s, obj, put, rect, poly, circ, line, txt, range, sfx, tone, noise, ease, calm, cnt } from '../js/core.js';
import * as A from './weather.art.js';

const q = t => [...t].map(Number);
// runs: 다시 할 때마다 차례로 쓰는 날씨 [도시마다 [지난날, 앞날]]
export const levels = [
  { kind: 'sort', towns: ['busan', 'incheon', 'gang'], past: ['0021100', '1222102', '2121002'].map(q), goal: '이어진 두 날 카드를 끌어 병에 모으고, 내일 팔 물건을 고르세요.' },
  { kind: 'days', towns: ['pohang'], price: [1, 1, 1], mark: [6, 7, 8], runs: [[['0012212100', '000121212']], [['0001121212', '121212000']], [['0012112100', '000212121']]], goal: '날마다 내일 날씨에 맞는 물건을 골라 아흐레 동안 6만 원을 버세요.' },
  { kind: 'days', towns: ['ulsan'], price: [1, 2, 4], mark: [13, 14, 16], runs: [[['111100002020', '2002001111']], [['111120200002', '0021111020']], [['110011002002', '0200201111']]], goal: '값이 다른 물건을 팔아 열흘 동안 13만 원을 버세요.' },
  { kind: 'days', towns: ['yeosu', 'sokcho'], price: [1, 1, 1], mark: [6, 7, 8], runs: [[['02120120101', '201221221'], ['10002100210', '101010210']], [['01201212222', '012120121'], ['10101021210', '121010002']], [['01222012020', '121221212'], ['10222010021', '010210100']]], goal: '하루에 한 도시만 갈 수 있습니다. 아흐레 동안 6만 원을 버세요.' },
  { kind: 'days', towns: ['jeju'], price: [1, 1, 1], mark: [7, 8, 9], two: true, runs: [[['000112200112', '2001122011']], [['001011220011', '2200112201']], [['001122202200', '1122011220']]], goal: '제주에서 열흘 동안 7만 원을 버세요.' },
];
levels.forEach(L => (L.runs = L.runs?.map(r => r.map(c => c.map(q)))));
export const TOWN = { busan: '부산', incheon: '인천', gang: '강릉', pohang: '포항', ulsan: '울산', yeosu: '여수', sokcho: '속초', jeju: '제주' };

/* ── 셈 ── */
// [오늘][내일] 이어진 두 날의 수
export const count = d => { const m = [0, 1, 2].map(() => [0, 0, 0]); for (let i = 1; i < d.length; i++) m[d[i - 1]][d[i]]++; return m; };
// 오늘이 t 일 때 [어제][내일] 의 수
export const count2 = (d, t) => { const m = [0, 1, 2].map(() => [0, 0, 0]); for (let i = 2; i < d.length; i++) if (d[i - 1] === t) m[d[i - 2]][d[i]]++; return m; };
// 가장 이득인 선택들 [{t 도시, k 물건}]. ds 는 도시마다 지금까지의 날씨
export function best(L, ds) {
  const all = ds.flatMap((d, t) => { const now = d[d.length - 1], a = L.two ? count2(d, now)[d[d.length - 2]] : count(d)[now], n = a[0] + a[1] + a[2] || 1; return a.map((c, k) => ({ t, k, v: (c / n) * (L.price?.[k] ?? 1), n })); });
  const top = Math.max(...all.map(o => o.v)), eq = all.filter(o => o.v > top - 1e-9), n = Math.max(...eq.map(o => o.n)); return eq.filter(o => o.n === n);
}
export const stars = (L, st) => (L.kind === 'sort' ? (st.slip < 2 ? 3 : st.slip < 4 ? 2 : 1) : st.money >= L.mark[2] ? 3 : st.money >= L.mark[1] ? 2 : 1);

const mix = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const SAND = '#F2C94C', COL = [[C.water, C.sky, SAND], [C.grey, D.water, SAND], [D.grey, D.sky, D.yel]], DUSK = [C.peach, C.org, D.yel];
const CAST = ['kid', 'hair', 'post', 'laundry', 'dobok', 'cook', 'grandpa', 'fruit'];

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), sort = L.kind === 'sort', multi = !sort && L.towns.length > 1, rest = sort ? 0 : L.runs[0][0][1].length;
    const old = ctx.keep.st, going = old && ctx.keep.port !== port && !old.end;
    if (!going && !sort) ctx.keep.v = ((ctx.keep.v ?? -1) + 1) % L.runs.length;
    const run = L.runs?.[ctx.keep.v], st = going ? old : { r: 0, day: 0, money: 0, slip: 0, put: [], wide: false, ds: sort ? [[...L.past[0]]] : run.map(c => [...c[0]]) };
    ctx.keep.st = st; ctx.keep.port = port; ctx.goal(L.goal);
    let busy = true, turn = 0;

    /* ── 자리 ── */
    const full = port ? [-420, -400, 1440, 2000] : [-600, -400, 2400, 1700];
    const G = multi
      ? [0, 1].map(i => port
        ? { clip: i ? [-420, 396, 1440, 1200] : [-420, -400, 1440, 796], rope: { x: 478, y: 396 * i + 42, gap: 74, k: 0.94, min: 20 }, hor: 396 * i + 196, shore: 396 * i + 226, land: [400, 0.62], sun: [548, 396 * i + 160, 0.5], cloud: [[300, 396 * i + 150, 1.1], [500, 396 * i + 168, 1.3]], stall: [12, 396 * i + 302, 0.42, 0.72], folk: [268, 396 * i + 308, 0.62, 96], shelf: { x: 16, y: 396 * i + 306, w: 568, head: 0, row: 76, rows: 1, side: 84 } }
        : { clip: i ? [600, -400, 1200, 1700] : [-600, -400, 1200, 1700], rope: { x: 600 * i + 446, y: 44, gap: 64, k: 0.9, min: 600 * i + 40 }, hor: 246, shore: 296, land: [600 * i + 440, 0.8], sun: [600 * i + 530, 168, 0.68], cloud: [[600 * i + 350, 168, 1.5], [600 * i + 500, 190, 1.8]], stall: [600 * i + 18, 392, 0.61, 0.8], folk: [600 * i + 356, 398, 0.74, 82], shelf: { x: 600 * i + 20, y: 408, w: 560, head: 0, row: 106, rows: 1, side: 100 } })
      : [port
        ? { clip: full, rope: { x: sort ? 485 : 478, y: 46, gap: 74, k: 1 }, hor: 312, shore: 362, land: [452, 0.72], sun: [484, 208, 0.66], cloud: [[80, 150, 1.6], [400, 190, 1.7], [540, 236, 2]], stall: [12, 494, sort ? 0.62 : 0.7, 0.86], folk: [386, 500, 0.8, 84], shelf: { x: 16, y: 514, w: 568, head: 66, row: 76, rows: 3, side: 104 } }
        : { clip: full, rope: { x: sort ? 684 : 1046, y: 50, gap: sort ? 104 : 72, k: 1 }, hor: 338, shore: 428, land: [590, 1], sun: [642, 190, 0.86], cloud: [[60, 150, 2], [486, 172, 1.9], [690, 194, 2.1]], stall: [26, 562, 0.82, 0.94], folk: [528, 612, 0.94, 82], shelf: { x: 756, y: 132, w: 424, head: 74, row: 141, rows: 3, side: 96 } }];
    const BOX = port ? { w: 184, h: 142, y: 882, x: [106, 300, 494] } : multi ? { w: 150, h: 104, y: 566, x: [424, 582, 740] } : { w: 146, h: 122, y: 574, x: [92, 244, 396] };

    svg.append(s('style', { text: '.aim{visibility:hidden}.slot-on>.aim{visibility:visible}' }), s('clipPath', { id: 'w-body' }, rect(-300, -300, 600, 380)));
    const scenes = s('g', {}), cords = s('g', {}), mid = s('g', {}), hold = s('g', {}), fly = s('g', {}); svg.append(scenes, cords, mid, hold, fly);

    /* ── 도시 하나: 하늘·바다·노점·날씨 줄·구슬 진열장 ── */
    const towns = G.map((g, n) => {
      const [cx, cy, cw, ch] = g.clip, id = 'w-c' + n, day = st.ds[n], T = { g, n, folks: [], beads: [] };
      const sky = rect(cx, cy, cw, g.hor - cy + 6, C.water), sea = rect(cx, g.hor, cw, g.shore - g.hor + 60, C.sky), sand = rect(cx, g.shore, cw, ch, SAND);
      const [sx, sy, sk] = g.sun, down = g.hor + 130 * sk, rays = s('g', {}, A.ray(12, 96, 66, C.yel)), sun = obj({ x: sx, y: down, k: sk }, rays, A.ray(12, 56, 54, C.org), poly('-38,-20 -20,-38 14,-38 -28,12', C.yel)), red = obj({ x: sx, y: down, k: sk * 0.9 }, A.ray(16, 74, 72, C.red));
      const cloud = (dark) => s('g', {}, g.cloud.map(([x, y, k], i) => obj({ x: x + (i % 2 ? 1 : -1) * 1500, y: dark ? y - 16 : y, k }, A.puff(dark ? 'ink' : 'white')))), pale = cloud(), dark = cloud(true);
      const drops = s('g', {}); { let d = ''; for (let x = cx; x < cx + cw; x += 52) for (let y = -180; y < H + 200; y += 92) d += `M${x + ((y / 92) % 2) * 26} ${y + ((x * 7) % 41)}l-12 34`; drops.append(line(d, C.white, 4)); }
      const rain = s('g', { visibility: 'hidden', 'clip-path': `url(#${id}r)` }, drops), land = s('g', { transform: `translate(${g.land[0]} ${g.hor}) scale(${g.land[1]})` }), wave = s('g', {}, line(`M${cx} ${g.hor + (g.shore - g.hor) * 0.3}h${cw}`, C.water, 5, { 'stroke-dasharray': '64 120' }), line(`M${cx} ${g.hor + (g.shore - g.hor) * 0.66}h${cw}`, C.water, 6, { 'stroke-dasharray': '90 96' }));
      const foam = poly(range(33).map(i => `${cx + (i * cw) / 32},${g.shore + (i % 2 ? 7 : -5)}`).join(' ') + ` ${cx + cw},${g.shore + 22} ${cx},${g.shore + 22}`, C.white);
      const [x0, y0, k0, z] = g.stall, back = s('g', {}, A.stallBack()), man = obj({ x: A.W0 / 2, y: -204 }), show = obj({ x: 344, y: -138 }), front = s('g', {}), aim = A.aim(), stall = obj({ x: x0, y: y0, k: k0 }, back, man, A.counter(), show, front, aim), people = s('g', {});
      const root = s('g', { 'clip-path': `url(#${id})` }, sky, sun, red, pale, land, dark, sea, wave, foam, sand, stall, people, rain);
      scenes.append(s('clipPath', { id }, rect(cx, cy, cw, ch)), s('clipPath', { id: id + 'r' }, rect(cx, g.rope.y - 40 * g.rope.k, cw, ch)), root);
      Object.assign(T, { stall, people, show, man, aim, land, sun, red, pale, dark, rain, drops, rays, wave, sky, sea, sand, col: COL[0], now: 0 });
      T.name = id => { land.replaceChildren(...A.LAND[id]().flat(9)); if (id === 'jeju') people.before(s('g', { class: 'stone', transform: port ? 'translate(560 486) scale(.6)' : 'translate(686 548) scale(.84)' }, A.harubang())); front.replaceChildren(...A.stallFront(TOWN[id], { sokcho: 'sky', incheon: 'sky', ulsan: 'grn', jeju: 'org' }[id] || 'red', z / k0).flat(9)); };
      T.mood = m => man.replaceChildren(m ? A.vendor(m) : ''); if (!multi) T.mood('smile');
      return T;
    });
    const paint = (T, to, ms) => { const from = T.col; T.col = to; const f = k => [T.sky, T.sea, T.sand].forEach((e, i) => e.setAttribute('fill', mix(from[i], to[i], k))); return ms ? ctx.tween(ms, f, ease.line) : f(1); };
    // 날씨가 들어오고 나간다
    function come(T, k, ms) {
      T.now = k; const go = (e, p) => (ms ? ctx.move(e, p, ms, ease.out) : put(e, p));
      if (k === 0) go(T.sun, { y: T.g.sun[1] }); else [...(k === 1 ? T.pale : T.dark).children].forEach((e, i) => go(e, { x: T.g.cloud[i][0] }));
      if (k === 2) { T.rain.setAttribute('visibility', 'visible'); if (ms) noise({ t: 0.5, g: 0.08, f: 3000 }); }
    }
    function leave(T, ms) {
      T.rain.setAttribute('visibility', 'hidden'); const down = T.g.hor + 130 * T.g.sun[2];
      if (T.now === 0) return ctx.move(T.sun, { y: down }, ms * 2, ease.in);
      [...(T.now === 1 ? T.pale : T.dark).children].forEach((e, i) => ctx.move(e, { x: T.g.cloud[i][0] + (i % 2 ? 1 : -1) * 1500 }, ms, ease.in));
    }
    async function night() { // 해가 지고
      for (const T of towns) { leave(T, 240); paint(T, DUSK, 200); const low = T.g.hor + 130 * T.g.sun[2]; if (T.now) { put(T.red, { y: T.g.sun[1] + 60 * T.g.sun[2] }); ctx.move(T.red, { y: low }, 520, ease.in); } }
      tone({ f: 520, to: 260, t: 0.4, g: 0.12 }); await ctx.wait(520);
    }
    async function dawn(ws) { towns.forEach((T, i) => { paint(T, COL[ws[i]], 260); come(T, ws[i], 320); }); tone({ f: 330, to: 520, t: 0.2, g: 0.12 }); await ctx.wait(330); }
    if (!calm) ctx.loop((dt, t) => towns.forEach(T => {
      T.rays.setAttribute('transform', `rotate(${(t / 90) % 360})`); T.wave.setAttribute('transform', `translate(${(Math.sin(t / 1400) * 40).toFixed(1)} 0)`);
      if (T.now === 2) { const y = (t * 0.7) % 92; T.drops.setAttribute('transform', `translate(${(-y * 0.35).toFixed(1)} ${y.toFixed(1)})`); }
      T.jars?.forEach(j => { const hot = j.el.classList.contains('slot-hot'); if (hot !== j.hot) { j.hot = hot; j.el.setAttribute('transform', hot ? 'translate(0 -9)' : ''); } });
      T.aim.setAttribute('transform', `translate(344 ${(-196 - Math.abs(Math.sin(t / 210)) * 24).toFixed(1)})`); T.man.firstChild?.setAttribute?.('transform', `translate(0 ${(Math.sin(t / 480) * 3).toFixed(1)})`); T.show.querySelector('.steam')?.setAttribute('transform', `translate(0 ${(Math.sin(t / 300) * 5).toFixed(1)})`);
    }));

    /* ── 날씨 줄 ── */
    function rope(T) {
      const r = T.g.rope, g = s('g', {}), tags = s('g', {}); mid.append(line(`M${T.g.clip[0]} ${r.y - 40 * r.k}h${T.g.clip[2]}`, C.white, 4), g, tags); T.cards = []; T.ropeG = g; T.gap = g;
      const plate = (x, t) => s('g', { transform: `translate(${x} ${r.y + 37 * r.k})` }, rect(-33, 0, 66, 32, C.ink), txt(0, 25, t, { size: port ? 28 : 27, color: C.white }));
      const blank = obj({ x: r.x + r.gap + (port ? 0 : 6), y: r.y, k: r.k }, A.blankCard(), rect(-7, -44, 14, 16, C.org)); tags.append(blank, plate(r.x, '오늘'), plate(r.x + r.gap + (port ? 0 : 6), '내일')); T.tags = tags;
      if (L.two) tags.append(plate(r.x - r.gap, '어제'));
    }
    const slot = (T, i, n) => T.g.rope.x - (n - 1 - i) * T.g.rope.gap;
    function hang(T, k, ms = 240) {
      const r = T.g.rope, el = obj({ x: r.x + (ms ? r.gap : 0), y: r.y, k: r.k }, A.dayCard(k), rect(-7, -44, 14, 16, C.org)); T.cards.push(el); T.ropeG.append(el);
      const n = T.cards.length; T.cards.forEach((e, i) => { const x = slot(T, i, n); ms ? ctx.move(e, { x }, ms) : put(e, { x }); e.setAttribute('visibility', x < (r.min ?? -260) ? 'hidden' : 'visible'); });
    }

    /* ── 구슬 진열장 ── */
    function build(T) {
      const f = T.g.shelf, { g, backs } = A.shelf(f), jw = (f.w - f.side) / 3; mid.append(g); T.backs = backs; T.jars = []; T.heads = [];
      const plaques = s('g', {}); g.append(plaques); T.plaques = plaques;
      if (f.head) { g.append(txt(f.x + f.side / 2, f.y + f.head - 12, '오늘', { size: 29, color: C.white }), txt(f.x + f.side + jw * 1.5, f.y + (port ? 24 : 25), '내일', { size: 29, color: C.white })); range(3).forEach(c => { const e = s('g', { transform: `translate(${f.x + f.side + jw * (c + 0.5) } ${f.y + f.head - (port ? 18 : 22)}) scale(${port ? 0.43 : 0.52})` }, A.dayCard(c)); g.append(e); T.heads.push(e); }); }
      T.head = g.querySelector('text');
      range(f.rows).forEach(r => range(3).forEach(c => {
        const x = f.x + f.side + jw * (c + 0.5), y = f.y + f.head + f.row * (r + 1) - 10, w = jw - (port ? 18 : 14), h = f.row - (port ? 16 : 20), el = s('g', {}, rect(x - jw / 2, y - f.row + 10, jw, f.row, C.white, { opacity: 0 }), s('g', { transform: `translate(${x} ${y})` }, A.jar(w, h)));
        if (!f.head) el.append(s('g', { transform: `translate(${x + w / 2 - 15} ${y - h + 24}) scale(.4)` }, A.dayCard(c)));
        const beads = s('g', {}); el.append(beads); g.append(el); T.jars.push({ kind: 'jar', r, c, el, box: beads, x, y, w, h, n: 0, per: Math.floor((w - (f.head ? 8 : 34)) / 27), dx: f.head ? 0 : -15, hit: [x - jw / 2, y - f.row + 10, jw, f.row], label: `오늘 ${A.NAMES[r]}, 내일 ${A.NAMES[c]}` });
      }));
      plaque(T);
    }
    function plaque(T) {
      const f = T.g.shelf, d = st.ds[T.n], now = d[d.length - 1], yes = d[d.length - 2]; T.plaques.replaceChildren(...range(f.rows).map(r => {
        const x = f.x + f.side / 2, y = f.y + f.head + f.row * (r + 0.5) - 5, z = Math.min(1, (f.row - 22) / 74), two = st.wide;
        return s('g', { transform: `translate(${x} ${y}) scale(${two ? z * 0.68 : z})` }, two ? [s('g', { transform: 'translate(-34 0)' }, A.dayCard(r)), s('g', { transform: 'translate(34 0)' }, A.dayCard(now))] : A.dayCard(f.rows === 1 ? now : r));
      })); if (T.head) T.head.textContent = st.wide ? '어제 오늘' : '오늘';
    }
    const seat = (j, n) => ({ x: j.x + j.dx + ((n % j.per) - (j.per - 1) / 2) * 27, y: j.y - (port ? 15 : 17) - Math.floor(n / j.per) * (port ? 23 : 26) });
    async function bead(T, j, from, ms = 260) {
      const p = seat(j, j.n++), e = obj(from || { x: p.x, y: j.y - j.h - 26, k: 1 }, A.BEAD[j.c]()); fly.append(e);
      if (from) await ctx.move(e, { x: p.x, y: j.y - j.h - 16, k: 1, r: 0 }, ms, ease.inout);
      await ctx.move(e, { y: p.y }, 130, ease.in); tone({ f: 900 + j.n * 70, t: 0.07, g: 0.12, type: 'sine' }); j.box.append(e); await ctx.move(e, { y: p.y - 7 }, 60); ctx.move(e, { y: p.y }, 60, ease.in);
    }
    const table = T => { const d = st.ds[T.n], now = d[d.length - 1], m = st.wide ? count2(d, now) : count(d); return T.g.shelf.rows === 1 ? [m[now]] : m; };
    // 병을 지금 기록에 맞게 다시 채운다
    async function refill(T, quick) {
      const m = table(T); T.jars.forEach(j => { j.box.replaceChildren(); j.n = 0; }); plaque(T); const all = T.jars.flatMap(j => range(m[j.r][j.c]).map(() => j));
      for (const j of all) { if (quick) { const p = seat(j, j.n++); j.box.append(obj(p, A.BEAD[j.c]())); } else { bead(T, j); await ctx.wait(34); } }
      if (!quick) await ctx.wait(200);
    }
    const glow = async (T, r, times = 3) => { for (const _ of range(times)) { T.backs[r].setAttribute('fill', C.org); await ctx.wait(170); T.backs[r].setAttribute('fill', D.brn); await ctx.wait(110); } };

    /* ── 손님 ── */
    const legs = (f, a) => { f.a.setAttribute('transform', `rotate(${a} -14 -46)`); f.b.setAttribute('transform', `rotate(${-a} 14 -46)`); };
    const walk = (f, x, ms) => { ctx.tween(ms, k => legs(f, k < 1 ? Math.sin((k * ms) / 46) * 26 : 0), ease.line); return ctx.move(f.el, { x }, ms, ease.line); };
    function guest(T, i, mood) {
      const id = CAST[(turn * 3 + i) % CAST.length], [x, y, k, gap] = T.g.folk, art = A.folk(id, mood), hand = s('g', { transform: 'translate(52 -98)' }), top = obj({ x: 0, y: -232, k: 0 }), el = obj({ x: x + gap * i + 420, y, k }, art, hand, top);
      const f = { id, el, art, hand, top, a: art.querySelector('.leg1'), b: art.querySelector('.leg2'), x: x + gap * i, face: m => art.querySelector('.head').replaceChildren(A.face(id, m)) }; T.people.append(el); T.folks.push(f); return f;
    }
    const thing = (k, i) => [() => s('g', { transform: 'translate(2 8) scale(.8)' }, A.cone(['white', 'pink', 'white'][i])), () => s('g', { transform: 'translate(2 10) scale(.72)' }, A.skewer()), () => s('g', { transform: 'translate(0 10) scale(1.25)' }, A.brolly(['yel', 'red', 'grn'][i]))][k]();

    /* ── 동전 ── */
    const top = sort ? 0 : L.mark[0], purse = multi ? (port ? null : [316, 610, 10]) : (() => { const [x, y, k] = towns[0].g.stall; return [x + 52 * k, y - 140 * k, Math.min(port ? 11 : 13, (port ? 82 : 108) / (top || 1))]; })(), pile = s('g', {});
    const chip = n => obj({ x: purse[0] + (n % 2) * 3, y: purse[1] - n * purse[2], k: port ? 0.8 : 1 }, A.coin());
    if (!sort && purse) { fly.before(pile); pile.append(s('g', { transform: `translate(${purse[0] - 34 * (port ? 0.8 : 1)} ${purse[1] - top * purse[2] + 2}) scale(${port ? -0.9 : -1} ${port ? 0.9 : 1})` }, rect(-3, -44, 6, 44 + top * purse[2], C.ink), poly('3,-44 40,-32 3,-18', C.red))); range(st.money).forEach(i => pile.append(chip(i))); }
    const money = sort ? null : ctx.meter({ label: '번 돈', unit: '만 원' }), days = sort ? null : ctx.meter({ label: '남은 날', unit: '일' });
    const tell = () => { money?.(st.money, st.money <= top ? top : null); days?.(rest - st.day); };
    async function pay(T, f, n) {
      for (const _ of range(n)) { const i = st.money++, e = obj({ x: f.el.p.x + 30, y: f.el.p.y - 110 * f.el.p.k, k: 0.8 }, A.coin()); fly.append(e); const to = purse ? { x: purse[0] + (i % 2) * 3, y: purse[1] - i * purse[2] } : { x: T.g.stall[0] + 40, y: T.g.stall[1] - 70 };
        ctx.move(e, { x: (e.p.x + to.x) / 2, y: Math.min(e.p.y, to.y) - 60 }, 130).then(() => ctx.move(e, { ...to, k: port ? 0.8 : 1 }, 150, ease.in)).then(() => { tone({ f: 1100 + i * 40, t: 0.09, g: 0.16 }); purse ? pile.append(e) : e.remove(); tell(); }); await ctx.wait(80); }
    }

    /* ── 하루 장사 ── */
    async function trade(T, k, w) {
      const good = k === w; T.folks.forEach(f => f.el.remove()); T.folks = []; turn++;
      const fs = range(3).map(i => guest(T, i, 'smile')), ones = [...T.show.querySelectorAll('.one')];
      fs.forEach((f, i) => walk(f, f.x, 360 + i * 70)); await ctx.wait(400);
      if (good) {
        T.mood('laugh'); for (const [i, f] of fs.entries()) { await ctx.wait(i ? 110 : 60); ones[i]?.remove(); f.hand.append(thing(k, i)); f.face('laugh'); f.art.querySelector('.up').setAttribute('transform', 'rotate(-34 28 -112)'); ctx.move(f.el, { y: f.el.p.y - 14 }, 90).then(() => ctx.move(f.el, { y: T.g.folk[1] }, 100, ease.in)); sfx.ok(); if (!sort) { const n = L.price[k]; pay(T, f, n === 1 ? +(i === 1) : n === 2 ? +(i !== 1) : [1, 2, 1][i]); } }
        await ctx.wait(330);
      } else {
        for (const [i, f] of fs.entries()) { f.top.append(A.want(w)); ctx.move(f.top, { k: i === 1 ? 0.95 : 0 }, 150, ease.back); f.face('sad'); } sfx.no(); T.mood('sad'); await ctx.wait(260); steal(T, k); await ctx.wait(560);
      }
      return good;
    }
    // 안 팔린 물건은 갈매기가 물어 간다
    function steal(T, k) {
      const [x0, y0, z] = T.g.stall, one = T.show.querySelector('.one'), g = s('g', {}, A.gull(1)), e = obj({ x: x0 + 620 * z, y: y0 - 420 * z, k: 1.5 * z }, g); T.people.append(e);
      ctx.move(e, { x: x0 + 330 * z, y: y0 - 250 * z }, 260, ease.in).then(() => { one?.remove(); g.append(s('g', { transform: 'translate(0 78) scale(.8)' }, A.ITEM[k]())); tone({ f: 900, to: 620, t: 0.12, g: 0.12 }); tone({ f: 900, to: 620, t: 0.12, g: 0.12, at: 0.15 }); return ctx.move(e, { x: x0 - 300 * z, y: y0 - 560 * z }, 420, ease.in); }).then(() => e.remove());
    }
    const off = T => T.folks.forEach((f, i) => { f.top.replaceChildren(); walk(f, f.el.p.x + 460, 520 + i * 40).then(() => f.el.remove()); });

    /* ── 물건 고르기 ── */
    const boxes = range(3).map(k => ({ kind: 'box', k, label: A.GOODS[k], el: obj({ x: BOX.x[k], y: BOX.y }, A.box(k, BOX.w, BOX.h, port, L.price?.[2] > 1 ? L.price[k] : 0)) }));
    const stalls = towns.map(T => { const [x, y, k] = T.g.stall; return { kind: 'stall', T, el: T.stall, label: '노점', hit: [x - 10, y - 440 * k, A.W0 * k + 20, 440 * k] }; });
    if (multi) mid.append(port ? rect(-420, 792, 1440, 1200, C.grey) : rect(-600, 522, 2400, 900, C.grey), port ? null : s('g', { transform: 'translate(300 612)' }, A.truck(530)));
    towns.forEach(T => { rope(T); build(T); }); boxes.forEach(b => hold.append(b.el));
    let pairs = [];
    const back = it => ctx.move(it.el, it.home, 220, ease.back);
    boxes.forEach(b => (b.home = { ...b.el.p }));
    const dnd = ctx.dnd(svg, {
      items: boxes, slots: [...stalls, ...(sort ? towns[0].jars : [])], locked: () => busy || ctx.over,
      can: (it, z) => (it.kind === 'box' ? z.kind === 'stall' : z.kind === 'jar'), tap: it => (it.kind === 'box' && !multi ? stalls[0] : undefined),
      drop(it, z) { if (!z) { back(it); return; } it.kind === 'box' ? choose(it, z.T) : drop(it, z); },
    });
    // 이어진 두 날을 병에 넣는다
    async function drop(it, j) {
      const T = towns[0], [a, b] = [st.ds[0][it.i], st.ds[0][it.i + 1]];
      if (a === j.r && b === j.c) { st.put.push(it.i); pairs = pairs.filter(p => p !== it); const p = { ...it.el.p, k: 1 }; dnd.removeItem(it); it.cord.remove(); sfx.drop(); bead(T, j, { x: p.x, y: p.y, k: 1.2 }, 130); return; }
      st.slip++; sfx.no(); const e = a === j.r ? j.el : T.plaques.children[j.r]; await wag(it.el); back(it); e && wag2(e);
    }
    const wag = async el => { const x = el.p.x; for (const d of [-12, 12, -8, 0]) await ctx.move(el, { x: x + d }, 50); };
    const wag2 = async el => { const t = el.getAttribute('transform') || ''; for (const d of [-8, 8, -5, 0]) { el.setAttribute('transform', `translate(${d} 0) ${t}`); await ctx.wait(45); } el.setAttribute('transform', t); };

    async function choose(it, T) {
      busy = true; dnd.clear(); sfx.drop(); const k = it.k; put(it.el, it.home); put(it.el, { k: 0.9 }); ctx.move(it.el, { k: 1 }, 160, ease.back);
      towns.forEach(U => { U.show.replaceChildren(); if (multi) U.mood(U === T ? 'smile' : null); }); T.show.append(...A.SHOW[k]().flat(9)); put(T.show, { k: 0.5 }); await ctx.move(T.show, { k: 1 }, 170, ease.back); await ctx.wait(120);
      const ws = sort ? [best(L, st.ds)[0].k] : run.map(c => c[1][st.day]); await night(); await dawn(ws);
      towns.forEach((U, i) => hang(U, ws[i])); sfx.slide();
      const before = st.ds.map(d => d[d.length - 1]), good = await trade(T, k, ws[T.n]); if (sort) return next(good, T);
      st.day++; tell(); const spent = rest - st.day, most = st.money + spent * Math.max(...L.price); off(T);
      await Promise.all(towns.map(async (U, i) => { st.ds[i].push(ws[i]); const r = U.g.rope; if (st.wide || U.g.shelf.rows === 1) return refill(U); await bead(U, U.jars[before[i] * 3 + ws[i]], { x: r.x - r.gap / 2, y: r.y + 30, k: 1.3 }); }));
      if (!good) { T.mood('smile'); if (L.two && !st.wide) poke(T); }
      if (most < top || (!spent && st.money < top)) { st.end = 1; T.mood('sad'); if (!multi && !st.wide) await glow(T, before[0], 2); return ctx.lose({ say: SAY[ctx.index] }); }
      if (!spent) { st.end = 1; T.mood('laugh'); return ctx.win({ stars: stars(L, st), say: `${cnt(rest, '일').replace('아홉 일', '아흐레').replace('열 일', '열흘')} 동안 ${st.money}만 원을 벌었습니다.` }); }
      busy = false;
    }
    const SAY = ['', '오늘 날씨의 줄에서 구슬이 가장 많은 병을 보세요.', '구슬 수에 물건값을 곱해 보세요.', '구슬이 한 병에 몰린 도시를 찾아보세요.', '어제와 오늘을 함께 보고 세어 보세요.'];

    /* ── 첫 단계: 도시 셋을 차례로 ── */
    async function open(first) {
      const T = towns[0], d = st.ds[0]; T.name(L.towns[st.r]); road(); T.show.replaceChildren(); T.cards.forEach(e => e.remove()); T.cards = []; T.jars.forEach(j => { j.box.replaceChildren(); j.n = 0; }); pairs.forEach(p => { dnd.removeItem(p); p.cord.remove(); }); pairs = [];
      if (first) { paint(T, COL[d[6]]); come(T, d[6]); }
      const r = T.g.rope; d.forEach(k => hang(T, k, 0)); T.cards.forEach(e => put(e, { y: r.y + 70, k: 0 })); // 줄 아래에서 올라와 걸린다. 위에는 목표 글이 있다
      for (const [i, e] of T.cards.entries()) { ctx.move(e, { y: r.y, k: r.k }, 200, ease.out); tone({ f: 420 + i * 40, t: 0.05, g: 0.1 }); await ctx.wait(50); }
      for (const j of T.jars) for (const _ of st.put.filter(i => d[i] === j.r && d[i + 1] === j.c)) j.box.append(obj(seat(j, j.n++), A.BEAD[j.c]()));
      for (const i of range(6)) {
        if (st.put.includes(i)) continue; const x = slot(T, i, 7) + r.gap / 2, y = port ? 160 : 150, cord = line(`M${x - r.gap / 2 + 8} ${r.y + 36}L${x - 20} ${y - 20}M${x + r.gap / 2 - 8} ${r.y + 36}L${x + 20} ${y - 20}`, C.white, 4), it = { kind: 'pair', i, cord, label: `${A.NAMES[d[i]]} 다음 ${A.NAMES[d[i + 1]]}`, el: obj({ x, y: y - 40, k: 0.6 }, A.pair(d[i], d[i + 1], port)), home: { x, y, r: 0, k: 1 } };
        cords.append(cord); hold.append(it.el); pairs.push(it); dnd.addItem(it); ctx.move(it.el, { y, k: 1 }, 170, ease.back); await ctx.wait(40);
      }
      busy = false; if (first && !st.put.length) nudge();
    }
    // 손을 대기 전에는 마지막 두 날 카드가 제 병까지 갔다가 돌아온다. 줄과 칸의 날씨 그림도 함께 흔들린다.
    async function nudge() {
      const T = towns[0], idle = () => !busy && !ctx.over && !st.put.length && !st.r && !pairs.some(q => /dragging|picked/.test(q.el.getAttribute('class')));
      for (let n = 0; !ctx.over && !st.put.length && !st.r; n++) {
        await ctx.wait(n ? 3400 : 1100); const p = pairs[pairs.length - 1]; if (!p || !idle()) continue;
        const [a, b] = [st.ds[0][p.i], st.ds[0][p.i + 1]], j = T.jars[a * 3 + b]; hold.append(p.el); await ctx.move(p.el, { x: j.x, y: j.y - j.h * 0.62 }, 720, ease.inout); if (!idle()) continue;
        j.el.classList.add('slot-hot'); wag2(T.plaques.children[a]); wag2(T.heads[b]); await ctx.wait(520); j.el.classList.remove('slot-hot'); if (idle()) await back(p);
      }
    }
    // 하루만 보다가 빗나가면 '어제' 팻말과 단추가 들썩인다
    let wide = null; const poke = T => { wag2(T.tags.lastChild); if (!calm) wide?.animate([0, -14, 0, -8, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 620 }); };
    // 첫 단계의 이정표: 지난 도시, 지금 도시, 남은 도시
    const guide = s('g', { transform: port ? 'translate(508 490) scale(.96)' : 'translate(664 604)' }), road = () => guide.replaceChildren(...A.guide(L.towns.map(t => TOWN[t]), st.r).flat(9)); if (sort) towns[0].people.before(guide);
    async function next(good, T) {
      const now = st.ds[0][6];
      if (!good) { await ctx.wait(300); off(T); for (const p of [...pairs].filter(p => st.ds[0][p.i] === now)) { const j = T.jars[now * 3 + st.ds[0][p.i + 1]]; pairs = pairs.filter(x => x !== p); await ctx.move(p.el, { x: j.x, y: j.y - j.h }, 300, ease.inout); dnd.removeItem(p); p.cord.remove(); await bead(T, j); } await glow(T, now, 2); st.end = 1; return ctx.lose({ say: '오늘과 같은 날씨 바로 다음 날만 모아서 세어 보세요.' }); }
      off(T); st.r++; road(); if (st.r === L.towns.length) { st.end = 1; await ctx.wait(350); return ctx.win({ stars: stars(L, st), say: '세 도시의 내일 날씨를 모두 맞혔습니다.' }); }
      st.ds = [[...L.past[st.r]]]; st.put = []; await ctx.wait(420); const d = st.ds[0], root = T.stall.parentNode; // 다음 도시로
      sfx.slide(); await ctx.tween(260, k => root.setAttribute('transform', `translate(${-k * 1500} 0)`), ease.in); T.name(L.towns[st.r]); T.folks.forEach(f => f.el.remove()); T.mood('smile'); if (T.now !== d[6]) { leave(T, 1); } paint(T, COL[d[6]]); come(T, d[6], 1);
      open(); await ctx.tween(300, k => root.setAttribute('transform', `translate(${(1 - k) * 1500} 0)`)); root.removeAttribute('transform');
    }

    ctx.hint(() => {
      if (busy) return; const d = st.ds[0], now = d[d.length - 1];
      if (sort) { pairs.filter(p => d[p.i] === now).forEach(p => wag(p.el)); glow(towns[0], now, 2); return '오늘과 같은 날씨로 시작하는 두 날부터 모아 보세요.'; }
      if (!multi) glow(towns[0], st.wide ? d[d.length - 2] : now); return [, '오늘 날씨의 줄에서 어느 병이 가장 찼나요?', '구슬이 적어도 값이 비싸면 더 벌 수 있습니다. 구슬 수에 값을 곱해 보세요.', '두 도시의 오늘 줄을 보세요. 구슬이 한 병에 몰린 쪽이 맞히기 쉽습니다.', '어제가 다르면 내일도 다릅니다. 이틀씩 세어 보세요.'][ctx.index];
    });
    if (L.two) { const [b] = ctx.actions([{ label: st.wide ? '하루만 보기' : '이틀씩 보기', on() { if (busy) return; busy = true; st.wide = !st.wide; b.querySelector('span').textContent = st.wide ? '하루만 보기' : '이틀씩 보기'; refill(towns[0]).then(() => { busy = false; }); } }]); wide = b; }
    tell();
    if (sort) open(true);
    else { towns.forEach((T, i) => { const d = st.ds[i]; T.name(L.towns[i]); paint(T, COL[d[d.length - 1]]); come(T, d[d.length - 1]); d.forEach(k => hang(T, k, 0)); }); if (multi) towns[0].mood('smile'); Promise.all(towns.map(T => refill(T, going))).then(() => { busy = false; }); }
    ctx.stage.__t = { L, st, boxes, stalls, jars: towns[0].jars, get pairs() { return pairs; }, best: () => best(L, st.ds), get busy() { return busy; } };
  },
};
