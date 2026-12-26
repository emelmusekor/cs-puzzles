import { C, D, poly, rect, circ } from '../js/core.js';
import { at, penguin, pop } from './carbon.art.js';

export default {
  id: 'carbon', title: '탄소 다이어트', count: 5, nameAt: 1,
  sign: { bg: 'lime', fg: 'ink', font: 'sign' },
  room: { wall: '#A9DDF3', floor: '#A6D84B', ink: C.ink },
  concept: { name: '제약 조건 만족', line: '지켜야 할 조건이 여럿일 때, 모든 조건에 맞는 답을 찾는 문제입니다.', use: '학교 시간표를 짤 때 교실과 선생님이 겹치지 않게 맞추는 일도 같은 문제입니다.' },
  window(svg) {
    const p = penguin(), slab = (y, w, h, d) => [poly(`${120 - w},${y + h} ${120 - w + d},${y} ${120 + w - d},${y} ${120 + w},${y + h}`, C.white), poly(`${120 + w * 0.35},${y + h} ${120 + w * 0.3},${y} ${120 + w - d},${y} ${120 + w},${y + h}`, D.white), rect(120 - w, y + h - 3, w * 2, 3, C.water)];
    p.mood('worry');
    svg.append(rect(0, 0, 240, 150, '#A9DDF3'), at(pop(30, 21, 10, C.yel), 34, 30), circ(34, 30, 14, C.white), rect(0, 122, 240, 28, C.sky), ...slab(106, 62, 14, 5), ...slab(120, 76, 14, 7), ...slab(134, 86, 16, 5), at(p, 120, 108, 0.9),
      poly('0,150 0,136 20,128 40,138 60,130 80,140 100,132 120,142 140,132 160,141 180,131 200,139 220,129 240,137 240,150', C.sky));
  },
};
