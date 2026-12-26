// 퍼즐 가게 안: 간판, 목표 한 줄, 무대, 단추, 결과, 유리창 글씨.
import { h, s, C, db, save, sfx, makeLife, makeDnd, press, obj, txt } from './core.js';
import { cards, next } from './list.js';
import { star, icon } from './art.js';

let life = null, view = null;
export function leave() { life?.end(); life = null; view = null; }

export async function openPuzzle(app, id, lv) {
  const card = cards.find(c => c.id === id);
  if (!card) { location.hash = '#/'; return; }
  document.title = `${card.title} | 컴퓨터과학 퍼즐`;
  // 간판과 벽을 먼저 보여 주고 퍼즐을 받는다. 받는 사이 나갔으면 그만둔다.
  const V = (view = build(app, card));
  let mod; try { mod = (await import(`../puzzles/${id}.js`)).default; } catch (e) { if (view === V) throw e; return; }
  if (view !== V) return;
  V.mod = mod;
  const done = db.stars[id] || [], first = mod.levels.findIndex((_, i) => !done[i]);
  start(V, Number.isInteger(lv) && mod.levels[lv] ? lv : first < 0 ? 0 : first);
}

function build(app, card) {
  const V = { card, mod: null, keep: {} };
  const sg = card.sign, rm = card.room;
  V.levels = h('ol', { class: 'lv', 'aria-label': '단계' });
  V.goal = h('p', { class: 'goal', 'aria-live': 'polite' });
  V.pips = h('div', { class: 'pips' });
  V.stage = h('div', { class: 'stage' });
  V.acts = h('div', { class: 'acts' });
  V.result = h('div', { class: 'result', hidden: true, role: 'status' });
  V.hint = h('button', { class: 'ic', type: 'button', 'aria-label': '도움말', onclick: () => V.onHint?.() }, icon('bulb'));
  const mute = h('button', { class: 'ic', type: 'button', onclick: () => { db.mute = !db.mute; save(); paint(); sfx.tap(); } });
  const paint = () => { mute.replaceChildren(icon(db.mute ? 'mute' : 'sound')); mute.setAttribute('aria-label', db.mute ? '소리 켜기' : '소리 끄기'); };
  paint();
  V.el = h('div', { class: 'play', style: { '--sign': C[sg.bg], '--sign-ink': C[sg.fg], '--wall': rm.wall, '--floor': rm.floor, '--wall-ink': rm.ink || C.ink } },
    h('header', { class: 'bar f-' + (sg.font || 'sign') },
      h('a', { class: 'ic', href: '#/', 'aria-label': '상가로 나가기' }, icon('door')),
      h('h1', {}, card.title), V.levels, h('div', { class: 'tools' }, V.hint, mute)),
    h('div', { class: 'ask' }, V.goal, V.pips),
    V.stage, h('footer', { class: 'foot' }, V.acts, V.result));
  app.replaceChildren(V.el);
  scrollTo(0, 0);
  return V;
}

function paintLevels(V) {
  const done = db.stars[V.card.id] || [];
  V.levels.replaceChildren(...V.mod.levels.map((_, i) => h('li', {}, h('button', {
    type: 'button', class: (i === V.i ? 'on ' : '') + (done[i] ? 'ok' : ''), 'aria-current': i === V.i ? 'step' : null,
    'aria-label': `${i + 1}단계` + (done[i] ? `, 별 ${done[i]}개` : ''), onclick: () => { sfx.tap(); V.keep = {}; start(V, i); },
  }, h('b', {}, String(i + 1)), h('span', { class: 'mini', 'aria-hidden': 'true' }, [1, 2, 3].map(n => h('i', { class: (done[i] || 0) >= n ? 'y' : '' })))))));
}

function start(V, i) {
  life?.end();
  const L = (life = makeLife());
  if (V.i !== i) V.keep = {};
  V.i = i; V.over = false; V.onHint = null;
  history.replaceState(null, '', `#/${V.card.id}/${i + 1}`);
  paintLevels(V);
  V.stage.replaceChildren(); V.acts.replaceChildren(); V.pips.replaceChildren(); V.goal.textContent = ''; V.goal.classList.remove('tip');
  V.result.hidden = true; V.el.classList.remove('done', 'fail'); V.hint.hidden = true;
  V.el.querySelector('.name')?.remove();

  const level = V.mod.levels[i];
  let goalText = '', shape = null;
  const ctx = {
    ...L, get dead() { return L.dead; }, level, index: i, stage: V.stage, keep: V.keep, sfx,
    again: () => start(V, i),
    goal(t) { goalText = t; V.goal.textContent = t; V.goal.classList.remove('tip'); },
    // 도움말: 글을 돌려주면 목표 줄에 잠깐 보인다.
    hint(fn) { V.hint.hidden = false; V.onHint = () => { if (V.over) return; sfx.tap(); const t = fn(); if (t) { V.goal.textContent = t; V.goal.classList.add('tip'); clearTimeout(V.ht); V.ht = setTimeout(() => { if (!L.dead) { V.goal.textContent = goalText; V.goal.classList.remove('tip'); } }, 7000); } }; },
    // 남은 횟수: const left = ctx.pips({n:3, icon:'hand', label:'남은 노크'}); left(2)
    pips({ n, icon: name = 'dot', label = '남은 횟수' }) {
      const box = h('div', { class: 'pip', role: 'img' }); V.pips.append(box);
      const f = k => { box.setAttribute('aria-label', `${label} ${k}번`); box.replaceChildren(...Array.from({ length: n }, (_, j) => h('span', { class: j < k ? '' : 'off' }, icon(name)))); };
      f(n); return f;
    },
    // 숫자판: const set = ctx.meter({label:'무게', unit:'kg'}); set(7, 11)
    meter({ label, unit = '' }) {
      const b = h('b'), m = h('div', { class: 'meter' }, h('span', { text: label }), b); V.pips.append(m);
      return (v, max) => { b.textContent = max == null ? `${v}${unit}` : `${v}/${max}${unit}`; m.classList.toggle('over', max != null && v > max); };
    },
    // 아래 단추들. 돌려받은 것으로 켜고 끈다: const [go] = ctx.actions([{label:'출발', main:true, on:fn}]); go.disabled = true
    actions(list) { const bs = list.map(a => h('button', { type: 'button', class: 'btn' + (a.main ? ' main' : ''), onclick: () => { if (!V.over) { sfx.tap(); a.on(); } } }, a.icon && icon(a.icon), h('span', { text: a.label }))); V.acts.replaceChildren(...bs); return bs; },
    // 그림판: 가로로 넓으면 1200×640, 세로로 길면 600×960 좌표를 쓴다. 화면을 돌리면 단계를 다시 연다(ctx.keep 은 남는다).
    scene({ land = [1200, 640], port = [600, 960] } = {}) {
      const isPort = () => V.stage.clientWidth < V.stage.clientHeight * 1.05;
      const p = isPort(), [W, H] = p ? port : land;
      const svg = s('svg', { class: 'scene', viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': V.card.title });
      // 한 손가락 움직임의 기본 동작을 막는다. 두면 빠르게 끌다 뗀 뒤 0.6초 안에 누른 단추가 눌리지 않는다. 두 손가락 확대는 그대로 된다.
      const still = e => { if (e.touches.length < 2 && e.cancelable) e.preventDefault(); }; svg.addEventListener('touchmove', still, { passive: false }); svg.addEventListener('touchstart', e => e.target.addEventListener('touchmove', still, { passive: false }), { passive: true });
      V.stage.append(svg); shape = p;
      const ro = new ResizeObserver(() => { if (V.stage.clientHeight > 60 && isPort() !== shape && !V.over) { shape = isPort(); start(V, i); } });
      ro.observe(V.stage); L.onEnd(() => ro.disconnect());
      return { svg, W, H, port: p };
    },
    dnd: (svg, o) => makeDnd(L, svg, { locked: () => V.over, ...o }),
    // 두 번 부르면 무시한다. stars 1~3
    win({ stars = 3, say = '' } = {}) { if (!V.over && !L.dead) finish(V, true, stars, say); },
    lose({ say = '' } = {}) { if (!V.over && !L.dead) finish(V, false, 0, say); },
    get over() { return V.over; },
  };
  V.mod.mount(ctx, level);
}

async function finish(V, won, stars, say) {
  V.over = true; const L = life, { card, mod, i } = V;
  const last = i === mod.levels.length - 1, naming = won && !db.named[card.id] && i >= (card.nameAt ?? 1);
  if (won) { const a = (db.stars[card.id] ||= []); a[i] = Math.max(a[i] || 0, stars); for (let k = 0; k < mod.levels.length; k++) a[k] ||= 0; save(); paintLevels(V); }
  V.el.classList.add(won ? 'done' : 'fail');
  const st = h('span', { class: 'stars', role: 'img', 'aria-label': `별 ${stars}개` }, [1, 2, 3].map(n => star(n <= stars)));
  const again = h('button', { type: 'button', class: 'btn', onclick: () => { sfx.tap(); start(V, i); } }, icon('again'), h('span', { text: '다시' }));
  const go = !won ? null : last
    ? h('a', { class: 'btn main', href: `#/${next(card.id).id}`, onclick: () => sfx.tap() }, h('span', { text: '옆 가게로' }))
    : h('button', { type: 'button', class: 'btn main', onclick: () => { sfx.tap(); start(V, i + 1); } }, h('span', { text: '다음 단계' }));
  if (!won) again.classList.add('main');
  const tag = won && (db.named[card.id] || naming) ? h('button', { type: 'button', class: 'tag f-sign', onclick: () => showName(V, true) }, card.concept.name) : null;
  V.acts.replaceChildren();
  V.result.replaceChildren(won ? st : icon('cross'), h('p', { text: say }), h('div', { class: 'btns' }, naming ? null : tag, again, go));
  V.result.hidden = false;
  if (won) { sfx.win(); [...st.children].forEach((e, n) => n < stars && setTimeout(() => { if (!L.dead) sfx.star(n); }, 420 + n * 160)); } else sfx.lose();
  if (naming) { await L.wait(1700); db.named[card.id] = 1; save(); await showName(V); if (!L.dead) V.result.querySelector('.btns')?.prepend(tag); }
  else (go || again).focus({ preventScroll: true });
}

// 유리창에 이름을 붙인다: 방금 한 일을 컴퓨터과학에서 부르는 말.
export function showName(V, quick) {
  return new Promise(res => {
    const { concept: c } = V.card, L = life;
    const close = () => { if (!box.isConnected) return; sfx.tap(); box.classList.add('bye'); setTimeout(() => { box.remove(); res(); }, 180); };
    const letters = [...c.name].map((ch, i) => h('span', { class: ch === ' ' ? 'sp' : '', style: { '--i': i, '--r': ((i * 47) % 9) - 4 + 'deg' } }, ch));
    const btn = h('button', { type: 'button', class: 'btn main', onclick: close }, h('span', { text: '좋아요' }));
    const box = h('div', { class: 'name' + (quick ? ' quick' : ''), role: 'dialog', 'aria-label': c.name },
      h('div', { class: 'pane' }, h('p', { class: 'word f-sign', style: { '--n': [...c.name].length } }, letters), h('div', { class: 'memo' }, h('p', { text: c.line }), h('p', { text: c.use })), btn));
    V.el.append(box);
    const step = quick ? 0 : 150;
    if (!quick) letters.forEach((e, i) => e.className !== 'sp' && setTimeout(() => { if (!L.dead) sfx.stick(); }, 380 + i * step));
    setTimeout(() => btn.isConnected && btn.focus({ preventScroll: true }), quick ? 60 : 500 + letters.length * step + 500);
    box.addEventListener('keydown', e => e.key === 'Escape' && close());
  });
}
