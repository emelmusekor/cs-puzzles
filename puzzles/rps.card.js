import { C, D, poly, rect, s } from '../js/core.js';
import { hand, sleeve, burst } from './rps.art.js';

const arm = (x, y, d, k, c, trim) => s('g', { transform: `translate(${x} ${y}) scale(${d * 0.42} .42)` }, sleeve(c, trim), s('g', { transform: 'rotate(90)' }, hand(k)));
export default {
  id: 'rps', title: '가위바위보', count: 5, nameAt: 1,
  sign: { bg: 'yel', fg: 'ink', font: 'sign' },
  room: { wall: '#5B7BE6', floor: '#2C58D6', ink: '#fff' },
  concept: { name: '마르코프 연쇄', line: '다음에 무엇이 나올지가 바로 앞에 나온 것에 달려 있다고 보는 확률 모형입니다.', use: '앞 낱말을 보고 다음 낱말을 추천하는 자동 완성에도 쓰였습니다.' },
  window(svg) {
    svg.append(rect(0, 0, 240, 150, '#5B7BE6'), rect(0, 122, 240, 28, C.sky), s('g', { transform: 'translate(120 66) scale(.5)' }, burst(14, 214, 118, C.yel), burst(12, 140, 80, C.red)), arm(12, 66, 1, 0, 'red', 'white'), arm(214, 66, -1, 1, 'grn', 'yel'));
  },
};
