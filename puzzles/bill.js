// 지폐 감별: 지폐마다 까만 칸과 하얀 칸 무늬가 다르다. 몇 칸만 보고 지폐를 가려낸다.
import { C, D, s, obj, put, poly, rect, line, range, cnt, josa, rng, shuffle, sfx, tone, noise, press, ease } from '../js/core.js';
import { note, mark, mini, envelope, till, eye, gate, drawer, cross, siren, gear, coins, wad, belt, ring as redRing } from './bill.art.js';

// 무늬: 왼쪽 위 칸부터 까만 칸 1, 하얀 칸 0
export const CELLS = { 천: '0101100101010100', 오천: '1101101110001100', 만: '0101110111010100', 오만: '0010110101100001', 달러: '0110100110100111', 엔: '0101010100111011', 유로: '1011010011010011', 위안: '1110100001000011' };
const NTH = ['첫째', '둘째', '셋째', '넷째'];
const NAME = { 천: '천 원', 오천: '오천 원', 만: '만 원', 오만: '오만 원', 달러: '달러', 엔: '엔', 유로: '유로', 위안: '위안' };

// feed 는 기계에 넣는 차례. 이름 뒤 * 는 얼룩진 지폐, ! 는 가짜. 칸 번호는 왼쪽 위부터 1~16.
export const levels = [
  { feed: '천 오천 만', holes: [1, 2, 6], total: 12, room: 5, goal: '구멍 세 칸만 보고 지폐를 알맞은 통에 넣으세요. 줄이 밀리면 안 됩니다.', tip: '구멍에 보이는 칸과 위에 걸린 지폐의 노란 테두리 칸을 맞추어 보세요.' },
  { feed: '천 오천 만', eyes: 2, goal: '기계는 돋보기를 놓은 칸만 봅니다. 두 칸으로 지폐 세 가지를 나누세요.', tip: '천 원과 만 원은 어느 칸이 다를까요?', say: '두 칸만 보고 지폐 세 가지를 나누었습니다.' },
  { feed: '천 오천 만 오만', eyes: 2, goal: '오만 원이 들어왔습니다. 두 칸으로 네 가지를 나누세요.', tip: '두 장은 까맣고 두 장은 하얀 칸을 찾아 보세요.', say: '두 칸으로는 네 가지까지 나눌 수 있습니다.' },
  { feed: '천 오천 만 오만 달러 엔 유로 위안', eyes: 3, goal: '다른 나라 지폐까지 여덟 가지입니다. 세 칸으로 나누세요.', tip: '네 장은 까맣고 네 장은 하얀 칸부터 찾아 보세요.', say: '한 칸을 더 보자 여덟 가지까지 나누었습니다.' },
  { feed: '오천 만 오만 오천* 만* 오만* 만! 오만!', eyes: 3, stain: { 오천: [6, 7, 10], 만: [7, 8, 11, 12], 오만: [8, 12, 15, 16] }, fake: { 만: [5, 9, 11], 오만: [2, 10, 16] }, goal: '얼룩진 지폐는 같은 지폐와 한 통에 모으고, 가짜는 진짜와 섞이지 않게 하세요.', tip: '얼룩이 덮은 칸은 까맣게 읽힙니다. 가짜는 진짜와 어느 칸이 다를까요?', say: '얼룩진 지폐는 제 통에 들어가고 가짜는 따로 모였습니다.' },
];

/* ── 셈 ── */
// 무늬를 돌리고 뒤집는 여덟 가지. 다시 할 때마다 바꾸면 되는 자리도 바뀐다.
export const turn = v => i => { let x = i % 4, y = i >> 2; if (v & 4) x = 3 - x; for (let k = v & 3; k--; ) [x, y] = [3 - y, x]; return y * 4 + x; };
export function notes(L, v = 0) {
  const to = turn(v);
  return L.feed.split(' ').map((w, id) => {
    const kind = w.replace(/[*!]/, ''), dirty = w.endsWith('*'), fake = w.endsWith('!'), spot = dirty ? L.stain[kind] : [], odd = fake ? L.fake[kind] : [], cells = [];
    [...CELLS[kind]].forEach((c, i) => { cells[to(i)] = spot.includes(i + 1) ? 1 : odd.includes(i + 1) ? 1 - c : +c; });
    return { id, kind, fake, cells, stain: dirty && spot.map(i => to(i - 1)) };
  });
}
// 돋보기를 놓은 칸 차례로 까만 칸은 왼쪽, 하얀 칸은 오른쪽. 끝에 닿는 통 번호
export const bin = (n, eyes) => eyes.reduce((b, c) => b * 2 + (n.cells[c] ? 0 : 1), 0);
// 차례로 넣으면 어느 통에 들어가고, 잘못이면 누구와 얽혔는지
export function sort(list, eyes) {
  const own = {};
  return list.map(n => {
    const b = bin(n, eyes), was = own[b], twin = n.stain && list.find(m => m.kind === n.kind && !m.stain && !m.fake);
    own[b] ??= n;
    return { n, b, bad: n.fake ? (was && !was.fake ? was : null) : twin ? (bin(twin, eyes) === b ? null : twin) : was || null };
  });
}
export const works = (list, eyes) => sort(list, eyes).every(r => !r.bad);
export function answers(L, v = 0) {
  const N = notes(L, v), out = [], go = (a, i) => { if (a.length === L.eyes) return void (works(N, a) && out.push(a)); for (let c = i; c < 16; c++) go([...a, c], c + 1); };
  go([], 0); return out;
}
// 첫 단계에서 봉투가 오는 차례. 같은 지폐가 세 번 이어지지 않는다.
export function line12(L, seed) { const K = L.feed.split(' '), r = rng(seed); let a; do a = shuffle(range(L.total).map(i => K[i % 3]), r); while (a.some((k, i) => k === a[i + 1] && k === a[i + 2])); return a; }

export default { levels, mount: (ctx, L) => (L.holes ? desk : machine)(ctx, L) };

/* ══ 첫 단계: 창구 ══ */
function desk(ctx, L) {
  const { svg, H, port } = ctx.scene({ port: [600, 880] }), keep = ctx.keep, holes = L.holes.map(i => i - 1), base = notes(L);
  const st = (keep.st ??= { done: 0, miss: 0, seed: (keep.seed = (keep.seed ?? 4) + 1) }), order = line12(L, st.seed);
  ctx.goal(L.goal); ctx.hint(() => L.tip);
  const chance = ctx.pips({ n: 3, icon: 'dot', label: '남은 기회' }), rest = ctx.meter({ label: '남은 봉투', unit: '장' });
  const G = port ? { x: [104, 300, 496], card: [186, 106, 70], tw: 172, th: 112, ty: 206, me: [306, 456, 1.42], bar: 590, q: i => [76 + i * 112, 0.48], qy: 743, qb: 789, siren: [64, 408] } : { x: [236, 600, 964], card: [316, 120, 82], tw: 290, th: 122, ty: 226, me: [330, 448, 1.12], bar: 554, q: i => [566 + i * 148, 0.6], qy: 498, qb: 554, siren: [1112, 390] };
  const add = (...e) => svg.append(...e.flat(9).filter(Boolean));

  /* 벽에 걸린 견본과 돈통 */
  add(rect(-700, 0, 2600, 9, C.white), rect(-700, 9, 2600, 5, D.white));
  const counter = G.ty + G.th / 2, shelf = G.card[2] + G.card[1] / 2 + 8; add(rect(-700, shelf, 2600, counter - shelf, C.grey), rect(-700, shelf, 2600, 7, C.white), rect(-700, counter, 2600, 22, C.white), rect(-700, counter + 22, 2600, 8, D.white));
  const T = base.map((n, i) => {
    const x = G.x[i], [w, h, y] = G.card, art = note(n, w, h), b = till(n.kind, G.tw, G.th), pile = s('g', {}), zone = rect(x - w / 2 - 6, 8, w + 12, counter + 8, 'transparent'), card = obj({ x, y }, art);
    holes.forEach(c => art.append(mark(1, art.box(c), art.u)));
    add([-w / 2 + 26, w / 2 - 26].map(d => rect(x + d - 5, 4, 10, y - h / 2 + 4, C.yel)), card, s('g', { transform: `translate(${x} ${G.ty})` }, b.back), pile);
    const front = obj({ x, y: G.ty }, b.front); add(front);
    return { n, kind: n.kind, x, y: G.ty, pile, card, front, el: zone, hit: [x - w / 2 - 6, 8, w + 12, counter + 8], label: NAME[n.kind] + ' 통' };
  });

  /* 벨트와 소품 */
  add(range(9).map(i => rect(-380 + i * 260, (port ? G.qb : G.bar) + 30, 24, 400, D.ink)));
  const b1 = belt(-660, 1860, G.bar), b2 = port && belt(-660, 1860, G.qb); add(b1.el, b2 && b2.el);
  if (port) add(s('g', { transform: `translate(66 ${G.bar})` }, coins(6)), s('g', { transform: `translate(534 ${G.bar}) scale(.88)` }, wad('오천', 7)));
  else add(s('g', { transform: `translate(136 ${G.bar})` }, wad('만', 5)), s('g', { transform: `translate(42 ${G.bar})` }, coins(8)));
  const bell = siren(), alarm = obj({ x: G.siren[0], y: G.siren[1], k: 0.9 }, bell.el); add(port && rect(G.siren[0] - 42, G.siren[1] + 24, 84, 12, C.grey), !port && rect(G.siren[0] - 7, G.siren[1] + 24, 14, G.bar - G.siren[1] - 24, D.grey), !port && rect(G.siren[0] + 2, G.siren[1] + 24, 5, G.bar - G.siren[1] - 24, D.ink), alarm);
  T.forEach(t => add(t.el));
  const air = s('g', {}); add(air);

  /* 봉투 줄 */
  const wait = []; let front = null, came = st.done, clock = 0, next = 0, live = false, moving = 0, flash = 0;
  const gap = () => 4000 - Math.min(1, came / L.total) * 1500, slot = i => { const [x, k] = G.q(i); return { x, y: G.qy, k }; };
  function arrive(now) {
    if (came >= L.total || ctx.over) return;
    if (wait.length >= L.room) return burst();
    const kind = order[came++], e = { kind, n: base.find(n => n.kind === kind), t: 0 }; e.el = obj({ x: (port ? 700 : 1330), y: G.qy, k: G.q(0)[1] }, envelope(e.n, holes)); air.append(e.el); wait.push(e);
    if (now) put(e.el, slot(wait.length - 1)); else { noise({ t: 0.12, g: 0.05, f: 500 }); flow(); }
    pull();
  }
  const flow = () => { moving = 420; wait.forEach((e, i) => ctx.move(e.el, slot(i), 380)); };
  function pull() {
    if (front || !wait.length || ctx.over) return; const e = (front = wait.shift()), [x, y, k] = G.me; e.at = clock; air.append(e.el);
    const p = { ...e.el.p }; e.el.run = (e.el.run || 0) + 1; const run = e.el.run;
    ctx.tween(260, q => e.el.run === run && put(e.el, { x: p.x + (x - p.x) * q, y: p.y + (y - p.y) * q - 120 * q * (1 - q), k: p.k + (k - p.k) * q })); flow(); dnd?.addItem((e.it = { el: e.el, e, label: '봉투' }));
  }
  async function burst() {
    const e = { el: obj({ x: port ? 700 : 1330, y: G.qy, k: G.q(0)[1] }, envelope(base[0], holes)) }; air.append(e.el); keep.st = null; dnd.clear(); const [x] = G.q(L.room - 1);
    ctx.move(e.el, { x: x + 70, y: G.qy - 60, r: -24 }, 260); sfx.no(); front = null; const all = wait.splice(0); flash = 1e9;
    await ctx.wait(260); all.forEach((q, i) => ctx.move(q.el, { x: q.el.p.x - 60 - i * 24, y: H + 120, r: (i % 2 ? 1 : -1) * (70 + i * 20) }, 700 + i * 60, ease.in)); ctx.move(e.el, { y: H + 140, r: 120 }, 700, ease.in); await ctx.wait(620);
    ctx.lose({ say: '봉투가 너무 많이 밀렸습니다.' });
  }
  // 통을 두 번 잇달아 눌러도 뒤 봉투까지 딸려 가지 않게 한다
  const ready = e => e && e === front && !ctx.over && clock - e.at > 240;
  async function send(e, t) {
    if (!ready(e)) return; front = null; live = true; const ok = e.kind === t.kind, right = T.find(q => q.kind === e.kind); pull();
    const [w, h] = G.card, k0 = (G.tw - 34) / w; await ctx.move(e.el, { x: t.x, y: t.y - G.th / 2 - 40, k: 0.7, r: 0 }, 190);
    // 봉투가 벗겨지며 지폐가 나온다
    const old = e.el.firstChild, paper = obj({}, old), bill = obj({ k: k0 / 0.7 }, note(e.n, w, h)); e.el.replaceChildren(bill, paper); noise({ t: 0.09, g: 0.12, f: 2600 }); ctx.move(paper, { x: ok ? -90 : 90, y: 130, r: ok ? -50 : 50, k: 0.1 }, 260, ease.in).then(() => paper.remove());
    const into = async q => { await ctx.move(e.el, { x: q.x, y: q.y - G.th / 2 - 46 }, q === t ? 110 : 260); q.pile.append(e.el); await ctx.move(e.el, { y: q.y + 18 }, 170, ease.in); e.el.remove(); ctx.move(put(q.front, { y: q.y + 7 }), { y: q.y }, 200, ease.back); };
    if (ok) { tone({ f: 660 * 2 ** ((st.done % 5) / 12), t: 0.07 }); tone({ f: 990 * 2 ** ((st.done % 5) / 12), t: 0.14, at: 0.07 }); await into(t); }
    else { st.miss++; chance(3 - st.miss); sfx.no(); const x = obj({ x: t.x, y: t.y + 14, k: 0.3 }, cross()); air.append(x); ctx.move(x, { k: 1.4 }, 160, ease.back); for (const d of [16, -16, 10, 0]) await ctx.move(e.el, { x: t.x + d }, 55); await ctx.wait(260); await into(right); x.remove(); }
    st.done++; rest(L.total - st.done);
    if (ctx.over) return; if (st.miss >= 3) { keep.st = null; return ctx.lose({ say: '지폐 세 장을 다른 통에 넣었습니다.' }); }
    if (st.done === L.total) { const m = st.miss; keep.st = null; await ctx.wait(200); ctx.win({ stars: 3 - m, say: m ? `봉투 ${L.total}장 가운데 ${cnt(m, '장')}만 잘못 넣었습니다.` : `봉투 ${L.total}장을 모두 맞게 넣었습니다.` }); }
  }
  let dnd = null; T.forEach(t => press(t.el, () => { if (!dnd.picked) send(front, t); }, t.label));
  dnd = ctx.dnd(svg, { items: [], slots: T.map(t => ({ ...t, label: null, t })), locked: it => ctx.over || it.e !== front, drop: (it, q) => { if (q && ready(it.e)) return send(it.e, q.t); const [x, y, k] = G.me; ctx.move(it.el, { x, y, k }, 200); sfx.drop(); } });
  chance(3 - st.miss); rest(L.total - st.done); arrive(true); arrive(true);
  // 첫 봉투가 통 쪽으로 살짝 떠올라 손을 부른다. 벨트는 첫 봉투를 넣은 뒤에 돈다.
  if (!keep.hi) { keep.hi = 1; const e = front; ctx.wait(1300).then(async () => { for (const k of [1, 0, 1, 0]) if (e === front && !dnd.picked && !e.el.classList.contains('dragging')) await ctx.move(e.el, { y: G.me[1] - 30 * k }, 210, ease.inout); }); }
  ctx.loop(dt => {
    clock += dt;
    if (live && !ctx.over) { next += dt; if (next > gap() || (!front && !wait.length && next > 200)) { next = 0; arrive(); } }
    if (moving > 0) { moving -= dt; for (const b of [b1, b2]) if (b) b.tread.setAttribute('transform', `translate(${-((clock * 0.16) % 60)} 0)`); }
    flash = wait.length >= L.room - 1 ? flash + dt : flash > 1e8 ? flash : 0; bell.beam.setAttribute('opacity', flash && Math.floor(clock / 190) % 2 ? 1 : 0);
  });
  ctx.stage.__t = { T, get front() { return front; }, wait, st, get busy() { return !front; } };
}

/* ══ 둘째부터: 지폐 분류기 ══ */
const PLACE = {
  port: { g: 78, plate: [144, 238], tray: k => range(k).map(i => [530, k > 2 ? 290 + i * 114 : 332 + i * 134]), dock: [480, 228, 104, 336], siren: [70, 296], prop: [70, 562], cogs: [[60, 392, 10, 40], [104, 448, 8, 30]], out: [[300, 560]], top: 588, bot: 764, w: 576, mid: 300, floor: 866, body: [6, 214, 588, 656], cards: n => (n > 4 ? { w: 144, h: 100, at: range(8).map(i => [77 + (i % 4) * 149, 56 + (i >> 2) * 104]) } : { w: 288, h: 100, at: [[151, 56], [449, 56], ...(n === 3 ? [[300, 160]] : [[151, 160], [449, 160]])] }) },
  land: { g: 76, plate: [54, 152], tray: k => range(k).map(i => [k > 2 ? 94 + i * 106 : 124 + i * 150, 532]), dock: [36, 480, 340, 108], siren: [1108, 214], cogs: [[440, 330, 12, 56], [462, 424, 8, 38]], out: [[362, 200], [812, 200]], top: 246, bot: 520, w: 712, mid: 812, floor: 622, body: [10, 128, 1180, 502], cards: n => (n > 4 ? { w: 142, h: 98, at: range(8).map(i => [76 + i * 149.7, 66]) } : { w: 284, h: 102, at: range(n).map(i => [600 + (i - (n - 1) / 2) * 298, 66]) }) },
};
function machine(ctx, L) {
  const { svg, port } = ctx.scene({ port: [600, 880] }), keep = ctx.keep, v = keep.v ?? 0, N = notes(L, v), K = L.eyes, G = PLACE[port ? 'port' : 'land'], g = G.g, [px, py] = G.plate;
  ctx.goal(L.goal); ctx.hint(() => L.tip);
  const eyes = (keep.eyes ??= Array(K).fill(null)), chance = ctx.pips({ n: 3, icon: 'dot', label: '남은 기회' }); keep.tries ??= 3; chance(keep.tries);
  const add = (...e) => svg.append(...e.flat(9).filter(Boolean)); let busy = false, full = false, hover = null, ring = false;

  /* 걸어 둔 견본 지폐 */
  const cd = G.cards(N.length), order = N.length === 8 && L.fake ? (port ? [0, 1, 2, 6, 3, 4, 5, 7] : [0, 3, 1, 4, 6, 2, 5, 7]) : range(N.length);
  add(rect(-700, 0, 2600, 7, C.white), port && rect(-700, 104, 2600, 6, C.white));
  const cards = [], wall = s('g', {}); add(wall); order.forEach((id, i) => { const n = N[id], [x, y] = cd.at[i], art = note(n, cd.w, cd.h), frames = s('g', {}); art.append(frames); add([-cd.w / 2 + 20, cd.w / 2 - 20].map(d => rect(x + d - 5, y - cd.h / 2 - 9, 10, 15, C.yel))); const el = obj({ x, y }, art); wall.append(el); cards[id] = { n, x, y, el, art, frames }; });

  /* 기계 몸통 */
  const [bx, by, bw, bh] = G.body;
  add(rect(bx + 26, by + bh, 60, 12, D.ink), rect(bx + bw - 86, by + bh, 60, 12, D.ink), rect(bx, by, bw, bh, C.grey), rect(bx, by, bw, 9, C.white), rect(bx + bw - 12, by + 9, 12, bh - 9, D.grey), [[14, 20], [bw - 32, 20], [14, bh - 20], [bw - 32, bh - 20]].map(([x, y]) => rect(bx + x, by + y, 9, 9, D.grey)));
  // 통로
  const n = 2 ** K, bwid = G.w / n, lay = (G.bot - G.top) / K, X = (j, m) => G.mid - G.w / 2 + ((m + 0.5) * G.w) / 2 ** j, Y = j => G.top + j * lay, dw = K > 2 ? (port ? 48 : 58) : port ? 66 : 74;
  const duct = (w, c) => { const d = [`M${G.out.map(p => p.join(' ')).join('L')}L${X(0, 0)} ${Y(0)}`]; for (const j of range(K)) for (const m of range(2 ** j)) for (const q of [0, 1]) d.push(`M${X(j, m)} ${Y(j)}L${X(j + 1, m * 2 + q)} ${Y(j + 1)}V${Y(j + 1) + 14}`); return line(d.join(''), c, w, { 'stroke-linejoin': 'bevel', 'stroke-linecap': 'butt' }); };
  add(duct(dw + 12, D.grey), duct(dw, C.ink));
  range(n).forEach(b => add(rect(X(K, b) - bwid / 2 + 3, G.bot + 6, bwid - 6, G.floor - G.bot - 6, C.ink)));
  const pile = s('g', {}); add(pile);
  const gates = range(K).map(j => range(2 ** j).map(m => { const q = gate(j), k = K > 2 ? (j > 1 && port ? 0.78 : 0.88) : 1; add((q.box = obj({ x: X(j, m), y: Y(j), k }, q.el))); q.k = k; return q; }));
  // 돋보기를 잡거나 놓으면 같은 번호의 갈림문이 함께 뛴다
  const blink = i => gates[i].forEach(q => ctx.move(put(q.box, { k: q.k * 1.45 }), { k: q.k }, 340, ease.back));
  const dh = G.floor - G.bot - (port ? 40 : 36), bins = range(n).map(b => { const code = range(K).map(j => 1 - ((b >> (K - 1 - j)) & 1)), e = obj({ x: X(K, b), y: G.floor - dh }, drawer(bwid - 6, dh, code)); add(e); return { el: e, x: X(K, b), y: G.floor - dh, on: [] }; });

  /* 판, 받침, 경보등 */
  const [dx, dy, dW, dH] = G.dock, home = G.tray(K); add(poly(`${px - 14},${py - 4} ${px - 4},${py - 14} ${px + 4 * g + 4},${py - 14} ${px + 4 * g + 14},${py - 4} ${px + 4 * g + 14},${py + 4 * g + 4} ${px + 4 * g + 4},${py + 4 * g + 14} ${px - 4},${py + 4 * g + 14} ${px - 14},${py + 4 * g + 4}`, C.ink), rect(px - 1, py - 1, 4 * g + 2, 4 * g + 2, D.grey), rect(dx, dy, dW, dH, D.grey), home.map(([x, y]) => rect(x - g / 2 - 7, y - g / 2 - 7, g + 14, g + 14, C.ink)));
  const cells = range(16).map(i => { const x = px + (i % 4) * g, y = py + (i >> 2) * g, face = rect(x + 1.5, y + 1.5, g - 3, g - 3, C.water), el = s('g', {}, face, poly(`${x + 8},${y + g * 0.52} ${x + g * 0.52},${y + 8} ${x + g * 0.7},${y + 8} ${x + 8},${y + g * 0.7}`, D.water)); add(el); return { i, el, face, x: x + g / 2, y: y + g / 2, was: C.water, cell: i, hit: [x, y, g, g], label: `${NTH[i >> 2]} 줄 ${NTH[i % 4]} 칸` }; });
  const bell = siren(); add(obj({ x: G.siren[0], y: G.siren[1], k: port ? 0.86 : 0.8 }, bell.el), port && s('g', { transform: `translate(${G.prop[0]} ${G.prop[1]})` }, coins(5)));
  const cogs = G.cogs.map(([x, y, n, r]) => { const e = obj({ x, y }, gear(n, r)); add(e); return [e, n]; }), air = s('g', {}); add(air); let spin = 0;
  ctx.loop((dt, t) => { bell.beam.setAttribute('opacity', ring && Math.floor(t / 170) % 2 ? 1 : 0); if (busy) { spin += dt; cogs.forEach(([e, n], i) => put(e, { r: ((i % 2 ? -1 : 1) * spin * 1.1) / n + (i % 2) * (180 / n) })); } });
  // 판에 무늬를 비춘다. 비스듬히 물결처럼 뒤집힌다.
  let flips = 0; const show = (cols, ms) => { const id = ++flips; return ctx.tween(ms, t => id === flips && cells.forEach((c, i) => { const p = Math.max(0, Math.min(1, t * 1.7 - ((i % 4) + (i >> 2)) * 0.115)), h = (g - 3) * Math.abs(1 - 2 * p); c.face.setAttribute('fill', p < 0.5 ? c.was : cols[i]); c.face.setAttribute('y', c.y - h / 2); c.face.setAttribute('height', h); c.el.lastChild.setAttribute('opacity', p > 0.5 && cols[i] !== C.water ? 0 : cols[i] === C.water && p > 0.5 ? 1 : c.was === C.water ? 1 : 0); }), ease.line).then(() => { if (id === flips) cells.forEach((c, i) => (c.was = cols[i])); }); };

  /* 돋보기 */
  const mixed = new Set(), dirt = (c, q) => !!c.n.stain && c.n.stain.includes(q);
  const frames = () => cards.forEach(c => c.frames.replaceChildren(...(mixed.has(c) ? [redRing(cd.w, cd.h)] : []), ...range(K).map(i => { const q = hover?.i === i ? hover.c : eyes[i]; return q == null || (hover && hover.i !== i && hover.c === q) ? '' : mark(i, c.art.box(q), c.art.u, dirt(c, q)); }).filter(Boolean), ...(hover?.i === -1 ? [mark(-1, c.art.box(hover.c), c.art.u, dirt(c, hover.c))] : [])));
  const items = home.map(([x, y], i) => { const lens = eye(i, g), it = { i, lens, el: obj({ x, y }, lens.el), label: `${i + 1}번 돋보기` }; air.append(it.el); return it; });
  const seat = (i, ms = 200) => { const c = eyes[i], [x, y] = c == null ? home[i] : [cells[c].x, cells[c].y]; items[i].lens.hold(c == null); items[i].lens.clear(c != null); return ctx.move(items[i].el, { x, y, k: 1 }, ms); };
  const ready = () => { go.disabled = busy || full || eyes.includes(null); };
  function drop(it, q) {
    hover = null; if (q) { if (full) clear(); const from = eyes[it.i], to = q.cell ?? null; if (to != null) { const o = eyes.indexOf(to); if (o >= 0 && o !== it.i) { eyes[o] = from; seat(o); } } eyes[it.i] = to; if (to != null) blink(it.i); to == null ? sfx.drop() : (tone({ f: 300 + to * 22, t: 0.08 }), noise({ t: 0.05, g: 0.12, f: 1500 })); }
    seat(it.i); frames(); ready();
  }
  let dnd = null; const tray = { el: rect(dx - 8, dy - 8, dW + 16, dH + 16, 'transparent'), hit: [dx - 8, dy - 8, dW + 16, dH + 16] }; svg.insertBefore(tray.el, air);
  // 빈 칸을 바로 누르면 남은 돋보기가 날아온다
  const quick = c => { if (busy || ctx.over || dnd.picked || eyes.includes(c.cell)) return; const i = eyes.indexOf(null); if (i >= 0) drop(items[i], c); };
  cells.forEach(c => {
    c.el.style.outlineOffset = '-6px'; c.el.addEventListener('click', () => quick(c)); c.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); quick(c); } });
    // 글쇠판으로 칸을 옮겨 다닐 때도 위에 걸린 지폐의 같은 칸을 짚어 준다
    c.el.addEventListener('focus', () => { if (busy || ctx.over || !c.el.matches(':focus-visible')) return; hover = { i: dnd.picked?.i ?? -1, c: c.cell }; frames(); });
    c.el.addEventListener('blur', () => { if (hover) { hover = null; frames(); } });
  });
  dnd = ctx.dnd(svg, { items, slots: [...cells, tray], locked: () => busy || ctx.over, can: (it, q) => (q === tray ? eyes[it.i] != null : eyes[it.i] !== q.cell), drop, lift: it => { it.lens.clear(true); it.lens.hold(true); blink(it.i); } });
  ctx.on(window, 'pointermove', e => {
    if (busy || ctx.over) return; const it = items.find(q => q.el.classList.contains('dragging')); if (!it && e.pointerType !== 'mouse') return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), a = Math.floor((p.x - px) / g), b = Math.floor((p.y - py) / g), c = a >= 0 && a < 4 && b >= 0 && b < 4 ? b * 4 + a : null, was = hover;
    hover = c == null ? (it ? { i: it.i, c: null } : null) : { i: it ? it.i : -1, c }; if (was?.c === hover?.c && was?.i === hover?.i) return; if (it && c != null) tone({ f: 420 + c * 26, t: 0.03, g: 0.05 }); frames();
  });

  /* 돌리기 */
  const path = b => [...G.out, ...range(K + 1).map(j => [X(j, b >> (K - j)), Y(j)])];
  const set = (j, bit) => { gates[j].forEach(q => { q.show(bit); ctx.move(q.arm, { r: bit ? 42 : -42 }, 110); }); };
  const calmDown = () => gates.flat().forEach(q => { q.show(null); ctx.move(q.arm, { r: 0 }, 160); });
  async function fall(m, b, pace, flat) {
    const P = path(b); let [x0, y0] = P[0]; put(m, { x: x0, y: y0, k: K > 2 ? (port ? 0.72 : 0.86) : 1 });
    for (const [x, y] of P.slice(1)) { const d = Math.hypot(x - x0, y - y0); await ctx.move(m, { x, y, r: Math.abs(y - y0) < 9 ? 0 : x < x0 - 4 ? -16 : x > x0 + 4 ? 16 : 0 }, Math.max(40, d * pace), ease.line); [x0, y0] = [x, y]; }
    const q = bins[b], last = q.on[q.on.length - 1]; q.up = last ? Math.min(q.up + (flat ? 5 : last.n.kind === m.n.kind && last.n.fake === m.n.fake ? 15 : 27), 92) : 0; q.on.push(m); await ctx.move(m, { x: q.x, y: q.y - (port ? 12 : 15) - q.up, r: ((q.on.length * 37) % 9) - 4 }, 90, ease.in); ctx.move(put(q.el, { y: q.y + 4 }), { y: q.y }, 140);
  }
  async function feed(r, f, falls) {
    const { n: a, b } = r, c = cards[a.id], cx = px + 2 * g, cy = py + 2 * g; ctx.move(put(c.el, { k: 1.08 }), { k: 1 }, 260);
    const m = obj({ x: c.x, y: c.y }, mini(a)); m.n = a; air.append(m); sfx.pick(); await ctx.move(m, { x: cx, y: cy, k: 1.7 }, 260 * f, ease.inout); m.remove();
    noise({ t: 0.14, g: 0.07, f: 1100 }); await show(a.cells.map((q, i) => (q ? (a.stain && a.stain.includes(i) ? D.brn : C.ink) : C.white)), 260 * f); await ctx.wait(120 * f);
    // 읽은 칸이 갈림문으로 날아간다
    await Promise.all(range(K).map(async j => { await ctx.wait(j * 80 * f); const q = cells[eyes[j]], bit = a.cells[eyes[j]], e = obj({ x: q.x, y: q.y }, rect(-18, -18, 36, 36, C[['red', 'yel', 'lime'][j]]), rect(-12, -12, 24, 24, bit ? C.ink : C.white)); air.append(e); await ctx.move(e, { x: X(j, b >> (K - j)), y: Y(j) + 38, k: 0.8 }, 230 * f, ease.inout); e.remove(); set(j, bit); tone({ f: bit ? 330 : 494, t: 0.07, type: 'square', g: 0.06 }); }));
    // 떨어지는 동안 다음 지폐를 읽는다
    pile.append(m); falls.push((async () => { await fall(m, b, 0.62 * f); sfx.drop();
    if (r.bad) { ring = true; sfx.no(); const q = bins[b]; if (!q.x0) { q.x0 = obj({ x: q.x, y: q.y + dh * 0.45, k: 0.2 }, cross()); air.append(q.x0); ctx.move(q.x0, { k: K > 2 ? 1 : 1.25 }, 180, ease.back); } for (const d of [6, -6, 4, 0]) await ctx.move(q.el, { x: q.x + d, y: q.y }, 40); } })());
  }
  function clear() { full = false; ring = false; mixed.clear(); frames(); ctx.goal(L.goal); for (const q of bins) { q.x0?.remove(); q.x0 = null; q.on.splice(0).forEach((m, i) => { air.append(m); const c = cards[m.n.id]; ctx.move(m, { x: c.x, y: c.y, r: 0, k: 0.8 }, 300 + i * 30).then(() => m.remove()); }); }  calmDown(); }
  // 무엇이 무엇과 섞였는가. 처음 섞인 통의 이야기만 한다.
  const why = bad => {
    const { n: a, bad: b } = bad[0], all = [b, ...bad.filter(r => r.bad === b && !r.n.fake && !r.n.stain).map(r => r.n)].map(n => NAME[n.kind]), last = all.pop();
    return a.fake ? `가짜 ${josa(NAME[a.kind], '이/가')} 진짜와 한 통에 섞였습니다.` : a.stain ? `얼룩진 ${josa(NAME[a.kind], '이/가')} 다른 통에 들어갔습니다.` : all.length > 2 ? `지폐 ${cnt(all.length + 1, '가지')}가 한 통에 섞였습니다.` : `${all.length > 1 ? all.join(', ') + ',' : josa(all[0], '과/와')} ${josa(last, '이/가')} 한 통에 섞였습니다.`;
  };
  async function run() {
    if (busy || full || eyes.includes(null)) return; busy = true; dnd.clear(); hover = null; frames(); ready(); items.forEach(it => { it.lens.hold(false); it.lens.clear(true); });
    const R = sort(N, eyes), falls = []; for (const [i, r] of R.entries()) await feed(r, Math.max(0.36, 1 - i * 0.17), falls); await Promise.all(falls);
    await show(Array(16).fill(C.water), 200); const bad = R.filter(r => r.bad);
    if (!bad.length) return finale(R);
    chance(--keep.tries); tone({ f: 740, to: 520, t: 0.3, type: 'square', g: 0.06 });
    // 섞인 통의 지폐를 들어 올려 이름이 다 보이게 하고, 글에서 말하는 지폐에만 위에서 빨간 테를 두른다.
    for (const q of new Set(bad.map(r => bins[r.b]))) q.on.forEach((m, i) => ctx.move(m, { x: q.x, y: q.y - 36 - i * Math.min(m.p.k * 42 + 1, 130 / q.on.length), r: 0 }, 200));
    const one = bad[0], same = one.n.fake || one.n.stain ? [one] : bad.filter(r => r.bad === one.bad && !r.n.fake && !r.n.stain); for (const n of [one.bad, ...same.map(r => r.n)]) { mixed.add(cards[n.id]); wall.append(cards[n.id].el); }
    frames(); for (const d of [10, -10, 8, -8, 5, 0]) await Promise.all([...mixed].map(c => ctx.move(c.el, { x: c.x + d }, 70)));
    if (keep.tries <= 0) { keep.tries = null; return ctx.lose({ say: why(bad) }); }
    ctx.goal(why(bad) + ' 돋보기를 옮겨 보세요.'); items.forEach(it => ctx.move(put(it.el, { k: 1.2 }), { k: 1 }, 380, ease.back)); busy = false; full = true; ready();
  }
  // 다 맞으면 돈다발이 쏟아져 들어간다
  async function finale(R) {
    const seq = range(port ? 18 : 22).map(i => R[(i * 5 + (i >> 3)) % R.length]), P = []; await ctx.wait(160);
    for (const [i, r] of seq.entries()) { const m = obj({}, mini(r.n)); m.n = r.n; pile.append(m); tone({ f: 330 * 2 ** (([0, 4, 7, 12][i % 4] + (i >> 2) * 2) / 12), t: 0.07, g: 0.1 }); r.n.cells && range(K).forEach(j => set(j, r.n.cells[eyes[j]])); P.push(fall(m, r.b, 0.5, true)); await ctx.wait(85); }
    await Promise.all(P); calmDown(); const stars = keep.tries; keep.tries = null; keep.eyes = null; keep.v = (v + 1) % 8; ctx.win({ stars, say: L.say });
  }
  const [go] = ctx.actions([{ label: '지폐 넣기', main: true, on: run }]);
  range(K).forEach(i => seat(i, 0)); frames(); ready();
  if (!keep.hi && ctx.index === 1) { keep.hi = 1; const it = items[0], [x, y] = home[0], free = () => !busy && eyes[0] == null && !dnd.picked && !it.el.classList.contains('dragging'), nudge = async () => { for (const k of [1, 0, 1, 0]) if (free()) await ctx.move(it.el, { x: x + (port ? -34 : 0) * k, y: y - (port ? 0 : 30) * k }, 190, ease.inout); };
    // 첫 지폐의 무늬가 판에 한 번 비친다. 판의 칸이 지폐의 칸과 같은 자리임을 보여 준다.
    ctx.wait(500).then(async () => { if (!free()) return; ctx.move(put(cards[0].el, { k: 1.1 }), { k: 1 }, 420); await show(N[0].cells.map(q => (q ? C.ink : C.white)), 340); await ctx.wait(560); if (!busy) await show(Array(16).fill(C.water), 240); nudge(); }); }
  ctx.stage.__t = { L, N, eyes, items, cells, home, cards, bins, v, get busy() { return busy; } };
}
