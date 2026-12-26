// 고양이 숨바꼭질: 열 때마다 어느 쪽에서 우는지 듣는다.
// 고양이는 운으로 잡히지 않도록 늘 남은 칸이 많은 쪽에 있는 것으로 대답한다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, press, tone, range, sfx, ease, times } from '../js/core.js';
import { catPeek } from '../js/art.js';

const levels = [
  { kind: 'chest', n: 7, best: 3, max: 4, dim: true, goal: '고양이가 어느 서랍에 있을까요? 네 번 안에 찾으세요.' },
  { kind: 'locker', n: 12, best: 4, max: 5, goal: '이번에는 사물함 열두 칸입니다. 다섯 번 안에 찾으세요.' },
  { kind: 'grid', cols: 7, rows: 7, best: 3, max: 4, goal: '마흔아홉 칸인데 네 번만 열 수 있습니다. 울음소리의 방향을 잘 보세요.' },
  // 번호 사이가 고르지 않다. 번호의 가운데를 고르면 몇 칸 줄지 않고, 칸 수의 가운데를 골라야 한다.
  { kind: 'mail', n: 30, best: 5, max: 6, dim: true, nums: [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16, 18, 20, 21, 24, 25, 27, 30, 32, 36, 40, 45, 52, 60, 80, 120, 250, 500, 900], goal: '우편함 번호는 작은 것부터 차례대로입니다. 여섯 번 안에 찾으세요.' },
  { kind: 'chest', n: 7, best: 6, max: 8, dim: true, moving: true, goal: '고양이가 울 때마다 바로 위나 아래 칸으로 옮겨 갑니다. 여덟 번 안에 찾으세요.' },
];

/* ── 셈: 고양이가 있을 수 있는 칸의 모음(Set)을 다룬다 ── */
const bits = n => (n ? 1 + bits(n >> 1) : 0);
export const need = {
  line: S => (S.size ? bits(S.size) : 0),
  grid: (S, cols) => { const xs = [...S].map(i => i % cols), ys = [...S].map(i => Math.floor(i / cols)); return S.size ? bits(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 1) : 0; },
};
const memo = new Map();
function canCatch(m, k, n) {
  if (!m) return true; if (!k) return false;
  const key = `${m},${k},${n}`; if (memo.has(key)) return memo.get(key);
  const full = (1 << n) - 1, spread = x => ((x << 1) | (x >> 1)) & full; let r = false;
  for (let q = 0; q < n && !r; q++) r = canCatch(spread(m & ((1 << q) - 1)), k - 1, n) && canCatch(spread(m & ~((1 << (q + 1)) - 1)), k - 1, n);
  memo.set(key, r); return r;
}
const needMoving = (S, n) => { const m = [...S].reduce((a, i) => a | (1 << i), 0); for (let k = 0; k < 14; k++) if (canCatch(m, k, n)) return k; return 14; };
const step = (S, n) => new Set([...S].flatMap(i => [i - 1, i + 1]).filter(i => i >= 0 && i < n));

export const cost = (L, S) => (L.moving ? needMoving(S, L.n) : L.kind === 'grid' ? need.grid(S, L.cols) : need.line(S));

// q 를 열었을 때의 대답. 가장 오래 걸리게 만드는 쪽을 고르고, 똑같으면 아무 쪽이나 골라 할 때마다 달라진다.
export function answer(L, S, q) {
  const cols = L.cols || 1, dir = i => (L.kind === 'grid' ? [Math.sign((i % cols) - (q % cols)), Math.sign(Math.floor(i / cols) - Math.floor(q / cols))] : [0, Math.sign(i - q)]).join();
  const by = {}; for (const i of S) if (i !== q) (by[dir(i)] ||= new Set()).add(i);
  const N = L.n || cols * L.rows, cost = T => (L.moving ? needMoving(step(T, N), N) : L.kind === 'grid' ? need.grid(T, cols) : need.line(T));
  const best = Object.entries(by).map(([d, T]) => ({ d: d.split(',').map(Number), T, c: cost(T), r: Math.random() })).sort((a, b) => b.c - a.c || b.T.size - a.T.size || a.r - b.r)[0];
  if (!best) return { found: true };
  return { d: best.d, left: L.moving ? step(best.T, N) : best.T, at: best.T };
}

/* ── 그림 ── */
const arrow = (x, y, r, k, c = C.yel) => s('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, poly('0,-26 24,2 9,2 9,24 -9,24 -9,2 -24,2', c));
const meow = () => { tone({ f: 620, to: 980, t: 0.12, type: 'sawtooth', g: 0.05 }); tone({ f: 980, to: 520, t: 0.26, type: 'sawtooth', g: 0.06, at: 0.11 }); };

// 칸은 그림판 높이 H 가 허락하는 만큼 크게 놓는다. 작은 휴대폰에서도 누르기 쉽다.
function layout(L, port, H) {
  const W = port ? 600 : 1200, cell = (i, x, y, w, h) => ({ i, x, y, w, h }), fit = (top, rows, lo, hi) => Math.max(lo, Math.min(hi, (H - top - 40) / rows));
  if (L.kind === 'chest') { const w = port ? 430 : 470, y = 50, h = fit(y, L.n, 60, 108), x = (W - w) / 2; return { cells: range(L.n).map(i => cell(i, x, y + i * h, w, h)), axis: 'v' }; }
  if (L.kind === 'locker') { const y = port ? 38 : 84, h = port ? fit(y, L.n, 44, 74) : Math.min(470, H - y - 100), w = 1104 / L.n; return port ? { cells: range(L.n).map(i => cell(i, 90, y + i * h, 420, h)), axis: 'v' } : { cells: range(L.n).map(i => cell(i, 48 + i * w, y, w, h)), axis: 'h' }; }
  if (L.kind === 'grid') { const w = port ? 75 : 88, y = 44, h = fit(y, L.rows, 70, 108), x = (W - w * L.cols) / 2; return { cells: range(L.cols * L.rows).map(i => cell(i, x + (i % L.cols) * w, y + Math.floor(i / L.cols) * h, w, h)), axis: 'g' }; }
  const c = port ? 5 : 10, w = port ? 105 : 112, y = port ? 44 : 60, h = port ? fit(y, 6, 84, 134) : Math.min(170, (H - y - 80) / 3), x = (W - w * c) / 2;
  return { cells: range(L.n).map(i => cell(i, x + (i % c) * w, y + Math.floor(i / c) * h, w, h)), axis: 'n' };
}

function face(L, c) {
  const { w, h } = c, g = 5;
  if (L.kind === 'chest') return [rect(g, g, w - 2 * g, h - 2 * g, C.org), rect(g, h - g - 9, w - 2 * g, 9, D.org), rect(w / 2 - 34, h / 2 - 9, 68, 14, C.ink)];
  if (L.kind === 'locker') return w < h
    ? [rect(3, 3, w - 6, h - 6, C.sky), rect(w - 11, 3, 8, h - 6, D.sky), ...[0, 1, 2].map(k => rect(16, 24 + k * 14, w - 40, 6, D.sky)), rect(w - 26, h / 2, 9, 34, C.yel)]
    : [rect(3, 3, w - 6, h - 6, C.sky), rect(3, h - 10, w - 6, 7, D.sky), ...[0, 1, 2].map(k => rect(24 + k * 14, 14, 6, h - 32, D.sky)), rect(w - 70, h / 2 - 6, 38, 9, C.yel)];
  if (L.kind === 'grid') { const odd = (c.i + Math.floor(c.i / 7)) % 2; return [rect(3, 3, w - 6, h - 6, odd ? C.org : C.yel), rect(3, h - 11, w - 6, 8, odd ? D.org : D.yel), rect(w / 2 - 12, h / 2 - 5, 24, 10, C.ink)]; }
  return [rect(5, 5, w - 10, h - 10, C.white), rect(5, h - 15, w - 10, 10, D.white), rect(18, 18, w - 36, 9, C.ink), txt(w / 2, h / 2 + 26, L.nums[c.i], { size: 46 })];
}

// 방 안의 물건들. 누르는 것은 아니고 어디인지 알려 준다. base 는 가구 발이 닿는 바닥.
function props(L, port, x0, base, H) {
  const at = (x, y, k, ...g) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...g);
  const yarn = (x, y, k) => at(x, y, k, circ(0, 0, 34, C.pink), line('M-26 -14 22 -24M-32 4 30 -8M-24 20 28 10', D.pink, 5), line('M22 26 60 34 74 24 98 34', C.pink, 5));
  const plant = (x, y, k) => at(x, y, k, poly('-4,-40 -40,-84 -14,-78 -6,-112 10,-74 40,-92 8,-40', D.grn), poly('-22,0 -28,-44 28,-44 22,0', C.white), rect(-31, -50, 62, 12, D.white));
  const frame = (x, y) => at(x, y, 1, rect(0, 0, 150, 104, C.white), rect(10, 10, 130, 84, C.water), poly('34,52 58,34 92,40 112,28 108,52 112,76 92,64 58,70', C.org), rect(50, 46, 8, 8, C.ink));
  const ball = (x, y, k) => at(x, y, k, circ(0, 0, 36, C.white), poly('0,-15 14,-5 9,12 -9,12 -14,-5', C.ink), ...[0, 72, 144, 216, 288].map(r => s('g', { transform: `rotate(${r})` }, poly('-9,-35 9,-35 6,-27 -6,-27', C.ink))));
  const letter = (x, y, k, r) => at(x, y, k, s('g', { transform: `rotate(${r})` }, rect(-46, -30, 92, 60, C.white), poly('-46,-30 46,-30 0,8', D.white), rect(-8, -6, 16, 16, C.red)));
  if (L.kind === 'locker') return [port ? ball(530, base - 4, 1) : ball(1050, base + 14, 1.1)];
  if (L.kind === 'mail') return port ? [letter(500, base + 6, 0.9, -8)] : [letter(150, base + 22, 1, -8), letter(1020, base + 26, 1, 12)];
  if (port) return [yarn(500, base + 4, 0.8)];
  return x0 > 260 ? [frame(Math.min(96, x0 - 190), 96), plant(1060, base - 4, 2.3), yarn(110, base - 34, 1)] : [];
}

export default {
  levels,
  mount(ctx, L) {
    ctx.goal(L.goal);
    const left = ctx.pips({ n: L.max, icon: 'hand', label: '남은 횟수' }), tall = ctx.stage.clientHeight / ctx.stage.clientWidth, lim = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
    const { svg, W, H, port } = ctx.scene({ land: [1200, lim(1200 * tall, 640, 760)], port: [600, lim(600 * tall, 600, 960)] }), { cells, axis } = layout(L, port, H), name = c => `${L.nums ? L.nums[c.i] : c.i + 1}번 칸`;
    const old = ctx.keep.st; let used = old?.used || 0, S = new Set(old?.S || cells.map(c => c.i)), busy = false; if (used) left(L.max - used);

    // 가구 몸통
    const x0 = cells[0].x, y0 = cells[0].y, z = cells[cells.length - 1], x1 = z.x + z.w, y1 = z.y + z.h, wood = L.kind === 'mail' ? C.red : L.kind === 'locker' ? D.sky : D.org;
    svg.append(rect(x0 - 16, y0 - 12, x1 - x0 + 32, y1 - y0 + 26, wood), rect(x0 - 28, y0 - 30, x1 - x0 + 56, 20, L.kind === 'mail' ? D.red : L.kind === 'locker' ? D.ink : C.brn), rect(x0 + 4, y1 + 14, 34, 22, D.brn), rect(x1 - 38, y1 + 14, 34, 22, D.brn));
    const deco = s('g', {}), box = s('g', {}), over = s('g', { 'pointer-events': 'none' }); svg.append(deco, box, over);

    deco.append(...props(L, port, x0, y1 + 36, H));
    for (const c of cells) {
      c.in = s('g', { opacity: 0 }, rect(3, 3, c.w - 6, c.h - 6, D.ink)); c.front = obj({}, face(L, c)); c.shade = rect(3, 3, c.w - 6, c.h - 6, C.ink, { opacity: 0, 'pointer-events': 'none' });
      c.el = obj({ x: c.x, y: c.y }, rect(0, 0, c.w, c.h, 'transparent'), c.in, c.front, c.shade); box.append(c.el);
      press(c.el, () => open(c), name(c));
    }
    const degree = d => { const [dx, dy] = axis === 'h' || axis === 'n' ? [d[1], 0] : d; return (Math.atan2(dx, -dy) * 180) / Math.PI; };
    const where = d => { if (axis === 'h') return d[1] < 0 ? '왼쪽' : '오른쪽'; if (axis === 'n') return d[1] < 0 ? '작은 번호 쪽' : '큰 번호 쪽'; const v = d[1] < 0 ? '위' : d[1] > 0 ? '아래' : '', u = d[0] < 0 ? '왼쪽' : d[0] > 0 ? '오른쪽' : ''; return [u, v].filter(Boolean).join(' '); };
    const shade = (T = S) => L.dim && cells.forEach(c => c.shade.setAttribute('opacity', T.has(c.i) || c.open ? 0 : 0.62));
    // 서랍이 덜컹거린다. 시작할 때는 모두, 고양이가 옮겨 갈 때는 있을 만한 칸만.
    const rattle = (T, ms) => ctx.tween(ms, k => cells.forEach(c => { if (!c.open && T.has(c.i)) c.front.setAttribute('transform', k < 1 ? `translate(${(Math.sin(k * 26 + c.i * 2) * 5 * (1 - k)).toFixed(1)} 0)` : ''); }), ease.line);

    const fall = c => Math.min(c.h * 0.78, c.h - 14);
    const mark = (c, d) => { const g = arrow(c.w / 2, c.h * 0.42, degree(d), Math.min(1.5, Math.min(c.w, c.h) / 74)); c.in.append(g); c.el.setAttribute('aria-label', `${name(c)}, 비어 있음. ${where(d)}에서 소리가 남`); return g; };
    // 화면을 돌려 다시 열렸으면 하던 자리에서 잇는다
    for (const [i, d] of old?.seen || []) { const c = cells[i]; c.open = true; c.el.setAttribute('aria-disabled', 'true'); c.in.setAttribute('opacity', 1); c.front.setAttribute('transform', `translate(0 ${fall(c)}) scale(1 0.2)`); mark(c, d); }
    if (old) shade(); else { sfx.slide(); rattle(S, 520); }

    async function open(c) {
      if (busy || ctx.over || c.open) return;
      busy = true; used++; left(L.max - used); c.open = true; c.el.setAttribute('aria-disabled', 'true');
      sfx.slide(); c.in.setAttribute('opacity', 1); c.shade.setAttribute('opacity', 0);
      const drop = fall(c);
      await ctx.tween(170, k => { c.front.setAttribute('transform', `translate(0 ${drop * k}) scale(1 ${1 - 0.8 * k})`); });
      const a = answer(L, S, c.i);
      if (a.found) return found(c, true);
      meow(); S = a.left; ctx.keep.st = used >= L.max ? null : { used, S: [...S], seen: [...(ctx.keep.st?.seen || []), ...(L.moving ? [] : [[c.i, a.d]])] };
      const sign = mark(c, a.d);
      await cry(c, a.d); shade(a.at);
      if (used >= L.max) { const b = cells[[...S][Math.floor(S.size / 2)]]; return found(b, false); }
      // 서랍을 닫고, 고양이가 있을 만한 칸이 덜컹거린 다음 바로 위아래 칸까지 밝아진다.
      if (L.moving) { await ctx.wait(300); sign.remove(); await ctx.tween(150, k => c.front.setAttribute('transform', `translate(0 ${drop * (1 - k)}) scale(1 ${0.2 + 0.8 * k})`)); c.in.setAttribute('opacity', 0); c.open = false; c.el.removeAttribute('aria-disabled'); c.el.setAttribute('aria-label', name(c)); shade(a.at); sfx.slide(); await rattle(a.at, 420); shade(); }
      busy = false;
    }

    // 울음소리가 난 쪽으로 '야옹'이 날아간다.
    async function cry(c, d) {
      const v = axis === 'h' || axis === 'n' ? [d[1], 0] : d, cx = c.x + c.w / 2, cy = c.y + c.h / 2, far = axis === 'v' ? 116 : 96;
      const t = obj({ x: cx + v[0] * 24, y: cy + v[1] * 24, k: 0.5 }, poly('-74,-34 70,-40 78,26 -68,34', C.white), txt(0, 14, '야옹', { size: 44 }));
      over.append(t);
      await ctx.move(t, { x: lim(cx + v[0] * far, 90, W - 90), y: lim(cy + v[1] * far, 44, H - 50), k: 1 }, 300, ease.back);
      await ctx.wait(L.moving ? 260 : 420); await ctx.tween(140, k => t.setAttribute('opacity', 1 - k)); t.remove();
    }

    async function found(c, won) {
      ctx.keep.st = null;
      if (!c.open) { c.in.setAttribute('opacity', 1); await ctx.tween(170, k => c.front.setAttribute('transform', `translate(0 ${c.h * 0.78 * k}) scale(1 ${1 - 0.8 * k})`)); }
      const cx = c.x + c.w / 2, cy = c.y + c.h, k0 = Math.min(1.1, c.w / 120), cat = obj({ x: cx - 50 * k0, y: cy - 40 * k0, k: k0 }, catPeek({ look: won ? 'open' : 'happy' }));
      over.append(cat); meow();
      const k1 = won ? 2.1 : 1.3, ty = Math.max(10, c.y + c.h / 2 - 60 * k1);
      await ctx.move(cat, { x: Math.max(10, Math.min(W - 100 * k1 - 10, cx - 50 * k1)), y: Math.min(ty, H - 110 * k1), k: k1 }, 420, ease.back);
      await ctx.wait(260);
      if (won) ctx.win({ stars: used <= L.best ? 3 : used <= L.best + 1 ? 2 : 1, say: `${times(used)} 만에 찾았습니다.` });
      else ctx.lose({ say: '고양이는 여기에 있었습니다.' });
    }

    ctx.hint(() => L.moving ? '밝은 칸이 고양이가 있을 수 있는 칸입니다. 옮겨 간 다음까지 생각해 보세요.' : axis === 'n' ? '남은 칸이 몇 개인지 세어 보세요. 한가운데 칸은 어디일까요?' : axis === 'g' ? '가로와 세로를 한 번에 반으로 줄이려면 어디를 열어야 할까요?' : '남은 칸을 반으로 나누는 곳은 어디일까요?');
    // 검사용: 자동 풀이가 쓰는 손잡이
    ctx.stage.__t = { cells, open, get S() { return S; }, get busy() { return busy; } };
  },
};
