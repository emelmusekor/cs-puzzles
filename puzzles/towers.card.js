import { C, D, rect, s } from '../js/core.js';
import { arm, beaver, log, pine } from './towers.art.js';

const at = (x, y, k, ...c) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, c);
export default {
  id: 'towers', title: '나뭇가지 시합', count: 5, nameAt: 1,
  sign: { bg: 'brn', fg: 'white', font: 'sign' },
  room: { wall: '#F2D6A2', floor: '#B8763A' },
  concept: { name: '탐욕 알고리즘', line: '지금 가장 이득인 것부터 차례로 고르는 방법입니다. 가장 적은 나뭇가지로 이길 자리부터 골랐습니다.', use: '거스름돈을 큰 동전부터 내어 줄 때도 이 방법을 씁니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, '#F2D6A2'), pine(28, 112, 0.6), pine(214, 112, 0.66), rect(0, 108, 240, 42, '#B8763A'), at(80, 142, 0.44, beaver('me', 'laugh'), ...[[-66, 150], [66, -150]].map(([x, r]) => s('g', { transform: `translate(${x} -126) rotate(${r})` }, arm('me')))), ...[0, 1, 2, 3, 4, 5, 6].map(i => at(144, 118 - i * 12, 1, log('me', 50, 12, i))), ...[0, 1, 2, 3].map(i => at(198, 118 - i * 12, 1, log('foe', 46, 12, i))));
  },
};
