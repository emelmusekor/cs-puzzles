// 가위바위보: 상대가 낸 손의 차례에서 버릇을 읽고 다음 손을 이긴다. 손은 0 가위, 1 바위, 2 보.
import { C, D, s, obj, put, rect, poly, line, txt, press, range, sfx, tone, noise, ease, calm, times } from '../js/core.js';
import { hand, HANDS, INK, sleeve, person, armOf, stickers, card, burst, awning, GOODS } from './rps.art.js';

export const levels = [
  { kind: 'loop', need: 5, miss: 3, past: [0, 1, 2, 0], foes: ['fruit'], goal: '과일 가게 사장님이 다음에 낼 손을 맞혀 다섯 번 이기세요.' },
  { kind: 'line', need: 4, miss: 2, foes: ['hair', 'post', 'dobok', 'laundry', 'cook'], pasts: [[0, 1, 1, 1, 0, 2, 1], [1, 1, 2, 0, 0, 1, 1], [0, 2, 2, 2, 0, 1, 2], [2, 0, 2, 0, 2, 1, 0, 2], [1, 2, 0, 2, 1, 0, 2, 0, 0]], goal: '다섯 사람이 지금까지 낸 손입니다. 한 번씩 겨루어 네 사람을 이기세요.' },
  { kind: 'copy', need: 6, miss: 4, past: [0, 1, 0, 0, 2], mine: [1, 0, 0, 2, 1], asks: 'wwddww', foes: ['kid'], goal: '꼬마의 버릇을 알아내 팻말대로 여섯 번 이기거나 비기세요.' },
  { kind: 'ask', need: 6, miss: 4, past: [0, 0, 1, 1, 2], mine: [2, 1, 1, 2, 1], asks: 'wldwlw', foes: ['grandpa'], goal: '할아버지의 버릇을 알아내세요. 이번에는 팻말대로 지기도 해야 합니다.' },
  { kind: 'count', need: 6, miss: 4, foes: ['robot'], goal: '이번에는 기계가 내 버릇을 셉니다. 여섯 번 이기세요.' },
];

/* ── 셈 ── */
export const beat = h => (h + 1) % 3; // h 를 이기는 손
export const vs = (a, b) => 'dwl'[(a - b + 3) % 3]; // a 쪽에서 본 결과: w 이김, l 짐, d 비김
// seq 에서 h 바로 다음에 나온 손을 센다.
export const follow = (seq, h) => { const c = [0, 0, 0]; for (let i = 0; i + 1 < seq.length; i++) if (seq[i] === h) c[seq[i + 1]]++; return c; };
// 마지막 손 다음에 가장 자주 나온 손. 수가 같으면 더 최근에 나온 손, 나온 적이 없으면 null.
export function guess(seq) {
  if (!seq.length) return null;
  const last = seq[seq.length - 1], c = follow(seq, last), m = Math.max(...c); if (!m) return null;
  for (let i = seq.length - 2; i >= 0; i--) if (seq[i] === last && c[seq[i + 1]] === m) return seq[i + 1];
}
// 상대가 다음에 낼 손. st: { mine, his } 지금까지 낸 손, who 몇 번째 사람인지
export function next(L, st) {
  const { mine, his } = st, last = mine[mine.length - 1];
  if (L.kind === 'loop') return his.length % 3;
  if (L.kind === 'line') return guess(L.pasts[st.who]);
  if (L.kind === 'copy') return last;
  if (L.kind === 'ask') { const h = his[his.length - 1]; return vs(last, h) === 'w' ? beat(h) : h; }
  const p = guess(mine); return p == null ? 1 : beat(p);
}
export const wish = (L, ok) => (L.asks ? L.asks[ok % L.asks.length] : 'w');
export const stars = (L, bad) => (L.miss === 2 ? 3 - bad : L.miss === 3 ? 3 - bad : bad < 2 ? 3 : 4 - bad);
export const begin = L => ({ mine: [...(L.mine || [])], his: [...(L.past || [])], who: 0, ok: 0, bad: 0 });

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), old = ctx.keep.st, going = old && ctx.keep.port !== port && old.ok < L.need && old.bad < L.miss && old.who < 5, st = going ? old : begin(L), two = L.kind === 'copy' || L.kind === 'ask', mineRow = L.kind === 'count', bot = L.kind === 'count';
    ctx.keep.st = st; ctx.keep.port = port; // 화면을 돌리면 하던 판을 잇는다
    const G = port
      ? { cx: 276, cy: 508, k: 0.8, rest: 214, foe: bot ? { x: 420, y: 342, k: 0.68 } : { x: L.kind === 'line' ? 262 : 404, y: 306, k: 0.76 }, top: 640, pad: [[104, 806], [300, 806], [496, 806]], pw: 184, ph: 268, row: { x: 76, w: 516, y: two ? [44, 118] : [50], big: two ? 76 : 84, vis: L.kind === 'loop' ? 7 : 8 }, tray: [16, two ? 186 : 124, 568], side: [138, 296] }
      : { cx: 470, cy: 346, k: 1, rest: 276, foe: bot ? { x: 1012, y: 196, k: 0.82 } : { x: L.kind === 'line' ? 940 : 1000, y: 176, k: 1 }, top: 470, pad: [[284, 564], [470, 564], [656, 564]], pw: 168, ph: 142, row: { x: 104, w: bot ? 576 : 656, y: two ? [54, 140] : [62], big: two ? 74 : 92, vis: two ? 7 : 9 }, tray: [36, two ? 212 : 154, two ? 590 : 640], side: [bot ? 756 : 752, bot ? 134 : 168] };
    ctx.goal(L.goal);
    const left = ctx.pips({ n: L.miss, label: '남은 기회' }), line5 = L.kind === 'line', score = ctx.meter({ label: L.asks ? '맞힌 횟수' : line5 ? '이긴 사람' : '이긴 횟수', unit: line5 ? '명' : '' });
    const mark2 = () => score(st.ok, line5 ? null : L.need);
    let busy = true, foeId = L.foes[0];

    /* 배경 */
    const back = s('g', {}), world = s('g', { 'clip-path': 'url(#rps-back)' }), front = s('g', {}); svg.append(back, world, front);
    const shade = { fruit: 'grn', kid: 'yel', grandpa: 'org', robot: 'yel' }[foeId] || 'red';
    if (port) back.append(rect(-420, 176, 1440, 470, D.sky), awning(-420, 162, 1440, 40, 16, shade));
    else back.append(rect(806, 0, 900, 480, D.sky), awning(782, 0, 980, 46, 12, shade));
    front.append(rect(-600, G.top, 2400, 16, C.org), rect(-600, G.top + 16, 2400, H - G.top - 16, C.brn), rect(-600, H - 14, 2400, 14, D.brn));
    if (GOODS[foeId]) front.append(port ? null : s('g', { transform: 'translate(1006 626) scale(1.12)' }, GOODS[foeId]()));
    if (GOODS[foeId] && port && !bot && !L.asks) back.append(rect(20, 424, 236, 12, C.brn), s('g', { transform: 'translate(138 424) scale(.62)' }, GOODS[foeId]()));

    /* 낸 손이 쌓이는 줄 */
    // 카드가 많아지면 조금씩 작아지고, vis 장을 넘으면 오래된 것부터 치운다. 글쇠판은 줄마다 마지막 카드에만 멈춘다.
    const R = G.row, rows = R.y.map((y, n) => ({ y, his: two ? n === 0 : !mineRow, cards: [], seq: [] })), hang = s('g', {});
    const most = Math.max(R.vis, L.kind === 'line' ? 10 : mineRow ? 9 : 0), fit = n => { const step = Math.min(R.big, R.w / Math.min(most, Math.max(6, n))); return { step, k: (step - 7) / 80 }; };
    back.append(hang); R.y.forEach(y => hang.append(line(`M-600 ${y - (R.big - 7) * 0.52}H${port ? 1200 : 774}`, C.white, 4)));
    const badge = his => (his ? person(foeId, 'smile', true) : [rect(-78, -78, 156, 156, C.yel), txt(0, 38, '나', { size: 104 })]);
    const tag = n => { const y = R.y[n], his = rows[n].his, k = port ? 0.32 : 0.4; return s('g', { transform: `translate(${port ? 38 : 56} ${y + (his ? 10 * k : 0)}) scale(${k})` }, badge(his)); };
    const tags = s('g', {}); back.append(tags); const label = () => tags.replaceChildren(...(foeId === 'robot' ? [tag(0)] : rows.map((_, n) => tag(n))));
    const spot = (row, i) => { const n = row.cards.length, { step } = fit(n); return R.x + step / 2 + (i - Math.max(0, n - most)) * step; };
    function hangCard(row, k, from) {
      const i = row.cards.length, c = { k, i, row }, ring = rect(-46, -53, 92, 106, C.yel, { opacity: 0 });
      c.ring = ring; row.cards.push(c); row.seq.push(k);
      const { k: z } = fit(row.cards.length);
      c.el = obj(from || { x: spot(row, i) + 170, y: row.y, k: z }, ring, card(k), rect(-6, -54, 12, 18, C.org)); hang.append(c.el);
      press(c.el, () => !busy && !ctx.over && (sfx.tap(), tally(row, k)), `${row.his ? '상대가' : '내가'} 낸 ${HANDS[k]}`);
      row.cards.forEach((q, j) => { const off = j < row.cards.length - most; q.el.setAttribute('tabindex', j === i ? 0 : -1); ctx.move(q.el, { x: spot(row, j), y: row.y, r: 0, k: z }, 260); q.el.setAttribute('opacity', off ? 0 : 1); q.el.style.pointerEvents = off ? 'none' : ''; });
      return c;
    }
    // 두 줄일 때 이긴 쪽 카드에 노란 테를 두른다.
    const mark = i => { const [a, b] = rows.map(r => r.cards[i]); if (!a || !b) return; const r = vs(b.k, a.k); (r === 'w' ? b : r === 'l' ? a : null)?.ring.setAttribute('opacity', 1); };

    /* 세어 보기: h 바로 다음에 나온 손을 아래로 모은다. 두 줄이면 누른 줄이 누구 것이든 상대의 다음 손을 모은다. */
    const tray = s('g', {}); back.append(tray); let trayRun = 0;
    const clearTray = () => { trayRun++; tray.replaceChildren(); rows.forEach(r => r.cards.forEach(c => { if (!two) c.ring.setAttribute('opacity', 0); if (c.el.p.y !== r.y) ctx.move(c.el, { y: r.y }, 120); })); };
    async function tally(row, h, ms = 200, upto = row.seq.length) {
      clearTray(); const run = trayRun, [x, y, len] = G.tray, z = port ? 0.5 : 0.62, got = [], on = rows[0], own = two ? 54 : 0, off = row.cards.length - most;
      row.seq.forEach((v, i) => { if (v === h && i + 1 < upto && i >= off) got.push(i); });
      const order = [...got].sort((a, b) => on.seq[a + 1] - on.seq[b + 1] || a - b), w = 43 * z * 2 + 4, x0 = x + own + (port ? 120 : 146);
      tray.append(rect(x, y - (port && two ? 27 : 34), len, port && two ? 54 : 68, C.ink), s('g', { transform: `translate(${x + own + 34} ${y}) scale(${z})` }, card(h)), txt(x + own + (port ? 88 : 104), y + 11, '다음', { size: port ? 28 : 30, color: C.white }));
      if (two) tray.append(s('g', { transform: `translate(${x + 30} ${y + (row.his ? 3 : 0)}) scale(.25)` }, badge(row.his)));
      for (const i of got) {
        if (run !== trayRun) return; const n = order.indexOf(i), v = on.seq[i + 1], gap = [0, 1, 2].filter(q => q < v && order.some(o => on.seq[o + 1] === q)).length;
        if (!two) row.cards[i].ring.setAttribute('opacity', 1); ctx.move(row.cards[i].el, { y: row.y - 8 }, 90); tone({ f: 420 + n * 60, to: 620 + n * 60, t: 0.07, g: 0.14 });
        const chip = obj({ x: spot(on, i + 1), y: on.y, k: fit(on.cards.length).k }, card(v)); tray.append(chip);
        await ctx.move(chip, { x: x0 + w / 2 + n * w + gap * 18, y, k: z }, ms, ease.inout);
      }
      if (run === trayRun && !got.length) tray.append(txt(x0 + 24, y + 13, '?', { size: 40, color: C.yel }));
    }

    /* 상대 */
    const crowd = s('g', {}), zap = obj({ x: G.cx, y: G.cy, k: 0 }), wordAt = obj({ x: 0, y: 0, k: 0 }); world.append(s('clipPath', { id: 'rps-back' }, rect(-700, -300, 2600, G.top + 304)), crowd, zap);
    zap.append(burst(14, 214, 118, C.yel), burst(12, 134, 74, C.white));
    const F = G.foe, seat = n => [F, port ? { x: 442, y: 268, k: 0.52 } : { x: 1120, y: 150, k: 0.66 }, port ? { x: 548, y: 252, k: 0.42 } : { x: 1222, y: 138, k: 0.52 }][n] || (port ? { x: 700, y: 250, k: 0.4 } : { x: 1420, y: 130, k: 0.5 });
    const crew = L.foes.map((id, n) => { const skin = s('g', {}, person(id)), pin = s('g', {}), bob = s('g', {}, skin, pin), el = obj(seat(n), bob); return { id, el, skin, pin, bob, mood(m) { skin.replaceChildren(person(id, m)); } }; });
    crowd.append(...[...crew].reverse().map(c => c.el));
    const foe = () => crew[Math.min(st.who, crew.length - 1)];

    /* 팔 두 개 */
    function arm(dir) {
      const cuff = s('g', {}), hold = s('g', { transform: 'rotate(90)' }), bob = s('g', {}, s('g', { transform: `scale(${dir * G.k} ${G.k})` }, cuff, hold)), el = obj({ x: G.cx - dir * G.rest, y: G.cy }, bob);
      const a = { el, hold, bob, dir, k: 1, dress([c, trim, skin = 'peach']) { a.skin = skin; cuff.replaceChildren(sleeve(c, trim, skin)); a.show(1); }, show(k) { a.k = k; a.main = obj({}, hand(k, a.skin)); hold.replaceChildren(a.main); } };
      return a;
    }
    const A = arm(1), B = arm(-1); A.dress(['yel', 'white', 'peach']); B.dress(armOf(foeId)); world.append(A.el, B.el, wordAt);
    const home = (a, ms = 200) => ctx.move(a.el, { x: G.cx - a.dir * G.rest, y: G.cy, r: 0 }, ms);
    if (!calm) ctx.loop((dt, t) => { const y = busy ? 0 : Math.sin(t / 260) * 6; A.bob.setAttribute('transform', `translate(0 ${y})`); B.bob.setAttribute('transform', `translate(0 ${-y})`); if (!bot) crew.forEach((c, n) => c.bob.setAttribute('transform', `translate(0 ${(Math.sin(t / 420 + n * 1.7) * 3).toFixed(2)})`)); });

    /* 내 손 카드 셋 */
    const pads = G.pad.map(([x, y], k) => {
      const w = G.pw, hh = G.ph, z = port ? 0.68 : 0.37, el = obj({ x, y }, rect(-w / 2, -hh / 2, w, hh, C.white), rect(-w / 2, hh / 2, w, 9, D.white), rect(-w / 2 + 9, -hh / 2 + 9, w - 18, hh - 18, C[INK[k]]), poly(`${-w / 2 + 9},${hh / 2 - 9} ${w / 2 - 9},${-hh / 2 + 9} ${w / 2 - 9},${hh / 2 - 9}`, D[INK[k]]),
        s('g', { transform: `translate(0 ${port ? 66 : 25}) scale(${z})` }, hand(k)), txt(0, port ? 112 : 57, HANDS[k], { size: port ? 42 : 31, color: C.white }));
      front.append(el); press(el, () => play(k), HANDS[k]); return { el, y };
    });

    /* 할아버지 팻말, 기계의 예측 */
    const side = obj({ x: G.side[0], y: G.side[1] }); (L.asks || bot) && world.insertBefore(side, zap);
    const SIGN = { w: ['이기기', 'yel', '-16,10 0,-14 16,10'], l: ['지기', 'pink', '-16,-10 0,14 16,-10'], d: ['비기기', 'white', '-16,-11 16,-11 16,-3 -16,-3 -16,3 16,3 16,11 -16,11'] };
    const post = w => { const [t, c, m] = SIGN[w]; side.replaceChildren(rect(-8, 30, 16, port ? 320 : 290, C.brn), rect(-104, -44, 208, 92, C[c]), rect(-104, 48, 208, 8, D[c]), poly(m, C.ink, { transform: `translate(-70 ${2})` }), txt(24, 18, t, { size: 46 })); };
    const guessCard = p => side.replaceChildren(rect(-62, -92, 124, 176, C.white), rect(-62, 84, 124, 8, D.white), txt(0, -56, '예측', { size: 34 }), s('g', { transform: 'translate(0 20) scale(1.12)' }, p == null ? [rect(-40, -47, 80, 94, C.grey), txt(0, 22, '?', { size: 62 })] : card(p)));
    async function flip(draw) { await ctx.tween(90, k => side.setAttribute('transform', `translate(${side.p.x} ${side.p.y}) scale(${1 - k} 1)`), ease.in); draw(); sfx.tap(); await ctx.tween(120, k => side.setAttribute('transform', `translate(${side.p.x} ${side.p.y}) scale(${k} 1)`)); }

    /* 부딪치는 순간 */
    const shake = async (n = 13) => { for (const [x, y] of [[-n, 5], [n * 0.8, -6], [-n * 0.5, 4], [n * 0.25, -2], [0, 0]]) { world.setAttribute('transform', `translate(${x} ${y})`); await ctx.wait(28); } };
    const bang = () => { noise({ t: 0.12, g: 0.3, f: 500 }); tone({ f: 170, to: 55, t: 0.18, g: 0.34 }); };
    async function word(t) {
      const w = 40 + t.length * 66; wordAt.replaceChildren(poly(`${-w / 2 - 8},-44 ${w / 2 + 4},-52 ${w / 2 + 10},36 ${-w / 2 + 6},44`, C.ink), txt(0, 23, t, { size: 74, color: C.yel }));
      put(wordAt, { x: G.cx + (port ? 118 : 150), y: G.cy - (port ? 128 : 146), r: 9, k: 0.3 }); await ctx.move(wordAt, { k: port ? 0.86 : 1, r: -7 }, 130, ease.back);
    }
    const fingers = (a, deg) => { a.hold.querySelector('.f1')?.setAttribute('transform', `rotate(${deg} -36 -88)`); a.hold.querySelector('.f2')?.setAttribute('transform', `rotate(${-deg} 4 -92)`); };
    function chips(x, y, c, dir) { range(7).forEach(i => { const e = obj({ x, y, r: i * 40, k: 0.7 + (i % 3) * 0.3 }, poly('-13,9 0,-15 13,9', i % 2 ? C.yel : C[c])); world.append(e); ctx.move(e, { x: x + dir * (60 + ((i * 53) % 170)), y: y - 130 + ((i * 71) % 260), r: i * 40 + 260 }, 420).then(() => e.remove()); }); }
    async function clash(me, he, r) {
      const reach = [238, 180, 232], xa = G.cx - reach[me] * G.k, xb = G.cx + reach[he] * G.k, deep = me !== he && me !== 1 && he !== 1 ? 62 : 30;
      A.show(me); B.show(he); const win = r === 'l' ? B : A, lose = r === 'l' ? A : B; world.append(lose.el, win.el, wordAt);
      ctx.move(A.el, { x: xa + deep * G.k, y: G.cy, r: 0 }, 95, ease.in); await ctx.move(B.el, { x: xb - deep * G.k, y: G.cy, r: 0 }, 95, ease.in);
      bang(); put(zap, { k: 0.4, r: 0 }); ctx.move(zap, { k: port ? 0.86 : 1, r: 14 }, 110); shake(); await ctx.wait(80);
      if (r === 'd') {
        word(['챙', '쿵', '짝'][me]); tone({ f: 300, to: 260, t: 0.12, g: 0.14 });
        ctx.move(A.el, { x: xa - 46, r: -7 }, 200); await ctx.move(B.el, { x: xb + 46, r: 7 }, 200); await ctx.wait(140);
      } else if (win.k === 0) {
        word('싹둑'); for (const _ of [0, 1]) { noise({ t: 0.05, g: 0.2, f: 4200 }); await ctx.tween(70, k => fingers(win, 15 * k)); await ctx.tween(60, k => fingers(win, 15 * (1 - k))); }
        const half = (id, pts) => obj({}, s('clipPath', { id }, s('polygon', { points: pts })), s('g', { 'clip-path': `url(#${id})` }, hand(2, lose.skin)));
        const up = half('rps-up', '-220,-330 26,-330 -8,-120 14,-70 -10,40 -220,40'), dn = half('rps-dn', '220,-330 26,-330 -8,-120 14,-70 -10,40 220,40'); lose.hold.replaceChildren(up, dn);
        ctx.move(up, { x: -46, y: -26, r: -17 }, 190); await ctx.move(dn, { x: 46, y: -18, r: 17 }, 190); await ctx.wait(90);
        ctx.move(up, { x: 330, y: -60, r: -80 }, 300, ease.in); ctx.move(dn, { x: 420, y: -30, r: 90 }, 300, ease.in); await ctx.wait(170);
      } else if (win.k === 1) {
        word('쾅'); fingers(lose, -34); chips(G.cx + win.dir * 40, G.cy, lose.skin, win.dir); noise({ t: 0.16, g: 0.26, f: 900 });
        ctx.move(win.el, { x: win.el.p.x + win.dir * 56 }, 130); await ctx.move(lose.el, { x: lose.el.p.x + win.dir * 170, y: G.cy - 50, r: win.dir * 26 }, 260); await ctx.wait(110);
      } else {
        win.show(3); word('덥석'); noise({ t: 0.1, g: 0.2, f: 1400 }); await ctx.move(win.el, { x: win.el.p.x + win.dir * 74 * G.k, r: win.dir * 9 }, 130);
        for (const d of [10, -10, 6]) { put(lose.el, { y: G.cy + d }); await ctx.move(win.el, { y: G.cy + d }, 60); } ctx.move(lose.el, { y: G.cy + 34, r: -win.dir * 12 }, 160); await ctx.move(win.el, { y: G.cy + 26 }, 160); await ctx.wait(60);
      }
      ctx.move(zap, { k: 0 }, 120); ctx.move(wordAt, { k: 0 }, 160);
    }

    async function play(me) {
      if (busy || ctx.over) return; busy = true;
      const he = next(L, st), w = wish(L, st.ok), r = vs(me, he), good = r === w, f = foe();
      sfx.pick(); pads.forEach((p, k) => ctx.move(p.el, { y: p.y - (k === me ? 20 : -8) }, 90)); f.mood('smile');
      if (L.kind === 'count') { // 기계가 내 손을 센다
        const row = rows[0]; if (row.seq.length) { await tally(row, row.seq[row.seq.length - 1], 130); await ctx.wait(160); } await flip(() => guessCard(guess(st.mine)));
        await ctx.wait(200);
      } else { clearTray(); if (L.kind === 'copy') await peek(f); }
      for (const n of [0, 1]) {
        tone({ f: 260 + n * 70, t: 0.07, g: 0.16 }); for (const a of [A, B]) ctx.move(a.el, { y: G.cy - 58 * G.k, r: -8 * a.dir }, 80); await ctx.wait(84);
        for (const a of [A, B]) ctx.move(a.el, { y: G.cy + 8, r: 3 * a.dir }, 70, ease.in); await ctx.wait(74);
      }
      for (const a of [A, B]) ctx.move(a.el, { x: G.cx - a.dir * (G.rest + 60), y: G.cy - 20 }, 90); await ctx.wait(94);
      await clash(me, he, r);
      // 낸 손이 줄로 날아가고 결과가 얼굴에 남는다
      st.mine.push(me); st.his.push(he); good ? st.ok++ : st.bad++; const nth = st.who; if (L.kind === 'line') st.who++;
      const fly = a => ({ x: G.cx + a.dir * -90, y: G.cy, k: 1.7 * G.k, r: a.dir * 20 });
      if (two || !mineRow) hangCard(rows[0], he, fly(B)); if (two || mineRow) hangCard(rows[two ? 1 : 0], me, fly(A)); if (two) mark(rows[0].cards.length - 1);
      sfx.slide(); for (const a of [A, B]) ctx.move(a.el, { x: G.cx - a.dir * (G.rest + 330), y: G.cy + 40, r: 0 }, 170, ease.in);
      pads.forEach(p => ctx.move(p.el, { y: p.y }, 160));
      await ctx.wait(190); for (const a of [A, B]) { a.show(1); home(a, 220); }
      await react(f, good, nth); mark2(); left(L.miss - st.bad);
      if (st.bad >= L.miss) { if (L.kind === 'line') await why(); return lost(); }
      if (L.kind === 'line') { await nextFoe(f, good, nth); if (st.who >= L.foes.length) return won(); } else if (st.ok >= L.need) return won();
      if (L.asks && good) await flip(() => post(wish(L, st.ok)));
      busy = false;
    }
    // 꼬마가 줄에 걸린 내 마지막 손을 힐끗 보고 낸다
    async function peek(f) {
      const c = rows[1].cards.at(-1), { y } = rows[1], { x } = f.el.p; if (!c) return;
      ctx.move(f.el, { x: x - 22, r: -7 }, 120); for (const up of [16, 10]) { tone({ f: 620 + up * 14, t: 0.05, g: 0.1 }); await ctx.move(c.el, { y: y - up }, 90); await ctx.move(c.el, { y }, 90, ease.in); } ctx.move(f.el, { x, r: 0 }, 120);
    }
    const pinOf = n => stickers[n % stickers.length];
    async function react(f, good, nth) {
      const p = { ...f.el.p };
      if (good) {
        const t = pinOf(L.kind === 'line' ? nth : st.ok - 1), e = obj({ x: t.x - 160, y: t.y + 60, r: t.r - 60, k: 2.6 }, t.art()); f.pin.append(e);
        await ctx.move(e, { x: t.x, y: t.y, r: t.r, k: 1 }, 170, ease.in); sfx.stick(); f.mood('sad'); ctx.move(f.el, { x: p.x + 16, r: 3 }, 60).then(() => ctx.move(f.el, { x: p.x, r: 0 }, 160)); await ctx.wait(150);
      } else { f.mood('laugh'); sfx.no(); for (const y of [-16, 0, -10, 0]) { if (L.asks) ctx.move(side, { r: y / 2.2 }, 70); await ctx.move(f.el, { y: p.y + y }, 70); } }
    }
    // 왜 그 손이었는지: 방금 낸 것은 빼고 앞선 기록만 센다
    const why = () => { const { seq } = rows[0], n = seq.length - 1; return tally(rows[0], seq[n - 1], 170, n); };
    async function nextFoe(f, good, nth) {
      if (!good) { await why(); await ctx.wait(1100); } else await ctx.wait(260);
      done(nth, good); ctx.move(f.el, { y: H + 200 }, 320, ease.in); if (st.who >= L.foes.length) return ctx.wait(320);
      ctx.move(B.el, { x: G.cx + G.rest + 700 }, 220, ease.in); await ctx.wait(230); crew.slice(st.who).forEach((c, n) => ctx.move(c.el, seat(n), 300)); foeId = L.foes[st.who]; B.dress(armOf(foeId)); home(B, 260); await deal();
    }
    // 새로 온 사람의 기록을 한 장씩 건다
    async function deal() {
      clearTray(); rows.forEach(r => { r.cards.forEach(c => c.el.remove()); r.cards = []; r.seq = []; }); label();
      const past = L.kind === 'line' ? L.pasts[st.who] : mineRow ? st.mine : st.his;
      for (let i = 0; i < past.length; i++) { hangCard(rows[0], past[i]); if (two) { hangCard(rows[1], st.mine[i]); mark(i); } tone({ f: 500 + i * 30, t: 0.04, g: 0.08 }); await ctx.wait(55); }
    }
    /* 겨룬 사람 표시(다섯 사람 단계, 가로 화면) */
    const heads = s('g', {}); if (L.kind === 'line' && !port) { front.append(heads); L.foes.forEach((id, n) => heads.append(s('g', { transform: `translate(${846 + n * 78} 566)` }, rect(-34, -40, 68, 80, C.white), s('g', { transform: 'translate(0 6) scale(.3)' }, person(id, 'smile', true)), s('g', { class: 'end' })))); }
    const done = (n, good) => heads.children[n]?.querySelector('.end').append(good ? s('g', { transform: 'translate(20 -34) scale(.7)' }, stickers[1].art()) : poly('-34,-32 -26,-40 0,-10 26,-40 34,-32 8,0 34,32 26,40 0,10 -26,40 -34,32 -8,0', C.red));

    const n = () => st.ok + st.bad;
    const won = () => ctx.win({ stars: stars(L, st.bad), say: L.asks ? `${times(n())} 가운데 ${times(st.ok)}을 팻말대로 해냈습니다.` : `${times(n())} 겨루어 ${times(st.ok)} 이겼습니다.` });
    const lost = () => { foe().mood('laugh'); ctx.lose({ say: { loop: '사장님이 낸 손을 처음부터 차례로 읽어 보세요.', line: '마지막에 낸 손 바로 다음에 무엇을 자주 냈는지 세어 보세요.', copy: '꼬마는 내가 낸 손을 보고 다음 손을 정합니다.', ask: '할아버지가 이긴 다음과 진 다음에 낸 손을 나누어 보세요.', count: '내 카드를 누르면 기계가 무엇을 셀지 먼저 볼 수 있습니다.' }[L.kind] }); };
    ctx.hint(() => {
      if (busy) return; const at = L.kind === 'copy' ? rows[1] : rows[0], q = at.seq; if (L.kind === 'line' || L.kind === 'copy' || (mineRow && q.length)) tally(at, q[q.length - 1]);
      return { loop: '걸린 카드를 처음부터 소리 내어 읽어 보세요.', line: '카드를 누르면 그 손 바로 다음에 낸 손이 모입니다.', copy: '내 카드를 누르면 그다음에 꼬마가 낸 손이 모입니다.', ask: '노란 테를 두른 카드가 이긴 손입니다. 할아버지는 이긴 다음에 무엇을 냈나요?', count: '기계는 내 다음 손을 이렇게 짐작하고, 그 손을 이기는 손을 냅니다.' }[L.kind];
    });
    if (L.asks) post(wish(L, st.ok)); if (bot) guessCard(null);
    mark2(); left(L.miss - st.bad); if (going) { crew.forEach((c, i) => L.kind === 'line' ? i < st.who && put(c.el, { y: H + 300 }) : c.pin.append(...range(st.ok).map(k => { const t = pinOf(k); return obj({ x: t.x, y: t.y, r: t.r }, t.art()); }))); crew.slice(st.who).forEach((c, n) => L.kind === 'line' && put(c.el, seat(n))); if (L.kind === 'line') { foeId = L.foes[st.who]; B.dress(armOf(foeId)); } }
    deal().then(() => { busy = false; });
    ctx.stage.__t = { L, st, pads, next: () => next(L, st), wish: () => wish(L, st.ok), get busy() { return busy; } };
  },
};
