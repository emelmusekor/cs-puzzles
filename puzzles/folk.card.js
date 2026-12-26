import { pane } from './folk.art.js';

export default {
  id: 'folk', title: '민요 가락', count: 5, nameAt: 1,
  sign: { bg: 'red', fg: 'white', font: 'brush' },
  room: { wall: '#5CC0C7', floor: '#2C8FA3' },
  concept: { name: '유한 상태 기계', line: '지금 상태에서 갈 수 있는 다음 상태를 화살표로 정해 둔 기계입니다.', use: '신호등과 자동판매기, 게임 캐릭터의 움직임을 이렇게 만듭니다.' },
  window: pane,
};
