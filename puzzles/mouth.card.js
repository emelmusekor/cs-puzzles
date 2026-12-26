import { pane } from './mouth.art.js';

export default {
  id: 'mouth', title: '로봇 입', count: 5, nameAt: 1,
  sign: { bg: 'white', fg: 'red', font: 'sign' },
  room: { wall: '#FFC2D1', floor: '#EC7698' },
  concept: { name: '해밍 거리', line: '두 값에서 서로 다른 칸이 몇 개인지 센 거리입니다. ㅏ와 ㅣ는 두 칸이 다르니 두 걸음 떨어져 있습니다.', use: '통신에서는 글자마다 신호를 세 칸 이상 다르게 만들어, 한 칸이 깨져도 가장 가까운 글자로 되돌립니다.' },
  window: pane,
};
