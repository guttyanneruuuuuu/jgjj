import { HEROES } from '../data/heroes';
import type { HeroDef, Rarity } from '../types';
import { RARITY_INFO } from '../types';

// レアリティを抽選 (common→rare→epic→legendary の累積確率で判定)
function rollRarity(): Rarity {
  const roll = Math.random();
  const ordered: Rarity[] = ['common', 'rare', 'epic', 'legendary'];
  let cum = 0;
  for (const rarity of ordered) {
    cum += RARITY_INFO[rarity].rate;
    if (roll < cum) return rarity;
  }
  return 'common';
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

// 10連向け: 1枚以上R以上を保証 (commonしか出なかったら最後をrareプールから1枚)
export function pullTenWithGuarantee(): HeroDef[] {
  const results = pullMany(10);
  const hasRareOrAbove = results.some(r => r.rarity !== 'common');
  if (!hasRareOrAbove) {
    const rarePool = HEROES.filter(h => h.rarity === 'rare');
    if (rarePool.length > 0) {
      results[9] = rarePool[Math.floor(Math.random() * rarePool.length)];
    }
  }
  return results;
}

export const GACHA_COST_COINS = 100;
export const GACHA_COST_GEMS = 5;
export const GACHA_10_COST_GEMS = 45; // お得な10連
