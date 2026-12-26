import { loadCards } from './list.js';
import { reopen } from './get.js';
import { home, leaveHome } from './home.js';
import { openPuzzle, leave } from './play.js';

const app = document.getElementById('app'), root = document.documentElement;
// 노란 테두리는 글쇠판으로 움직일 때만 보인다.
addEventListener('keydown', () => root.classList.add('keys'), true);
addEventListener('pointerdown', () => root.classList.remove('keys'), true);
// 가게에 손을 대면 퍼즐 파일을 미리 받아 둔다.
const asked = new Set();
for (const t of ['pointerover', 'pointerdown', 'focusin']) addEventListener(t, e => {
  const id = e.target.closest?.('.shop a[href^="#/"]')?.hash.slice(2); if (!id || asked.has(id)) return; asked.add(id);
  document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: `puzzles/${id}.js` }));
}, { passive: true });
function route() {
  const [id, lv] = location.hash.replace(/^#\/?/, '').split('/');
  leave(); leaveHome();
  if (!id) home(app);
  else openPuzzle(app, id, lv ? Number(lv) - 1 : NaN).catch(e => { console.error(e); if (!reopen()) location.hash = '#/'; });
}
loadCards().then(() => { try { sessionStorage.removeItem('csp.r0'); } catch {} route(); addEventListener('hashchange', route); });
