// 나뭇가지 시합: 자리마다 더 높이 쌓은 쪽이 이긴다. 정해진 나뭇가지로 더 많은 자리(점수)를 이긴다.
import { C, D, s, obj, put, rect, poly, txt, range, sum, sfx, tone, noise, ease, calm, cnt } from '../js/core.js';
import * as A from './towers.art.js';

export const levels = [
  { kind: 'first', foe: [6, 8, 6], own: 20, goal: '나뭇가지 스무 개를 나누어 쌓아 세 자리 가운데 두 자리를 이기세요.' },
  { kind: 'save', foe: [6, 8, 6], own: 17, goal: '이번에는 나뭇가지가 열일곱 개입니다. 되도록 많이 남기고 이기세요.' },
  { kind: 'bundle', foe: [9, 3, 10, 5, 7], own: [2, 4, 6, 8, 10], goal: '묶음은 풀 수 없습니다. 자리마다 하나씩 놓아 상대보다 많은 자리를 이기세요.' },
  { kind: 'worth', foe: [4, 6, 11, 2, 3], worth: [3, 4, 5, 2, 3], own: 16, goal: '자리마다 점수가 다릅니다. 나뭇가지 열여섯 개로 점수를 더 많이 얻으세요.' },
  { kind: 'rounds', foe: [4, 4, 4], own: 12, need: 5, miss: 3, goal: '상대는 지난판에 내가 쌓은 것을 보고 쌓습니다. 다섯 판을 이기세요.' },
];

/* ── 셈 ── */
export const site = (a, b) => (a > b ? 'me' : a < b ? 'foe' : 'tie');
// 한 판의 결과: 내 점수, 상대 점수
export function judge(L, mine, foe = L.foe) { let me = 0, he = 0; mine.forEach((n, i) => { const w = L.worth?.[i] ?? 1, r = site(n, foe[i]); if (r === 'me') me += w; else if (r === 'foe') he += w; }); return { me, he, win: me > he }; }
// 상대가 쌓는 법: 지난판의 내 탑에서 낮은 자리부터 하나씩 더 쌓아 절반 넘게 이기고, 남은 것은 가장 높았던 자리에 둔다.
export function reply(last, own) {
  const o = last.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = last.map(() => 0); let left = own;
  for (const [v, i] of o.slice(0, Math.floor(last.length / 2) + 1)) { h[i] = v + 1; left -= v + 1; } h[o[o.length - 1][1]] += Math.max(0, left); return h;
}
export function stars(L, st) {
  if (L.kind === 'first' || L.kind === 'rounds') return Math.max(1, 3 - st.miss);
  if (L.kind === 'save') return Math.max(1, Math.min(3, L.own - sum(st.mine)));
  const { me, he } = judge(L, L.kind === 'bundle' ? st.mine.map(b => L.own[b]) : st.mine); return L.kind === 'bundle' ? Math.min(3, me - he) : me - he > 1 ? 3 : 2;
}
const NTH = ['첫째', '둘째', '셋째', '넷째', '다섯째'];

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), five = L.foe.length === 5, pack = L.kind === 'bundle', many = L.kind === 'rounds', n = L.foe.length;
    const old = ctx.keep.st, going = old && ctx.keep.port !== port && !old.end, miss = L.kind === 'first' && old ? old.miss : 0;
    const st = going ? old : { mine: L.foe.map(() => (pack ? null : 0)), foe: [...L.foe], log: [], win: 0, miss, round: 0 }; ctx.keep.st = st; ctx.keep.port = port; ctx.goal(L.goal);
    // log: 판과 판 사이마다 { me 앞판에 내가 쌓은 수, foe 그것을 보고 상대가 쌓은 수(천을 걷기 전에는 null) }
    const turn = () => { const p = { me: [...st.mine], foe: null }; st.log.push(p); st.foe = reply(p.me, L.own); st.round++; st.shown = false; return p; };
    if (going && st.shown) { turn(); st.mine = st.mine.map(() => 0); } else if (going && st.round) st.log.at(-1).foe = null;
    let busy = false, drag = null, hold = null;

    /* ── 자리 ── */
    const top = many ? L.own : pack ? 10 : Math.min(L.own, 20);
    const G = port
      ? { base: 598, c: five ? [66, 183, 300, 417, 534] : [104, 300, 496], w: five ? 48 : 74, off: five ? 27 : 43, slab: five ? 94 : 166, pole: 340, foe: [84, 200, 0.62], me: [516, 200, 0.62], score: [[176, 178], [424, 178]], pile: [300, 936, 20], tag: five ? [28, 10] : [32, 20], slip: [265, 56, 96] }
      : { base: 468, c: five ? [256, 428, 600, 772, 944] : [330, 600, 870], w: five ? 68 : 94, off: five ? 40 : 58, slab: five ? 144 : 226, pole: five ? 330 : 340, foe: [92, 604, 0.92], me: [1108, 604, 0.92], score: [[92, 332], [1108, 312]], pile: [1108, 634, 12], tag: five ? [30, 16] : [34, 22], slip: [106, 178, 96] };
    const lh = pack ? (port ? 16 : 13) : many ? 16 : L.kind === 'worth' ? 15 : 13;

    const back = s('g', {}), sites = s('g', {}), front = s('g', {}), fly = s('g', {}); svg.append(back, sites, front, fly);
    back.append(A.forest(port, '#B8763A'));
    if (port) back.append(rect(-420, 200, 1440, 14, C.brn), rect(-420, 214, 1440, 8, D.brn), ...range(24).map(i => poly(`${-420 + i * 60},222 ${-360 + i * 60},222 ${-390 + i * 60},252`, [C.yel, C.white, C.red][i % 3])));
    else back.append(A.bunting([-420, -60, 330, 870, 1260, 1620], 24, 38));
    const swim = s('g', {}), pond = port ? 544 : 416; back.append(swim); if (!five) back.append(s('g', { transform: port ? 'translate(342 572) scale(.5)' : 'translate(664 448) scale(.5)' }, A.lodge()));
    const ducks = [['white', 1], ['yel', 0.56], ['yel', 0.56], ['yel', 0.56]].map(([c, k], i) => { const d = { x: (port ? 330 : 520) - (i ? 24 + i * 28 : 0), el: obj({ x: 0, y: pond, k: k * 0.62 }, A.duck(c)) }; put(d.el, { x: d.x }); swim.append(d.el); return d; });

    if (port && !pack) back.append(s('g', { transform: 'translate(74 926) scale(.95)' }, A.stump()), s('g', { transform: 'translate(534 910) scale(.72)' }, A.stump()));

    /* ── 비버 둘 ── */
    function animal(who, [x, y, k]) {
      const body = s('g', {}), a = s('g', {}, A.arm(who)), b = s('g', {}, A.arm(who)), el = obj({ x, y, k }, s('g', { transform: who === 'foe' ? 'scale(-1 1)' : '' }, body, a, b)), o = { el, y, L: 14, R: -14, mood: null };
      o.turn = (l, r) => { o.L = l; o.R = r; a.setAttribute('transform', `translate(-66 -126) rotate(${l})`); b.setAttribute('transform', `translate(66 -126) rotate(${r})`); };
      o.pose = (mood, l = 14, r = -14) => { if (o.mood !== mood) body.replaceChildren(A.beaver(who, mood)); o.mood = mood; o.turn(l, r); }; o.pose('smile'); return o;
    }
    const foe = animal('foe', G.foe), me = animal('me', G.me); (port ? back : front).append(foe.el, me.el);
    const hop = async (b, times = 3) => { for (const _ of range(times)) { await ctx.move(b.el, { y: b.y - 26 * b.el.p.k }, 110); await ctx.move(b.el, { y: b.y }, 110, ease.in); } };
    const flow = [...back.querySelectorAll('.flow')]; if (!calm) ctx.loop((dt, t) => { if (!busy) { foe.el.firstChild.setAttribute('transform', `scale(-1 ${(1 + Math.sin(t / 420) * 0.012).toFixed(4)})`); me.el.firstChild.setAttribute('transform', `scale(1 ${(1 + Math.sin(t / 380 + 1) * 0.012).toFixed(4)})`); } flow.forEach((e, i) => e.setAttribute('stroke-dashoffset', (t / (i ? 22 : 34)) % (i ? 196 : 180))); const [a, b] = port ? [-420, 1020] : [-600, 1800]; ducks.forEach((d, i) => { d.x += dt * 0.018; if (d.x > b) d.x = a; put(d.el, { x: d.x, y: pond + Math.sin(t / 360 + i * 1.3) * 1.8 }); }); });

    /* ── 자리마다 돌판·깃대·탑 ── */
    const Z = G.c.map((c, i) => {
      const z = { i, c, fx: c - G.off, mx: c + G.off, foeLogs: [], logs: [] }, flag = obj({ x: c + 5, y: G.base - 70 }), flagBox = s('g', { visibility: 'hidden' }, flag);
      z.g = s('g', {}); z.box = s('g', {}); z.foeBox = s('g', {}); z.flag = flag; z.flagBox = flagBox; z.tm = obj({ x: z.mx, y: G.base }); z.tf = obj({ x: z.fx, y: G.base });
      z.g.append(s('g', { transform: `translate(${c} ${G.base})` }, A.pole(G.pole), L.worth && s('g', { transform: `translate(0 ${-G.pole - (port ? 6 : 8)})` }, A.worth(L.worth[i], port ? 0.98 : 1))), flagBox, s('g', { transform: `translate(${c} ${G.base})` }, A.slab(G.slab)), z.foeBox, z.box, z.tf, z.tm); sites.append(z.g); return z;
    });
    const mark = (z, who, v) => { const t = who === 'me' ? z.tm : z.tf; t.replaceChildren(v == null ? '' : A.tag(v, who, ...G.tag, who === 'me' && !(many && st.round && !st.shown) && v > st.foe[z.i])); put(t, { y: G.base - (v || 0) * lh - 8 }); };
    function pileFoe(z, v, drop) { z.foeBox.replaceChildren(); z.foeLogs = range(v).map(i => { const y = G.base - i * lh, e = obj({ x: z.fx, y: drop ? Math.max(22, y - 260 - i * 12) : y }, A.log('foe', G.w, lh, i + z.i * 2)); z.foeBox.append(e); if (drop) ctx.move(e, { y }, 200 + i * 14, ease.in); return e; }); mark(z, 'foe', v); }

    /* ── 내 나뭇가지 더미 ── */
    const left = () => L.own - sum(st.mine), gauge = pack ? null : ctx.meter({ label: '남은 나뭇가지', unit: '개' }), heap = s('g', {}); front.append(heap);
    const [px, py, pr] = G.pile, wide = pack ? 0 : Math.ceil((Math.sqrt(8 * L.own + 1) - 1) / 2), ends = [];
    if (!pack) { let k = 0; for (let r = 0; k < L.own; r++) for (let q = 0; q < wide - r && k < L.own; q++, k++) { const e = obj({ x: px + (q - (wide - r - 1) / 2) * pr * 2.02, y: py - pr - r * pr * 1.76 }, A.end(pr)); ends.push(e); heap.append(e); } }
    const show = () => { gauge?.(left()); ends.forEach((e, k) => e.setAttribute('visibility', k < left() ? 'visible' : 'hidden')); };
    // 남은 것이 없는데 더 쌓으려 하면 비버가 고개를 젓는다
    const shake = async () => { me.pose('sad', 6, -6); for (const r of [4, -4, 3, 0]) await ctx.move(me.el, { r }, 60); await ctx.wait(160); if (!busy) me.pose('smile'); };
    let swing = 0;
    async function toss() { const id = ++swing; me.pose('smile', 14, -120); await ctx.wait(110); if (id === swing) me.turn(14, -14); }
    // i 자리를 v 개로 맞춘다
    function set(z, v) {
      if (busy || ctx.over || st.shown) return; const now = st.mine[z.i], to = Math.max(0, Math.min(v, now + left())); if (to === now) { if (v > now && !z.nope) { z.nope = true; sfx.no(); shake().then(() => (z.nope = false)); } return; }
      const start = ends[Math.max(0, left() - 1)]?.p || { x: px, y: py }; let j = 0;
      for (let k = now; k < to; k++) { const e = obj({ x: start.x, y: start.y, r: -30, k: 0.7 }, A.log('me', G.w, lh, k + z.i * 3)); z.logs.push(e); z.box.append(e); const y = G.base - k * lh, d = j++ * 26; (d ? ctx.wait(d) : Promise.resolve()).then(() => { if (e.gone) return; ctx.move(e, { x: (e.p.x + z.mx) / 2, y: Math.min(e.p.y, y) - 60, r: 8, k: 1 }, 90, ease.line).then(() => !e.gone && ctx.move(e, { x: z.mx, y, r: 0 }, 90, ease.in)).then(() => { if (!e.gone) tone({ f: 300 + k * 22, to: 200 + k * 16, t: 0.06, g: 0.16 }); }); }); }
      for (let k = now; k > to; k--) { const e = z.logs.pop(); e.gone = true; fly.append(e); ctx.move(e, { x: start.x, y: start.y, k: 0.7, r: 40 }, 170).then(() => e.remove()); }
      st.mine[z.i] = to; to > now ? toss() : sfx.slide(); mark(z, 'me', to); show(); ready(); if (to === st.foe[z.i] + 1 && now <= st.foe[z.i] && !(many && st.round)) tone({ f: 760, t: 0.1, g: 0.14, at: 0.12 });
    }

    /* ── 손으로 쌓기: 누르면 하나, 위아래로 끌면 여러 개, 판을 누르고 있으면 이어서 ── */
    const step = port ? 21 : 17;
    if (!pack) {
      Z.forEach(z => {
        const wide = five ? (port ? 112 : 150) : port ? 176 : 180, pad = rect((five ? z.c : z.mx) - wide / 2 + (five ? 0 : port ? -40 : 0), G.base - G.pole + 40, wide, G.pole - 40, C.white, { opacity: 0, style: 'cursor:ns-resize' }); z.pad = pad; front.append(pad);
        ctx.on(pad, 'pointerdown', e => { if (busy || ctx.over || drag || e.button) return; e.preventDefault(); drag = { z, id: e.pointerId, y: e.clientY, n: st.mine[z.i], moved: false }; });
        const both = port && five ? [[0, 66, 108, 76, 1], [0, 148, 108, 76, -1]] : port ? [[46, 76, 86, 82, 1], [-46, 76, 86, 82, -1]] : five ? [[41, 78, 76, 76, 1], [-41, 78, 76, 76, -1]] : [[G.off + 46, 78, 86, 78, 1], [G.off - 46, 78, 86, 78, -1]];
        z.keys = both.map(([x, y, w, hh, d]) => {
          const el = obj({ x: z.c + x, y: G.base + y }, A.plate(w, hh, d > 0)), act = () => set(z, st.mine[z.i] + d); front.append(el); el.classList.add('press');
          Object.entries({ role: 'button', tabindex: 0, 'aria-label': `${NTH[z.i]} 자리 ${d > 0 ? '하나 쌓기' : '하나 빼기'}` }).forEach(([k, v]) => el.setAttribute(k, v));
          ctx.on(el, 'pointerdown', async e => { if (e.button) return; e.preventDefault(); const h = (hold = { id: e.pointerId }); put(el, { y: G.base + y + 4 }); act(); await ctx.wait(380); while (hold === h && !busy && !ctx.over) { act(); await ctx.wait(80); } });
          ctx.on(el, 'click', e => { if (!e.detail) act(); }); ctx.on(el, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }); el.home = G.base + y; return el;
        });
      });
      ctx.on(window, 'pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dy = (drag.y - e.clientY) / svg.getScreenCTM().a; if (!drag.moved && Math.abs(dy) < 9) return; drag.moved = true; set(drag.z, drag.n + Math.round(dy / step)); });
      const up = e => { if (hold?.id === e.pointerId) hold = null; Z.forEach(z => z.keys.forEach(k => put(k, { y: k.home }))); if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.moved && e.type === 'pointerup') set(d.z, st.mine[d.z.i] + 1); };
      ctx.on(window, 'pointerup', up); ctx.on(window, 'pointercancel', up);
    }

    /* ── 묶음 단계 ── */
    let items = [], dnd = null;
    if (pack) {
      const homes = port ? G.c.map(c => ({ x: c, y: 934 })) : G.c.map(c => ({ x: c, y: 636 })), wide = port ? 104 : 124;
      items = L.own.map((v, b) => ({ b, v, home: homes[b], label: `${v}개 묶음`, el: obj({ ...homes[b] }, rect(-wide / 2, -v * lh - 44, wide, v * lh + 48, C.white, { opacity: 0 }), A.bundle(v, G.w + (port ? 14 : 8), lh, port ? 34 : 32)) }));
      items.forEach(it => { const at = st.mine.indexOf(it.b); if (at >= 0) put(it.el, { x: Z[at].mx, y: G.base }); front.append(it.el); });
      const slots = Z.map(z => { const w = port ? 112 : 164, el = rect(z.c - w / 2, G.base - G.pole + 60, w, G.pole - 30, C.white, { opacity: 0 }); front.insertBefore(el, items[0].el); return { z, el, hit: [z.c - w / 2, G.base - G.pole + 60, w, G.pole - 30], label: `${NTH[z.i]} 자리` }; });
      const settle = it => { const at = st.mine.indexOf(it.b); ctx.move(it.el, at < 0 ? it.home : { x: Z[at].mx, y: G.base }, 200, ease.back); };
      dnd = ctx.dnd(svg, { items, slots, locked: () => busy || ctx.over, tap: it => (st.mine.includes(it.b) ? null : undefined), drop(it, q) {
        const from = st.mine.indexOf(it.b); if (from >= 0) st.mine[from] = null;
        if (q) { const other = st.mine[q.z.i]; if (other != null) { if (from >= 0) st.mine[from] = other; else st.mine[q.z.i] = null; } st.mine[q.z.i] = it.b; if (other != null) settle(items[other]); sfx.drop(); toss(); } else sfx.slide();
        settle(it); ready();
      } });
    }

    /* ── 시작: 자리마다 깃발이 오른다 ── */
    const score = [s('g', {}), s('g', {})]; (port ? back : front).append(...score);
    const pin = (i, ...a) => score[i].replaceChildren(s('g', { transform: `translate(${G.score[i][0]} ${G.score[i][1]})` }, A.tag(...a)));
    const tell = (a, b) => [b, a].forEach((v, i) => pin(i, v, i ? 'me' : 'foe', port ? 50 : 54, 34)); pin(1, '나', 'me', port ? 36 : 38, 32);
    const rock = async list => { for (const d of [5, -5, 3, 0]) { list.forEach(g => g.setAttribute('transform', `translate(${d} 0)`)); await ctx.wait(32); } };
    function fall(logs, x, dir) { const keep = Math.floor(logs.length * 0.25); logs.slice(keep).forEach((e, i) => { e.gone = true; ctx.move(e, { x: x + dir * (10 + ((i * 37) % 46)), y: G.base + 6 - ((i * 23) % 34), r: dir * (18 + ((i * 41) % 70)) }, 260 + i * 12, ease.in); }); if (logs.length) noise({ t: 0.2, g: 0.2, f: 420 }); }
    async function compare(z, v, quick) {
      const a = v[z.i], b = st.foe[z.i], w = site(a, b), mineEl = pack ? items[st.mine[z.i]].el : z.box; if (!pack) await rock([z.box, z.foeBox]); else await ctx.wait(90);
      z.flag.replaceChildren(A.flag(w)); z.flagBox.setAttribute('visibility', 'visible'); put(z.flag, { x: z.c + 5, y: G.base - 70, k: port && five ? 0.62 : port ? 0.8 : five ? 0.86 : 1 });
      range(5).forEach(i => tone({ f: 330 + i * 60, t: 0.05, g: 0.07, at: i * 0.05 })); await ctx.move(z.flag, { y: G.base - (w === 'tie' ? G.pole * 0.74 : G.pole - 6) }, quick ? 260 : 340, ease.out);
      if (w === 'me') { sfx.ok(); fall(z.foeLogs, z.fx, -1); me.pose('laugh', 150, -150); foe.pose('sad'); } else if (w === 'foe') { sfx.no(); pack ? topple(mineEl) : fall(z.logs, z.mx, 1); foe.pose('laugh', 40, -40); me.pose('sad'); } else { sfx.tap(); me.pose('smile'); foe.pose('smile'); }
      await ctx.wait(quick ? 190 : 280); return w;
    }
    const topple = el => ctx.move(el, { r: 14, y: G.base + 4 }, 200, ease.in);
    async function start() {
      if (busy || ctx.over) return; busy = true; hold = drag = null; dnd?.clear(); btns.forEach(b => (b.disabled = true));
      const v = pack ? st.mine.map(b => L.own[b]) : [...st.mine]; let a = 0, b = 0;
      if (many && st.round) await uncover();
      if (!many) tell(0, 0);
      for (const z of Z) { const w = await compare(z, v, many || five), p = L.worth?.[z.i] ?? 1; if (w === 'me') a += p; if (w === 'foe') b += p; if (!many) tell(a, b); }
      const { win } = judge(L, v, st.foe); if (win) { me.pose('laugh', 150, -150); foe.pose('sad', 6, -6); hop(me); } else if (b > a) { foe.pose('laugh', 150, -150); me.pose('sad', 6, -6); hop(foe); } else { me.pose('smile'); foe.pose('smile'); }
      if (many) return after(win, a, b);
      if (win && L.kind === 'save' && left()) { for (const e of ends.slice(0, left())) { ctx.move(e, { y: e.p.y - 26 }, 110).then(() => ctx.move(e, { y: e.p.y + 26 }, 110, ease.in)); tone({ f: 880, to: 1200, t: 0.09, g: 0.14 }); await ctx.wait(110); } }
      await ctx.wait(420); st.end = 1;
      if (win) return ctx.win({ stars: stars(L, st), say: { first: () => `${cnt(a, '자리')}를 이겼습니다.`, save: () => (left() ? `${cnt(left(), '개')}를 남기고 이겼습니다.` : '나뭇가지를 모두 쓰고 이겼습니다.'), bundle: () => `${cnt(a, '자리')}를 이겼습니다.`, worth: () => `${a} 대 ${b}, 점수로 이겼습니다.` }[L.kind]() });
      if (L.kind === 'first') st.miss++; const head = a === b ? '비겼습니다. ' : '';
      ctx.lose({ say: { first: () => head + '두 자리만 이기면 됩니다.', save: () => head + '두 자리만 이기면 됩니다.', bundle: () => head + '큰 묶음을 가장 높은 자리에 써야 할까요?', worth: () => `${a} 대 ${b}, ${a === b ? '비겼습니다' : '점수가 모자랍니다'}. 자리를 하나 바꾸어 보세요.` }[L.kind]() });
    }

    /* ── 여러 판 단계 ── */
    const pips = many ? ctx.pips({ n: L.miss, label: '남은 기회' }) : null, wins = many ? ctx.meter({ label: '이긴 판' }) : null, memo = s('g', {}); if (many) back.append(memo);
    // 기록지 두 장: 위가 지난번, 아래가 이번
    const slips = [], deal = (p, k, a = 3, b = p.foe ? 3 : 0) => { const el = obj({ x: G.slip[0], y: G.slip[1] + k * G.slip[2] }); el.draw = (a, b) => el.replaceChildren(...A.slip(p.me.slice(0, a), (p.foe || []).slice(0, b))); el.draw(a, b); memo.append(el); slips.push(el); return el; };
    // 탑의 수가 기록지로 날아가 적힌다
    async function note(el, z, who, v) {
      const e = obj({ x: who === 'me' ? z.mx : z.fx, y: G.base - v * lh - 30 }, A.cell(v, who)); fly.append(e); await ctx.move(e, { x: el.p.x + A.CELL.x(z.i), y: el.p.y + A.CELL[who] }, 340, ease.inout); e.remove();
      who === 'me' ? el.draw(z.i + 1, 0) : el.draw(3, z.i + 1); tone({ f: 560 + z.i * 90, t: 0.05, g: 0.1 });
    }
    const cover = z => { z.cloth = obj({ x: z.fx, y: G.base }, A.cloth(G.w + 14, 196)); z.foeBox.after(z.cloth); mark(z, 'foe', null); };
    // 천은 위쪽 막대로 말려 올라가고, 거기에서 내려온다. 상대 탑은 천이 다 내려온 뒤에 놓는다.
    const roll = (cloth, from, to) => { const g = cloth.querySelector('.roll'); return ctx.tween(260, k => { const v = from + (to - from) * k; g.setAttribute('transform', `translate(0 ${(-196 * (1 - v)).toFixed(1)}) scale(1 ${Math.max(0.001, v).toFixed(3)})`); }, ease.in); };
    async function uncover() {
      const el = slips.at(-1), jobs = []; st.log.at(-1).foe = [...st.foe];
      for (const z of Z) { mark(z, 'foe', st.foe[z.i]); const c = z.cloth; noise({ t: 0.1, g: 0.1, f: 1500 }); jobs.push(roll(c, 1, 0).then(() => { c.remove(); return note(el, z, 'foe', st.foe[z.i]); })); await ctx.wait(120); }
      await Promise.all(jobs); await ctx.wait(160);
    }
    async function after(win, a, b) {
      win ? st.win++ : st.miss++; wins(st.win, L.need); pips(L.miss - st.miss); st.shown = true; await ctx.wait(260);
      if (st.win >= L.need) { st.end = 1; return ctx.win({ stars: stars(L, st), say: st.miss ? `${cnt(st.win + st.miss, '판')} 가운데 다섯 판을 이겼습니다.` : '다섯 판을 내리 이겼습니다.' }); }
      if (st.miss >= L.miss) { st.end = 1; return ctx.lose({ say: '기록에서 상대가 나보다 하나 더 쌓은 자리를 찾아보세요.' }); }
      buttons('다음 판', again); busy = false;
    }
    async function again() {
      if (busy) return; busy = true; btns.forEach(b => (b.disabled = true)); const p = turn(), gone = slips.length > 1 && slips.shift(); foe.pose('smile', 60, -60); me.pose('smile'); sfx.pick();
      if (gone) ctx.move(gone, { y: gone.p.y - 30, k: 0.1 }, 150, ease.in).then(() => gone.remove()); if (slips[0]) ctx.move(slips[0], { y: G.slip[1] }, 220);
      const el = deal(p, 1, 0, 0); put(el, { k: 0.2 }); await ctx.move(el, { k: 1 }, 200, ease.back); await Promise.all(Z.map(z => ctx.wait(z.i * 100).then(() => note(el, z, 'me', p.me[z.i])))); await ctx.wait(140);
      for (const z of Z) { z.flagBox.setAttribute('visibility', 'hidden'); z.logs.forEach(e => { e.gone = true; fly.append(e); ctx.move(e, { x: px, y: py - 20, k: 0.6, r: 90 }, 240, ease.in).then(() => e.remove()); }); z.logs = []; mark(z, 'me', 0); mark(z, 'foe', null); z.foeLogs.forEach(e => ctx.move(e, { y: G.base + 40, x: z.fx - 160 }, 200, ease.in)); }
      st.mine = st.mine.map(() => 0); await ctx.wait(250); show(); await Promise.all(Z.map(z => { z.foeBox.replaceChildren(); cover(z); return roll(z.cloth, 0, 1); })); Z.forEach(z => { pileFoe(z, st.foe[z.i]); mark(z, 'foe', null); }); sfx.drop(); foe.pose('smile'); busy = false; buttons('시합 시작', start);
    }

    let btns = []; const ready = () => { const b = btns[btns.length - 1]; if (b && !busy && !st.shown) b.disabled = pack ? st.mine.includes(null) : !sum(st.mine); };
    const clear = () => { if (busy) return; if (pack) { st.mine = st.mine.map(() => null); items.forEach(it => ctx.move(it.el, it.home, 200)); ready(); } else Z.forEach(z => set(z, 0)); };
    const buttons = (t, fn) => { btns = ctx.actions([...(fn === start ? [{ label: '비우기', icon: 'undo', on: clear }] : []), { label: t, main: true, on: fn }]); ready(); };
    buttons('시합 시작', start);
    ctx.hint(() => ({ first: '세 자리를 모두 이길 수는 없습니다. 어느 자리를 버릴까요?', save: '한 자리를 이기려면 상대보다 몇 개 더 쌓으면 될까요?', bundle: '가장 작은 묶음은 어디에 놓아도 집니다. 어디에서 지는 것이 좋을까요?', worth: '나뭇가지가 적게 드는 자리만 모으면 1점이 모자랍니다. 하나를 바꾸어 보세요.', rounds: st.log.length ? '기록에서 내 수와 바로 아래 상대의 수를 자리마다 비교해 보세요.' : '첫 판에는 상대가 쌓은 것이 보입니다. 두 자리만 이기면 됩니다.' })[L.kind]);
    Z.forEach(z => { pileFoe(z, st.foe[z.i], !going); if (!pack) { mark(z, 'me', st.mine[z.i]); range(st.mine[z.i]).forEach(k => { const e = obj({ x: z.mx, y: G.base - k * lh }, A.log('me', G.w, lh, k + z.i * 3)); z.logs.push(e); z.box.append(e); }); } if (many && st.round) cover(z); });
    if (many) { pips(L.miss - st.miss); wins(st.win, L.need); const two = st.log.slice(-2); two.forEach((p, i) => deal(p, 2 - two.length + i)); }
    show(); ctx.stage.__t = { L, st, Z, items, get btn() { return btns[btns.length - 1]; }, get busy() { return busy; }, step: port ? 21 : 17, pads: Z.map(z => z.pad) };
  },
};
