// 캡스 락: 등이 켜지고 꺼지는 글쇠판으로 낱말을 대문자와 소문자까지 똑같이 친다.
import { C, D, poly, rect, line, txt, obj, put, press, sfx, tone, noise, times, ease, calm } from '../js/core.js';
import { catPeek } from '../js/art.js';
import { g, show, at, arrow, lockArrow, backArrow, paw, cap, lamp, tape, spring, staff, walkCat, sitCat, pic, prop, night, wad } from './caps.art.js';

/* ── 셈 ── */
// c 캡스 락이 켜졌는가, s 시프트가 눌려 있는가. 둘 가운데 하나만 참이면 대문자다.
export const print = (key, c, sh) => (!!c !== !!sh ? key.toUpperCase() : key.toLowerCase());
// steps 차례로 밟았을 때 찍히는 글자. ['K', 0] 그냥, ['O', 1] 시프트와 함께, ['caps'] 캡스 락
export function replay(steps, c = 0) { let out = ''; for (const [k, sh] of steps) { if (k === 'caps') c ^= 1; else out += print(k, c, sh); } return out; }
// word 를 치는 가장 적은 횟수. loose 한 글자를 치면 시프트가 올라온다, cat 고양이가 이만큼 걸을 때마다 캡스 락을 밟는다, free 첫 칸은 아무 글자나
export function best(word, { c = 0, loose = false, cat = 0, free = 0 } = {}) {
  const n = word.length, key = q => q.join(), start = [0, c, 0, 0], dist = new Map([[key(start), 0]]), from = new Map(), done = new Set(); let cur = [start];
  for (let d = 0; cur.length; d++) {
    const next = [];
    for (let k = 0; k < cur.length; k++) {
      const q = cur[k], id = key(q), [i, cc, sh, t] = q; if (done.has(id) || dist.get(id) !== d) continue; done.add(id);
      if (i === n) { const path = []; for (let x = id; from.has(x); x = from.get(x)[0]) path.unshift(from.get(x)[1]); return { n: d, path }; }
      const step = (m, i2, c2, s2, w) => { let t2 = t; if (w && cat) { t2 = (t + 1) % cat; if (!t2) c2 ^= 1; } const r = [i2, c2, s2, t2], rk = key(r); if (!dist.has(rk) || dist.get(rk) > d + w) { dist.set(rk, d + w); from.set(rk, [id, m]); (w ? next : cur).push(r); } };
      if (i < free || print(word[i], cc, sh) === word[i]) step(word[i].toUpperCase(), i + 1, cc, loose ? 0 : sh, 1);
      if (sh) step('up', i, cc, 0, 0); else step('shift', i, cc, 1, 1);
      step('caps', i, cc ^ 1, sh, 1);
    }
    cur = next;
  }
  return null;
}
export const levels = [
  { goal: '종이에 적힌 낱말을 대문자와 소문자까지 똑같이 치세요. 적게 누를수록 좋습니다.', word: 'Cat', pic: 'cat', prop: 'yarn', c: 0, max: 12 },
  { goal: '고양이가 이 순서로 키를 밟았습니다. 지워진 글자를 대문자와 소문자로 맞추세요.', steps: [['K', 0], ['O', 1], ['caps'], ['R', 0], ['E', 0], ['A', 1]], prop: 'ink', c: 0, tries: 3 },
  { goal: '시프트가 헐거워 한 글자만 치면 올라옵니다. 가장 적게 눌러 똑같이 치세요.', word: 'TOmAtO', pic: 'tomato', prop: 'tomatoes', c: 0, loose: true, max: 14 },
  { goal: '캡스 락 표시등이 가려졌습니다. 첫 칸에 아무 글자나 쳐 본 뒤 가장 적게 눌러 치세요.', word: 'cCArROts', free: 1, pic: 'carrot', prop: 'carrots', c: null, loose: true, hidden: true, max: 16 },
  { goal: '키를 누를 때마다 고양이가 한 걸음 걷습니다. 가장 적게 눌러 똑같이 치세요.', word: 'ROckStaR', pic: 'star', prop: 'amp', c: 0, loose: true, cat: 5, max: 16 },
];
export const par = (L, c = L.c) => best(L.word, { ...L, c }).n;
export const starsOf = (n, p) => (n <= p ? 3 : n <= p + 2 ? 2 : 1);

/* ── 자리 잡기 ── */
const ROWS = [['E', 'R', 'T', 'O', 'del'], ['caps', 'A', 'S', 'K', 'L'], ['shift', 'C', 'B', 'N', 'M']], WIDE = { del: 2, caps: 2.6, shift: 2.6 }, UNITS = 6.6, NAMES = { caps: '캡스 락', shift: '시프트', del: '지우기' };
const least = L => (L.cat ? 690 : 640);
export const tall = (L, w, h) => Math.max(least(L), Math.min(960, Math.round((600 * h) / Math.max(1, w))));
function plan(L, port, H) {
  const cells = L.steps ? L.steps.length : L.word.length, fit = port ? Math.min(1, (H - least(L)) / (960 - least(L))) : 1, mix = (a, b) => a + (b - a) * fit;
  const u = port ? 572 / UNITS : 127, kx = (port ? 300 : 600) - (UNITS * u) / 2, rim = L.cat ? (port ? mix(70, 88) : 72) : port ? 18 : 22, end = port ? H - 18 : 630, rh = port ? mix(86, 112) : (end - 290 - rim) / 3, ky = end - 3 * rh, plat = ky - rim - 38;
  const px = port ? 24 : 284, pw = port ? 552 : 632, top = port ? mix(6, L.cat ? 74 : 92) : 4, cw = Math.min(port ? 88 : 92, (pw - 46) / cells), fs = Math.min(cw * 1.32, L.steps ? 92 : port ? 104 : 108), base = plat - (port ? mix(34, 46) : 36);
  return { port, H, fit, mix, cells, u, kx, ky, rh, rim, plat, px, pw, top, cw, fs, base, x0: px + (pw - 14) / 2 - ((cells - 1) * cw) / 2, mid: port ? 300 : 600, dep: port ? 10 : 12, step: Math.min(16, (port ? 18 : 28) / Math.max(1, (cells - 1) / 2)) };
}

/* ── 소리 ── */
const clack = (hi = 0) => { noise({ t: 0.035, g: 0.32, f: 2600 + hi }); tone({ f: 190 + hi / 20, to: 110, t: 0.05, g: 0.2 }); };
const click = v => tone({ f: v ? 660 : 440, to: v ? 880 : 330, t: 0.07, g: 0.18, type: 'square' });
const bell = () => { tone({ f: 1760, t: 0.5, g: 0.2, type: 'sine' }); tone({ f: 2640, t: 0.35, g: 0.08, type: 'sine' }); };
const meow = () => { tone({ f: 620, to: 880, t: 0.12, g: 0.12 }); tone({ f: 880, to: 520, t: 0.2, g: 0.12, at: 0.12 }); };
const zip = () => { noise({ t: 0.22, g: 0.14, f: 1500 }); tone({ f: 240, to: 520, t: 0.2, g: 0.06, type: 'square' }); };

// 두 가지 놀이가 함께 쓰는 타자기. M.car 는 종이와 굴림대로, 글자를 칠 때마다 한 칸씩 왼쪽으로 간다.
function machine(ctx, L, svg, G) {
  const { port, u, kx, ky, rh, plat, px, pw, mid, dep, cells, step } = G, layer = () => { const e = g(); svg.append(e); return e; }, M = { keys: {} };
  M.back = layer(); M.paper = obj({}); M.roll = g(); M.car = obj({}, M.paper, M.roll); svg.append(M.car); M.front = layer(); M.board = layer(); M.fly = layer();
  M.paper.append(rect(px, G.top, pw, plat + 14 - G.top, C.white), rect(px + pw - 16, G.top, 16, plat + 14 - G.top, D.white));
  const end = ky + rh * 3 + 8, foot = port ? G.H + 400 : end + 14, L0 = port ? 4 : 196, R0 = port ? 596 : 1004, L1 = port ? -30 : 130, R1 = port ? 630 : 1070, knob = x => g(rect(x, plat - 8, 32, 46, C.grey), rect(x, plat + 22, 32, 16, D.grey));
  M.roll.append(poly(`${px - 74},${plat - 40} ${px - 58},${plat - 46} ${px - 26},${plat + 6} ${px - 40},${plat + 16}`, D.grey), rect(px - 22, plat, pw + 44, 34, C.ink), rect(px - 22, plat + 22, pw + 44, 12, D.ink), knob(px - 46), knob(px + pw + 14), rect(px + 18, plat - 9, 34, 14, D.grey), rect(px + pw - 66, plat - 9, 34, 14, D.grey));
  M.front.append(poly(`${L0},${plat + 26} ${R0},${plat + 26} ${R1},${foot} ${L1},${foot}`, C.sky), poly(`${L0},${plat + 26} ${R0},${plat + 26} ${R0 + 1},${plat + 34} ${L0 - 1},${plat + 34}`, C.water),
    !port && poly(`${R0 - 26},${plat + 34} ${R0 + 2},${plat + 34} ${R1},${foot} ${R1 - 34},${foot}`, D.sky), !port && rect(L1, foot - 14, R1 - L1, 14, D.sky), !port && rect(L1 + 46, foot, 78, 11, D.ink), !port && rect(R1 - 124, foot, 78, 11, D.ink), rect(kx - 12, ky - 10, UNITS * u + 24, rh * 3 + 18, D.sky));
  ROWS.forEach((row, r) => {
    let x = kx + (r ? 0 : 0.6 * u);
    row.forEach(id => {
      const w = (WIDE[id] || 1) * u, kw = w - (port ? 8 : 10), kh = rh - dep - (port ? 7 : 8), big = port ? 46 : 54, word = (px2, t) => txt(px2, port ? 10 : 12, t, { size: port ? 31 : 36 });
      let label, face = 'white', led = null;
      if (id === 'caps') { led = lamp(port ? 18 : 22); label = g(at(led, -kw / 2 + (port ? 32 : 40), 0), at(lockArrow(), port ? -28 : -70, 2, port ? 0.95 : 1.15), word(port ? 28 : 35, port ? 'Caps' : 'Caps Lock')); }
      else if (id === 'shift') { face = 'yel'; label = g(at(arrow(), port ? -56 : -84, 1, port ? 0.95 : 1.15), word(22, 'Shift')); }
      else if (id === 'del') { face = 'pink'; label = at(backArrow(), 0, 0, port ? 1.05 : 1.3); }
      else label = txt(0, big * 0.34, id, { size: big });
      const loose = id === 'shift' && L.loose, k = cap(kw, kh, dep, face, label), o = obj({ x: x + w / 2, y: ky + r * rh + (rh - dep) / 2 - 1, r: loose ? -2.5 : 0 }, k), q = { id, el: null, o, k, w, kw, kh, x: x + w / 2, y: ky + r * rh + rh / 2, led };
      if (loose) { k.firstChild.remove(); k.prepend(...[-kw * 0.3, kw * 0.3].map(d => at(spring(dep + 9), d, kh / 2 - 8, 0.8))); }
      q.el = g(rect(x, ky + r * rh, w, rh, 'transparent'), o); M.board.append(q.el); M.keys[id] = q; x += w;
    });
  });
  const q = M.keys.caps;
  if (L.hidden || L.steps) { M.tape = obj({ x: q.x - q.kw / 2 + (port ? 33 : 41), y: q.o.p.y, r: -9, k: port ? 0.98 : 1.12 }, tape(62)); M.board.append(M.tape); M.tape.style.pointerEvents = 'none'; }
  // 테이프가 붙어 있는 동안에는 등이 어떤지 새어 나오지 않는다
  M.light = c => q.led.on(!M.tape && !!c);
  M.peel = async () => { if (!M.tape) return; const e = M.tape, p = { ...e.p }; M.tape = null; noise({ t: 0.22, g: 0.16, f: 3200 }); await ctx.move(e, { x: p.x - 16, y: p.y - 34, r: -46 }, 200); await ctx.move(e, { x: p.x - 60, y: p.y + 420, r: -170 }, 480, ease.in); e.remove(); };
  M.tap = (id, v, hold) => M.keys[id].k.down(v, hold);
  M.slide = (i, ms = 90) => ctx.move(M.car, { x: ((cells - 1) / 2 - i) * step }, ms, ms > 200 ? ease.inout : ease.back);
  put(M.car, { x: ((cells - 1) / 2) * step });
  // 활자 막대가 종이를 친다
  M.strike = async (x, y) => { const e = line(`M${mid} ${plat + 24}L${x + M.car.p.x} ${y}`, D.grey, port ? 9 : 11); M.fly.append(e); await ctx.wait(75); e.remove(); };
  return M;
}

export default {
  levels,
  mount(ctx, L) {
    ctx.goal(L.goal);
    const meter = L.word ? ctx.meter({ label: '누른 횟수' }) : null, tries = L.tries ? ctx.pips({ n: L.tries, icon: 'again', label: '남은 기회' }) : null;
    const [go] = L.steps ? ctx.actions([{ label: '확인', main: true, icon: 'check', on: () => check() }]) : [];
    const { svg, port, H } = ctx.scene({ port: [600, tall(L, ctx.stage.clientWidth, ctx.stage.clientHeight)] }), G = plan(L, port, H), M = machine(ctx, L, svg, G), { x0, cw, fs, base, px, pw, plat } = G, K = M.keys;
    const X = i => x0 + i * cw, mac = /Mac|iP(ad|hone)/.test(navigator.platform); let check = () => {};

    /* 벽과 책상 */
    let cat = null, art = null, thing = null;
    if (L.pic) { art = obj(port ? { x: px + 74, y: G.top + 66, k: 0.8 } : { x: 104, y: 146, r: -4 }, !port && rect(-88, -92, 176, 184, C.white), !port && rect(-88, 80, 176, 12, D.white), !port && poly('-9,-104 9,-104 6,-82 -6,-82', C.red), pic[L.pic]()); if (!port) M.back.append(art); else if (G.fit > 0.45) M.paper.append(art); else art = null; }
    if (!port) { thing = obj({ x: L.steps || L.cat ? 1128 : 68, y: 624, k: L.steps ? 0.86 : L.cat ? 1.06 : 0.86 }, prop[L.prop]()); M.back.append(thing); if (L.steps) M.back.append(at(night(), 104, 150)); if (L.cat || L.steps) M.back.append(at(prop.mug(), 58, 624, 0.98)); }
    if (L.cat || L.steps) cat = obj({ k: port ? 0.8 : 0.9 }, walkCat()); else if (port) { cat = G.fit > 0.45 ? obj({ x: px + pw - 150, y: G.top - 72, k: 0.92 }, catPeek()) : null; if (cat) svg.insertBefore(cat, M.front); } else { cat = obj({ x: 1112, y: 618, k: 1.08 }, sitCat()); M.back.append(cat); }
    const body = cat?.firstChild; if (cat) cat.style.pointerEvents = 'none';
    if (body?.tail && !calm) ctx.loop((_, t) => { body.tail(8 * Math.sin(t / 420)); });
    const hop = async (o, d = 12, ms = 90) => { if (!o || o.hop) return; o.hop = true; const y = o.p.y; await ctx.move(o, { y: y - d }, ms); await ctx.move(o, { y }, ms + 30, ease.in); o.hop = false; };
    const wag = async o => { if (!o || o.wag) return; o.wag = true; const x = o.p.x; for (const d of [8, -8, 6, -5, 0]) await ctx.move(o, { x: x + d }, 50, ease.line); o.wag = false; };
    const leap = async (x, y, up = 60, ms = 170) => { const a = { ...cat.p }; body.pose((cat.n = (cat.n || 0) + 1)); await ctx.tween(ms, k => put(cat, { x: a.x + (x - a.x) * k, y: a.y + (y - a.y) * k - up * Math.sin(Math.PI * k) }), ease.line); };
    if (L.steps) paws(); else typing();

    /* ── 낱말 치기 ── */
    function typing() {
      const keep = ctx.keep.t || {}, c0 = keep.c0 ?? L.c ?? (Math.random() < 0.5 ? 1 : 0), N = L.word.length, free = L.free || 0, best0 = par(L, c0);
      let typed = [...(keep.typed || [])], c = keep.c ?? c0, sh = keep.sh || 0, n = keep.n || 0, t = keep.step || 0, ended = false;
      const note = () => { ctx.keep.t = { c0, typed: [...typed], c, sh, n, step: t }; }, right = i => i < free || typed[i] === L.word[i], stuck = () => typed.length > 0 && !right(typed.length - 1);
      const base1 = base - fs * 0.92 - (port ? G.mix(20, 40) : 22), ink = [], ruled = pw - 40;
      M.paper.append(at(staff(ruled, fs), px + pw / 2 - 7, base1), at(staff(ruled, fs), px + pw / 2 - 7, base));
      [...L.word].forEach((ch, i) => M.paper.append(i < free ? g(...['아무', '글자'].map((w, k) => txt(X(i), base1 - fs * 0.36 + k * 31, w, { size: 29, color: D.org }))) : txt(X(i), base1, ch, { size: fs })));
      if (free) M.paper.append(...[[-0.44, -0.8, 0.88, 0.05], [-0.44, 0.09, 0.88, 0.05], [-0.44, -0.8, 0.06, 0.94], [0.38, -0.8, 0.06, 0.94]].map(([a, b, w, h]) => rect(X(0) + a * cw, base + b * fs, w * cw, h * fs, C.org)));
      const mark = obj({ x: X(0), y: plat + 21 }, poly('-14,2 14,2 0,-16', C.red)); M.roll.append(mark);
      const spots = L.cat ? [0.9, 0.73, 0.56, 0.39, 0.22].map((k, i) => [G.kx + UNITS * G.u * k + (port && !i ? 4 : 20), G.ky - 12]) : [], onCaps = [K.caps.x + (port ? 60 : 84), K.caps.y + 14];
      if (L.cat) { spots.slice(1).forEach(([x, y]) => M.front.append(at(paw(C.water, port ? 0.95 : 1.15), x - 14, y - 6))); K.caps.k.top.append(at(paw(D.grey, port ? 0.9 : 1.1), port ? 84 : 135, 2)); const [x, y] = t ? spots[t] : typed.length || n ? onCaps : spots[0]; put(cat, { x, y }); M.fly.append(cat); }
      const glyph = (i, ch, pop) => { const ok = right(i), o = obj({ x: X(i), y: base, k: pop ? 1.5 : 1 }, txt(0, 0, ch, { size: fs, color: ok ? C.sky : C.red }), !ok && rect(-cw * 0.32, fs * 0.1, cw * 0.64, fs * 0.08, C.red)); M.paper.append(o); ink[i] = o; if (pop) ctx.move(o, { k: 1 }, 110); };
      const shift = v => M.tap('shift', v, 'org'), paint = () => { meter(n, L.max); put(mark, { x: X(Math.min(N - 1, typed.length)) }); show(mark, !stuck() && typed.length < N); };
      async function hit(id) {
        if (ended || ctx.over) return; const q = K[id]; let paid = true;
        if (id === 'shift') { if (sh) { sh = 0; paid = false; shift(false); tone({ f: 300, to: 420, t: 0.05, g: 0.12 }); } else { sh = 1; shift(true); clack(-900); } }
        else {
          q.k.down(true); ctx.wait(110).then(() => q.k.down(false));
          if (id === 'caps') { c ^= 1; clack(-700); if (!M.tape) click(c); M.light(c); }
          else if (id === 'del') { if (!typed.length) { sfx.tap(); return; } typed.pop(); const o = ink.pop(); clack(-400); M.slide(typed.length); ctx.move(o, { y: base + 60, k: 0.2, r: 30 }, 160, ease.in).then(() => o.remove()); }
          else { // 틀린 글자가 남아 있으면 먼저 지워야 한다
            if (stuck() || typed.length >= N) { sfx.no(); hop(K.del.o, 14); wag(ink[typed.length - 1]); return; }
            const ch = print(id, c, sh); typed.push(ch); clack(id.charCodeAt(0) * 9); M.strike(X(typed.length - 1), base - fs * 0.2); glyph(typed.length - 1, ch, true); if (!stuck()) ctx.wait(60).then(() => { if (!ended) M.slide(Math.min(N - 1, typed.length)); });
            if (stuck()) { tone({ f: 180, to: 130, t: 0.16, type: 'square', g: 0.07, at: 0.05 }); hop(K.del.o, 14); } if (L.loose && sh) { sh = 0; ctx.wait(80).then(async () => { if (!sh) shift(false); await hop(K.shift.o, 16, 70); }); }
          }
        }
        if (paid) n++; paint();
        const win = typed.length === N && !stuck();
        if (paid && L.cat && !win) { // 고양이가 한 걸음. 다섯 번째에는 캡스 락을 밟는다
          t = (t + 1) % L.cat; if (t) leap(...spots[t], 34, 130); else { c ^= 1; await leap(...onCaps, 70, 150); M.tap('caps', true); ctx.wait(130).then(() => M.tap('caps', false)); clack(-700); click(c); meow(); M.light(c); hop(thing, 10); }
        }
        note(); if (win) return finish(); if (n >= L.max) return fail();
      }
      // 빠르게 쳐도 차례가 섞이지 않게 줄을 세운다
      let queue = Promise.resolve(); const send = id => { queue = queue.then(() => hit(id)); };
      Object.values(K).forEach(q => press(q.el, () => send(q.id), NAMES[q.id] || q.id));
      ctx.on(window, 'keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || ctx.over) return;
        if (e.key === 'Shift') { if (!e.repeat && !sh) send('shift'); return; } if (e.key === 'CapsLock') { if (!e.repeat) send('caps'); return; }
        if (e.key === 'Backspace') { e.preventDefault(); if (!e.repeat) send('del'); return; } const k = /^Key([A-Z])$/.exec(e.code)?.[1]; if (k && !e.repeat) { e.preventDefault(); if (K[k]) send(k); else sfx.tap(); }
      });
      ctx.on(window, 'keyup', e => { if (e.key === 'Shift') queue = queue.then(() => { if (sh) return hit('shift'); }); if (e.key === 'CapsLock' && mac && !ctx.over) send('caps'); });
      async function finish() {
        ended = true; show(mark, false); await ctx.wait(160); if (M.tape) { await M.peel(); M.light(c); }
        bell(); body?.look?.('happy'); await ctx.wait(200); zip(); M.slide((N - 1) / 2, 320); ctx.move(M.paper, { y: -10 }, 200, ease.back); await ctx.wait(240);
        for (const [i, o] of ink.entries()) { hop(o, 26, 110); tone({ f: 523 * 2 ** (i / 7), t: 0.12, g: 0.14 }); await ctx.wait(70); }
        hop(art, 26, 140); hop(cat, 30, 130); hop(thing, 24, 140); await ctx.wait(420); const stars = starsOf(n, best0); ctx.keep.t = null;
        ctx.win({ stars, say: stars === 3 ? `${times(n)} 눌러 완성했습니다. 더 적게는 안 됩니다.` : `${times(n)} 눌러 완성했습니다. ${times(best0)}까지 줄일 수 있습니다.` });
      }
      async function fail() { ended = true; body?.look?.('shut'); await ctx.wait(260); await crumple(); ctx.keep.t = null; ctx.lose({ say: `${times(L.max)} 안에 완성하지 못했습니다.` }); }
      typed.forEach((ch, i) => glyph(i, ch)); M.light(c); shift(!!sh); paint(); if (typed.length) M.slide(Math.min(N - 1, typed.length - (stuck() ? 1 : 0)), 10);
      if (typed.length === N && !stuck()) finish(); else if (n >= L.max) fail();
      if (!ctx.index && !n) ctx.wait(700).then(async () => { for (const id of ['caps', 'shift', L.word[0].toUpperCase()]) { if (n) return; hop(K[id].o, 14); await ctx.wait(150); } });
      ctx.hint(() => (L.cat ? '고양이는 다섯 번째 걸음마다 캡스 락을 밟습니다. 그때를 셈에 넣어 보세요.' : L.hidden ? '첫 칸에 대문자가 나오면 캡스 락이 켜져 있는 것입니다.' : L.loose ? '캡스 락이 켜져 있을 때 시프트를 누르고 치면 소문자가 나옵니다.' : '시프트를 누르고 치면 대문자가 나옵니다. 다시 누르면 시프트가 올라옵니다.'));
      ctx.stage.__t = { L, keys: K, get c() { return c; }, get sh() { return sh; }, get n() { return n; }, get typed() { return typed.join(''); }, get par() { return best0; }, get queue() { return queue; } };
    }
    // 종이를 구겨 공처럼 만들어 굴림대 위에 떨어뜨린다
    async function crumple() {
      noise({ t: 0.3, g: 0.2, f: 1500 }); const cx = px + pw / 2, cy = (G.top + plat) / 2, w = g(M.paper), b = obj({ x: cx, y: cy, k: 0.9 }, wad()); M.car.insertBefore(w, M.roll);
      await ctx.tween(300, k => w.setAttribute('transform', `translate(${cx} ${cy}) rotate(${k * 26}) scale(${1 - 0.8 * k}) translate(${-cx} ${-cy})`), ease.in); w.remove(); M.car.insertBefore(b, M.roll); if (port && cat && !L.cat) ctx.move(cat, { y: plat - 74 }, 420, ease.in); noise({ t: 0.16, g: 0.24, f: 2600 }); await ctx.move(b, { r: 60, k: 1.05 }, 160);
      const land = plat - 58; await ctx.move(b, { y: land, r: 150 }, 240, ease.in); sfx.drop(); await ctx.move(b, { y: land - 46, r: 190 }, 130); await ctx.move(b, { y: land, r: 214 }, 130, ease.in); sfx.drop();
    }

    /* ── 고양이가 밟은 차례 ── */
    function paws() {
      const answer = replay(L.steps, L.c), idx = []; L.steps.forEach(([k], i) => k !== 'caps' && idx.push(i)); const last = idx.length - 1;
      const guess = [...(ctx.keep.guess || idx.map((_, i) => (i === last ? answer[i] : null)))]; let left = ctx.keep.left ?? L.tries, busy = false; tries(left); M.slide(2.5, 1);
      const kc = port ? 76 : 72, kh = port ? G.mix(48, 66) : 50, gap = port ? G.mix(10, 18) : 11, yB = base - fs * 0.68 - (port ? G.mix(50, 72) : 47), yA = yB - kh - gap, edge = yB + kh / 2 + 15, top = Math.max(G.top, yA - kh / 2 - (port ? G.mix(14, 30) : 30)), strip = [];
      M.paper.replaceChildren(rect(px, top, pw, plat + 14 - top, C.white), rect(px + pw - 16, top, 16, plat + 14 - top, D.white), at(staff(pw - 40, fs), px + pw / 2 - 7, base), rect(px, top, pw, edge - top, C.water), rect(px + pw - 16, top, 16, edge - top, D.water), rect(px, edge - 5, pw, 5, D.water));
      if (port && top > 90) M.back.append(at(night(), 484, top - 96, 0.86));
      L.steps.forEach(([k, shf], i) => {
        const o = obj({ x: X(i), y: 0 }), small = (y, face, label) => at(cap(kc, kh, 7, face, label), 0, y), y = k === 'caps' ? (yA + yB) / 2 : yB;
        if (shf) o.append(small(yA, 'yel', at(arrow(), 0, 0, 1))); o.append(small(y, 'white', k === 'caps' ? at(lockArrow(), 0, 2, 1.1) : txt(0, 14, k, { size: 42 })), at(paw(C.org, 0.95), kc / 2 - 6, y + kh / 2 - 4, 1, 14)); M.paper.append(o); strip.push(o);
        K[k].k.top.append(at(paw(C.org, port ? 0.8 : 1), K[k].kw / 2 - (port ? 19 : 25), K[k].kh / 2 - (port ? 17 : 21), 1, 14));
      });
      K.shift.k.top.append(at(paw(C.org, port ? 0.8 : 1), K.shift.kw / 2 - 25, K.shift.kh / 2 - 21, 1, -10));
      const flip = (i, v) => { if (busy || ctx.over) return; const k = L.steps[idx[i]][0]; guess[i] = v ?? (guess[i] === k ? k.toLowerCase() : k); clack(guess[i] === k ? 500 : 0); draw(i, true); go.disabled = guess.includes(null); ctx.keep.guess = [...guess]; };
      const cell = idx.map((col, i) => { const o = obj({ x: X(col), y: base }), el = g(rect(X(col) - cw / 2, base - fs * 0.86, cw, fs * 1.16, 'transparent'), o); M.paper.append(el); if (i < last) press(el, () => flip(i), `${i + 1}번째 글자`); return o; });
      function draw(i, pop) { const v = guess[i], o = cell[i]; o.replaceChildren(v ? txt(0, 0, v, { size: fs, color: i === last ? C.ink : C.sky }) : at(paw(D.grey, 2), 0, -fs * 0.3)); if (pop) { put(o, { k: 1.3 }); ctx.move(o, { k: 1 }, 120); } }
      guess.forEach((_, i) => draw(i)); go.disabled = guess.includes(null);
      put(cat, port ? { x: K.L.x + 4, y: K.L.y + 18 } : { x: K.L.x + 10, y: K.L.y + 20 }); M.fly.append(cat); body.look('shut'); M.light(L.c);
      if (!guess[0]) ctx.wait(700).then(async () => { for (const [i, o] of cell.entries()) { if (i === last || guess[0]) break; hop(o, 16); await ctx.wait(110); } });
      // 타자기 글쇠를 누르면 고양이가 그 글쇠를 언제 밟았는지 위에서 뛰어 알려 준다
      Object.values(K).forEach(q => press(q.el, () => { if (busy || ctx.over) return; q.k.down(true); clack(-300); ctx.wait(120).then(() => q.k.down(false)); L.steps.forEach(([k, shf], i) => { if (k === q.id || (shf && q.id === 'shift')) hop(strip[i], 14); }); }, NAMES[q.id] || q.id));
      ctx.on(window, 'keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || ctx.over || e.repeat) return; const k = /^Key([A-Z])$/.exec(e.code)?.[1], i = idx.findIndex(col => L.steps[col][0] === k); if (k && i >= 0 && i < last) flip(i, e.getModifierState('CapsLock') !== e.shiftKey ? k : k.toLowerCase()); });
      // 고양이가 다시 밟으며 등과 글자를 보여 준다
      async function rewind() {
        body.look('open'); zip(); M.slide(0, 300); await M.peel(); let c = L.c, w = 0;
        for (const [i, [k, shf]] of L.steps.entries()) {
          const q = K[k]; hop(strip[i], 12); await leap(q.x + (k === 'caps' ? (port ? 56 : 84) : 34), q.y + 14, 60, 260); if (shf) { M.tap('shift', true, 'org'); clack(-900); } M.tap(k, true); clack();
          if (k === 'caps') { c ^= 1; M.light(c); click(c); } else { const ch = print(k, c, shf), o = cell[w]; M.strike(X(i), base - fs * 0.2); o.replaceChildren(txt(0, 0, ch, { size: fs, color: ch === guess[w] ? C.sky : C.red }), ch !== guess[w] && rect(-cw * 0.32, fs * 0.1, cw * 0.64, fs * 0.08, C.red)); put(o, { k: 1.45 }); ctx.move(o, { k: 1 }, 130); w++; }
          await ctx.wait(260); M.slide(Math.min(L.steps.length - 1, i + 1)); M.tap(k, false); if (shf) M.tap('shift', false); await ctx.wait(90);
        }
        await ctx.wait(200);
      }
      const lost = async () => { busy = true; go.disabled = true; await rewind(); ctx.keep.guess = ctx.keep.left = null; ctx.lose({ say: `기회를 다 썼습니다. 찍힌 글자는 ${answer}입니다.` }); };
      if (left < 1) lost();
      check = async () => {
        if (busy || ctx.over || guess.includes(null)) return; busy = true; go.disabled = true; const wrong = guess.filter((v, i) => v !== answer[i]).length;
        if (!wrong) { bell(); await rewind(); ctx.keep.guess = ctx.keep.left = null; body.look('happy'); bell(); M.slide(2.5, 260); cell.forEach((o, i) => ctx.wait(i * 70).then(() => hop(o, 24))); hop(cat, 28, 130); hop(thing, 18, 130); await ctx.wait(560); return ctx.win({ stars: left, say: '캡스 락은 꺼져 있다가 고양이가 밟은 뒤로 켜져 있었습니다.' }); }
        left--; tries(left); ctx.keep.left = left; sfx.no(); await wag(M.paper);
        if (!left) return lost();
        ctx.goal(`${['', '한', '두', '세', '네'][wrong]} 글자가 다릅니다. 마지막 글자는 시프트를 누르고 쳤는데 소문자로 찍혔습니다.`); go.disabled = false; busy = false;
      };
      ctx.hint(() => '시프트를 누르고 친 마지막 글자가 소문자입니다. 그때 캡스 락이 켜져 있었는지 생각해 보세요.');
      ctx.stage.__t = { L, keys: K, cells: cell, guess, answer, get busy() { return busy; }, get left() { return left; } };
    }
  },
};
