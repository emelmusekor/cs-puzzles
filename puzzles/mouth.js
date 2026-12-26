// 로봇 입: 손잡이로 혀와 입술을 움직이면 그 입 모양의 소리가 난다.
import { C, D, s, obj, put, poly, rect, circ, line, txt, press, range, sfx, tone, noise, ease, times, calm, audioCtx } from '../js/core.js';
import { robot, mirror, lever, code, codeHead, battery, bubble, socket, food, blocks, basket } from './mouth.art.js';

/* ── 셈: 소리 하나는 손잡이 자리와 같다. [혀 뒤로, 입술 둥글게, 혀 낮게] 가 1 ── */
export const CODE = { 아: [1, 0, 1], 애: [0, 0, 1], 우: [1, 1, 0], 위: [0, 1, 0], 으: [1, 0, 0], 이: [0, 0, 0] };
export const VOWELS = Object.keys(CODE), NG = { 아: '앙', 애: '앵', 우: '웅', 위: '윙', 으: '응', 이: '잉' };
export const soundOf = b => { const v = VOWELS.find(k => CODE[k].every((x, i) => x === b[i])); return v ? (b[3] ? NG[v] : v) : null; };
export const gap = (a, b) => CODE[a].filter((x, i) => x !== CODE[b][i]).length;

export const levels = [
  { kind: 'say', start: '아', list: ['애', '이', '으', '우'], cells: 10, marks: [6, 8], goal: '손잡이를 당겨 로봇이 애, 이, 으, 우를 차례로 말하게 하세요.' },
  { kind: 'guess', rounds: ['아', '우', '이'], goal: '손잡이를 하나만 당기면 무슨 소리가 날까요? 손잡이마다 소리 카드를 놓으세요.' },
  { kind: 'tour', start: '아', cells: 10, marks: [6, 8], goal: '여섯 소리를 모두 내고 ‘아’로 돌아오세요. 손잡이를 당길 때마다 배터리가 줄어듭니다.' },
  { kind: 'shop', start: '아', words: { 키위: '이위', 무: '우', 배추: '애우', 파: '아', 주스: '우으', 배: '애' }, cells: 11, marks: [7, 9], goal: '장 볼 것을 골라 모두 말하게 하세요. 어떤 차례로 말해야 배터리를 아낄까요?' },
  { kind: 'tour', nose: true, start: '아', cells: 16, marks: [12, 14], goal: '코를 여는 손잡이가 생겼습니다. 열두 소리를 모두 내고 ‘아’로 돌아오세요.' },
];

/* ── 소리: 톱니파를 입 모양에 맞는 세 높이에서 울린다 ── */
export const FORM = { 이: [270, 2290, 3010], 애: [550, 1850, 2500], 위: [260, 1900, 2200], 으: [350, 1350, 2300], 아: [750, 1200, 2500], 우: [300, 800, 2250] };
const DB = { 이: [0, -12, -15], 애: [0, -7, -14], 위: [0, -12, -15], 으: [0, -9, -18], 아: [0, -3, -18], 우: [0, -8, -28] };
export function vowel(ac, out, v, { at = 0, t = 0.44, g = 0.5, nasal = false, f0 = 165 } = {}) {
  const n = ac.currentTime + at, o = ac.createOscillator(), mouth = ac.createGain(), all = ac.createGain(), F = FORM[v], T = nasal ? t + 0.22 : t;
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.03, n); o.frequency.linearRampToValueAtTime(f0 * 0.96, n + T);
  F.forEach((f, i) => { const q = ac.createBiquadFilter(), a = ac.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = f / [100, 130, 190][i]; a.gain.value = (f / 235) * 10 ** (DB[v][i] / 20); o.connect(q).connect(a).connect(mouth); });
  if (nasal) { const q = ac.createBiquadFilter(), a = ac.createGain(); q.type = 'lowpass'; q.frequency.value = 330; q.Q.value = 3; a.gain.setValueAtTime(0.0001, n); a.gain.setValueAtTime(0.0001, n + t * 0.5); a.gain.linearRampToValueAtTime(0.7, n + t * 0.75); o.connect(q).connect(a).connect(all); mouth.gain.setValueAtTime(1, n + t * 0.5); mouth.gain.linearRampToValueAtTime(0.02, n + t * 0.8); }
  all.gain.setValueAtTime(0.0001, n); all.gain.linearRampToValueAtTime(g, n + 0.03); all.gain.setValueAtTime(g, n + T - 0.13); all.gain.linearRampToValueAtTime(0.0001, n + T);
  mouth.connect(all).connect(out); o.start(n); o.stop(n + T + 0.02); return all;
}
let last = null;
const hush = ac => { if (last) { try { last.gain.cancelScheduledValues(ac.currentTime); last.gain.setTargetAtTime(0.0001, ac.currentTime, 0.015); } catch {} last = null; } };
function voice(v) { const a = audioCtx(); if (!a) return; hush(a.ac); const k = VOWELS.find(x => x === v || NG[x] === v); last = vowel(a.ac, a.out, k, { nasal: k !== v }); }
const buzz = () => { const a = audioCtx(); if (a) hush(a.ac); range(6).forEach(i => { noise({ t: 0.05, g: 0.26, f: 900 + ((i * 733) % 1900), at: i * 0.065 }); tone({ f: 68, t: 0.045, type: 'square', g: 0.1, at: i * 0.065 }); }); };

/* ── 자리 ── */
const LEVER = [{ axis: 'h', icon: 'tongue', names: ['앞', '뒤'], label: '혀 앞뒤' }, { axis: 'h', icon: 'lips', names: ['평평', '둥글'], label: '입술' }, { axis: 'v', icon: 'tongue', names: ['높게', '낮게'], label: '혀 높이' }, { axis: 'h', icon: 'nose', names: ['막기', '열기'], label: '코' }];
const flip = i => i === 0; // 혀 앞뒤 손잡이는 얼굴이 보는 쪽(오른쪽)이 앞

export default {
  levels,
  mount(ctx, L) {
    const { svg, W, H, port } = ctx.scene(), K = ctx.keep, shop = L.kind === 'shop', guess = L.kind === 'guess', N = L.nose ? 4 : 3, clear = () => { for (const k in K) delete K[k]; };
    ctx.goal(L.goal);
    const [room, bodyG, headG, front, fx] = range(5).map(() => s('g', {})); svg.append(room, headG, bodyG, front, fx); fx.setAttribute('pointer-events', 'none');

    /* 로봇과 몸통 */
    const P = !port ? { hx: 306, hy: 42, hk: 0.84, bat: [286, 78, 52, 316], bub: L.nose ? [1004, 118, 236, 172, [-158, 172], [-0.36, -0.1]] : [968, 118, 250, 172, shop ? [-150, 100] : [-142, 138]], top: 486, mir: { x: 1108, y: 344, k: 0.98 } }
      : guess ? { hx: 26, hy: 188, hk: 0.78, bub: [486, 214, 196, 128, [10, 158], [-0.02, 0.26]], top: 630, mir: { x: 528, y: 552, k: 0.56 } }
      : shop ? { hx: 70, hy: 302, hk: 0.7, bat: [16, 318, 48, 258], bub: [494, 334, 190, 120, [16, 140], [0, 0.28]], top: 690 }
      : L.nose ? { hx: 72, hy: 254, hk: 0.67, bat: [16, 268, 48, 246], bub: [498, 276, 186, 114, [-32, 170], [0.19, 0.36], '64,184'], top: 626, mir: { x: 542, y: 564, k: 0.5 } }
      : { hx: 70, hy: 252, hk: 0.78, bat: [16, 276, 50, 298], bub: [494, 264, 196, 124, [34, 160], [0.06, 0.32]], top: 690, mir: { x: 542, y: 612, k: 0.56 } };
    const E = guess ? 1056 : 1028; // 가로 화면에서 몸통의 오른쪽 끝
    const R = robot(L.nose), head = obj({ x: P.hx, y: P.hy, k: P.hk }, R.g), M = shop ? null : mirror(); headG.append(head);
    bodyG.append(port ? poly(`-300,${P.top + 26} 40,${P.top} 560,${P.top} 900,${P.top + 26} 900,${H + 8} -300,${H + 8}`, C.sky) : poly(`${1224 - E},${H + 4} ${1224 - E},${P.top + 18} ${1252 - E},${P.top} ${E - 28},${P.top} ${E},${P.top + 18} ${E},${H + 4}`, C.sky), port ? rect(-300, H - 8, 1200, 16, D.sky) : poly(`${E - 28},${P.top} ${E},${P.top + 18} ${E},${H + 4} ${E - 22},${H + 4} ${E - 22},${P.top + 24}`, D.sky));
    if (M) { const { x, y, k } = P.mir, g = y + 146 * k; headG.append(line(port ? `M${x + 16} ${P.top + 20} L${x + 34} ${g + 22} ${x} ${g}` : `M1000 ${P.top + 40} L1066 560 1104 512`, C.grey, port ? 13 : 20), obj(P.mir, M.g), s('g', { transform: `translate(${x} ${g}) scale(${k})` }, poly('-30,-20 24,-27 32,20 -22,26', D.grey))); }

    const cart = shop && !port ? basket() : null; if (!port) room.append(s('g', { transform: `translate(${shop ? 96 : guess ? 78 : 92} 616)` }, cart ? cart.g : blocks()));

    /* 손잡이 */
    const LV = LEVER.slice(0, N).map((o, i) => {
      const four = N === 4, w = port ? (four ? 278 : 184) : four ? 192 : guess ? 172 : 250, h = port ? (four ? 148 : guess ? 168 : 214) : 138;
      const x = port ? (four ? 157 + (i % 2) * 286 : 108 + i * 192) : 612 + (i - (N - 1) / 2) * (four ? 200 : guess ? 288 : 262) - (guess ? 55 : 0), y = port ? (four ? P.top + 90 + Math.floor(i / 2) * 156 : P.top + h / 2 + (guess ? 14 : 24)) : P.top + 78;
      const names = flip(i) ? [...o.names].reverse() : o.names, v = lever({ ...o, names, w, h }), g = obj({ x, y }, v.g); bodyG.append(g); v.knob.setAttribute('data-k', i); return { ...o, ...v, i, x, y, w, h, el: g, pos: b => (flip(i) ? 1 - b : b) };
    });

    /* 말풍선 */
    const bub = obj({ x: P.bub[0], y: P.bub[1], k: 1 }), [, , bw, bh, tail, base, bend] = P.bub; front.append(bub);
    const talk = (v, show = v) => { bub.replaceChildren(bubble(!v, bw, bh, tail, base, bend), v ? txt(0, bh * 0.24, show, { size: bh * 0.76 }) : s('g', {}, txt(0, bh * 0.14, '지지직', { size: bh * 0.38, color: C.yel }))); put(bub, { k: 0.72 }); ctx.move(bub, { k: 1 }, 220, ease.back); };

    /* 배터리 */
    let used = K.used || 0; const T = (ctx.stage.__t = { LV: null, get bits() { return bits; }, get used() { return used; }, get busy() { return false; } }), bat = L.cells ? battery(L.cells, P.bat[2], P.bat[3], L.marks) : null;
    if (bat) { headG.prepend(s('g', { transform: `translate(${P.bat[0]} ${P.bat[1]})` }, rect(P.bat[2] - 6, P.bat[3] * 0.24, 60, 20, C.grey), rect(P.bat[2] - 6, P.bat[3] * 0.7, 60, 20, C.grey), bat.g)); bat.left(L.cells - used); }

    /* 입 모양 */
    const bits = K.bits || [...CODE[L.start || L.rounds[K.round || 0]], 0], now = { b: bits[0], r: bits[1], l: bits[2], n: bits[3] }; let turn = 0;
    const shape = () => { R.set(now); M?.set(now); }; shape();
    async function morph(ms = 240) { const me = ++turn, a = { ...now }, z = { b: bits[0], r: bits[1], l: bits[2], n: bits[3] }; await ctx.tween(ms, k => { if (me !== turn) return; for (const q in z) now[q] = a[q] + (z[q] - a[q]) * k; shape(); }, ease.inout); }
    let mood = 0, asleep = false; const face = async (v) => { const me = ++mood; R.bulb(true); R.eye(v ? '' : 'x'); if (!v) for (const d of [-9, 9, -8, 7, -4, 0]) { await ctx.move(head, { x: P.hx + d, y: P.hy }, 46); } else { ctx.move(head, { x: P.hx, y: P.hy - 7 }, 80).then(() => ctx.move(head, { x: P.hx, y: P.hy }, 160)); } await ctx.wait(v ? 260 : 520); if (me === mood) { R.bulb(false); R.eye(''); } };
    const utter = (v, show) => { talk(v, show); v ? voice(v) : buzz(); face(v); };
    T.LV = LV; LV.forEach(v => v.set(v.pos(bits[v.i]))); talk(soundOf(bits));
    if (!calm) (async () => { for (;;) { await ctx.wait(2200 + Math.random() * 2200); if (asleep) return; const m = mood; R.eye('shut'); await ctx.wait(120); if (m === mood && !asleep) R.eye(''); } })();
    ctx.on(svg, 'pointermove', e => { const m = head.getScreenCTM(); if (!m) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), dx = p.x - 364, dy = p.y - 104, d = Math.hypot(dx, dy) || 1; R.look((dx / d) * Math.min(24, d / 9), (dy / d) * Math.min(22, d / 9)); });

    /* 손잡이 당기기: 끌거나 눌러 반대쪽으로 넘긴다 */
    let onPull = () => {}, onRefuse = () => {}, ready = () => true, locked = false, d = null, touched = !!calm;
    const slide = (v, ms = 130) => { ctx.move(v.knob, { ...v.at(v.pos(bits[v.i])), k: 1 }, ms, ease.back); v.say(v.pos(bits[v.i])); };
    // 작은 손잡이 표: 당긴 손잡이의 칸이 함께 튀고, 지금 자리와 같은 칸만 노랗게 남는다
    const marks = [], heads = [], pop = (e, k = 1.3) => { const b = (e.k0 ??= e.p.k); put(e, { k: b * k }); ctx.move(e, { k: b }, 260, ease.back); }, match = i => { marks.forEach(c => { c.match(bits); if (i != null && c.cells[i] && !c.cells[i].fly) pop(c.cells[i], 1.22); }); if (heads[i]) pop(heads[i]); };
    const cue = async v => { if (calm || !(L.kind === 'say' || guess || v.i === 3)) return; const to = bits[v.i], a = R.arrow(v.i, to, bits[2]), q = (a.p.r * Math.PI) / 180, { x, y } = a.p; await ctx.move(a, { k: 1.25 }, 90, ease.back); await ctx.move(a, { x: x + Math.cos(q) * 30, y: y + Math.sin(q) * 30 }, 300); a.remove(); };
    function toggle(v) { bits[v.i] ^= 1; tone({ f: 190, to: 120, t: 0.06, g: 0.16, type: 'square' }); slide(v); match(v.i); cue(v); }
    const refuse = async v => { sfx.no(); onRefuse(v); const p = v.at(v.pos(bits[v.i])); for (const q of [7, -7, 4, 0]) await ctx.move(v.knob, { x: p.x + (v.axis === 'h' ? q : 0), y: p.y + (v.axis === 'v' ? q : 0) }, 45); };
    const pull = v => { touched = true; if (ctx.over) return; if (locked || !ready()) return refuse(v); toggle(v); onPull(v); };
    for (const v of LV) {
      const hit = rect(-v.w / 2, -v.h / 2, v.w, v.h, 'transparent'); v.el.append(hit); press(v.el, () => { if (!d?.done) pull(v); }, `${v.label} 손잡이`); v.el.classList.add('grab');
      v.el.addEventListener('pointerdown', e => { if (e.button || ctx.over) return; e.preventDefault(); d = { v, id: e.pointerId, x: e.clientX, y: e.clientY }; });
    }
    ctx.on(window, 'pointermove', e => {
      if (!d || d.id !== e.pointerId || ctx.over) return; if (locked || !ready()) { if (!d.over && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) { d.over = d.done = true; refuse(d.v); } return; } const v = d.v, k = svg.getScreenCTM().a, m = (v.axis === 'h' ? e.clientX - d.x : e.clientY - d.y) / k, a = v.at(v.pos(bits[v.i])), b = v.at(1 - v.pos(bits[v.i])), ax = v.axis === 'h' ? 'x' : 'y', full = b[ax] - a[ax], q = Math.max(0, Math.min(1, m / full));
      if (Math.abs(m) > 6) d.done = true; if (d.over) return; put(v.knob, { [ax]: a[ax] + full * q }); v.knob.run = (v.knob.run || 0) + 1; if (q > 0.6) { d.over = true; pull(v); }
    });
    for (const t of ['pointerup', 'pointercancel']) ctx.on(window, t, e => { if (!d || d.id !== e.pointerId) return; const m = d; if (m.done && !m.over) slide(m.v); ctx.wait(0).then(() => { if (d === m) d = null; }); });
    const nudge = async fn => { await ctx.wait(1500); while (!touched && !ctx.over) { await fn(); await ctx.wait(2400); } };

    const end = (won, o) => { clear(); won ? ctx.win(o) : ctx.lose(o); };
    const spend = v => { const n = v ? 1 : 2, now = (used += n); K.used = used; K.bits = [...bits]; bat.left(Math.max(0, L.cells - used), n); ctx.wait(240).then(() => { if (now === used) bat.left(Math.max(0, L.cells - used)); }); };
    const stars = () => (used <= L.marks[0] ? 3 : used <= L.marks[1] ? 2 : 1), best = () => (used <= L.marks[0] ? ' 이보다 적게는 못 합니다.' : ` ${times(L.marks[0])}이면 됩니다.`);
    // 당길 때마다: 소리를 내고, 단계의 할 일을 살피고, 배터리를 본다
    function turnBy(check) {
      onPull = async () => { const v = soundOf(bits); spend(v); morph(); utter(v, check.show?.(v)); if (check(v)) { locked = true; await ctx.wait(620); return end(true, check.say()); } if (used >= L.cells) { locked = true; await ctx.wait(700); asleep = true; mood++; R.bulb(false); R.eye('shut'); sfx.slide(); bub.replaceChildren(); await ctx.move(head, { x: P.hx + 26 * P.hk, y: P.hy + 8, r: 5 }, 420, ease.inout); await ctx.wait(160); end(false, { say: '배터리가 다 떨어졌습니다.' }); } };
    }

    /* 소리판: 불이 켜지는 이름과 손잡이 자리 */
    const lamp = (t, w, h) => { const g = s('g', {}), el = obj({}, g); el.lit = k => { el.on = k; g.replaceChildren(rect(-w / 2, -h / 2, w, h, k === 1 ? C.yel : k === 2 ? C.ink : C.white), rect(-w / 2, h / 2 - 7, w, 7, k === 1 ? D.yel : k === 2 ? D.ink : D.white), txt(0, h * 0.2, t, { size: h * 0.68, color: k === 1 ? C.ink : k === 2 ? C.white : D.grey })); }; el.lit(0); el.pop = () => { put(el, { k: 1.3 }); ctx.move(el, { k: 1 }, 240, ease.back); }; return el; };
    const flag = () => s('g', {}, rect(-3, -34, 6, 42, C.ink), poly('3,-34 30,-25 3,-14', C.red));
    // 손잡이 셋을 뜻하는 그림을 표 앞(세로) 또는 위(가로)에 붙인다. x, y 는 첫 줄 표의 자리
    const addHeads = (x, y, k = 1) => range(3).forEach(i => { const e = codeHead(i, port ? 0.58 : 0.66 * k); put(e, port ? { x: i === 2 ? 20 : 25, y: y + [12, 41, 73][i] } : { x: x + (i - 1) * 38 * k - (i === 2 ? 4 : 0), y: y - 38 * k - (i ? 0 : 4) }); front.append(e); heads[i] = e; });
    const addCode = (v, p, o) => { const c = code(CODE[v], o); put(c, p); c.v = v; c.match(bits); marks.push(c); front.append(c); return c; };
    // 손잡이와 표의 칸이 짝이라는 것을 차례로 튀겨 보여 준다
    const link = async () => { for (const v of LV.slice(0, 3)) { if (touched) return; pop(v.knob, 1.14); heads[v.i] && pop(heads[v.i]); const c = marks.find(c => c.v === soundOf(bits.slice(0, 3))); c && pop(c.cells[v.i], 1.34); await ctx.wait(330); } };
    ({ say, guess: guessing, tour, shop: shopping })[L.kind]();

    /* 1단계: 차례로 말하기 */
    function say() {
      let i = K.i || 0; const at = k => (port ? { x: 119 + k * 135, y: 46 } : { x: 88, y: 74 + k * 104 }), cells = L.list.map((v, k) => { const p = at(k), e = lamp(v, port ? 116 : 104, port ? 56 : 82); put(e, p); front.append(e); return { v, e, p: port ? { x: p.x, y: p.y + 36 } : { x: p.x + 122, y: p.y } }; });
      const arrow = obj({ x: 0, y: 0 }, poly(port ? '-15,-10 15,-10 0,8' : '-10,-15 8,0 -10,15', C.red)), note = k => addCode(L.list[k], cells[k].p, port ? { wide: 116 } : { k: 1.08 }), names = () => heads.length || addHeads(cells[0].p.x, cells[0].p.y, 1.08); front.append(arrow); range(i).forEach(note); if (i) names();
      const paint = () => { cells.forEach((q, k) => q.e.lit(k < i ? 1 : k === i ? 2 : 0)); const q = cells[i]; if (!q) return arrow.remove(); const p = q.e.p; ctx.move(arrow, port ? { x: p.x, y: p.y - 38 } : { x: p.x - 66, y: p.y }, 200); }; paint();
      // 맞은 소리의 손잡이 자리를 이름 옆에 적어 둔다: 손잡이 셋이 작아져서 날아간다
      const record = k => { const c = note(k), s0 = c.p.k; names(); c.cells.forEach((e, j) => { const home = { ...e.p }, v = LV[j]; e.fly = true; put(e, { x: (v.x - c.p.x) / s0, y: (v.y - c.p.y) / s0, k: 2.4 }); ctx.wait(j * 70).then(() => ctx.move(e, { ...home, k: 1 }, 460, ease.inout)).then(() => { e.fly = false; }); }); };
      const check = v => { if (v === L.list[i]) { cells[i].e.pop(); record(i); i++; K.i = i; paint(); ctx.wait(160).then(() => sfx.ok()); } return i >= L.list.length; };
      check.say = () => ({ stars: stars(), say: `${times(used)} 당겨 모두 말했습니다.${used <= 4 ? ' 이보다 적게는 못 합니다.' : ''}` }); turnBy(check);
      nudge(async () => { for (const v of LV) { if (touched) return; const p = v.at(v.pos(bits[v.i])), q = v.at(1 - v.pos(bits[v.i])); await ctx.move(v.knob, { x: p.x + (q.x - p.x) * 0.22, y: p.y + (q.y - p.y) * 0.22 }, 120); await ctx.move(v.knob, p, 170, ease.back); } });
      ctx.hint(() => '소리를 직접 내 보세요. 혀와 입술이 어디로 움직이나요?');
    }

    /* 3·5단계: 모두 들르고 돌아오기 */
    function tour() {
      const seen = new Set(K.seen || [L.start]), at = {}, ng = L.nose;
      VOWELS.forEach((v, k) => {
        const p = port ? { x: 96 + k * 91, y: ng ? 40 : 54 } : ng ? { x: 42, y: 62 + k * 72 } : { x: 54, y: 64 + k * 73 }, w = port ? 86 : ng ? 72 : 78, h = port ? (ng ? 46 : 54) : 62;
        const c = port ? { x: p.x, y: p.y + (ng ? 28 : 32) } : { x: p.x + (ng ? 85 : 102), y: p.y }; addCode(v, c, port ? { wide: 86 } : { k: ng ? 0.8 : 1 }); if (!k) addHeads(c.x, c.y, ng ? 0.8 : 1);
        const add = (t, q) => { const e = lamp(t, w, h); put(e, q); front.append(e); at[t] = e; }; add(v, p); if (ng) add(NG[v], port ? { x: p.x, y: p.y + 144 } : { x: p.x + 170, y: p.y });
      });
      const home = flag(), hp = at[L.start].p; front.append(s('g', { transform: `translate(${hp.x - 26} ${hp.y - 24})` }, home));
      const paint = v => { for (const t in at) at[t].lit(t === v ? 2 : seen.has(t) ? 1 : 0); }; paint(soundOf(bits));
      const all = Object.keys(at).length, check = v => { if (v) { if (!seen.has(v)) at[v].pop(); seen.add(v); K.seen = [...seen]; } paint(v); return seen.size === all && v === L.start; };
      check.say = () => ({ stars: stars(), say: `배터리 ${used}칸으로 모두 냈습니다.${used <= L.marks[0] ? ' 같은 소리를 두 번 내지 않았습니다.' : ` ${L.marks[0]}칸이면 됩니다.`}` }); turnBy(check); nudge(link);
      ctx.hint(() => (ng ? '코를 연 다음에는 왔던 길을 되짚어 갈 수 있습니다.' : '손잡이 자리가 하나만 다른 소리끼리 이어 보세요.')); Object.assign(T, { at, seen });
    }

    /* 4단계: 말할 차례 고르기 */
    function shopping() {
      const names = Object.keys(L.words), done = new Set(K.done || []); let cur = K.cur || null, n = K.n || 0; const cards = {};
      VOWELS.forEach((v, k) => { const p = port ? { x: 96 + k * 91, y: 27 } : { x: 54, y: 62 + k * 73 }, e = lamp(v, port ? 86 : 78, port ? 44 : 62), c = port ? { x: p.x, y: p.y + 27 } : { x: p.x + 102, y: p.y }; e.lit(0); put(e, p); front.append(e); addCode(v, c, port ? { wide: 86 } : {}); if (!k) addHeads(c.x, c.y); e.v = v; (cards.lamps ||= []).push(e); });
      names.forEach((w, k) => {
        const p = port ? { x: 52 + k * 99, y: 207 } : { x: 862 + (k % 3) * 130, y: 288 + Math.floor(k / 3) * 130 }, cw = port ? 92 : 122, ch = port ? 112 : 122, g = s('g', {}), el = obj(p, g); front.append(el); cards[w] = { el, p };
        cards[w].paint = () => { const on = cur === w, ok = done.has(w), sy = [...w], tw = port ? 32 : 36, y = ch / 2 - 44; g.replaceChildren(rect(-cw / 2, -ch / 2, cw, ch, ok ? C.peach : on ? C.sky : C.water), !(ok && cart) && s('g', { transform: `translate(0 ${(y - ch / 2) / 2}) scale(0.7)` }, food[w]()), rect(-cw / 2, y, cw, 44, ok ? C.peach : C.white), rect(-cw / 2, ch / 2 - 6, cw, 6, ok ? D.peach : D.white), ...sy.map((t, i) => { const x = (i - (sy.length - 1) / 2) * tw, next = on && i === n; return s('g', {}, next && rect(x - tw / 2, y, tw, 38, C.ink), txt(x, y + 31, t, { size: port ? 31 : 34, color: next ? C.white : on && i < n ? C.red : C.ink })); }), ok && s('g', { transform: cart ? `translate(0 ${(y - ch / 2) / 2}) scale(1.7)` : `translate(${cw / 2 - 15} ${-ch / 2 + 15})` }, circ(0, 0, 14, C.grn), line('M-7 0 -2 6 7 -6', C.white, 5))); el.setAttribute('aria-disabled', ok ? 'true' : 'false'); };
        press(el, () => choose(w), w); cards[w].paint();
      });
      const paint = () => { names.forEach(w => cards[w].paint()); const v = soundOf(bits); cards.lamps.forEach(e => e.lit(e.v === v ? 2 : 0)); };
      // 다 말한 것은 바구니로 날아간다
      async function buy(w) {
        if (!cart) return; const i = done.size - 1, c = cards[w], f = obj({ x: c.p.x, y: c.p.y - 22, k: 0.7 }, food[w]()), [sx, sy] = cart.spot(i), to = { x: 96 + sx, y: 616 + sy }, from = { ...f.p }; fx.append(f);
        await ctx.tween(620, k => put(f, { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 190, r: -k * 330, k: 0.7 + Math.sin(k * Math.PI) * 0.5 }), ease.inout); f.remove(); cart.add(food[w](), i); sfx.drop();
      }
      if (cart) [...done].forEach((w, i) => cart.add(food[w](), i));
      const step = () => { if (!cur) return false; const v = soundOf(bits); if (v !== L.words[cur][n]) return false; n++; if (n >= cur.length) { done.add(cur); buy(cur); const c = cards[cur]; put(c.el, { k: 1.2 }); ctx.move(c.el, { k: 1 }, 260, ease.back); cur = null; n = 0; ctx.wait(140).then(() => sfx.ok()); } K.cur = cur; K.n = n; K.done = [...done]; paint(); return true; };
      const finished = () => done.size === names.length, bounce = w => ctx.move(cards[w].el, { y: cards[w].p.y - 9 }, 90).then(() => ctx.move(cards[w].el, { y: cards[w].p.y }, 180, ease.back)); ready = () => !!cur; onRefuse = () => { if (!cur && !locked) names.filter(w => !done.has(w)).forEach(bounce); };
      async function choose(w) {
        touched = true; if (ctx.over || locked || done.has(w)) return; if (cur && n > 0) { sfx.no(); const c = cards[cur]; for (const q of [-7, 7, -4, 0]) await ctx.move(c.el, { x: c.p.x + q }, 45); return; }
        cur = cur === w ? null : w; n = 0; sfx.pick(); paint(); if (!cur) return; const syl = cur[0], v = soundOf(bits); if (step()) { utter(v, syl); if (finished()) { locked = true; await ctx.wait(700); end(true, check.say()); } }
      }
      const check = () => finished(); check.show = v => { const syl = cur && v === L.words[cur][n] ? cur[n] : v; step(); paint(); return syl; };
      check.say = () => ({ stars: stars(), say: `배터리 ${used}칸으로 모두 말했습니다.${used <= L.marks[0] ? ' 이보다 적게는 못 합니다.' : ` ${L.marks[0]}칸이면 됩니다.`}` }); turnBy(check); paint();
      nudge(async () => { for (const w of names) { if (touched) return; bounce(w); await ctx.wait(80); } });
      ctx.hint(() => '앞말이 끝난 입 모양에서 바로 시작할 수 있는 말을 찾아보세요.'); Object.assign(T, { cards, done });
    }

    /* 2단계: 손잡이마다 어떤 소리가 날지 카드 놓기 */
    function guessing() {
      let round = K.round || 0, life = K.life ?? 3, busy = false; locked = true; const left = ctx.pips({ n: 3, icon: 'dot', label: '남은 기회' }); left(life);
      const cw = port ? 88 : 84, ch = port ? 96 : 88;
      const S = LV.map((v, i) => { const x = port ? v.x : v.x + 151, y = port ? v.y + v.h / 2 + 76 : v.y, el = obj({ x, y }, socket(cw, ch, port ? 'up' : 'left')); bodyG.append(el); return { el, i, x, y, hit: [x - cw / 2 - 8, y - ch / 2 - 8, cw + 16, ch + 16], label: `${v.label} 손잡이 자리`, card: null }; });
      const [go] = ctx.actions([{ label: '당겨 보기', main: true, icon: 'go', on: test }]); let dnd = null, items = [];
      function deal() {
        items.forEach(it => dnd.removeItem(it)); S.forEach(q => { q.card = null; }); const me = L.rounds[round], list = [...VOWELS.filter(v => v !== me), '지직'];
        items = list.map((v, k) => { const p = port ? { x: 60 + k * 96, y: 66 } : { x: 74 + (k % 2) * 104, y: 92 + Math.floor(k / 2) * 112 }, el = obj({ ...p, k: 1 }, rect(-cw / 2, -ch / 2, cw, ch, v === '지직' ? C.ink : C.white), rect(-cw / 2, ch / 2 - 8, cw, 8, v === '지직' ? D.ink : D.white), v === '지직' ? txt(0, 12, '지직', { size: 36, color: C.yel }) : txt(0, 19, v, { size: 56 })); front.append(el); return { v, el, home: p, slot: null, label: `${v} 카드` }; });
        if (!dnd) dnd = ctx.dnd(svg, { items, slots: S, can: (it, q) => it.slot !== q, drop, lift: () => { touched = true; }, tap: it => (it.slot ? null : S.find(q => !q.card)), locked: () => ctx.over || busy }); else items.forEach(dnd.addItem);
        (K.put || []).forEach((v, i) => { const it = items.find(z => z.v === v), q = S[i]; if (it) { it.slot = q; q.card = it; put(it.el, { x: q.x, y: q.y }); } }); go.disabled = S.some(z => !z.card); // 화면을 돌려도 놓은 카드는 남는다
      }
      const held = () => { K.put = S.map(z => (z.card ? z.card.v : null)); }, back = it => { if (it.slot) it.slot.card = null; it.slot = null; ctx.move(it.el, { ...it.home, k: 1, r: 0 }, 260); };
      function drop(it, q) { if (it.slot) { it.slot.card = null; it.slot = null; } if (!q) back(it); else { if (q.card) back(q.card); q.card = it; it.slot = q; ctx.move(it.el, { x: q.x, y: q.y, k: 1 }, 180); } held(); sfx.drop(); go.disabled = S.some(z => !z.card); }
      async function test() {
        busy = true; go.disabled = true; let bad = 0;
        for (const q of S) { const v = LV[q.i], it = q.card; toggle(v); await morph(220); const r = soundOf(bits); utter(r); const ok = (r || '지직') === it.v; if (!ok) bad++; await ctx.wait(ok ? 330 : 200); const m = obj({ x: q.x + cw / 2 - 6, y: q.y - ch / 2 + 6, k: 0.2 }, circ(0, 0, 19, ok ? C.grn : C.red), ok ? line('M-9 0 -3 7 9 -7', C.white, 6) : line('M-7 -7 7 7M7 -7 -7 7', C.white, 6)); fx.append(m); ctx.move(m, { k: 1 }, 180, ease.back); ok ? sfx.ok() : sfx.no(); q.mark = m; if (!ok) for (const a of [-8, 8, -5, 5, 0]) await ctx.move(it.el, { r: a }, 55); await ctx.wait(360); toggle(v); await morph(180); it.ok = ok; }
        talk(soundOf(bits)); if (bad) { K.life = --life; left(life); await ctx.wait(300); if (life <= 0) return end(false, { say: '소리 카드를 세 번 잘못 놓았습니다.' }); S.forEach(q => { q.mark.remove(); if (!q.card.ok) back(q.card); }); held(); busy = false; go.disabled = S.some(z => !z.card); return; }
        await ctx.wait(420); S.forEach(q => q.mark.remove()); if (++round >= L.rounds.length) return end(true, { stars: life, say: '손잡이 하나로 바뀌는 소리를 모두 맞혔습니다.' });
        K.put = null; K.round = round; CODE[L.rounds[round]].forEach((x, i) => { bits[i] = x; slide(LV[i], 200); }); await morph(260); utter(soundOf(bits)); deal(); busy = false;
      }
      const wave = async () => { for (const it of items) if (!it.slot && !busy) { pop(it.el, 1.1); await ctx.wait(60); } }; onRefuse = v => { if (busy) return; pop(S[v.i].el, 1.14); wave(); };
      deal(); nudge(wave); Object.assign(T, { items: () => items, S }); Object.defineProperty(T, 'busy', { get: () => busy });
      ctx.hint(() => '지금 소리를 낸 다음, 혀나 입술 하나만 움직여 소리를 내 보세요.');
    }
  },
};
