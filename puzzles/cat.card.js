import { C, D, poly, rect, circ, s } from '../js/core.js';
import { catPeek } from '../js/art.js';

export default {
  id: 'cat', title: '고양이 숨바꼭질', count: 5, nameAt: 1,
  sign: { bg: 'red', fg: 'white', font: 'sign' },
  room: { wall: '#8FD6BC', floor: '#0E9A5B' },
  concept: { name: '이진 탐색', line: '한가운데를 열어 보고, 고양이가 있는 쪽 절반에서 다시 찾는 방법입니다. 서랍이 천 칸이어도 열 번이면 찾습니다.', use: '가나다순으로 정리한 명단에서 컴퓨터가 이름 하나를 찾을 때 씁니다.' },
  window(svg) {
    const row = (y, open) => s('g', {}, rect(52, y, 136, 40, C.org), rect(52, y + 34, 136, 6, D.org), !open && rect(106, y + 13, 28, 9, C.ink));
    svg.append(rect(0, 0, 240, 150, '#8FD6BC'), rect(0, 128, 240, 22, C.grn), rect(44, 26, 152, 124, D.org), row(34, true), rect(52, 78, 136, 40, D.ink), s('g', { transform: 'translate(84 42) scale(.74)' }, catPeek()), rect(46, 104, 148, 26, C.org), rect(46, 124, 148, 6, D.org), rect(106, 111, 28, 9, C.ink), rect(40, 20, 160, 9, C.brn));
  },
};
