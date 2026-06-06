import { useCallback, useEffect, useState } from 'react';
import type { SaveData } from '../types';
import { DEFAULT_HERO_ID } from '../data/heroes';

const SAVE_KEY = 'bubble_pop_hero_save_v1';
const CURRENT_VERSION = 1;

const DEFAULT_SAVE: SaveData = {
  coins: 100,
  gems: 5,
  highScore: 0,
  totalPops: 0,
  ownedHeroes: { [DEFAULT_HERO_ID]: 1 },
  selectedHeroId: DEFAULT_HERO_ID,
  lastDailyBonus: '',
  tutorialSeen: false,
  version: CURRENT_VERSION,
};

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return { ...DEFAULT_SAVE, ...parsed };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

function persist(data: SaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function useGameSave() {
  const [save, setSave] = useState<SaveData>(() => loadSave());

  useEffect(() => {
    persist(save);
  }, [save]);

  const update = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave(prev => updater(prev));
  }, []);

  const addCoins = useCallback((amount: number) => {
    setSave(prev => ({ ...prev, coins: Math.max(0, prev.coins + amount) }));
  }, []);

  const addGems = useCallback((amount: number) => {
    setSave(prev => ({ ...prev, gems: Math.max(0, prev.gems + amount) }));
  }, []);

  const addHero = useCallback((heroId: string) => {
    setSave(prev => ({
      ...prev,
      ownedHeroes: {
        ...prev.ownedHeroes,
        [heroId]: (prev.ownedHeroes[heroId] ?? 0) + 1,
      },
    }));
  }, []);

  const selectHero = useCallback((heroId: string) => {
    setSave(prev => ({ ...prev, selectedHeroId: heroId }));
  }, []);

  const updateHighScore = useCallback((score: number) => {
    setSave(prev => (score > prev.highScore ? { ...prev, highScore: score } : prev));
  }, []);

  const claimDailyBonus = useCallback((): { claimed: boolean; coins: number; gems: number } => {
    const today = new Date().toISOString().slice(0, 10);
    if (save.lastDailyBonus === today) return { claimed: false, coins: 0, gems: 0 };
    const bonusCoins = 50;
    const bonusGems = 1;
    setSave(prev => ({
      ...prev,
      coins: prev.coins + bonusCoins,
      gems: prev.gems + bonusGems,
      lastDailyBonus: today,
    }));
    return { claimed: true, coins: bonusCoins, gems: bonusGems };
  }, [save.lastDailyBonus]);

  const canClaimDaily = save.lastDailyBonus !== new Date().toISOString().slice(0, 10);

  const resetSave = useCallback(() => {
    setSave({ ...DEFAULT_SAVE, tutorialSeen: true });
  }, []);

  const markTutorialSeen = useCallback(() => {
    setSave(prev => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
  }, []);

  return {
    save,
    update,
    addCoins,
    addGems,
    addHero,
    selectHero,
    updateHighScore,
    claimDailyBonus,
    canClaimDaily,
    resetSave,
    markTutorialSeen,
  };
}
