import { C, D, poly, rect, s } from '../js/core.js';
import { ride, hill, cloud } from './tunnel.art.js';

const at = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'tunnel', title: '변신 터널', count: 5, nameAt: 1,
  sign: { bg: 'yel', fg: 'ink', font: 'sign' },
  room: { wall: '#FFD98A', floor: '#1B2250' },
  concept: { name: '큐와 스택', line: '먼저 들어간 것이 먼저 나오면 큐, 나중에 들어간 것이 먼저 나오면 스택입니다.', use: '프린터는 인쇄할 문서를 큐에 세워 두고, 되돌리기 단추는 스택에서 하나씩 꺼냅니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, '#FFD98A'), cloud(34, 30, 0.44), cloud(212, 34, 0.4), rect(0, 116, 240, 34, C.ink), rect(0, 116, 240, 7, D.ink), at(hill.small.back(), 119, 116, 0.6), at(ride(0), 43, 116, 0.74), at(ride(3), 191, 116, 0.74), at(hill.small.front(), 119, 116, 0.6));
  },
};
