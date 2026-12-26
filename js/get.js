// 파일을 못 받으면 잠깐 쉬었다가 두 번 더 받는다. 한 번 실패한 주소를 다시 받지 않는 브라우저가 있어 주소 뒤에 번호를 붙인다.
export async function get(path) {
  for (let i = 0; ; i++) {
    try { return (await import(path + (i ? '?r=' + i : ''))).default; } catch (e) { if (i > 1) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); }
  }
}
// 그래도 안 되면 화면을 한 번만 새로 연다. 새로 열었으면 참
export function reopen() {
  try { if (sessionStorage['csp.re']) { sessionStorage.removeItem('csp.re'); return false; } sessionStorage['csp.re'] = 1; location.reload(); return true; } catch { return false; }
}
