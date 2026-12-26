import { C, D, poly, rect, circ, s } from '../js/core.js';
import { CATS, crown, head, tiles } from './boss.art.js';

export default {
  id: 'boss', title: '대장 고양이', count: 5, nameAt: 1,
  sign: { bg: 'org', fg: 'ink', font: 'brush' },
  room: { wall: '#FFC98F', floor: '#A5552B' },
  concept: { name: '분할 정복', line: '큰 문제를 작은 문제로 나누어 풀고, 그 답을 모아 전체의 답을 얻는 방법입니다.', use: '많은 자료를 크기 순서로 줄 세울 때 반으로 나누어 정리한 다음 합치면 빨리 끝납니다.' },
  window(svg) {
    const g = (x, y, k, ...e) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...e);
    svg.append(rect(0, 0, 240, 150, '#FFC98F'), circ(120, 72, 66, C.org), g(74, 36, 0.92, poly('26,78 74,78 90,130 10,130', C.ink)), rect(0, 122, 240, 28, C.lime), g(0, 116, 0.5, tiles(0, 490, 0)), g(10, 72, 0.52, head(CATS[2], 'sad')), g(178, 72, 0.52, head(CATS[1], 'sad')), g(78, 38, 0.84, head(CATS[0], 'smug')), g(120, 53, 0.72, crown(0)));
  },
};
