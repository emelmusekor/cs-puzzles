// 딸기 축제: 저울이 넘치지 않게 담아 토끼보다 맛 점수를 높인다.
import { C, D, s, obj, poly, rect, circ, line, txt, sum, range, cnt, sfx } from '../js/core.js';
import { goods, rabbit, body, shape } from './straw.art.js';

// 물건은 [그림, 무게, 맛]. 토끼는 rule 대로 욕심껏 담는다.
export const levels = [
  { cap: [11], count: true, items: [['cake', 5, 1], ['berry', 2, 1], ['milk', 3, 1], ['tang', 3, 1], ['jam', 7, 1]], goal: '무게가 11을 넘지 않게, 되도록 여러 가지를 담으세요.', tip: '무거운 것 하나를 빼면 무엇을 더 담을 수 있을까요?' },
  { cap: [12], rule: 'taste', items: [['tart', 5, 9], ['jam', 7, 5], ['berry', 2, 6], ['ice', 7, 7], ['cake', 8, 10], ['milk', 5, 5]], goal: '토끼는 맛있는 것부터 담았습니다. 토끼보다 맛있게 담으세요.', tip: '토끼 접시에서 하나를 빼면 무엇을 담을 수 있을까요?' },
  { cap: [15], rule: 'light', items: [['berry', 2, 3], ['tang', 4, 7], ['milk', 5, 8], ['jam', 8, 8], ['cake', 6, 9], ['tart', 5, 9], ['ice', 7, 7]], goal: '이번 토끼는 가벼운 것부터 담았습니다. 더 맛있게 담으세요.', tip: '토끼 접시에는 무게가 얼마나 남아 있을까요?' },
  { cap: [17], rule: 'ratio', items: [['milk', 4, 6], ['jam', 8, 7], ['berry', 2, 3], ['juice', 4, 5], ['tang', 3, 6], ['cake', 7, 10], ['ice', 7, 5], ['mochi', 2, 6]], goal: '이번 토끼는 무게에 비해 맛있는 것부터 담았습니다. 더 맛있게 담으세요.', tip: '토끼 접시에서 두 가지를 빼면 무엇을 담을 수 있을까요?' },
  { cap: [9, 11], rule: 'ratio', items: [['ice', 7, 8], ['jam', 7, 7], ['tang', 3, 9], ['juice', 5, 5], ['milk', 5, 4], ['tart', 4, 6], ['berry', 4, 3], ['cake', 7, 10]], goal: '이번에는 접시가 둘입니다. 두 접시를 합쳐 토끼보다 맛있게 담으세요.', tip: '한 접시에 있는 것을 다른 접시로 옮기면 남은 무게를 모을 수 있습니다.' },
];

export function rabbitPlate(L) {
  const key = { taste: i => i[2], light: i => -i[1], ratio: i => i[2] / i[1] }[L.rule], w = L.cap.map(() => 0), at = L.items.map(() => -1);
  range(L.items.length).sort((a, b) => key(L.items[b]) - key(L.items[a]) || L.items[a][1] - L.items[b][1]).forEach(i => { const k = L.cap.findIndex((c, j) => w[j] + L.items[i][1] <= c); if (k >= 0) { w[k] += L.items[i][1]; at[i] = k; } });
  return { at, score: sum(L.items.map((it, i) => (at[i] < 0 ? 0 : it[2]))) };
}
export function best(L) {
  const K = L.cap.length + 1; let b = 0;
  for (let m = 0; m < K ** L.items.length; m++) { const w = L.cap.map(() => 0); let v = 0, x = m, ok = true; for (const it of L.items) { const k = x % K; x = (x / K) | 0; if (k) { w[k - 1] += it[1]; v += it[2]; if (w[k - 1] > L.cap[k - 1]) { ok = false; break; } } } if (ok && v > b) b = v; }
  return b;
}

export default {
  levels,
  mount(ctx, L) {
    ctx.goal(L.goal);
    const score = ctx.meter({ label: L.count ? '가짓수' : '맛', unit: '' }), tall = ctx.stage.clientHeight / ctx.stage.clientWidth;
    const { svg, port, H } = ctx.scene({ port: [600, Math.max(790, Math.min(960, 600 * tall))] }), n = L.items.length, two = L.cap.length > 1, top = best(L), foe = L.rule && rabbitPlate(L);

    // 축제 깃발과 진열대
    svg.append(...range(38).map(i => { const x = -540 + i * 60; return poly(`${x},2 ${x + 60},2 ${x + 30},36`, i % 3 ? (i % 3 === 1 ? C.white : C.red) : C.pink); }));
    const cols = n > 6 ? 4 : 3, rows = Math.ceil(n / cols), cw = (port ? 560 : 700) / cols, ch = port ? 178 + (H - 790) * 0.16 : 278, sx = port ? 20 : 40, y0 = port ? 92 : 134;
    const cell = i => ({ x: sx + (i % cols) * cw + cw / 2, y: y0 + Math.floor(i / cols) * ch }), low = y0 + (rows - 1) * ch + (port ? 122 : 154), ry = port ? low + 68 : 110;
    for (let r = 0; r < rows; r++) { const y = y0 + r * ch + (port ? 58 : 68); svg.append(rect(sx - 8, y, cols * cw + 16, 16, C.brn), rect(sx - 8, y + 16, cols * cw + 16, 8, D.brn)); }
    // 이름표는 진열대에 붙어 있어 접시로 옮긴 뒤에도 무게와 맛을 볼 수 있다. 빈 자리에는 물건 모양이 남는다.
    const k0 = port ? 0.92 : 1.16, tw = port ? 122 : 100, th = port ? 37 : 32, fs = port ? 33 : 27;
    L.items.forEach(([art, w, v], i) => svg.append(obj({ ...cell(i), k: k0 }, shape(art, C.water), rect(-tw / 2, 60, tw, th, C.white), txt(0, 60 + th * 0.82, `무게 ${w}`, { size: fs }), !L.count && [rect(-tw / 2, 60 + th, tw, th, C.red), txt(0, 60 + th * 1.82, `맛 ${v}`, { size: fs, color: C.white })])));

    // 저울과 접시
    const P = L.cap.map((cap, k) => {
      const cx = port ? (two ? 155 + k * 290 : 300) : two ? 860 + k * 210 : 965, cy = port ? H - 204 : 372, w = two ? (port ? 262 : 196) : 330;
      const needle = obj({ x: cx, y: cy + 128, r: -90 }, poly('-6,10 0,-62 6,10', C.red)), shown = txt(cx, cy + 176, `0/${cap}`, { size: 40, color: C.ink });
      const plate = obj({ x: cx, y: cy }, poly(`${-w / 2},0 ${w / 2},0 ${w / 2 - 34},30 ${-w / 2 + 34},30`, C.white), poly(`${-w / 2 + 34},30 ${w / 2 - 34},30 ${w / 2 - 52},40 ${-w / 2 + 52},40`, D.white));
      const base = s('g', {}, rect(cx - 12, cy + 36, 24, 24, D.ink), poly(`${cx - 86},${cy + 56} ${cx + 86},${cy + 56} ${cx + 100},${cy + 196} ${cx - 100},${cy + 196}`, C.yel), poly(`${cx + 62},${cy + 56} ${cx + 86},${cy + 56} ${cx + 100},${cy + 196} ${cx + 74},${cy + 196}`, D.yel), s('path', { d: `M${cx - 68} ${cy + 130}A68 68 0 0 1 ${cx + 68} ${cy + 130}z`, fill: C.white }), s('path', { d: `M${cx} ${cy + 130}L${cx + 48} ${cy + 82}A68 68 0 0 1 ${cx + 68} ${cy + 130}z`, fill: C.pink }), needle, circ(cx, cy + 128, 8, C.ink), shown);
      const up = port ? ry + 46 : foe && !two ? 204 : 40, hit = [cx - w / 2 - 6, up, w + 12, cy + 200 - up], zone = rect(...hit, 'transparent');
      svg.append(base, plate, zone);
      return { cap, cx, cy, up, w, plate, needle, shown, el: zone, hit, label: two ? `${k + 1}번 접시` : '접시', on: [], k };
    });
    const shelf = { el: rect(0, 0, 0, 0, 'none'), hit: [sx - 20, 0, cols * cw + 40, low + 10], shelf: true }; svg.prepend(shelf.el);

    // 토끼와 토끼 접시. 첫 단계에서는 구경만 한다.
    const face = obj({ x: port ? 74 : 1118, y: ry, k: port ? 0.66 : 0.86 }, rabbit());
    if (!port) svg.append(obj({ x: 1118, y: ry, k: 0.86 }, body(!!foe)), rect(1040, ry + 108, 156, 16, C.brn), rect(1040, ry + 124, 156, 8, D.brn));
    svg.append(face);
    if (foe) {
      const bx = port ? 130 : 800, bw = port ? 306 : 236, mine = L.items.filter((_, i) => foe.at[i] >= 0), g = Math.min(62, (bw - 64) / Math.max(1, mine.length - 1));
      svg.append(rect(bx, ry - 44, bw, 74, C.ink), ...mine.map(([art], j) => s('g', { transform: `translate(${bx + 32 + j * g} ${ry - 6}) scale(.5)` }, goods[art]())));
      const tx = port ? 510 : 918, ty = port ? ry + 5 : ry + 76;
      svg.append(rect(tx - 58, ty - 38, 116, 52, C.white), txt(tx, ty + 2, `맛 ${foe.score}`, { size: 36 }));
    }

    const items = L.items.map(([art, w, v], i) => {
      const home = { ...cell(i), k: k0 }, tag = rect(-62, 58, 124, 78, 'transparent');
      const it = { i, w, v, home, tag, el: obj({ ...home }, rect(-62, -62, 124, 120, 'transparent'), tag, goods[art]()), plate: null, label: `무게 ${w}` + (L.count ? '' : `, 맛 ${v}`) };
      svg.append(it.el); return it;
    });

    const weight = p => sum(p.on.map(i => i.w)), total = () => sum(P.flatMap(p => p.on.map(i => i.v)));
    function settle(ms = 240) {
      for (const p of P) {
        const m = p.on.length, row = m > 4 && !two ? 3 : two ? 2 : 4, kk = Math.min(0.8, (p.w - 30) / row / 88, (p.cy - p.up - 6) / Math.ceil(m / row) / 88);
        p.on.forEach((it, j) => { const r = Math.floor(j / row), inRow = Math.min(row, m - r * row); ctx.move(it.el, { x: p.cx + (j % row - (inRow - 1) / 2) * Math.min(84 * kk + 8, (p.w - 40) / inRow), y: p.cy - 40 * kk - r * 84 * kk, k: kk }, ms); });
        const t = weight(p); p.shown.textContent = `${t}/${p.cap}`; ctx.move(p.needle, { r: Math.max(-90, Math.min(88, -90 + (t / p.cap) * 135)) }, 420); ctx.move(p.plate, { y: p.cy + Math.min(14, t * 0.8) }, 200);
      }
      score(total()); done.disabled = !P.some(p => p.on.length); ctx.keep.at = items.map(it => (it.plate ? it.plate.k : -1));
    }
    const back = it => { if (it.plate) it.plate.on = it.plate.on.filter(x => x !== it); it.plate = null; it.tag.removeAttribute('display'); ctx.move(it.el, it.home, 280); };
    async function drop(it, q) {
      if (!q || q.shelf) { back(it); sfx.drop(); settle(); return; }
      if (it.plate !== q) { back(it); it.plate = q; q.on.push(it); }
      it.tag.setAttribute('display', 'none'); sfx.drop(); settle();
      if (weight(q) > q.cap) { await ctx.wait(330); sfx.no(); for (const d of [9, -9, 6, 0]) await ctx.move(q.plate, { x: q.cx + d }, 50); if (it.plate === q) { back(it); settle(); } }
    }
    const [done] = ctx.actions([{ label: '다 담았어요', main: true, on: judge }]);
    ctx.dnd(svg, { items, slots: [...P, shelf], can: (it, q) => (q.shelf ? !!it.plate : it.plate !== q), drop, tap: it => (it.plate ? shelf : two ? P.find(p => weight(p) + it.w <= p.cap) || P[0] : P[0]) });
    // 화면을 돌리거나 지고 나서 다시 하면 담아 둔 접시에서 잇는다
    (ctx.keep.at || []).forEach((k, i) => { if (k >= 0) { const it = items[i]; it.plate = P[k]; P[k].on.push(it); it.tag.setAttribute('display', 'none'); } });
    settle(0);

    async function judge() {
      const v = total(); if (L.count || v > foe.score) ctx.keep.at = null;
      if (L.count) return ctx.win({ stars: v >= top ? 3 : v === top - 1 ? 2 : 1, say: v >= top ? `${cnt(v, '가지')}를 담았습니다. 더 담을 방법은 없습니다.` : `${cnt(v, '가지')}를 담았습니다. 더 담을 수 있습니다.` });
      if (v > foe.score) { face.replaceChildren(rabbit('sad')); return ctx.win({ stars: v === top ? 3 : 2, say: v === top ? `맛 ${v}입니다. 이보다 맛있게 담을 수는 없습니다.` : `토끼를 이겼습니다. 맛 ${top}까지 담을 수 있습니다.` }); }
      for (const y of [-16, 0, -16, 0]) await ctx.move(face, { y: ry + y }, 110);
      ctx.lose({ say: v === foe.score ? '토끼와 비겼습니다.' : `토끼가 ${foe.score - v}만큼 더 맛있게 담았습니다.` });
    }
    ctx.hint(() => L.tip);
    ctx.stage.__t = { items, P, top, foe, total };
  },
};
