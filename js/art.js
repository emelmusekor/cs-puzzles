// 시트지 그림 모음. 외곽선 없이 면으로만, 색은 C, 그늘은 D 한 단계.
import { s, C, D, poly, rect, circ, path, line } from './core.js';

const ic = (...k) => s('svg', { viewBox: '0 0 24 24', class: 'i', 'aria-hidden': 'true' }, ...k);
const cur = 'currentColor';
export const STAR = '12,1.5 15,8.6 22.8,9.2 16.9,14.2 18.8,21.8 12,17.6 5.2,21.8 7.1,14.2 1.2,9.2 9,8.6';
export const star = on => s('svg', { viewBox: '0 0 24 24', class: 'st' + (on ? ' on' : ''), 'aria-hidden': 'true' }, poly(STAR, cur));
const ICON = {
  door: () => [path('M3 2h11v3.2H6.2v13.6H14V22H3z', cur), poly('15,6.5 22,12 15,17.5 15,13.8 9,13.8 9,10.2 15,10.2', cur)],
  bulb: () => [path('M12 1.8 18.4 5 20 10.6 16.8 15.4V18H7.2V15.4L4 10.6 5.6 5z', cur), rect(7.6, 19.2, 8.8, 3, cur)],
  sound: () => [poly('2,8.4 7,8.4 13,3 13,21 7,15.6 2,15.6', cur), path('M15.6 8l2.2-1.6L20.6 12l-2.8 5.6L15.6 16l2-4z', cur)],
  mute: () => [poly('2,8.4 7,8.4 13,3 13,21 7,15.6 2,15.6', cur), path('M15.4 9.6 17 8l2.2 2.2L21.4 8 23 9.6 20.8 11.8 23 14l-1.6 1.6-2.2-2.2L17 15.6 15.4 14l2.2-2.2z', cur)],
  again: () => [path('M12 3.2a8.8 8.8 0 1 0 8.6 10.6h-3.4A5.6 5.6 0 1 1 12 6.4c1.5 0 2.8.6 3.8 1.5L12.6 11H21V2.6l-2.9 3A8.7 8.7 0 0 0 12 3.2z', cur)],
  undo: () => [path('M9 3v4.4h5.4A6.6 6.6 0 0 1 14.4 21H7v-3.4h7.4a3.3 3.3 0 0 0 0-6.7H9V15L2 9z', cur)],
  cross: () => [poly('4.6,2 12,9.4 19.4,2 22,4.6 14.6,12 22,19.4 19.4,22 12,14.6 4.6,22 2,19.4 9.4,12 2,4.6', cur)],
  check: () => [poly('2,12.6 5,9.4 9.6,13.8 19,4 22,7 9.8,20', cur)],
  go: () => [poly('5,2.5 21,12 5,21.5', cur)],
  dot: () => [circ(12, 12, 9, cur)],
  truck: () => [rect(1, 5.5, 13, 10, cur), poly('15.4,8.5 19.8,8.5 23,12.4 23,15.5 15.4,15.5', cur), circ(6.2, 18.4, 2.8, cur), circ(18.2, 18.4, 2.8, cur)],
  hand: () => [path('M4 10.5 5.6 6l3.2.4L10.4 4l3.4.6 1-1.2 3.4 1.4.4 2 2.4 2.2-.6 7.4L15.6 21H8.4L4.4 16.6z', cur)],
  coin: () => [circ(12, 12, 10, cur), rect(8.5, 6.5, 7, 11, 'var(--hole,#fff)', { opacity: .9 })],
};
export const icon = n => ic(...(ICON[n] || ICON.dot)());

// 고양이 머리 100×90, 가운데 (50, 48). eye: 'open' | 'happy' | 'shut'
export function catHead({ c = 'ink', eye = 'yel', look = 'open', stripe } = {}) {
  const m = c === 'ink' ? C.grey : C.ink, pupil = c === 'ink' ? C.ink : C.ink;
  const eyes = look === 'open'
    ? [poly('21,50 33,41 44,52 32,60', C[eye]), poly('79,50 67,41 56,52 68,60', C[eye]), poly('31,42 36,44 35,59 31,59', pupil), poly('69,42 64,44 65,59 69,59', pupil)]
    : look === 'happy' ? [line('M22 55 32 45 42 55M58 55 68 45 78 55', C[eye] === C[c] ? C.white : C[eye], 5)] : [line('M22 52H42M58 52H78', C[eye], 5)];
  return s('g', {}, poly('6,46 9,3 35,20 65,20 91,3 94,46 84,76 64,90 36,90 16,76', C[c]), poly('15,14 17,34 30,24', C.pink), poly('85,14 83,34 70,24', C.pink),
    stripe && [poly('45,20 55,20 50,38', C[stripe]), poly('6,46 7,36 20,46', C[stripe]), poly('94,46 93,36 80,46', C[stripe])],
    eyes, poly('44,64 56,64 50,71', C.pink), line('M50 71V75L42 80M50 75 58 80', m, 3), line('M0 60 18 63M0 72 18 69M100 60 82 63M100 72 82 69', m, 2.5));
}
// 앉은 고양이 130×180
export function catSit(o = {}) {
  const c = o.c || 'ink';
  return s('g', {}, poly('86,168 116,158 118,120 130,116 130,166 92,182', D[c]), poly('30,80 70,80 90,146 88,182 12,182 10,146', C[c]), poly('38,120 62,120 66,182 34,182', D[c]), rect(18, 172, 24, 10, C.white), rect(58, 172, 24, 10, C.white), catHead(o));
}
// 가장자리 위로 내민 고양이: 아래가 y=90 에 걸리게 놓는다.
export const catPeek = (o = {}) => s('g', {}, catHead(o), poly('4,82 28,82 28,100 8,100', C[o.c || 'ink']), poly('96,82 72,82 72,100 92,100', C[o.c || 'ink']), line('M13 92V99M20 92V99M80 92V99M87 92V99', D[o.c || 'ink'], 2.5));
