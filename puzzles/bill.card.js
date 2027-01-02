import { C, D, poly, rect, line, s } from '../js/core.js';
import { note } from './bill.art.js';

export default {
  id: 'bill', title: '지폐 감별', count: 5, nameAt: 1,
  sign: { bg: 'grn', fg: 'white', font: 'sign' },
  room: { wall: '#11806A', floor: '#0A5A4B', ink: '#fff' },
  concept: { name: '비트', line: '까만 칸인지 하얀 칸인지처럼, 둘 중 하나만 알려 주는 가장 작은 정보입니다. 한 칸 더 볼 때마다 구별할 수 있는 수가 두 배가 됩니다.', use: 'QR 코드도 까만 칸과 하얀 칸만으로 인터넷 주소를 담습니다.' },
  window(svg) {
    const a = note({ kind: '만', cells: [...'0101110111010100'].map(Number) }, 236, 100), k = 23;
    svg.append(rect(0, 0, 240, 150, '#11806A'), rect(0, 118, 240, 32, '#0A5A4B'), s('g', { transform: 'translate(110 64) rotate(-5)' }, a),
      s('g', { transform: 'translate(176 72)' }, line('M30 30 50 50', C.ink, 17), line('M38 38 47 47', C.yel, 6), rect(-33, -33, 66, 66, C.yel), poly('33,-33 33,33 -33,33 -25,25 25,25 25,-25', D.yel), rect(-k, -k, k, k, C.ink), rect(0, -k, k, k, C.white), rect(-k, 0, k, k, C.white), rect(0, 0, k, k, C.ink)));
  },
};
