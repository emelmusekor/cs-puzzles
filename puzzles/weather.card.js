import { C, D, poly, rect, s } from '../js/core.js';
import { ray, puff, cone, brolly } from './weather.art.js';

const at = (x, y, k, ...c) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, c);
export default {
  id: 'weather', title: '내일 날씨', count: 5, nameAt: 1,
  sign: { bg: 'water', fg: 'ink', font: 'sign' },
  room: { wall: '#6FB1E6', floor: '#F2C94C' },
  concept: { name: '전이 확률', line: '오늘이 맑을 때 내일 비가 올 가능성처럼, 한 상태에서 다음 상태로 넘어갈 가능성입니다.', use: '지난 기록을 세어 앞일을 예측하는 프로그램이 이 값을 씁니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, C.water), poly('132,0 240,0 240,150 104,150', D.grey), rect(0, 104, 240, 46, '#F2C94C'), at(54, 46, 0.62, ray(12, 96, 66, C.yel), ray(12, 56, 54, C.org)), at(60, 122, 0.98, cone('pink')), at(186, 34, 1.25, puff('ink')), ...[[142, 62], [160, 78], [214, 60], [232, 80]].map(([x, y]) => poly(`${x},${y} ${x + 5},${y} ${x - 3},${y + 18} ${x - 8},${y + 18}`, C.white)), at(182, 128, 0.72, brolly('red')));
  },
};
