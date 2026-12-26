import { C, D, s, poly, rect, line, circ } from '../js/core.js';
import { at, grill, hotdog, flame } from './bulgogi.art.js';

export default {
  id: 'bulgogi', title: '불고기 축제', count: 5, nameAt: 1,
  sign: { bg: 'ink', fg: 'yel', font: 'brush' },
  room: { wall: '#2A3168', floor: '#0F1538', ink: '#fff' },
  concept: { name: '논리 회로', line: '둘 다 있어야 켜지는 AND와 하나만 있어도 켜지는 OR를 이어 만든 회로입니다.', use: '컴퓨터 칩에는 이런 문이 수십억 개 들어 있습니다.' },
  window(svg) {
    const art = grill(); art.holes.forEach(h => h.setAttribute('fill', C.yel));
    svg.append(rect(0, 0, 240, 150, '#2A3168'), rect(0, 124, 240, 26, D.ink),
      line('M0 12 Q60 34 120 16 T240 14', D.grey, 3), ...[[28, 20, 'yel'], [66, 25, 'red'], [104, 20, 'yel'], [142, 13, 'red'], [180, 12, 'yel'], [216, 14, 'red']].map(([x, y, c]) => poly(`${x - 7},${y} ${x + 7},${y} ${x + 9},${y + 9} ${x},${y + 18} ${x - 9},${y + 9}`, C[c])),
      ...[[-86, 54], [-62, 76], [-30, 88], [2, 80], [34, 90], [64, 74], [87, 52]].map(([x, h]) => at(flame(h), 120 + x, 108)), at(art.el, 120, 100, 0.62), at(hotdog(), 120, 74, 0.68));
  },
};
