import { C, D, poly, rect, s } from '../js/core.js';
import { place, bus } from './seoul.art.js';

const at = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'seoul', title: '서울 시티 투어', count: 5, nameAt: 1,
  sign: { bg: 'grn', fg: 'white', font: 'sign' },
  room: { wall: '#BDE7C9', floor: '#BDE7C9' },
  concept: { name: '경로 최적화', line: '정해진 시간 안에서 가장 좋은 길을 찾는 문제입니다. 갈 곳이 늘면 길의 수가 아주 빠르게 늘어납니다.', use: '택배 차가 들를 순서나 여행 일정을 짤 때 씁니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, '#BDE7C9'), at(place.N(), 176, 100, 0.72), at(place.G(), 58, 74, 0.66), poly('0,88 240,96 240,150 0,150', C.white), poly('0,132 240,138 240,150 0,150', C.water), at(bus(), 118, 128, 1.16));
  },
};
