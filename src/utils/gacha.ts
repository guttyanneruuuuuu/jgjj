import { HEROES } from '../data/heroes';
import type { HeroDef, Rarity } from '../types';
import { RARITY_INFO } from '../types';

// レアリティを抽選
function rollRarity(): Rarity {
  const r = Math.random();
  let acc = 0;
  const order: Rarity[] = ['legendary', 'epic', 'rare', 'common'];
  // 高レアから判定
  for (const rarity of order) {
    acc += RARITY_INFO[rarity].rate;
  }
  // 正規化前提：合計=1
  const roll = r;
  let cum = 0;
  // common -> rare -> epic -> legendary の順で累積
  const ordered: Rarity[] = ['common', 'rare', 'epic', 'legendary'];
  for (const rarity of ordered) {
    cum += RARITY_INFO[rarity].rate;
    if (roll < cum) return rarity;
  }
  return 'common';
  // unused acc/order silenced
  void acc; void order;
}

export function pullOnce(): HeroDef {
  const rarity = rollRarity();
  const pool = HEROES.filter(h => h.rarity === rarity);
  if (pool.length === 0) {
    return HEROES[0];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pullMany(count: number): HeroDef[] {
  return Array.from({ length: count }, () => pullOnce());
}

export const GACHA_COST_COINS = 100;
export const GACHA_COST_GEMS = 5;
export const GACHA_10_COST_GEMS = 45; // お得な10連
