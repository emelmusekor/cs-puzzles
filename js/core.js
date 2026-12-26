// 퍼즐이 함께 쓰는 틀: 색, 그리기, 소리, 저장, 끌어 놓기, 무대.
// 퍼즐 파일은 여기서 필요한 것만 가져다 쓴다. 쓰는 법은 tools/GUIDE.md.

/* ── 시트지 색 ─────────────────────────────── */
export const C = { ink: '#1B2250', sky: '#2C58D6', water: '#8CC7F0', white: '#FFFFFF', yel: '#FFD43B', org: '#FF8A1F', red: '#E63B2E', pink: '#FF9DB8', grn: '#0E9A5B', lime: '#A6D84B', brn: '#8A4B2A', grey: '#C9D2E6', peach: '#FFD0A6' };
// 같은 색의 그늘진 면. 그림자·입체는 이 한 단계로만 표현한다.
export const D = { ink: '#0F1538', sky: '#1F43AE', water: '#5FA6DA', white: '#DCE4F2', yel: '#E8B21C', org: '#DB6A0A', red: '#B8271C', pink: '#EC7698', grn: '#0A7545', lime: '#83B62F', brn: '#65341A', grey: '#9CABCB', peach: '#EDB07C' };

/* ── 요소 만들기 ───────────────────────────── */
const NS = 'http://www.w3.org/2000/svg';
function set(e, a) {
  for (const k in a || {}) {
    const v = a[k];
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') { for (const p in v) p.startsWith('--') ? e.style.setProperty(p, v[p]) : (e.style[p] = v[p]); }
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  return e;
}
const fill = (e, kids) => { kids.flat(9).forEach(k => k != null && k !== false && e.append(k)); return e; };
export const h = (tag, a, ...kids) => fill(set(document.createElement(tag), a), kids);
export const s = (tag, a, ...kids) => fill(set(document.createElementNS(NS, tag), a), kids);

/* ── 시트지 도형 ───────────────────────────── */
export const poly = (points, color, a) => s('polygon', { points, fill: color, ...a });
export const rect = (x, y, w, hh, color, a) => s('rect', { x, y, width: w, height: hh, fill: color, ...a });
export const circ = (x, y, r, color, a) => s('circle', { cx: x, cy: y, r, fill: color, ...a });
export const path = (d, color, a) => s('path', { d, fill: color, ...a });
export const line = (d, color, w = 6, a) => s('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter', ...a });
export const txt = (x, y, str, { size = 30, color = C.ink, anchor = 'middle', font = 'sign', ...a } = {}) =>
  s('text', { x, y, 'font-size': size, fill: color, 'text-anchor': anchor, class: 'f-' + font, ...a }, String(str));

// 자리(x, y)·기울기(r)·크기(k)를 가진 묶음. put()으로 옮기고 ctx.move()로 움직인다.
export function obj(p, ...kids) { const e = s('g', {}, ...kids); e.p = { x: 0, y: 0, r: 0, k: 1, ...p }; return put(e); }
export function put(e, p) { if (p) Object.assign(e.p, p); const q = e.p; e.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${q.r}) scale(${q.k})`); return e; }

/* ── 저장 ──────────────────────────────────── */
const KEY = 'csp.v1';
export const db = { stars: {}, named: {}, mute: false, roof: false };
try { Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };

/* ── 소리 ──────────────────────────────────── */
let ac, out;
const quiet = /[?&]mute\b/.test(location.search);
function audio() {
  if (db.mute || quiet) return null;
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
export function tone({ f = 440, to, t = 0.12, type = 'triangle', g = 0.22, at = 0 }) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), v = a.createGain(), n = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t);
  v.gain.setValueAtTime(0.0001, n); v.gain.exponentialRampToValueAtTime(g, n + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, n + t);
  o.connect(v).connect(out); o.start(n); o.stop(n + t + 0.03);
}
export function noise({ t = 0.08, g = 0.12, f = 2400, at = 0 } = {}) {
  const a = audio(); if (!a) return;
  const n = a.currentTime + at, b = a.createBuffer(1, a.sampleRate * t, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const q = a.createBufferSource(), k = a.createBiquadFilter(), v = a.createGain();
  q.buffer = b; k.type = 'bandpass'; k.frequency.value = f; v.gain.value = g; q.connect(k).connect(v).connect(out); q.start(n);
}
export const audioCtx = () => audio() && { ac, out };
export const sfx = {
  tap: () => tone({ f: 520, to: 700, t: 0.06, g: 0.14 }),
  pick: () => tone({ f: 380, to: 560, t: 0.08, g: 0.16 }),
  drop: () => { tone({ f: 220, to: 120, t: 0.1, g: 0.24 }); noise({ t: 0.05, g: 0.1, f: 900 }); },
  no: () => { tone({ f: 200, to: 150, t: 0.12, type: 'square', g: 0.08 }); tone({ f: 170, to: 120, t: 0.16, type: 'square', g: 0.08, at: 0.12 }); },
  ok: () => { tone({ f: 660, t: 0.09 }); tone({ f: 990, t: 0.16, at: 0.08 }); },
  star: (i = 0) => tone({ f: 784 * 2 ** (i / 6), t: 0.28, g: 0.24 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone({ f, t: 0.22, at: i * 0.09 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone({ f, t: 0.24, at: i * 0.13, g: 0.16 })),
  stick: () => { noise({ t: 0.05, g: 0.3, f: 1800 }); tone({ f: 160, to: 90, t: 0.07, g: 0.2 }); },
  slide: () => noise({ t: 0.16, g: 0.08, f: 700 }),
};

/* ── 움직임 ────────────────────────────────── */
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ease = { out: t => 1 - (1 - t) ** 3, in: t => t ** 3, inout: t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), line: t => t, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };

/* ── 무대: 퍼즐 한 단계가 사는 동안만 움직이는 것들 ── */
export function makeLife() {
  const offs = new Set(); let dead = false;
  const L = {
    get dead() { return dead; },
    onEnd(fn) { offs.add(fn); return () => offs.delete(fn); },
    on(target, type, fn, opt) { target.addEventListener(type, fn, opt); L.onEnd(() => target.removeEventListener(type, fn, opt)); },
    // 단계를 떠나면 아래 약속들은 끝나지 않으므로 뒤 코드가 돌지 않는다.
    wait(ms) { return new Promise(r => { if (dead) return; const t = setTimeout(() => { offs.delete(stop); r(); }, calm ? Math.min(ms, 260) : ms), stop = () => clearTimeout(t); offs.add(stop); }); },
    tween(ms, fn, e = ease.out) {
      return new Promise(r => {
        if (dead) return; if (calm) ms = Math.min(ms, 60);
        let id, t0; const stop = () => cancelAnimationFrame(id); offs.add(stop);
        const f = t => { t0 ??= t; const k = Math.min(1, (t - t0) / Math.max(1, ms)); fn(e(k)); if (k < 1) id = requestAnimationFrame(f); else { offs.delete(stop); r(); } };
        id = requestAnimationFrame(f);
      });
    },
    // obj()로 만든 묶음을 p 자리로 옮긴다. 새로 부르면 앞선 이동은 멈춘다.
    move(el, p, ms = 260, e = ease.out) {
      const from = { ...el.p }, run = (el.run = (el.run || 0) + 1);
      return L.tween(ms, k => { if (el.run !== run) return; const q = {}; for (const n in p) q[n] = from[n] + (p[n] - from[n]) * k; put(el, q); }, e);
    },
    loop(fn) { let id, last; const f = t => { const dt = Math.min(50, t - (last ?? t)); last = t; if (fn(dt, t) !== false && !dead) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return L.onEnd(() => cancelAnimationFrame(id)); },
    end() { dead = true; offs.forEach(f => f()); offs.clear(); },
  };
  return L;
}

/* ── 누르는 그림 ───────────────────────────── */
export function press(el, fn, label) {
  set(el, { role: 'button', tabindex: 0, 'aria-label': label });
  el.classList.add('press');
  el.addEventListener('click', e => { if (el.getAttribute('aria-disabled') !== 'true') fn(e); });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (el.getAttribute('aria-disabled') !== 'true') fn(e); } });
  return el;
}

/* ── 끌어 놓기: 끌기, 눌러 고르고 놓을 곳 누르기, 글쇠판 세 가지를 모두 받는다 ──
   items: [{el(obj), label, ...}]  slots: [{el, hit:[x,y,w,h], label, ...}]
   can(item, slot) 놓을 수 있는가 / drop(item, slot|null) 놓았을 때 / tap(item) 눌렀을 때 바로 갈 칸(없으면 고르기만)
   item.el 은 svg 바로 아래(또는 크기를 바꾸지 않은 묶음 안)에 둔다. */
export function makeDnd(life, svg, { items = [], slots = [], can = () => true, drop, lift, tap, locked = () => false }) {
  const I = [], S = []; let cur = null, drag = null;
  const pt = e => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(e.clientX, e.clientY).matrixTransform(m); };
  const mark = it => S.forEach(q => q.el.classList.toggle('slot-on', !!it && can(it, q)));
  const inside = (q, x, y, pad = 0) => { const [a, b, w, hh] = q.hit; return x > a - pad && x < a + w + pad && y > b - pad && y < b + hh + pad; };
  const at = (it, x, y) => S.filter(q => can(it, q) && inside(q, x, y, 14)).sort((a, b) => dist(a, x, y) - dist(b, x, y))[0];
  const dist = (q, x, y) => Math.hypot(q.hit[0] + q.hit[2] / 2 - x, q.hit[1] + q.hit[3] / 2 - y);
  const choose = it => { if (cur) cur.el.classList.remove('picked'); cur = it; if (it) { it.el.classList.add('picked'); lift?.(it); } mark(it); };
  const finish = (it, q) => { choose(null); drop(it, q || null); };
  function addItem(it) {
    I.push(it); set(it.el, { role: 'button', tabindex: 0, 'aria-label': it.label }); it.el.classList.add('grab');
    // 휙 밀고 바로 누른 다음 단추가 안 눌리는 일을 막는다. 누르기도 pointerup 에서 받으므로 click 은 쓰지 않는다.
    it.el.addEventListener('touchstart', e => { if (!locked(it) && e.cancelable) e.preventDefault(); }, { passive: false });
    it.el.addEventListener('pointerdown', e => {
      if (drag || locked(it) || e.button) return; e.preventDefault();
      it.el.parentNode.append(it.el); it.el.focus({ preventScroll: true });
      const p = pt(e); drag = { it, dx: it.el.p.x - p.x, dy: it.el.p.y - p.y, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    });
    it.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!locked(it)) act(it); } });
  }
  // 끄는 동안의 손가락은 창 전체에서 따라간다. 그림을 맨 앞으로 옮겨도 놓치지 않는다.
  life.on(window, 'pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const { it } = drag;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return; drag.moved = true; it.el.run = (it.el.run || 0) + 1; it.el.classList.add('dragging'); sfx.pick(); choose(it); }
    const p = pt(e); put(it.el, { x: p.x + drag.dx, y: p.y + drag.dy });
    const q = at(it, p.x, p.y); S.forEach(z => z.el.classList.toggle('slot-hot', z === q));
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return; const { it, moved } = drag; drag = null; it.el.classList.remove('dragging'); S.forEach(z => z.el.classList.remove('slot-hot'));
    if (!moved) { if (e.type === 'pointerup') act(it); return; }
    const p = pt(e); finish(it, e.type === 'pointercancel' ? null : at(it, p.x, p.y));
  };
  life.on(window, 'pointerup', up); life.on(window, 'pointercancel', up);
  function act(it) {
    // 다른 것을 고른 채 이미 놓인 것을 누르면, 그 자리에 놓으려는 뜻으로 본다.
    if (cur && cur !== it) { const q = S.find(z => can(cur, z) && inside(z, it.el.p.x, it.el.p.y)); if (q) return finish(cur, q); }
    if (cur === it) { choose(null); sfx.tap(); return; }
    const q = tap?.(it); if (q !== undefined) return finish(it, q);
    sfx.pick(); choose(it);
  }
  function addSlot(q) {
    S.push(q); if (q.label) set(q.el, { role: 'button', tabindex: 0, 'aria-label': q.label });
    q.el.addEventListener('click', () => { if (cur && can(cur, q)) finish(cur, q); });
    q.el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && cur && can(cur, q)) { e.preventDefault(); finish(cur, q); } });
  }
  items.forEach(addItem); slots.forEach(addSlot);
  life.on(window, 'keydown', e => { if (e.key === 'Escape' && cur) choose(null); });
  return {
    addItem, addSlot, clear: () => choose(null), get picked() { return cur; },
    removeItem(it) { const i = I.indexOf(it); if (i >= 0) I.splice(i, 1); it.el.remove(); if (cur === it) choose(null); },
    removeSlot(q) { const i = S.indexOf(q); if (i >= 0) S.splice(i, 1); },
  };
}

/* ── 잡다한 것 ─────────────────────────────── */
export const sum = a => a.reduce((x, y) => x + y, 0);
export const range = n => Array.from({ length: n }, (_, i) => i);
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffle(a, r = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// cnt(3, '가지') → '세 가지', times(2) → '두 번'. 열이 넘으면 숫자로 쓴다.
export const cnt = (n, unit) => (n > 0 && n < 11 ? '한 두 세 네 다섯 여섯 일곱 여덟 아홉 열'.split(' ')[n - 1] + ' ' : n) + unit;
export const times = n => cnt(n, '번');
// 받침에 맞는 조사: josa('고양이','을/를')
export function josa(w, pair) { const [a, b] = pair.split('/'), c = w.charCodeAt(w.length - 1) - 0xac00; const k = c >= 0 && c < 11172 ? c % 28 : /[0136-8]$/.test(w) ? 1 : 0; if (a === '으로') return w + (k && k !== 8 ? '으로' : '로'); return w + (k ? a : b); }
