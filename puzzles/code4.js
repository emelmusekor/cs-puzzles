// 4색 코드: 빛이 바뀔 때마다 글자 하나가 간다. 무슨 글자인지는 앞 빛과 다음 빛이 함께 정한다.
import { C, D, s, obj, put, rect, circ, line, txt, press, range, sfx, tone, ease, calm } from '../js/core.js';
import { NIGHT, SKY, NAME, chip, lantern, lamp, fox, rabbit, city, roof, moon, book, tile, shutter, THING } from './code4.art.js';

/* ── 셈: 표의 이름 'RG' 는 빨강 다음 초록. 신호는 늘 빨강(R)에서 시작한다 ── */
export const COLORS = 'RGBW';
const make = t => Object.fromEntries(t.split(' ').map(q => [q.slice(0, 2), q[2]]));
export const TABLE = make('RGS RBT RWA GRE GBT GWP BRR BGE BWA WRR WGS WBP');
export const OTHER = make('RGT RBR RWS GRA GBR GWP BRT BGS BWE WRP WGE WBT');
export const swapped = (t, a, b) => ({ ...t, [a]: t[b], [b]: t[a] });
export const read = (t, strip) => [...strip].slice(1).map((c, i) => t[strip[i] + c] || '?').join('');
// 낱말을 빛으로 바꾼다. 다 못 보내면 가장 멀리 간 데까지 돌려준다: strip 이 짧으면 막힌 것
export function send(t, word) {
  let best = 'R'; const go = p => { if (p.length > best.length) best = p; if (p.length > word.length) return true; for (const c of COLORS) if (c !== p.at(-1) && t[p.at(-1) + c] === word[p.length - 1] && go(p + c)) return true; return false; };
  return { ok: go('R'), strip: best };
}
// 빛 하나만 바꾸어 목록에 있는 낱말로 만드는 방법 모두
export const repairs = (t, strip, list) => range(strip.length).slice(1).flatMap(i => [...COLORS].filter(c => c !== strip[i] && c !== strip[i - 1] && c !== strip[i + 1]).map(c => [i, c, read(t, strip.slice(0, i) + c + strip.slice(i + 1))])).filter(q => list.includes(q[2]));
// 띠와 낱말의 짝에서 표를 알아낸다. 한 칸에 글자가 둘 이상 들어가면 짝이 틀린 것
export function learn(pairs) { const K = {}; for (const [strip, word] of pairs) [...word].forEach((ch, i) => (K[strip[i] + strip[i + 1]] ||= new Set()).add(ch)); return K; }

export const levels = [
  { kind: 'read', words: ['TAP', 'STEP'], goal: '건너편에서 온 빛을 수첩에서 찾아 글자로 읽으세요.' },
  { kind: 'send', words: ['ART', 'TAPE', 'STRAP'], goal: '이번에는 빛을 켜서 낱말을 보내세요. 빛이 바뀔 때마다 글자 하나가 갑니다.' },
  { kind: 'swap', words: ['STAR', 'TRAP', 'TART'], from: swapped(TABLE, 'BW', 'WB'), goal: '세 낱말이 모두 막힙니다. 수첩에서 글자 두 개를 맞바꾸어 모두 보내세요.' },
  { kind: 'fix', strips: ['RGBWG', 'RGRWB', 'RGBGRB'], list: ['STAR', 'START', 'STRAP', 'STEP', 'TRAP', 'TART', 'TAPE', 'TASTE'], goal: '오는 길에 빛 하나가 바뀌었습니다. 하나만 고쳐 목록에 있는 낱말로 만드세요.' },
  { kind: 'crack', strips: ['RGRBR', 'RWBWR', 'RGBWG'], words: ['TREE', 'STEP', 'TART'], last: ['SEAT', 'TASTE'], goal: '세 낱말을 맞는 띠에 붙여 빈 수첩을 채우세요. 한 칸에는 한 글자만 들어갑니다.', goal2: '채운 수첩을 보고 SEAT와 TASTE를 보내세요.' },
];

const TONE = { R: 392, G: 494, B: 587, W: 784 }, beep = c => tone({ f: TONE[c], t: 0.17, type: 'triangle', g: 0.22 });

export default {
  levels,
  mount(ctx, L) {
    const { svg, port } = ctx.scene(), K = ctx.keep, kind = L.kind, S = port ? 0.72 : 1; ctx.goal(L.goal);
    const [back, mid, wire, front, fx] = range(5).map(() => s('g', {})); svg.append(back, mid, wire, front, fx); fx.setAttribute('pointer-events', 'none');
    const T = (ctx.stage.__t = { kind, get busy() { return busy; } }); let busy = false, touched = !!calm, life = K.life ?? 3; const clear = () => { for (const k in K) delete K[k]; };
    const left = ctx.pips({ n: 3, icon: 'dot', label: '남은 기회' }); left(life);

    /* 도시와 요원 */
    const low = !port && kind === 'crack', town = low ? city(port, [1244, 664], [-24, -46], true) : city(port, undefined, undefined, kind === 'crack' || kind === 'fix'), table = kind === 'crack' ? OTHER : TABLE; back.append(town.g);
    const F = fox(), R = rabbit(), stand = (A, x, y, k) => { const e = obj({ x, y, k }, A.g); back.append(e); A.el = e; A.home = { x, y }; };
    if (port) { if (kind !== 'fix' && kind !== 'crack') { back.append(moon(500, 236, 84)); stand(R, 500, 334, 0.62); stand(F, 96, 334, 0.7); back.append(roof(-60, 330, 262, 700), roof(402, 330, 262, 700)); } }
    else if (kind === 'crack') { stand(F, 800, 640, 0.56); stand(R, 1000, 640, 0.52); back.append(roof(640, 630, 700, 60)); }
    else {
      if (kind !== 'fix') { back.append(moon(1052, 214, 104)); stand(R, 1052, 340, 0.76); back.append(roof(868, 336, 460, 330)); }
      if (kind === 'send' || kind === 'fix') stand(F, 176, 384, 0.86); else { stand(F, 172, 486, 1.02); back.append(roof(-140, 480, 482, 190, [[200, 62], [300, 62], [400, 62]])); }
    }
    // 탐조등: 놓칠 때마다 여우 쪽으로 다가온다
    const [beamA, beamB] = town.beams, edge = low ? -78 : port ? -50 : -52, home = k => town.home[0] + ((edge - town.home[0]) * (3 - k)) / 3.6; let aim = home(life), sway = 0; const paintBeam = () => { put(beamA, { r: aim + Math.sin(sway) * 4 }); put(beamB, { r: town.home[1] + Math.sin(sway * 0.8 + 2) * 5 }); }; paintBeam();
    if (!calm) ctx.loop(dt => { sway += dt / 1500; paintBeam(); });
    const turn = (to, ms) => { const a = aim; return ctx.tween(ms, k => { aim = a + (to - a) * k; paintBeam(); }, ease.inout); };
    async function miss() {
      K.life = --life; left(life); F.face('gasp'); if (F.el) ctx.move(F.el, { y: F.home.y + 18 }, 120); await turn(edge, 300);
      if (life <= 0) { [...beamA.children].forEach(e => e.setAttribute('fill', C.yel)); await ctx.wait(700); clear(); ctx.lose({ say: '탐조등에 들켰습니다.' }); return true; }
      await ctx.wait(240); await turn(home(life), 380); F.face('cool'); if (F.el) ctx.move(F.el, { y: F.home.y }, 200); return false;
    }
    async function win(say, stars = life) { F.face('happy'); R.face('happy'); await ctx.wait(500); clear(); ctx.win({ stars, say }); }

    /* 등을 매단 줄: 등 n+1 개와 그 사이 글자 n 개 */
    const wy = port ? x => 20 + 22 * (1 - ((x - 300) / 330) ** 2) : x => 26 + 30 * (1 - ((x - 600) / 720) ** 2);
    const row = (g, n, xy, k, tw, th, ts) => {
      const lan = range(n + 1).map(i => { const [x, y] = xy(i); const e = obj({ x, y, k }); g.append(e); return e; }), let_ = range(n).map(i => { const a = xy(i), b = xy(i + 1), e = obj({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + 4, k: 1 }); e.setAttribute('pointer-events', 'none'); g.append(e); return e; }), wide = (n > 1 ? xy(1)[0] - xy(0)[0] : 100) / k;
      return { n, lan, let: let_, k, light(i, c, on) { lan[i].c = c; lan[i].replaceChildren(rect(-wide / 2, -72, wide, 144, 'transparent'), lantern(c, on)); }, letter(i, st, ch = '') { const [bg, fg] = { now: [C.white, C.ink], ok: [C.yel, C.ink], bad: [C.red, C.white], ghost: [NIGHT, D.grey], none: [NIGHT, D.grey], plain: [C.white, C.ink] }[st]; let_[i].st = st; let_[i].replaceChildren(tile(ch, tw, th, ts, bg, fg)); } };
    };
    let G = null; const garland = n => { const step = port ? Math.min(132, 500 / n) : 140, cx = port ? 300 : 600, k = port ? 0.74 : 0.96, xy = i => { const x = cx + (i - n / 2) * step; return [x, wy(x) + 46 * k]; }; wire.replaceChildren(line(port ? 'M-20 20 Q300 64 620 20' : 'M-160 24 Q600 88 1360 24', D.grey, 4)); T.G = G = row(wire, n, xy, k, port ? 42 : 58, port ? 56 : 68, port ? 38 : 50); return G; };
    const hop = (e, k = 1.18) => { const b = e.k0 ?? (e.k0 = e.p.k ?? 1); return ctx.move(e, { k: b * k }, 130).then(() => ctx.move(e, { k: b }, 200, ease.back)); };
    const shake = async (e, d = 9) => { const x = e.x0 ?? (e.x0 = e.p.x); for (const q of [-d, d, -d * 0.7, d * 0.5, 0]) await ctx.move(e, { x: x + q }, 48); };

    /* 암호 수첩 */
    const B = book(port
      ? { read: { x: 32, y: 392, hw: 96, cw: 110, hh: 70, ch: 104 }, send: { x: 32, y: 380, hw: 96, cw: 110, hh: 62, ch: 76 }, swap: { x: 32, y: 392, hw: 96, cw: 110, hh: 70, ch: 104 }, fix: { x: 32, y: 338, hw: 96, cw: 110, hh: 58, ch: 80 }, crack: { x: 42, y: 366, hw: 92, cw: 106, hh: 50, ch: 60 } }[kind]
      : { read: { x: 394, y: 190, hw: 82, cw: 84, hh: 66, ch: 86 }, send: { x: 394, y: 190, hw: 82, cw: 84, hh: 66, ch: 86 }, swap: { x: 394, y: 190, hw: 82, cw: 84, hh: 66, ch: 86 }, fix: { x: 376, y: 190, hw: 78, cw: 82, hh: 66, ch: 86, list: 382 }, crack: { x: 676, y: 46, hw: 86, cw: 92, hh: 64, ch: 84 } }[kind]);
    mid.append(B.g); const ts = Math.min(52, B.cells.RG.h * 0.68), tiles = {};
    const face = (el, ch, bg, fg) => el.replaceChildren(rect(-B.cells.RG.w / 2 - 4, -B.cells.RG.h / 2 - 4, B.cells.RG.w + 8, B.cells.RG.h + 8, 'transparent'), tile(ch, B.cells.RG.w, B.cells.RG.h, ts, bg, fg));
    const stick = t => { for (const k in B.cells) { const q = B.cells[k], el = obj({ x: q.x, y: q.y, k: 1 }); face(el, t[k]); front.append(el); tiles[k] = { el, k, ch: t[k] }; } }; T.tiles = tiles; T.B = B;
    // 수첩 칸의 글자가 줄로 날아간다
    async function fly(key, i, st, ms = 320) { const q = B.cells[key], to = G.let[i].p, e = obj({ x: q.x, y: q.y, k: 1 }, tile(tiles[key].ch, 58, 66, 48, C.yel)); fx.append(e); hop(tiles[key].el, 1.14); await ctx.tween(ms, k => put(e, { x: q.x + (to.x - q.x) * k, y: q.y + (to.y - q.y) * k - Math.sin(k * Math.PI) * 40, k: 1 + Math.sin(k * Math.PI) * 0.3 - k * (1 - S * 0.95) }), ease.inout); e.remove(); G.letter(i, st, tiles[key].ch); hop(G.let[i]); }
    // 앞 빛 a 의 줄과 다음 빛 b 의 칸이 밝아진다. from: 줄에 매단 등의 차례, cross: 만나는 글자에 테두리, up: 칸은 아래에서 칸머리로, ms: 그만큼 뒤에 꺼짐(없으면 dark 까지)
    let ray = 0; const lit = [], skin = (q, bg) => { if (q && !q.hide) face(q.el, q.ch, bg || q.bg); }, dark = () => { ray++; lit.splice(0).forEach(f => f()); };
    async function beam(a, b, { from, cross, up, ms } = {}) {
      dark(); const me = ray;
      for (const [ax, c] of [['rows', a], ['cols', b]]) {
        if (!c) continue; const e = B.ray(ax, c, up && ax === 'cols'), ks = [...COLORS].map(o => (ax === 'rows' ? c + o : o + c)), seen = new Map(); if (up && ax === 'cols') ks.reverse(); lit.push(() => { e.remove(); seen.forEach(q => skin(q)); });
        if (from != null && G) hop(G.lan[from + (ax === 'cols')], 1.2); hop(B[ax][c], 1.2); await ctx.tween(260, k => { if (me !== ray) return; e.set(k); ks.forEach((q, j) => { if (!seen.has(q) && k * 4 > j + 0.3) { seen.set(q, tiles[q]); skin(tiles[q], C.yel); } }); }, ease.line); if (me !== ray) return false;
      }
      if (cross) { const q = tiles[a + b], z = B.cells[a + b]; q.el.replaceChildren(rect(-z.w / 2 - 7, -z.h / 2 - 7, z.w + 14, z.h + 14, C.ink), tile(q.ch, z.w, z.h, ts, C.yel)); hop(q.el, 1.16); }
      if (ms) { await ctx.wait(ms); if (me !== ray) return false; dark(); } return true;
    }
    // 받은 물건이 여우에게 날아간다
    async function gift(w) { if (!F.el || !R.el) return; const a = R.home, b = F.home, e = obj({ x: a.x, y: a.y - 90, k: 0.2 }, THING[w]()); fx.append(e); R.face('happy'); sfx.slide(); await ctx.tween(760, k => put(e, { x: a.x + (b.x - a.x) * k, y: a.y - 90 + (b.y - a.y - 10) * k - Math.sin(k * Math.PI) * (port ? 90 : 60), r: -k * 360, k: (0.3 + Math.sin(k * Math.PI) * 1.1) * (port ? 0.8 : 1) }), ease.inout); e.remove(); F.face('happy'); sfx.drop(); ctx.wait(700).then(() => { if (!ctx.over) { F.face('cool'); R.face('cool'); } }); }

    /* 낱말 카드: 토끼네 건물 벽(가로), 두 요원 사이(세로) */
    const cards = (words, hide) => words.map((w, i) => {
      const cw = port ? 190 : 306, ch = port ? 56 : 80, x = port ? 302 : 1034, y = port ? 164 + i * 62 : 412 + i * 88, tw = port ? 27 : w.length > 4 ? 37 : 40, g = obj({ x, y, k: 1 }); mid.append(g);
      const set = (st, k = -1, c) => { const show = !hide || st === 'ok', x0 = port ? 22 : 32, extra = st === 'stuck' ? tw : 0, W = w.length * tw + extra, on = st === 'ok' ? C.yel : st === 'todo' ? D.sky : C.white; let x = x0 - W / 2 + tw / 2; const kids = [rect(-cw / 2, -ch / 2, cw, ch, on), rect(-cw / 2, ch / 2 - 6, cw, 6, st === 'ok' ? D.yel : st === 'todo' ? NIGHT : D.white)];
        if (show) kids.push(rect(-cw / 2, -ch / 2, port ? 54 : 84, ch, SKY)); kids.push(show ? s('g', { transform: `translate(${-cw / 2 + (port ? 27 : 42)} -1) scale(${port ? 0.44 : 0.68})` }, THING[w]()) : txt(0, port ? 11 : 15, '?', { size: port ? 38 : 50, color: st === 'todo' ? C.white : C.ink }));
        if (show) [...w].forEach((t, j) => { if (st === 'stuck' && j === k) { kids.push(s('g', { transform: `translate(${x} -2)` }, chip(c, tw - 3, port ? 30 : 38))); x += tw; kids.push(rect(x - tw / 2 + 1, port ? -20 : -26, tw - 2, port ? 36 : 48, C.red)); } kids.push(txt(x, port ? 9 : 12, t, { size: port ? 30 : 42, color: st === 'todo' ? C.white : st === 'stuck' && j === k ? C.white : st === 'stuck' && j > k ? D.grey : C.ink })); x += tw; });
        g.replaceChildren(...kids); };
      return { w, g, set };
    });

    /* 신호 상자: 누르는 등 네 개 */
    const box = (on, y0) => {
      const g = s('g', {}); (port ? mid : front).append(g); g.append(port ? rect(14, y0, 572, 960 - y0 + 6, NIGHT) : rect(18, 384, 316, 246, NIGHT), port ? rect(14, y0, 572, 8, C.grey) : rect(18, 384, 316, 10, C.grey));
      return Object.fromEntries([...COLORS].map((c, i) => { const w = port ? 128 : 140, h = port ? Math.min(140, 936 - y0) : 104, el = obj(port ? { x: 84 + i * 144, y: y0 + 18 + h / 2, k: 1 } : { x: 98 + (i % 2) * 156, y: 456 + Math.floor(i / 2) * 116, k: 1 }, lamp(c, w, h)); front.append(el); if (on) press(el, () => on(c), NAME[c] + ' 켜기'); return [c, { el, c }]; }));
    };
    const nudge = async fn => { await ctx.wait(1500); while (!touched && !ctx.over) { await fn(); await ctx.wait(2200); } };
    ({ read: reading, send: sending, swap: swapping, fix: fixing, crack: cracking })[kind]();

    /* 1단계: 빛을 글자로 */
    async function reading() {
      stick(table); let r = K.r || 0, k = K.k || 0, w, st; const list = cards(L.words, true);
      const focus = () => { range(G.n + 1).forEach(i => { const on = i === k || i === k + 1; G.light(i, st[i], on); put(G.lan[i], { k: G.k * (on ? 1.1 : 0.94) }); G.lan[i].k0 = G.lan[i].p.k; }); if (k < G.n) G.letter(k, 'now', '?'); }, lead = () => (r || k > 1 || k >= w.length ? dark() : beam(st[k], k ? null : st[k + 1], { from: k, cross: !k }));
      async function round(first) {
        busy = true; w = L.words[r]; st = send(table, w).strip; garland(w.length); list.forEach((c, i) => c.set(i < r ? 'ok' : i === r ? 'now' : 'todo')); range(w.length).forEach(i => G.letter(i, i < k ? 'ok' : 'none', i < k ? w[i] : ''));
        range(G.n + 1).forEach(i => G.light(i, null)); if (first) await ctx.wait(250); R.face('happy'); for (const i of range(G.n + 1)) { G.light(i, st[i], true); beep(st[i]); hop(G.lan[i]); await ctx.wait(210); } R.face('cool'); focus(); busy = false; lead();
      }
      for (const key in tiles) press(tiles[key].el, () => pick(key), `${NAME[key[0]]} 다음 ${NAME[key[1]]}, ${table[key]}`);
      async function pick(key) {
        if (busy || ctx.over) return; touched = busy = true; const good = table[key] === w[k]; beep(key[1]); await fly(key, k, good ? 'ok' : 'bad');
        if (!good) { sfx.no(); beam(st[k], st[k + 1], { from: k }); await shake(G.let[k]); if (await miss()) return; await ctx.wait(420); G.letter(k, 'now', '?'); busy = false; lead(); return; }
        sfx.drop(); K.k = ++k; if (k < w.length) { focus(); busy = false; lead(); return; }
        dark(); focus(); sfx.ok(); list[r].set('ok'); hop(list[r].g, 1.1); await ctx.wait(260); await gift(w); K.k = k = 0; K.r = ++r; if (r >= L.words.length) return win('건너편에서 온 낱말을 모두 읽었습니다.'); await ctx.wait(450); round();
      }
      Object.assign(T, { want: () => w[k], strip: () => st.slice(k, k + 2) }); await round(true);
      nudge(async () => { if (busy) return; if (r || k) return beam(st[k], null, { from: k, ms: 1500 }); await hop(tiles[st[0] + st[1]].el, 1.14); });
      ctx.hint(() => { if (!busy) beam(st[k], st[k + 1], { from: k, ms: 2600 }).then(ok => ok && lead()); return '왼쪽에서 앞 빛을, 위에서 다음 빛을 찾으세요. 두 줄이 만나는 칸의 글자입니다.'; });
    }

    /* 2단계: 글자를 빛으로 */
    async function sending() {
      stick(table); let r = K.r || 0, st = K.st || 'R', w; const list = cards(L.words), lamps = box(push, 782); T.lamps = lamps;
      const paint = () => { range(G.n + 1).forEach(i => G.light(i, st[i] || null, i === st.length - 1)); range(G.n).forEach(i => G.letter(i, i < st.length - 1 ? 'ok' : i === st.length - 1 ? 'now' : 'ghost', w[i])); }, lead = () => (r ? dark() : beam(st.at(-1), null, { from: st.length - 1 }));
      const round = () => { w = L.words[r]; garland(w.length); list.forEach((c, i) => c.set(i < r ? 'ok' : i === r ? 'now' : 'todo')); paint(); lead(); };
      async function push(c) {
        if (busy || ctx.over) return; touched = true; const a = st.at(-1), i = st.length - 1; hop(lamps[c].el, 0.9); if (c === a) { sfx.no(); shake(G.lan[i], 6); return; }
        busy = true; beep(c); G.light(i, a); G.light(i + 1, c, true); hop(G.lan[i + 1]); const good = table[a + c] === w[i]; await fly(a + c, i, good ? 'ok' : 'bad');
        if (!good) { sfx.no(); beam(a); await shake(G.let[i]); if (await miss()) return; await ctx.wait(300); paint(); busy = false; lead(); return; }
        K.st = st += c; sfx.drop(); if (st.length <= w.length) { paint(); busy = false; lead(); return; }
        dark(); sfx.ok(); list[r].set('ok'); hop(list[r].g, 1.1); await ctx.wait(260); await gift(w); K.st = st = 'R'; K.r = ++r; if (r >= L.words.length) return win('낱말 세 개를 모두 빛으로 보냈습니다.'); await ctx.wait(400); round(); busy = false;
      }
      round(); Object.assign(T, { next: () => send(table, w).strip[st.length], strip: () => st });
      nudge(async () => { if (busy) return; const a = st.at(-1), b = send(table, w).strip[st.length]; await beam(a, b, { cross: true, up: true }); if (touched || busy) return; await hop(lamps[b].el, 1.12); await ctx.wait(500); if (!touched && !busy) lead(); });
      ctx.hint(() => { if (!busy) beam(st.at(-1), null, { from: st.length - 1, ms: 2600 }).then(ok => ok && lead()); return '지금 켜진 빛의 줄에서 보낼 글자를 찾으세요. 그 칸의 맨 위 색이 다음 빛입니다.'; });
    }

    /* 3단계: 잘못 적힌 수첩 고치기 */
    async function swapping() {
      let t = K.t || { ...L.from }, swaps = K.swaps || 0; stick(t); const list = cards(L.words), bad = K.bad || {}; const paint = () => list.forEach(c => { const b = bad[c.w]; b ? c.set('stuck', ...b) : c.set('now'); }); paint();
      const [go] = ctx.actions([{ label: '보내 보기', main: true, icon: 'go', on: () => test() }]); go.disabled = true; ctx.hint(() => { const b = Object.values(bad)[0]; if (b && !busy) beam(b[1], null, { ms: 2600 }); return '빨갛게 막힌 글자를 보세요. 그 앞의 빛 줄에 그 글자가 있어야 합니다.'; }); const slots = Object.keys(B.cells).map(k => { const q = B.cells[k]; return { el: q.back, k, hit: [q.x - q.w / 2, q.y - q.h / 2, q.w, q.h] }; }), items = Object.values(tiles).map(q => ((q.label = `${NAME[q.k[0]]} 다음 ${NAME[q.k[1]]} 칸의 ${q.ch}`), q));
      ctx.dnd(svg, { items, slots, can: (it, q) => it.k !== q.k, locked: () => busy || ctx.over, drop(it, q) {
        const to = k => ({ x: B.cells[k].x, y: B.cells[k].y, k: 1, r: 0 }); if (!q) { ctx.move(it.el, to(it.k), 220, ease.back); return; } touched = true; const o = items.find(z => z.k === q.k), a = it.k; t = swapped(t, a, q.k); [it.k, o.k] = [o.k, a]; ctx.move(it.el, to(it.k), 200); ctx.move(o.el, to(o.k), 320); sfx.drop(); tiles[it.k] = it; tiles[o.k] = o;
        swaps = Object.keys(t).every(k => t[k] === L.from[k]) ? 0 : swaps + 1; K.t = t; K.swaps = swaps; go.disabled = !swaps; } });
      let rush = false; svg.addEventListener('pointerdown', () => { rush = busy; }); const pace = ms => ms * (rush ? 0.15 : K.shown ? 0.65 : 1);
      async function run(w, card) { // 낱말 하나를 보내 본다. 그림판을 누르면 빨리 감는다
        const p = send(t, w); garland(w.length); range(G.n + 1).forEach(i => G.light(i, i ? null : 'R', !i)); range(G.n).forEach(i => G.letter(i, 'ghost', w[i])); card.set('now'); await ctx.wait(pace(200));
        for (let i = 1; i < p.strip.length; i++) { G.light(i - 1, p.strip[i - 1]); G.light(i, p.strip[i], true); beep(p.strip[i]); await fly(p.strip[i - 1] + p.strip[i], i - 1, 'ok', pace(320)); }
        if (p.ok) { delete bad[w]; card.set('ok'); hop(card.g, 1.08); sfx.ok(); } else { const i = p.strip.length - 1; bad[w] = [i, p.strip[i]]; G.letter(i, 'bad', w[i]); sfx.no(); beam(p.strip[i]); await shake(G.let[i]); card.set('stuck', i, p.strip[i]); }
        K.bad = bad; await ctx.wait(pace(p.ok ? 260 : 640)); dark(); return p.ok;
      }
      async function test(show) { busy = true; rush = false; go.disabled = true; let ok = true; for (const c of list) ok = (await run(c.w, c)) && ok; if (show) { K.shown = 1; busy = false; return; } if (ok) { for (const c of list) gift(c.w), await ctx.wait(170); await ctx.wait(700); return win(swaps === 1 ? '글자 두 개를 맞바꾸어 세 낱말을 모두 보냈습니다.' : '세 낱말을 모두 보냈습니다. 한 번만 맞바꾸어도 됩니다.', Math.min(life, swaps === 1 ? 3 : swaps === 2 ? 2 : 1)); } if (await miss()) return; busy = false; }
      T.table = () => t; garland(4); range(5).forEach(i => G.light(i, i ? null : 'R', !i)); range(4).forEach(i => G.letter(i, 'ghost', L.words[0][i])); if (!K.shown) { busy = true; await ctx.wait(500); await test(true); } else go.disabled = !swaps;
      nudge(async () => { for (const q of Object.values(tiles)) { if (touched) return; hop(q.el, 1.08); await ctx.wait(50); } });
    }

    /* 4단계: 바뀐 빛 하나 되돌리기 */
    function fixing() {
      stick(table); let r = K.r || 0, st; const done = L.strips.slice(0, r).map(q => repairs(table, q, L.list)[0][2]), lamps = box(null, 748), items = Object.values(lamps), words = {};
      L.list.forEach((w, i) => { const cw = port ? 138 : 176, ch = port ? 72 : 92, x = port ? 77 + (i % 4) * 149 : 900 + (i % 2) * 184, y = port ? 178 + Math.floor(i / 4) * 80 : 238 + Math.floor(i / 2) * 104, g = obj({ x, y, k: 1 }); mid.append(g); words[w] = { g, set(on) { g.replaceChildren(rect(-cw / 2, -ch / 2, cw, ch, on ? C.yel : C.white), rect(-cw / 2, ch / 2 - 6, cw, 6, on ? D.yel : D.white), rect(-cw / 2, -ch / 2, port ? 46 : 68, ch, SKY), s('g', { transform: `translate(${-cw / 2 + (port ? 23 : 34)} -1) scale(${port ? 0.4 : 0.56})` }, THING[w]()), txt(port ? 23 : 34, port ? 9 : 11, w, { size: port ? 29 : 34 })); } }; words[w].set(done.includes(w)); });
      let slots = []; const show = (flash = []) => { range(G.n + 1).forEach(i => G.light(i, st[i], flash.includes(i))); const w = read(table, st); range(G.n).forEach(i => G.letter(i, 'plain', w[i])); };
      const dnd = ctx.dnd(svg, { items: items.map(q => ((q.label = NAME[q.c]), q)), slots, can: (it, q) => it.c !== st[q.i] && it.c !== st[q.i - 1] && it.c !== st[q.i + 1], locked: () => busy || ctx.over, drop });
      const homes = Object.fromEntries(items.map(q => [q.c, { ...q.el.p }]));
      function round() { st = L.strips[r]; slots.forEach(q => dnd.removeSlot(q)); garland(st.length - 1); show(); slots = range(st.length).slice(1).map(i => { const p = G.lan[i].p, w = port ? 84 : 92, h = port ? 92 : 108; const q = { el: G.lan[i], i, hit: [p.x - w / 2, p.y - h / 2, w, h], label: `${i + 1}째 빛` }; dnd.addSlot(q); return q; }); T.strip = () => st; T.slots = slots; T.lamps = lamps; }
      async function drop(it, q) {
        ctx.move(it.el, homes[it.c], q ? 1 : 240); if (!q) return; touched = busy = true; const old = st, i = q.i; st = st.slice(0, i) + it.c + st.slice(i + 1); show([i]); beep(it.c); hop(G.lan[i], 1.25); for (const j of [i - 1, i]) if (j < G.n) hop(G.let[j]); await ctx.wait(420); const w = read(table, st);
        if (!L.list.includes(w)) { for (const j of [i - 1, i]) if (j < G.n) G.letter(j, 'bad', w[j]); sfx.no(); await shake(G.lan[i]); if (await miss()) return; st = old; show(); busy = false; return; }
        range(G.n).forEach(j => G.letter(j, 'ok', w[j])); range(G.n + 1).forEach(j => G.light(j, st[j], true)); words[w].set(true); hop(words[w].g, 1.14); sfx.ok(); K.r = ++r; await ctx.wait(1000); if (r >= L.strips.length) return win('바뀐 빛을 모두 찾아 되돌렸습니다.'); round(); busy = false;
      }
      round(); nudge(async () => { for (const q of items) { if (touched) return; hop(q.el, 1.06); await ctx.wait(110); } });
      ctx.hint(() => '빛 하나가 바뀌면 그 앞뒤 글자만 달라집니다. 나머지 글자가 같은 낱말을 찾으세요.');
    }

    /* 5단계: 빈 수첩 채우고 새 낱말 보내기 */
    function cracking() {
      const step = port ? 112 : 122, cx = port ? 300 : 308, lk = port ? 0.7 : 0.8, tw = port ? 42 : 50, th = port ? 52 : 58, ys = port ? [42, 124, 206] : [56, 152, 248], hy = port ? 296 : 350, hx = port ? [102, 300, 498] : [108, 308, 508], known = {}, hk = 0.86; let open = K.open || false, st = K.st || 'R', clashed = false; if (open) ctx.goal(L.goal2);
      const blank = { ...OTHER }; for (const k in B.cells) { const q = B.cells[k], el = obj({ x: q.x, y: q.y, k: 1 }); front.append(el); tiles[k] = { el, k, ch: blank[k] }; }
      const strips = L.strips.map((q, i) => { const g = s('g', {}); mid.append(g); const bar = rect(cx - step * 2 - 46, ys[i] - (port ? 38 : 44), step * 4 + 92, port ? 76 : 88, NIGHT); g.append(bar); const N = row(g, 4, j => [cx + (j - 2) * step, ys[i]], lk, tw, th, port ? 36 : 42); range(5).forEach(j => N.light(j, q[j])); N.let.forEach(e => e.replaceChildren(rect(-tw / 2, -th / 2, tw, th, D.sky))); return { el: g, q, i, N, y: ys[i], hit: [cx - step * 2 - 46, ys[i] - 40, step * 4 + 92, 80], label: `${i + 1}째 띠`, card: null }; });
      const words = L.words.map((w, i) => { const parts = [...w].map((t, j) => obj({ x: (j - 1.5) * (tw - 1), y: 0 }, tile(t, tw, th, port ? 36 : 42))), el = obj({ x: hx[i], y: hy, k: hk }, rect(-tw * 2 - 8, port ? -50 : -47, tw * 4 + 16, port ? 100 : 94, 'transparent'), ...parts); front.append(el); return { w, el, parts, i, label: w, slot: null, wide(on, ms = 240) { parts.forEach((p, j) => ctx.move(p, { x: (j - 1.5) * (on ? step : tw - 1), y: on ? 4 : 0 }, ms, ease.back)); } }; });
      T.words = words; T.strips = strips;
      function table2(quiet) { // 붙인 낱말에서 수첩을 채운다
        const kn = learn(strips.filter(q => q.card).map(q => [q.q, q.card.w])); let clash = false; const hot = new Set();
        for (const k in tiles) { const a = [...(kn[k] || [])], e = tiles[k].el, was = known[k] || ''; known[k] = a.join(''); tiles[k].hide = a.length !== 1; if (a.length > 1) { clash = true; hot.add(k); } const w = B.cells.RG.w, h = B.cells.RG.h; e.replaceChildren(...(!a.length ? [] : a.length === 1 ? [tile(a[0], w, h, ts)] : [tile('', w, h, ts, C.red), ...a.map((t, i) => txt((i - (a.length - 1) / 2) * w * 0.42, ts * 0.32, t, { size: ts * 0.92, color: C.white })), line(`M0 ${-h * 0.42} L-5 ${-h * 0.1} 5 ${h * 0.08} 0 ${h * 0.36}`, C.white, 4)])); if (!quiet && known[k] !== was && a.length) { hop(e, 1.16); } }
        strips.forEach(q => q.card?.parts.forEach((p, j) => p.replaceChildren(tile(q.card.w[j], tw, th, port ? 36 : 42, hot.has(q.q[j] + q.q[j + 1]) ? C.red : C.white, hot.has(q.q[j] + q.q[j + 1]) ? C.white : C.ink)))); words.forEach(w => { if (!w.slot) w.parts.forEach((p, j) => p.replaceChildren(tile(w.w[j], tw, th, port ? 36 : 42))); }); return clash;
      }
      const goHome = (it, ms = 260) => { if (it.slot) it.slot.card = null; it.slot = null; it.wide(false, ms); ctx.move(it.el, { x: hx[it.i], y: hy, k: hk }, ms); it.el.k0 = hk; }, place = (it, q, ms = 200) => { q.card = it; it.slot = q; it.wide(true, ms); ctx.move(it.el, { x: cx, y: q.y, k: 1 }, ms); it.el.k0 = 1; };
      ctx.dnd(svg, { items: words, slots: strips, can: (it, q) => it.slot !== q, locked: () => open || busy || ctx.over, lift: it => it.slot && it.wide(false, 120), tap: it => (it.slot ? null : undefined), drop(it, q) {
        touched = true; const from = it.slot; if (from) from.card = null; it.slot = null; if (!q) goHome(it); else { if (q.card) goHome(q.card); place(it, q); } sfx.drop(); const clash = table2(), fresh = clash && !clashed; clashed = clash; K.on = Object.fromEntries(strips.filter(z => z.card).map(z => [z.i, z.card.w])); if (fresh) bump(); else if (clash) sfx.no(); else if (strips.every(z => z.card)) unlock(); } });
      // 한 칸에 두 글자가 들어가면 기회가 하나 준다
      async function bump() { busy = true; sfx.no(); await ctx.wait(420); if (await miss()) return; busy = false; }
      /* 새 낱말 */
      const sy = port ? 724 : 452, sg = s('g', {}), by = port ? 774 : 508, lamps = {}; mid.append(rect(14, sy - (port ? 46 : 56), port ? 572 : 600, 960, NIGHT), rect(14, by, port ? 572 : 600, 8, C.grey), sg); T.lamps = lamps; let r = K.r || 0, w = L.last[r], NG = null;
      const aimAt = () => { w = L.last[r]; const n = w.length, d = n > 4 ? (port ? 92 : 100) : step; sg.replaceChildren(); NG = row(sg, n, j => [cx + (j - n / 2) * d, sy], n > 4 ? lk * 0.88 : lk, tw * (n > 4 ? 0.86 : 1), th, port ? 36 : 42); };
      for (const [i, c] of [...COLORS].entries()) { const lw = port ? 128 : 134, lh = port ? 140 : 96, el = obj({ x: port ? 84 + i * 144 : 92 + i * 145, y: by + 20 + lh / 2, k: 1 }); front.append(el); lamps[c] = { el, c, on(v) { el.replaceChildren(lamp(c, lw, lh, !v)); } }; press(el, () => push(c), NAME[c] + ' 켜기'); el.setAttribute('aria-disabled', open ? 'false' : 'true'); if (!open) { put(el, { k: 0.9 }); el.setAttribute('visibility', 'hidden'); } }
      // 수첩을 다 채울 때까지 신호 상자는 셔터로 닫혀 있다. 누르면 낱말이 튄다
      const SH = open ? null : shutter(port ? 572 : 600, port ? 420 : 380, port ? 140 : 122), wave = async () => { for (const q of words) if (!q.slot) { hop(q.el, 1.08); await ctx.wait(110); } };
      if (SH) { SH.g.setAttribute('transform', `translate(14 ${sy - (port ? 46 : 56)})`); front.append(SH.g); press(SH.g, () => { sfx.no(); shake(SH.lock, 7); wave(); }, '잠긴 신호 상자'); }
      const paint = () => { range(w.length + 1).forEach(i => NG.light(i, open || !i ? st[i] || null : null, open && i === st.length - 1)); range(w.length).forEach(i => NG.letter(i, !open ? 'ghost' : i < st.length - 1 ? 'ok' : i === st.length - 1 ? 'now' : 'ghost', w[i])); }, lampsOn = () => { for (const c in lamps) lamps[c].on(open); };
      async function unlock() { busy = true; await ctx.wait(420); sfx.ok(); strips.forEach(q => q.card.parts.forEach((p, j) => p.replaceChildren(tile(q.card.w[j], tw, th, port ? 36 : 42, C.yel)))); for (const k in tiles) if (known[k]) { hop(tiles[k].el, 1.1); await ctx.wait(26); } K.open = open = true; ctx.goal(L.goal2); paint(); lampsOn(); for (const c in lamps) lamps[c].el.setAttribute('visibility', 'visible');
        hop(SH.lock, 1.16); await ctx.tween(150, SH.hasp); await ctx.wait(170); sfx.slide(); await ctx.tween(520, SH.open, ease.inout); SH.g.remove();
        for (const c in lamps) { lamps[c].el.setAttribute('aria-disabled', 'false'); beep(c); ctx.move(lamps[c].el, { k: 1 }, 220, ease.back); await ctx.wait(90); } busy = false; }
      // 보낸 낱말이 옥상에 나타난다: 의자에 앉아 타르트를 맛본다
      const landed = (i, quick) => { const e = obj(port ? { x: 300, y: 500, k: 0.3 } : { x: 500, y: sy, k: 0.3 }, THING[i ? 'TART' : 'SEAT']()); (port ? fx : back).append(e); const z = i ? { x: 1092, y: 614, k: 0.72 } : { x: 902, y: 606, k: 1 }; if (port) return quick ? e.remove() : ctx.move(e, { k: 2.6 }, 420, ease.back).then(() => ctx.wait(420)).then(() => ctx.move(e, { k: 0.01 }, 200)).then(() => e.remove()); return ctx.move(e, z, quick ? 1 : 560, ease.back); };
      async function push(c) {
        if (!open || busy || ctx.over) return; const a = st.at(-1), i = st.length - 1, key = a + c; hop(lamps[c].el, 0.9); if (c === a) { sfx.no(); shake(NG.lan[i], 6); return; }
        busy = true; beep(c); NG.light(i, a); NG.light(i + 1, c, true); hop(NG.lan[i + 1]); const good = OTHER[key] === w[i]; if (!known[key]) { known[key] = OTHER[key]; Object.assign(tiles[key], { hide: false, bg: C.water }); skin(tiles[key]); } G = NG; await fly(key, i, good ? 'ok' : 'bad');
        if (!good) { sfx.no(); beam(a); await shake(NG.let[i]); if (await miss()) return; await ctx.wait(300); dark(); paint(); busy = false; return; }
        K.st = st += c; sfx.drop(); if (st.length <= w.length) { paint(); busy = false; return; }
        sfx.ok(); F.face('happy'); R.face('happy'); await landed(r); K.st = st = 'R'; K.r = ++r; if (r >= L.last.length) return win('빈 수첩을 채우고 새 낱말 두 개를 보냈습니다.'); await ctx.wait(300); F.face('cool'); R.face('cool'); aimAt(); paint(); busy = false;
      }
      aimAt(); lampsOn(); range(r).forEach(i => landed(i, true));
      if (K.on) for (const [i, x] of Object.entries(K.on)) place(words.find(z => z.w === x), strips[i], 1); clashed = table2(true); paint();
      Object.assign(T, { next: () => send(OTHER, w).strip[st.length], last: () => st.at(-1), open: () => open });
      nudge(wave); G = NG;
      ctx.hint(() => { if (!open) return '같은 글자로 시작하는 낱말은 띠도 똑같이 시작합니다.'; if (!busy) beam(st.at(-1), null, { ms: 2600 }); return '지금 켜진 빛의 줄에서 보낼 글자를 찾으세요. 그 칸의 맨 위 색이 다음 빛입니다.'; });
    }
  },
};
