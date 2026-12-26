// 열매 고르기: 로봇은 맛을 모르고 크기와 색만 본다. 칸막이나 붓으로 단 열매 자리를 정해 준다.
import { C, D, s, obj, put, poly, rect, circ, line, range, cnt, sfx, tone, noise, press, ease } from '../js/core.js';
import { RAMP, fruit, disc, paper, basket, robot, truck, can, brush, grip, awning, cross } from './berry.art.js';

// 열매 하나는 세 글자: 크기 1~8, 색 1~6, 단맛 1 또는 쓴맛 0.
export const levels = [
  { start: { a: 1, b: 0, side: 'R' }, seen: '120 250 230 310 440 460 521 651 631 711 841', goal: '로봇은 크기만 봅니다. 단 열매만 분홍 바구니에 담기게 하세요.', tip: '찡그린 열매 가운데 가장 큰 것은 어느 것일까요?' },
  { two: true, start: { a: 6, b: 4, side: 'R' }, seen: '150 220 260 340 310 410 520 610 720 810 441 461 531 551 641 761 731 851', goal: '이번에는 색도 봅니다. 칸막이 두 개로 단 열매만 골라내세요.', tip: '단 열매만 모인 네모를 찾아 보세요.' },
  { two: true, flip: true, start: { a: 4, b: 3, side: 'R' }, seen: '850 820 760 640 610 510 420 310 220 110 541 561 431 451 341 261 231 151 731 360 130', next: '461 141 320 741 551 810 660 251', goal: '별난 열매가 섞여 모두 맞힐 수는 없습니다. 가장 적게 틀리도록 나누세요.', tip: '가로 칸막이는 세로 칸막이 너머로도 옮길 수 있습니다.' },
  {
    two: true, start: { a: 7, b: 5, side: 'R' }, need: [23, 21, 19], goal: '새 열매가 트럭으로 세 번 옵니다. 24개 가운데 19개 이상 맞히세요.', again: '돌아온 열매를 보고 칸막이를 고치세요. 24개 가운데 19개 이상 맞혀야 합니다.', tip: '단 열매와 쓴 열매 사이가 넓을 때는 어디에 놓는 것이 안전할까요?',
    sets: [
      ['610 260 120 230 761 841 751 861', '430 450 651 330 360 551 661 561', '140 350 250 520 831 731 851 641', '340 820 710 320 631 531 741 541'],
      ['820 461 410 860 760 161 750 361', '420 230 120 830 330 561 241 351', '130 320 650 630 220 541 341 551', '710 850 740 310 730 151 441 261'],
      ['320 661 310 110 761 561 210 220', '410 130 751 551 140 160 451 530', '610 851 250 820 510 651 830 741', '810 430 720 260 340 861 841 541'],
    ],
  },
  {
    brush: true, need: [22, 20, 19], goal: '단 열매 자리를 붓으로 칠하세요. 새 열매를 19개 이상 맞혀야 합니다.', tip: '혼자 떨어져 있는 별난 열매까지 칠하면 새 열매에서는 어떻게 될까요?',
    sets: [
      ['351 840 650 361 510 230 520 311 551 751 561 121 110 420 741 331 430 761 721 220 710 821 810 631 340', '250 841 140 120 651 161 451 210 320 240 831 541 661 841 230 410 461 440 330 731 751 761 310 130'],
      ['811 241 441 560 730 850 710 831 331 511 131 651 260 141 151 720 210 520 221 630 361 251 420 610 461', '410 310 860 530 430 221 810 231 510 341 661 261 541 121 451 840 820 241 830 561 761 141 620 510'],
      ['350 510 741 140 711 820 251 720 461 540 651 610 261 660 130 850 241 121 210 431 230 451 620 441 631', '830 331 641 120 150 320 750 810 351 710 541 461 861 531 551 410 610 161 110 361 840 661 210 351'],
    ],
  },
];

/* ── 셈 ── */
export const parse = t => t.split(' ').map(w => ({ x: +w[0], y: +w[1], s: +w[2] }));
// 이 자리의 열매를 단 바구니로 보내는가. R 은 칸막이 규칙이거나 칠한 칸의 모음이다.
export const sweet = (R, x, y) => +(R instanceof Set ? R.has(x * 10 + y) : (R.side === 'R' ? x > R.a : x <= R.a) && y > R.b);
export const misses = (R, list) => list.filter(f => sweet(R, f.x, f.y) !== f.s).length;
export const rules = two => (two ? ['L', 'R'] : ['R']).flatMap(side => range(7).flatMap(a => range(two ? 5 : 1).map(b => ({ a: a + 1, b: two ? b + 1 : 0, side }))));
export const best = L => Math.min(...rules(L.two).map(R => misses(R, parse(L.seen))));

/* ── 자리 ── */
const PLACE = {
  port: { x: 62, y: 62, cw: 60, ch: 58, r: n => 12.4 + 1.55 * n, rim: 7, gh: 52, bk: [[118, 744], [482, 744]], bw: 188, bh: 112, bot: [300, 752, 0.76, 42], k: 0.86, ground: 936, wall: [14, 586], truck: [170, 952, 0.86], grip: [[74, 66], 30, 28], cans: [[214, 528], [386, 528]] },
  land: { x: 104, y: 66, cw: 76, ch: 61, r: n => 15.6 + 1.85 * n, rim: 8, gh: 60, bk: [[884, 408], [1094, 408]], bw: 180, bh: 114, bot: [989, 302, 0.92, 141], k: 0.8, ground: 616, wall: [786, 1192], truck: [262, 624, 1], grip: [[64, 60], 78, 40], cans: [[330, 556], [486, 556]] },
};
const G9 = 2600; // 떨어지는 빠르기

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), G = PLACE[port ? 'port' : 'land'], keep = ctx.keep;
    const n = (keep.n ??= 0), sets = L.sets?.[n % L.sets.length].map(parse);
    const st = (keep.st ??= { round: 0, hit: 0, R: L.brush ? new Set() : { ...L.start } }), R = st.R;
    const X = x => G.x + (x - 0.5) * G.cw, Y = y => G.y + (6.5 - y) * G.ch, x1 = G.x + 8 * G.cw, y1 = G.y + 6 * G.ch;
    const ask = () => ctx.goal(st.round ? L.again : L.goal); ask();
    const left = L.need && !L.brush ? ctx.pips({ n: 3, icon: 'truck', label: '남은 트럭' }) : null;
    const old = L.brush && ctx.meter({ label: '아는 열매' }), score = L.need && ctx.meter({ label: L.brush ? '새 열매' : '맞힌 열매' });
    const known = () => old?.(25 - misses(R, sets[0]), 25);
    left?.(3 - st.round); score?.(st.hit, 24); known();
    let busy = false, settle = () => {}, beckon = () => {};

    /* 뒤쪽: 언덕, 차양, 진열대 */
    const base = port ? 781 : 541, put1 = (...e) => svg.append(...e.flat(9).filter(Boolean));
    put1(poly(`-900,${base - 30} -420,${base - 58} 0,${base - 22} 420,${base - 50} 860,${base - 18} 1240,${base - 62} 1900,${base - 24} 1900,${H + 500} -900,${H + 500}`, C.lime));
    if (!port) put1([[14, 0], [x1 + 28, 1]].map(([x, k]) => [rect(x, 20, 24, G.ground - 20, C.brn), rect(x + 16, 20, 8, G.ground - 20, D.brn)]), rect(38, y1 + 118, x1 - 10, 14, C.brn), rect(38, y1 + 128, x1 - 10, 6, D.brn));
    put1(rect(G.x - 50, G.y - 14, 8 * G.cw + 64, 6 * G.ch + 14 + G.gh, C.brn), rect(G.x - 50, y1 + G.gh - 8, 8 * G.cw + 64, 8, D.brn), port ? awning(0, 600, 44, 10) : awning(-8, x1 + 74, 50, 11));
    // 크기 재는 구멍과 색 견본
    put1(range(8).map(i => circ(X(i + 1), y1 + (G.gh - 8) / 2, 5 + i * 2.5, D.brn)), !L.two && !L.brush ? null : [rect(G.x - 48, G.y, 42, 6 * G.ch, C.grey), range(6).map(i => rect(G.x - 44, Y(i + 1) - G.ch / 2 + 4, 34, G.ch - 8, C[RAMP[i]]))]);

    /* 로봇과 바구니 */
    const bot = robot(G.bot[3], L.two || L.brush), rk = G.bot[2], me = obj({ x: G.bot[0], y: G.bot[1], k: rk }, bot.g);
    put1(me);
    const B = G.bk.map(([x, y], q) => {
      const b = basket(G.bw, G.bh, q), pile = s('g', {});
      const hand = (d) => { const hx = x + d * (G.bw / 2 + 2); return s('g', {}, line(`M${G.bot[0] + (q ? 1 : -1) * 78 * rk} ${G.bot[1] - 20 * rk}L${hx} ${y - 46}L${hx} ${y - 6}`, C.grey, 15), poly(`${hx - 15},${y - 14} ${hx + 15},${y - 14} ${hx + 11},${y + 20} ${hx - 11},${y + 20}`, C.org)); };
      svg.append(s('g', { transform: `translate(${x} ${y})` }, b.back), pile, s('g', { transform: `translate(${x} ${y})` }, b.front), hand(q ? 1 : -1));
      return { x, y, pile, w: G.bw / 2 - 4, h: 50 };
    });

    /* 진열대 바닥 */
    const field = s('g', {}), mats = s('g', { 'pointer-events': 'none' }), bed = s('g', { 'pointer-events': 'none' }), wood = s('g', {}), tags = s('g', { 'pointer-events': 'none' }), air = s('g', { 'pointer-events': 'none' });
    svg.append(field, mats, bed, wood, tags, air);
    const dots = s('g', { 'pointer-events': 'none' }, range(7).flatMap(i => range(5).map(j => rect(G.x + (i + 1) * G.cw - 2, G.y + (j + 1) * G.ch - 2, 4, 4, C.white))));

    /* 열매 */
    const mat = (f, taste) => { f.mat?.remove(); mats.append((f.mat = obj({ x: X(f.x), y: Y(f.y) }, paper(f.r + G.rim, taste)))); };
    const grow = (f, known) => { f.r = G.r(f.x); f.body = s('g', {}, fruit(f.r, f.y, known ? f.s : null)); f.el = obj({ x: X(f.x), y: Y(f.y) }, f.body); f.el.f = f; if (known) mat(f, f.s); return f; };
    const show = f => { bed.append(f.el); [...bed.children].sort((p, q) => q.f.y - p.f.y || p.f.x - q.f.x).forEach(e => bed.append(e)); };
    const seen = (sets ? sets.slice(0, L.brush ? 1 : st.round + 1).flat() : parse(L.seen)).map(f => grow(f, true)); seen.forEach(show);
    const hop = f => !f.m && ctx.tween(200, k => put(f.el, { k: 1 + 0.16 * Math.sin(Math.PI * k) }), ease.line);

    /* 움직임: 던진 열매는 떨어지고, 바구니 안에서 서로 밀치고, 잘못 담기면 튀어 나온다 */
    const live = []; let pend = 0, right = 0, eyeing = null;
    function launch(f) {
      const q = (f.q = sweet(R, f.x, f.y)), b = B[q], p = f.el.p, T = 0.5 + Math.hypot(b.x - p.x, b.y - p.y) / 2400, tx = b.x + (((f.x * 37 + f.y * 53) % 9) / 8 - 0.5) * b.w;
      air.append(f.el); f.mat?.remove(); bot.show(Math.min(34, f.r * 1.25), f.y);
      f.m = { x: p.x, y: p.y, r: f.r * G.k, vx: (tx - p.x) / T, vy: (b.y - p.y) / T - (G9 * T) / 2, a: 0, va: (tx - p.x) * 0.7, t: 0, T, at: 'air' };
      live.push(f); eyeing = f; tone({ f: 360 + f.x * 45, to: 620 + f.x * 45, t: 0.08, g: 0.07 });
    }
    function land(f) {
      const m = f.m, ok = f.q === f.s; m.at = 'in'; m.r = f.r * G.k; m.vx *= 0.35; m.vy *= 0.4; B[f.q].pile.append(f.el); f.body.replaceChildren(fruit(f.r, f.y, f.s));
      if (ok) { right++; tone({ f: 392 * 2 ** ([0, 2, 4, 7, 9][right % 5] / 12 + Math.floor(right / 5) / 2), t: 0.12, g: 0.12 }); score && !f.old && score(st.hit + right, 24); f.old && old(right, 25); ctx.wait(200).then(() => pend--); }
      else ctx.wait(340).then(() => { m.at = 'out'; air.append(f.el); m.vy = -900 - ((f.x * 41) % 160); m.vx = ((f.x * 7 + f.y * 3) % 2 ? 1 : -1) * (70 + ((f.y * 61) % 170)); m.va = m.vx * 2; tone({ f: 210, to: 90, t: 0.16, type: 'square', g: 0.09 }); noise({ t: 0.06, g: 0.12, f: 700 }); });
    }
    function tick(h) {
      for (const { m } of live) { m.t += h; m.vy += G9 * h; m.px = m.x; m.py = m.y; m.x += m.vx * h; m.y += m.vy * h; m.a += m.va * h; }
      for (const f of live) if (f.m.at === 'air' && f.m.vy > 0 && f.m.y > B[f.q].y - f.m.r) land(f);
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
          const a = live[i], b = live[j], p = a.m, q = b.m; if (p.at !== q.at || p.at === 'air' || (p.at === 'in' && a.q !== b.q)) continue;
          const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.1, o = p.r + q.r - d; if (o > 0) { const u = (dx / d) * o * 0.5, v = (dy / d) * o * 0.5; p.x -= u; p.y -= v; q.x += u; q.y += v; }
        }
        for (const f of live) { const m = f.m; if (m.at === 'in') { const b = B[f.q], w = b.w - m.r - Math.max(0, m.y - b.y) * 0.16; m.x = Math.max(b.x - w, Math.min(b.x + w, m.x)); m.y = Math.min(b.y + b.h - m.r, m.y); } else if (m.at === 'out') m.x = Math.max(G.wall[0] + m.r, Math.min(G.wall[1] - m.r, m.x)); }
      }
      for (const f of live) {
        const m = f.m; if (m.at === 'air') continue;
        if (m.at === 'out' && m.y > G.ground - m.r) { m.y = G.ground - m.r; if (!m.down) { m.down = true; ctx.wait(420).then(() => pend--); } const v = m.vy; m.vx = ((m.x - m.px) / h) * 0.985; m.vy = v > 160 ? -v * 0.42 : 0; m.va = (m.vx / m.r) * 57; }
        else if (m.at === 'out') m.vx = (m.x - m.px) / h;
        else { m.vx = ((m.x - m.px) / h) * 0.97; m.vy = Math.min(900, ((m.y - m.py) / h) * 0.97); m.va = (m.vx / m.r) * 57; }
        m.a = ((((m.a + 180) % 360) + 360) % 360) - 180; m.a *= 1 - 3.2 * h;
      }
    }
    ctx.loop(dt => {
      if (!live.length) return; const c = Math.max(1, Math.round(dt / 5.5)); for (let i = 0; i < c; i++) tick(dt / c / 1000);
      for (const f of live) { const m = f.m; put(f.el, { x: m.x, y: m.y, r: m.a, k: m.at === 'air' ? 1 + (G.k - 1) * Math.min(1, m.t / m.T) : G.k }); }
      if (eyeing?.m) bot.look((eyeing.m.x - G.bot[0]) / rk, (eyeing.m.y - G.bot[1]) / rk);
    });
    const rest = async () => { do await ctx.wait(90); while (pend > 0); await ctx.wait(240); };
    async function pour(list, gap) { for (const f of list) { pend++; launch(f); await ctx.wait(gap); } await rest(); }
    async function sweep() { const l = live.splice(0); await ctx.tween(240, k => l.forEach(f => put(f.el, { k: G.k * (1 - k) }))); l.forEach(f => f.el.remove()); }

    // 트럭이 새 열매를 싣고 온다. 열매는 제 자리(크기, 색)에 한 번 앉았다가 규칙대로 날아간다.
    async function deliver(list, gap) {
      const [tx, ty, tk] = G.truck, heap = list.map((f, i) => s('g', { transform: `translate(${-134 + (i % 8) * 21 + (Math.floor(i / 8) % 2) * 9} ${-82 - Math.floor(i / 8) * 17})` }, disc(6 + f.x, f.y)));
      const car = obj({ x: -330, y: ty, k: tk }, heap.slice().reverse(), truck()); air.append(car); noise({ t: 0.4, g: 0.06, f: 300 });
      await ctx.move(car, { x: tx }, 620); tone({ f: 330, t: 0.08, type: 'square', g: 0.05 }); tone({ f: 392, t: 0.1, type: 'square', g: 0.05, at: 0.1 }); await ctx.wait(160);
      for (const [i, f] of list.entries()) { pend++; heap[i].remove(); jump(f, tx - 60 * tk + ((i * 29) % 70), ty - 90 * tk); await ctx.wait(gap); }
      const off = ctx.move(car, { x: -330 }, 700, ease.in); await rest(); await off; car.remove();
    }
    async function jump(f, x0, y0) {
      grow(f, false); air.append(f.el); const x = X(f.x), y = Y(f.y); put(f.el, { x: x0, y: y0, k: 0.6 }); sfx.pick();
      await ctx.tween(360, k => put(f.el, { x: x0 + (x - x0) * k, y: y0 + (y - y0) * k - 260 * k * (1 - k), k: 0.6 + 0.4 * k }), ease.line);
      mat(f, null); bed.append(f.el); await ctx.wait(190); launch(f);
    }
    // 잘못 담긴 열매에는 표가 붙는다. 분홍 칸에 앉은 쓴 열매와 파란 칸에 앉은 단 열매가 그대로 보인다.
    async function home(f, i) {
      const p = { ...f.el.p }; live.splice(live.indexOf(f), 1); f.m = null; air.append(f.el); await ctx.wait(i * 45);
      await ctx.tween(420, k => put(f.el, { x: p.x + (X(f.x) - p.x) * k, y: p.y + (Y(f.y) - p.y) * k - 200 * k * (1 - k), r: p.r * (1 - k), k: p.k + (1 - p.k) * k }), ease.line);
      mat(f, f.s); show(f); sfx.tap(); hop(f); if (f.q === f.s) return;
      const x = obj({ x: X(f.x) + f.r * 0.84, y: Y(f.y) + f.r * 0.78, k: 0.1 }, cross()); tags.append(x); ctx.move(x, { k: port ? 0.56 : 0.46 }, 180, ease.back);
    }
    const recall = () => Promise.all(live.filter(f => f.q !== f.s).map(home));

    L.brush ? painting() : planks();
    const [go] = ctx.actions([{ label: L.need && !L.brush ? '트럭 부르기' : '담아 보기', main: true, on: run }]);
    go.disabled = L.brush && !R.size;
    ctx.hint(() => L.tip);

    async function run() {
      if (busy) return; busy = true; go.disabled = true; right = 0; settle(); tags.replaceChildren(); bot.mood();
      if (L.brush) return testPaint();
      if (L.need) return testTruck();
      await pour(seen.slice().sort((p, q) => p.x - q.x || q.y - p.y), seen.length > 14 ? 80 : 110);
      const m = misses(R, seen), top = best(L), d = m - top; bot.count(`${seen.length - m}/${seen.length}`); await recall();
      if (d > 2) { bot.mood('sad'); return ctx.lose({ say: `${cnt(m, '개')}가 잘못 담겼습니다.` }); }
      bot.mood('glad');
      if (d) return done(3 - d, `${cnt(m, '개')}가 잘못 담겼습니다. 더 줄일 수 있습니다.`);
      if (!L.next) return done(3, `${cnt(seen.length, '개')}를 모두 맞게 담았습니다.`);
      right = 0; const list = parse(L.next); await ctx.wait(300); await deliver(list, 130); bot.count(`${right}/${list.length}`); await recall();
      done(3, `${cnt(m, '개')}만 틀렸습니다. 새로 온 열매도 ${cnt(list.length, '개')} 가운데 ${cnt(list.length - misses(R, list), '개')}를 맞혔습니다.`);
    }
    // 별을 덜 받았으면 놓은 자리를 그대로 두고 이어서 고친다.
    function done(stars, say) { if (stars > 2) keep.st = null; ctx.win({ stars, say }); }
    const grade = v => { keep.st = null; keep.n = n + 1; const k = L.need.findIndex(x => v >= x); bot.mood(k < 0 ? 'sad' : 'glad'); return k < 0 ? 0 : 3 - k; };

    async function testTruck() {
      const r = st.round + 1, list = sets[r]; left(3 - r); if (r === 3) ctx.goal(L.goal); await deliver(list, 150); st.round = r; st.hit += right; bot.count(`${right}/8`); if (r < 3) bot.mood(right > 6 ? 'glad' : right < 5 ? 'sad' : '');
      await Promise.all(list.map(home)); seen.push(...list);
      if (r < 3) { ask(); busy = false; go.disabled = false; return beckon(); }
      bot.count(`${st.hit}/24`); const g = grade(st.hit), say = st.hit === 24 ? '24개를 모두 맞혔습니다.' : `24개 가운데 ${st.hit}개${g ? '를' : '만'} 맞혔습니다.`; g ? ctx.win({ stars: g, say }) : ctx.lose({ say });
    }
    async function testPaint() {
      old(0, 25); seen.forEach(f => (f.old = true)); await pour(seen.slice().sort((p, q) => p.x - q.x || q.y - p.y), 55); const a = right; await sweep(); right = 0;
      await deliver(sets[1], 120); bot.count(`${right}/24`); await recall(); const g = grade(right);
      if (g) ctx.win({ stars: g, say: `새 열매 24개 가운데 ${right}개를 맞혔습니다.` });
      else ctx.lose({ say: a - right > 3 ? `아는 열매는 25개 가운데 ${a}개를 맞혔지만, 새 열매는 24개 가운데 ${right}개만 맞혔습니다.` : `새 열매는 24개 가운데 ${right}개만 맞혔습니다.` });
    }

    /* ── 칸막이 ── */
    function planks() {
      const zone = [rect(0, 0, 0, 0, C.water), rect(0, 0, 0, 0, C.pink), rect(0, 0, 0, 0, C.water)], [gs, gx, gr] = G.grip;
      const v = s('g', {}, rect(-7, G.y - 10, 14, y1 - G.y + G.gh + 18, C.yel), rect(3, G.y - 10, 4, y1 - G.y + G.gh + 18, D.yel)), hb = [rect(0, 0, 0, 0, C.yel), rect(0, 0, 0, 0, D.yel)], hz = s('g', {}, hb);
      const gv = obj({ x: 0, y: y1 + G.gh + gs[1] / 2 + 10 }, rect(-46, -46, 92, 92, 'transparent'), grip(gs[0], gs[1], 'h')), gh = L.two && obj({}, rect(-46, -46, 92, 92, 'transparent'), grip(gs[0], gs[1], L.flip || L.need ? 'x' : 'v'));
      const pad = rect(G.x - 104, G.y - 14, 8 * G.cw + 170, 6 * G.ch + G.gh + 100, 'transparent'); pad.classList.add('grab'); field.append(zone[0], zone[1], zone[2], dots, pad); wood.append(...[hz, v, gh, gv].filter(Boolean));
      let lx = G.x + R.a * G.cw, ly = L.two ? y1 - R.b * G.ch : y1, sw = 1, vis = R.side, act = 0;
      const draw = () => {
        const rt = vis === 'R', a = rt ? lx : G.x, b = rt ? x1 : lx, box = (e, x, y, w, h) => { e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', Math.max(0, w)); e.setAttribute('height', Math.max(0, h)); };
        box(zone[0], rt ? G.x : lx, G.y, rt ? lx - G.x : x1 - lx, y1 - G.y); box(zone[1], a, G.y, b - a, ly - G.y); box(zone[2], a, ly, b - a, y1 - ly);
        v.setAttribute('transform', `translate(${lx} 0)`); put(gv, { x: lx });
        if (gh) { const e = rt ? x1 + 14 : G.x - 50, g0 = rt ? x1 + gr : G.x - gx, s0 = lx + (e - lx) * sw; box(hb[0], Math.min(lx, s0), ly - 7, Math.abs(s0 - lx), 14); box(hb[1], Math.min(lx, s0), ly + 3, Math.abs(s0 - lx), 4); put(gh, { x: lx + (g0 - lx) * sw, y: ly }); }
      };
      const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
      const setA = a => { a = clamp(a, 1, 7); if (a === R.a) return; seen.forEach(f => (f.x > Math.min(a, R.a) && f.x <= Math.max(a, R.a)) && hop(f)); R.a = a; tone({ f: 260 + a * 34, t: 0.05, type: 'square', g: 0.06 }); };
      const setB = b => { b = clamp(b, 1, 5); if (b === R.b) return; seen.forEach(f => (f.y > Math.min(b, R.b) && f.y <= Math.max(b, R.b) && (R.side === 'R' ? f.x > R.a : f.x <= R.a)) && hop(f)); R.b = b; tone({ f: 320 + b * 40, t: 0.05, type: 'square', g: 0.06 }); };
      const setSide = q => { if (q === R.side) return; R.side = vis = q; sfx.slide(); seen.forEach(hop); ctx.tween(170, k => { sw = k; draw(); }); };
      const spot = () => [G.x + R.a * G.cw, L.two ? y1 - R.b * G.ch : y1], tell = () => { gv.setAttribute('aria-valuenow', R.a); if (gh) { gh.setAttribute('aria-valuenow', R.b); gh.setAttribute('aria-valuetext', `${R.b}, ${R.side === 'R' ? '오른쪽' : '왼쪽'}`); } };
      const snap = () => { const id = ++act, x0 = lx, y0 = ly, [tx, ty] = spot(); tell(); ctx.tween(110, k => { if (id !== act) return; lx = x0 + (tx - x0) * k; ly = y0 + (ty - y0) * k; draw(); }); };
      settle = () => { act++; vis = R.side; sw = 1; [lx, ly] = spot(); draw(); };
      // 손을 부르는 움직임: 칸막이가 제자리에서 흔들린다. 셋째 단계에서는 가로 칸막이가 반대쪽까지 갔다 온다.
      const wag = () => { const id = ++act, [x0, y0] = spot(); ctx.tween(900, k => { if (id !== act) return; const q = Math.sin(k * Math.PI * 4) * 12 * (1 - k); lx = x0 + q; if (gh) ly = y0 - q; draw(); }, ease.line); };
      const tour = async () => {
        const id = ++act, go = (a, b) => ctx.tween(300, k => { if (id === act) { sw = a + (b - a) * k; draw(); } }, ease.inout);
        for (const q of [R.side === 'R' ? 'L' : 'R', R.side]) { await go(1, 0); if (id !== act) return; vis = q; await go(0, 1); await ctx.wait(q === R.side ? 0 : 600); if (id !== act) return; }
      };
      beckon = wag;
      const P = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      let d = null;
      const grab = which => e => {
        if (busy || ctx.over || d || e.button) return; e.preventDefault(); settle(); tags.replaceChildren(); const p = P(e);
        const w = which || (!L.two ? 'v' : (() => { const on = R.side === 'R' ? p.x > lx : p.x < lx, dv = Math.abs(p.x - lx), dh = on ? Math.abs(p.y - ly) : 999; return p.y > y1 ? 'v' : dv <= dh ? 'v' : 'h'; })());
        d = { w, dx: lx - p.x, dy: ly - p.y, id: e.pointerId }; sfx.pick(); (w === 'v' ? gv : gh).focus({ preventScroll: true });
      };
      pad.addEventListener('pointerdown', grab()); [[v, 'v'], [gv, 'v'], [hz, 'h'], [gh, 'h']].forEach(([e, w]) => { if (e) { e.classList.add('grab'); e.addEventListener('pointerdown', grab(w)); } });
      ctx.on(window, 'pointermove', e => {
        if (!d || e.pointerId !== d.id) return; const p = P(e);
        if (d.w === 'v') { const f = clamp((p.x + d.dx - G.x) / G.cw, 0.6, 7.4); setA(Math.round(f)); lx = G.x + (R.a + (f - R.a) * 0.55) * G.cw; }
        else { const f = clamp((y1 - p.y - d.dy) / G.ch, 0.6, 5.4); setB(Math.round(f)); ly = y1 - (R.b + (f - R.b) * 0.55) * G.ch; if (Math.abs(p.x - lx) > 26) setSide(p.x > lx ? 'R' : 'L'); }
        draw();
      });
      const up = e => { if (d && e.pointerId === d.id) { d = null; snap(); sfx.drop(); } }; ctx.on(window, 'pointerup', up); ctx.on(window, 'pointercancel', up);
      const key = (e, label, fn) => { e.setAttribute('role', 'slider'); e.setAttribute('tabindex', 0); e.setAttribute('aria-label', label); e.setAttribute('aria-valuemin', 1); e.setAttribute('aria-valuemax', e === gv ? 7 : 5); e.addEventListener('keydown', ev => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!k || busy) return; ev.preventDefault(); settle(); tags.replaceChildren(); fn(k); snap(); }); };
      key(gv, '크기 칸막이', ([x]) => setA(R.a + x)); gh && key(gh, '색 칸막이', ([x, y]) => (x ? setSide(x > 0 ? 'R' : 'L') : setB(R.b + y)));
      if (!keep.hi) { keep.hi = 1; const id = act; ctx.wait(700).then(() => id === act && !busy && (L.flip ? tour() : wag())); }
      draw(); tell(); ctx.stage.__plank = { get v() { return [gv.p.x, gv.p.y]; }, get h() { return [gh.p.x, gh.p.y]; }, at: (a, b, side) => [[G.x + a * G.cw, gv.p.y], [side === 'R' ? x1 + gr : G.x - gx, y1 - b * G.ch]] };
    }

    /* ── 붓 ── */
    function painting() {
      const cell = new Map(), edge = line('', D.brn, 9, { 'pointer-events': 'none' }), pad = rect(G.x, G.y, 8 * G.cw, 6 * G.ch, 'transparent', { tabindex: 0, role: 'application', 'aria-label': '칠하는 판' }); let tint = 1, on = null, cur = [1, 6];
      for (const x of range(8)) for (const y of range(6)) { const k = (x + 1) * 10 + y + 1, v = +R.has(k), base = rect(G.x + x * G.cw, G.y + (5 - y) * G.ch, G.cw + 0.5, G.ch + 0.5, v ? C.pink : C.water), dab = obj({ x: X(x + 1), y: Y(y + 1), k: 0 }, poly('-30,-18 -8,-28 20,-24 34,-4 26,20 2,28 -26,22 -36,2', C.pink)); cell.set(k, { v, base, dab }); field.append(base, dab); }
      field.append(dots, pad); wood.append(edge); pad.style.touchAction = 'none'; pad.style.cursor = 'crosshair';
      const outline = () => { let d = ''; const v = (x, y) => (x > 0 && x < 9 && y > 0 && y < 7 ? cell.get(x * 10 + y).v : null); for (const x of range(8)) for (const y of range(6)) { const a = v(x + 1, y + 1), r = v(x + 2, y + 1), u = v(x + 1, y + 2), px = G.x + (x + 1) * G.cw, py = y1 - (y + 1) * G.ch; if (r != null && r !== a) d += `M${px} ${py}V${py + G.ch}`; if (u != null && u !== a) d += `M${px} ${py}H${px - G.cw}`; } edge.setAttribute('d', d || 'M0 0'); edge.setAttribute('opacity', d ? 1 : 0); };
      const set = (x, y) => { const c = cell.get(x * 10 + y); if (!c || c.v === tint) return; c.v = tint; tint ? R.add(x * 10 + y) : R.delete(x * 10 + y); outline(); known(); go.disabled = !R.size; tone({ f: 200 + x * 22 + y * 30, to: 140, t: 0.07, g: 0.12 }); noise({ t: 0.05, g: 0.07, f: 1500 }); const col = tint ? C.pink : C.water; c.dab.firstChild.setAttribute('fill', col); ctx.move(put(c.dab, { k: 0.3 }), { k: G.cw / 62 }, 130).then(() => { c.base.setAttribute('fill', c.v ? C.pink : C.water); put(c.dab, { k: 0 }); }); seen.forEach(f => f.x === x && f.y === y && hop(f)); };
      const pots = G.cans.map(([x, y], q) => { const e = obj({ x, y, k: 1 }, rect(-58, -60, 116, 116, 'transparent'), can(q)); press(e, () => choose(q), q ? '단 열매 색' : '쓴 열매 색'); wood.append(e); return e; });
      const stick = obj({ x: 0, y: 0 }); air.append(stick);
      // 쉬는 붓은 비스듬히 눕혀 열매를 가리지 않게 한다.
      const home = () => ctx.move(stick, { x: G.cans[tint][0] + 6, y: G.cans[tint][1] - 26, r: 40 }, 220);
      function choose(q) { if (busy) return; tint = q; sfx.pick(); stick.replaceChildren(brush(q)); pots.forEach((e, i) => { ctx.move(e, { y: G.cans[i][1] - (i === q ? 10 : 0) }, 140); e.setAttribute('aria-pressed', i === q); }); home(); }
      const P = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), to = p => set(Math.floor((p.x - G.x) / G.cw) + 1, 6 - Math.floor((p.y - G.y) / G.ch));
      const lead = p => { stick.run = (stick.run || 0) + 1; put(stick, { x: p.x, y: p.y, r: 0 }); };
      pad.addEventListener('pointerdown', e => { if (busy || ctx.over || e.button) return; e.preventDefault(); pad.focus({ preventScroll: true }); on = { id: e.pointerId, p: P(e) }; lead(on.p); to(on.p); });
      ctx.on(window, 'pointermove', e => { if (busy) return; const p = P(e); if (on && e.pointerId === on.id) { const m = Math.ceil(Math.hypot(p.x - on.p.x, p.y - on.p.y) / 14); for (let i = 1; i <= m; i++) to({ x: on.p.x + ((p.x - on.p.x) * i) / m, y: on.p.y + ((p.y - on.p.y) * i) / m }); on.p = p; lead(p); } else if (!on && e.pointerType === 'mouse' && p.x > G.x && p.x < x1 && p.y > G.y && p.y < y1) lead(p); });
      const up = e => { if (on && e.pointerId === on.id) { on = null; home(); } }; ctx.on(window, 'pointerup', up); ctx.on(window, 'pointercancel', up); pad.addEventListener('pointerleave', () => !on && !busy && home());
      pad.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (busy) return; if (k) { e.preventDefault(); cur = [Math.max(1, Math.min(8, cur[0] + k[0])), Math.max(1, Math.min(6, cur[1] + k[1]))]; lead({ x: X(cur[0]), y: Y(cur[1]) }); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(...cur); } });
      outline(); stick.append(brush(1)); put(pots[1], { y: G.cans[1][1] - 10 }); put(stick, { x: G.cans[1][0] + 6, y: G.cans[1][1] - 26, r: 40 }); ctx.stage.__paint = { at: (x, y) => [X(x), Y(y)], cans: G.cans, stick };
    }
    ctx.stage.__t = { G, R, st, seen, sets, live, get busy() { return busy; }, get plank() { return ctx.stage.__plank; }, get paint() { return ctx.stage.__paint; } };
  },
};
