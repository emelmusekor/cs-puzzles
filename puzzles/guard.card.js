import { C, D, poly, rect, circ, s } from '../js/core.js';
import { goods, guardMan } from './guard.art.js';

const at = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'guard', title: '야간 경비', count: 5, nameAt: 1,
  sign: { bg: 'ink', fg: 'white', font: 'sign' },
  room: { wall: '#1B2250', floor: '#0F1538', ink: '#fff' },
  concept: { name: '오일러 경로', line: '모든 통로를 한 번씩만 지나는 길입니다. 통로가 홀수 개인 방이 없거나 두 곳일 때만 있습니다.', use: '거리마다 눈을 치우거나 쓰레기를 거두는 차의 길을 정할 때 씁니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, C.ink), poly('92,98 250,14 250,150 104,112', C.yel), rect(0, 128, 240, 22, D.ink), at(goods.dino(), 168, 134, 1.02), at(guardMan(), 62, 134, 1.24), circ(30, 28, 13, C.white), circ(36, 24, 12, C.ink));
  },
};
