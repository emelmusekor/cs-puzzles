import { C, D, poly, rect, s } from '../js/core.js';
import { fruit, paper } from './berry.art.js';

const at = (g, x, y, k = 1) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'berry', title: '열매 고르기', count: 5, nameAt: 1,
  sign: { bg: 'grn', fg: 'white', font: 'brush' },
  room: { wall: '#F6E27A', floor: '#A6D84B' },
  concept: { name: '결정 경계', line: '두 무리를 나누는 선입니다. 선을 어디에 긋느냐에 따라 맞히는 개수가 달라집니다.', use: '스팸 메일을 거르는 인공지능도 메일의 특징을 재어 이런 선을 긋습니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, C.water), rect(120, 0, 120, 150, C.pink), at(paper(45, 0), 62, 78), at(paper(45, 1), 180, 78), at(fruit(34, 3, 0), 62, 78), at(fruit(34, 4, 1), 180, 78),
      rect(113, 0, 14, 150, C.yel), rect(122, 0, 5, 150, D.yel), rect(0, 128, 240, 22, C.brn), rect(0, 128, 240, 5, D.brn),
      ...[0, 1, 2, 3, 4, 5].map(i => poly(`${i * 40},0 ${i * 40 + 40},0 ${i * 40 + 40},14 ${i * 40 + 20},24 ${i * 40},14`, i % 2 ? C.white : C.grn)));
  },
};
