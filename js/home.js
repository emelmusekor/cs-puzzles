// 첫 화면: 초저녁 상가. 창문 하나가 퍼즐 하나다.
import { h, s, C, D, db, save, sfx, sum, makeLife, obj, put, poly, rect, circ, path, line, press } from './core.js';
import { cards } from './list.js';
import { star, icon, catSit } from './art.js';
import { GLYPH } from './title.js';

let life = null, seen = 0;
export function leaveHome() { if (life) { seen = scrollY; life.end(); life = null; } }

export function home(app) {
  life = makeLife(); document.title = '컴퓨터과학 퍼즐';
  const top = h('header', { class: 'roof' }, h('h1', { class: 'vh' }, '컴퓨터과학 퍼즐'));
  const narrow = matchMedia('(max-width:699px)');
  top.append(roof(narrow.matches)); life.on(narrow, 'change', () => { top.querySelector('svg').remove(); top.append(roof(narrow.matches)); });
  app.replaceChildren(h('div', { class: 'town' }, top,
    h('ul', { class: 'tower' }, cards.map(shop), h('li', { class: 'shop' }, stairs())), h('div', { class: 'road', 'aria-hidden': 'true' }, street())));
  scrollTo(0, seen);
}

function shop(c) {
  const st = db.stars[c.id] || [], n = c.count || 5, art = s('svg', { viewBox: '0 0 240 150', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
  c.window(art);
  const got = sum(st), all = st.filter(Boolean).length;
  return h('li', { class: 'shop' }, h('a', { href: '#/' + c.id, style: { '--bg': C[c.sign.bg], '--bg2': D[c.sign.bg], '--fg': C[c.sign.fg] }, 'aria-label': c.title + (all ? `, ${n}단계 가운데 ${all}단계 해결` : ''), onclick: () => sfx.tap() },
    h('span', { class: 'sign f-' + (c.sign.font || 'sign') }, h('span', { text: c.title })),
    h('span', { class: 'glass' }, art, db.named[c.id] && h('span', { class: 'letters f-sign', text: c.concept.name })),
    h('span', { class: 'sill' }, Array.from({ length: n }, (_, i) => h('i', { class: st[i] === 3 ? 'full' : st[i] ? 'some' : '' }, star(st[i]))))));
}

function stairs() {
  const n = cards.filter(c => db.named[c.id]).length;
  return h('button', { type: 'button', class: 'stairs', onclick: () => { sfx.tap(); directory(); } },
    h('span', { class: 'sign f-sign' }, h('span', { text: '층별 안내' })),
    h('span', { class: 'glass' }, s('svg', { viewBox: '0 0 240 150', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
      rect(0, 0, 240, 150, C.ink), rect(40, 16, 160, 134, D.ink), ...[0, 1, 2, 3, 4].map(i => rect(54, 30 + i * 22, 62, 13, C.white)), ...[0, 1, 2, 3, 4].map(i => rect(124, 30 + i * 22, 62, 13, i < Math.ceil(n / 4) ? C.yel : C.sky)))),
    h('span', { class: 'sill' }, h('b', { class: 'f-sign', text: `${n}/${cards.length}` })));
}

// 층별 안내판: 푼 가게에서 알게 된 이름을 모아 본다.
function directory() {
  const L = life, close = () => { box.remove(); app.inert = false; document.querySelector('.stairs')?.focus({ preventScroll: true }); }, app = document.getElementById('app');
  const box = h('div', { class: 'board', role: 'dialog', 'aria-modal': 'true', 'aria-label': '층별 안내' }, h('div', { class: 'plate' },
    h('div', { class: 'top' }, h('h2', { class: 'f-sign' }, '층별 안내'), h('button', { type: 'button', class: 'ic', 'aria-label': '닫기', onclick: close }, icon('cross'))),
    h('ul', {}, cards.map(c => h('li', {}, h('a', { href: '#/' + c.id, onclick: close }, h('span', { class: 'f-sign', text: c.title }), db.named[c.id] ? h('b', { class: 'f-sign', text: c.concept.name }) : h('i', { 'aria-label': '아직 모르는 이름' })), db.named[c.id] && h('p', { text: c.concept.line }))))));
  box.addEventListener('click', e => e.target === box && close());
  L.on(window, 'keydown', e => e.key === 'Escape' && box.isConnected && close());
  L.onEnd(() => { box.remove(); app.inert = false; });
  document.body.append(box); app.inert = true; box.querySelector('.ic').focus();
}

/* ── 옥상 ── */
function roof(narrow) {
  const [W, H] = narrow ? [390, 318] : [1180, 268], z = narrow ? 88 : 152, k = z / 1000;
  const rows = narrow ? [[GLYPH.slice(0, 5), 13, 14], [GLYPH.slice(5), 13, 118]] : [[GLYPH.slice(0, 5), 118, 34], [GLYPH.slice(5), 118 + 4.154 * z + 46, 34]];
  const face = s('g', { class: 'face' }), rail = s('g', {}); let home = null, zul = null;
  for (const [gl, x0, y] of rows) {
    let x = x0; const w = sum(gl.map(g => g.w)) * k;
    if (!narrow) rail.append(rect(x0 - 12, y + 0.32 * z, w + 24, 7, D.sky), rect(x0 - 12, y + 0.74 * z, w + 24, 7, D.sky));
    for (const g of gl) { face.append(path(g.d, 'currentColor', { transform: `translate(${x} ${y}) scale(${k})` })); if (g.piece) { zul = g; home = { x: x + 420 * k, y: y + 247 * k }; } x += g.w * k; }
  }
  if (!narrow) for (let x = 126; x < 1080; x += 116) rail.append(rect(x, 80, 7, H - 80, D.sky), line(`M${x + 6} ${H - 4} L${x + 58} 158`, D.sky, 5));
  else rail.append(...[40, 130, 220, 330].map(x => rect(x, 50, 6, H - 60, D.sky)), rect(13, 58, 362, 5, D.sky), rect(13, 164, 150, 5, D.sky));
  const slot = path(zul.piece, 'none', { class: 'gap', transform: `translate(${home.x - 420 * k} ${home.y - 247 * k}) scale(${k})` });
  const away = narrow ? { x: 214, y: 282, r: -16 } : { x: 1008, y: 232, r: -11 };
  const piece = obj({ ...(db.roof ? home : away), r: db.roof ? 0 : away.r }, rect(-0.42 * z - 6, -0.2 * z, 0.84 * z + 12, 0.4 * z, 'transparent'), path(zul.piece, 'currentColor', { transform: `translate(${-420 * k} ${-247 * k}) scale(${k})` }));
  piece.classList.add('piece');
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'roofsign' + (db.roof ? ' lit' : ''), 'aria-label': '옥상 간판' },
    rail, ...(narrow ? [tank(300, 176, 0.86), put2(catSit({}), 236, 196, 0.62)] : [tank(16, 128, 1), hut(1092, 132), put2(catSit({}), 868, 176, 0.47)]),
    slot, face, piece, s('g', { class: 'rays' }, ...(narrow ? [] : [line('M70 40 50 26M66 74H42M1070 40 1092 26M1074 74H1098', C.yel, 7)])),
    rect(0, H - 8, W, 8, C.grey));
  if (!db.roof) fix(svg, piece, home);
  return svg;
}
const put2 = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
const tank = (x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, rect(8, 104, 8, 30, D.sky), rect(64, 104, 8, 30, D.sky), poly('0,18 14,4 66,4 80,18 80,106 0,106', C.yel), poly('58,4 66,4 80,18 80,106 58,106', D.yel), rect(0, 40, 80, 5, D.yel), rect(0, 74, 80, 5, D.yel), rect(26, -6, 28, 10, D.yel));
const hut = (x, y) => s('g', { transform: `translate(${x} ${y})` }, rect(0, 26, 88, 110, D.white), rect(-6, 16, 100, 12, C.grey), rect(14, 46, 26, 90, C.grn), rect(34, 90, 4, 10, C.yel), rect(52, 50, 24, 24, C.yel), line('M66 16V-34M50 -28H82M56 -16H76', D.sky, 5));

// 떨어진 ㅈ 을 끼우면 간판에 불이 켜진다.
function fix(svg, el, homeAt) {
  let d = null; const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const snap = async () => { if (db.roof) return; db.roof = true; save(); el.classList.remove('grab'); await life.move(el, { ...homeAt, r: 0 }, 220); sfx.drop(); svg.classList.add('lit'); sfx.win(); };
  const start = { ...el.p }; press(el, () => {}, '떨어진 간판 글자 끼우기'); el.classList.add('grab');
  el.addEventListener('pointerdown', e => { if (db.roof) return; const p = at(e); d = { dx: el.p.x - p.x, dy: el.p.y - p.y, m: 0 }; el.setPointerCapture(e.pointerId); sfx.pick(); });
  el.addEventListener('pointermove', e => { if (!d) return; const p = at(e); d.m++; put(el, { x: p.x + d.dx, y: p.y + d.dy, r: 0 }); });
  const up = () => { if (!d) return; const near = Math.hypot(el.p.x - homeAt.x, el.p.y - homeAt.y); const tap = d.m < 4; d = null; near < 60 || tap ? snap() : (sfx.drop(), life.move(el, start, 380)); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') snap(); });
}

const street = () => s('svg', { viewBox: '0 0 1180 120', preserveAspectRatio: 'xMidYMax slice' }, rect(0, 0, 1180, 30, C.grey), rect(0, 30, 1180, 10, D.grey), rect(0, 40, 1180, 80, D.ink), ...[60, 300, 540, 780, 1020].map(x => rect(x, 74, 110, 9, C.grey)),
  s('g', { transform: 'translate(820 -26)' }, circ(24, 62, 17, C.ink), circ(24, 62, 7, C.grey), circ(116, 62, 17, C.ink), circ(116, 62, 7, C.grey), poly('8,46 40,30 62,48 92,48 100,10 110,10 122,46 132,46 128,54 104,60 40,60 8,54', C.red), rect(0, 2, 46, 28, C.yel), rect(0, 2, 46, 8, D.yel), poly('96,8 116,2 118,9 100,14', C.ink), poly('50,34 84,34 80,42 54,42', C.ink)));
