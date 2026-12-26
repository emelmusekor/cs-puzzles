import { C, rect, poly, txt } from '../js/core.js';
import { catPeek } from '../js/art.js';
import { at, cap, lamp } from './caps.art.js';

export default {
  id: 'caps', title: '캡스 락', count: 5, nameAt: 1,
  sign: { bg: 'white', fg: 'ink', font: 'sign' },
  room: { wall: '#FFE27A', floor: '#C27A44', ink: C.ink },
  concept: { name: '상태', line: '기계가 지금까지 눌린 것을 기억해 둔 값입니다. 같은 키를 눌러도 상태가 다르면 결과가 달라집니다.', use: '컴퓨터 메모리도 켜짐과 꺼짐, 두 상태로 0과 1을 기억합니다.' },
  window(svg) {
    const L = lamp(17); L.on(true);
    svg.append(rect(0, 0, 240, 150, '#FFE27A'), poly('14,66 226,66 240,150 0,150', C.sky), rect(14, 66, 212, 7, C.water), at(catPeek(), 132, -4, 0.72),
      at(cap(128, 46, 10, 'white', txt(22, 11, 'Caps', { size: 32 })), 88, 105), at(L, 48, 105), at(cap(46, 46, 10, 'white', txt(0, 13, 'A', { size: 38 })), 184, 105));
  },
};
