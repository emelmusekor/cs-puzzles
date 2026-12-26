import { C, D, poly, rect, line, s } from '../js/core.js';
import { goods } from './straw.art.js';

const at = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'straw', title: '딸기 축제', count: 5, nameAt: 1,
  sign: { bg: 'pink', fg: 'ink', font: 'brush' },
  room: { wall: '#BFE3F7', floor: '#5FA6DA' },
  concept: { name: '배낭 문제', line: '담을 수 있는 무게가 정해져 있을 때 무엇을 골라야 가장 좋은지 찾는 문제입니다. 맛있는 것부터, 가벼운 것부터 담는 방법은 자주 틀립니다.', use: '택배 트럭에 짐을 실을 때, 정해진 예산으로 살 것을 고를 때도 같은 문제를 풉니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, '#BFE3F7'), rect(0, 118, 240, 32, D.water), rect(18, 104, 204, 14, C.brn), at(goods.cake(), 62, 64, 0.86), at(goods.tang(), 118, 54, 0.8), at(goods.milk(), 174, 60, 0.84), ...[0, 1, 2, 3, 4, 5].map(i => poly(`${i * 40},0 ${i * 40 + 40},0 ${i * 40 + 40},18 ${i * 40 + 20},28 ${i * 40},18`, i % 2 ? C.white : C.pink)));
  },
};
