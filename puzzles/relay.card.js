import { C, rect, line, s } from '../js/core.js';
import { shop, mail } from './relay.art.js';

const at = (g, x, y, k, r = 0) => s('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, g);
export default {
  id: 'relay', title: '번역 릴레이', count: 5, nameAt: 1,
  sign: { bg: 'org', fg: 'ink', font: 'sign' },
  room: { wall: '#E3ECFF', floor: '#C9D2E6' },
  concept: { name: '최단 경로', line: '여러 길 가운데 더한 값이 가장 작은 길입니다. 돌아가는 길이 더 짧을 때도 있습니다.', use: '내비게이션이 길을 찾을 때, 인터넷으로 데이터를 보낼 때 씁니다.' },
  window(svg) {
    const letter = mail(1); letter.bad(22);
    svg.append(rect(0, 0, 240, 150, C.water), ...[[96, 62, 34], [134, 44, 30], [168, 70, 36], [208, 52, 40]].map(([x, h, w]) => rect(x, 124 - h, w, h, '#A9D6F5')), rect(0, 122, 240, 28, '#C9D2E6'), line('M58 21C110 40 180 34 250 6', C.ink, 4), at(shop('ko', 28), 60, 124, 0.86), at(letter, 172, 28, 1.75, 5));
  },
};
