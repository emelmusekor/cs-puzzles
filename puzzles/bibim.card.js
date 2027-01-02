import { C, D, rect, s, poly } from '../js/core.js';
import { bowl, guest, food } from './bibim.art.js';

const at = (g, x, y, k) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
export default {
  id: 'bibim', title: '비빔밥', count: 5, nameAt: 1,
  sign: { bg: 'red', fg: 'white', font: 'brush' },
  room: { wall: '#F9C6B4', floor: '#B8271C' },
  concept: { name: '병렬 처리', line: '서로 기다릴 필요가 없는 일을 동시에 하는 방법입니다. 아무리 잘 나누어도 가장 바쁜 도구가 일하는 시간보다 빨리 끝낼 수는 없습니다.', use: '컴퓨터 안에는 계산을 맡는 코어가 여러 개 있습니다. 큰 일을 나누어 동시에 계산합니다.' },
  window(svg) {
    const b = bowl(['green', 'fern', 'carrot', 'sprout', 'egg']); ['green', 'fern', 'carrot', 'sprout', 'egg'].forEach(b.add);
    svg.append(rect(0, 0, 240, 150, '#F9C6B4'), at(guest.tiger('wait'), 120, 118, 0.62), rect(0, 104, 240, 46, C.grey), rect(0, 104, 240, 5, C.white), at(b.el, 120, 142, 0.86));
  },
};
