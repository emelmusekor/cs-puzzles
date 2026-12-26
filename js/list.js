// 상가에 들어선 순서. 쉬운 것부터.
import { C, poly } from './core.js';
import { get } from './get.js';
export const ids = ['cat', 'berry', 'tunnel', 'bulgogi', 'carbon', 'straw', 'boss', 'bill', 'caps', 'bibim', 'rps', 'weather', 'folk', 'mouth', 'towers', 'guard', 'seoul', 'relay', 'code4'];
export let cards = [];
export async function loadCards() {
  cards = (await Promise.all(ids.map(id => get(`../puzzles/${id}.card.js`).catch(e => { console.warn('카드 없음', id, String(e).slice(0, 120)); return null; })))).filter(Boolean);
}
export const next = id => cards[(cards.findIndex(c => c.id === id) + 1) % cards.length];
