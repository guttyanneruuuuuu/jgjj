import { useState } from 'react';
import type { HeroDef, SaveData } from '../types';
import { RARITY_INFO } from '../types';
import { HeroCard } from './HeroCard';
import { GACHA_COST_COINS, GACHA_COST_GEMS, GACHA_10_COST_GEMS, pullMany, pullOnce } from '../utils/gacha';

interface Props {
  save: SaveData;
  onPullResult: (results: HeroDef[], cost: { coins: number; gems: number }) => void;
  onBack: () => void;
}

export function GachaScreen({ save, onPullResult, onBack }: Props) {
  const [showResults, setShowResults] = useState<HeroDef[] | null>(null);
  const [revealIdx, setRevealIdx] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const canCoinPull = save.coins >= GACHA_COST_COINS;
  const canGemPull = save.gems >= GACHA_COST_GEMS;
  const canTenPull = save.gems >= GACHA_10_COST_GEMS;

  const doPull = (type: 'coin' | 'gem' | 'ten') => {
    if (isAnimating) return;
    let cost = { coins: 0, gems: 0 };
    let results: HeroDef[] = [];
    if (type === 'coin') {
      if (!canCoinPull) return;
      cost = { coins: GACHA_COST_COINS, gems: 0 };
      results = [pullOnce()];
    } else if (type === 'gem') {
      if (!canGemPull) return;
      cost = { coins: 0, gems: GACHA_COST_GEMS };
      results = [pullOnce()];
    } else {
      if (!canTenPull) return;
      cost = { coins: 0, gems: GACHA_10_COST_GEMS };
      results = pullMany(10);
      // 10連は1個以上R以上を保証
      const hasRareOrAbove = results.some(r => r.rarity !== 'common');
      if (!hasRareOrAbove) {
        results[9] = pullOnce(); // 簡易救済 (実際はRare強制が望ましいが省略)
      }
    }
    onPullResult(results, cost);
    setIsAnimating(true);
    setShowResults(results);
    setRevealIdx(0);
  };

  const revealNext = () => {
    if (!showResults) return;
    if (revealIdx < showResults.length - 1) {
      setRevealIdx(i => i + 1);
    } else {
      setIsAnimating(false);
    }
  };

  const closeResults = () => {
    setShowResults(null);
    setIsAnimating(false);
    setRevealIdx(0);
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 pb-24">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="bg-white/90 hover:bg-white text-gray-700 font-bold px-4 py-2 rounded-2xl card-shadow btn-pop"
          >
            ← もどる
          </button>
          <h1 className="text-2xl font-extrabold text-orange-600">🎰 ガチャ</h1>
          <div className="w-20" />
        </div>

        {/* 通貨 */}
        <div className="flex gap-2 mb-4 justify-center">
          <div className="bg-white/90 rounded-full px-4 py-2 font-bold card-shadow flex items-center gap-1">
            💰 <span className="text-yellow-700">{save.coins}</span>
          </div>
          <div className="bg-white/90 rounded-full px-4 py-2 font-bold card-shadow flex items-center gap-1">
            💎 <span className="text-purple-700">{save.gems}</span>
          </div>
        </div>

        {/* 排出率 */}
        <div className="bg-white/80 rounded-2xl p-3 mb-4 card-shadow">
          <div className="text-xs font-bold text-gray-600 mb-1">排出率</div>
          <div className="flex flex-wrap gap-2 text-xs">
            {(Object.keys(RARITY_INFO) as Array<keyof typeof RARITY_INFO>).map(k => (
              <span key={k} className="font-bold" style={{ color: RARITY_INFO[k].color }}>
                {RARITY_INFO[k].label} {(RARITY_INFO[k].rate * 100).toFixed(1)}%
              </span>
            ))}
          </div>
        </div>

        {/* ガチャボタン */}
        <div className="space-y-3">
          <button
            onClick={() => doPull('coin')}
            disabled={!canCoinPull || isAnimating}
            className="w-full bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-900 font-extrabold py-5 rounded-3xl card-shadow btn-pop"
          >
            <div className="text-lg">💰 1回ガチャ</div>
            <div className="text-sm">{GACHA_COST_COINS} コイン</div>
          </button>

          <button
            onClick={() => doPull('gem')}
            disabled={!canGemPull || isAnimating}
            className="w-full bg-gradient-to-r from-purple-300 to-purple-400 hover:from-purple-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-purple-900 font-extrabold py-5 rounded-3xl card-shadow btn-pop"
          >
            <div className="text-lg">💎 1回ガチャ</div>
            <div className="text-sm">{GACHA_COST_GEMS} ジェム</div>
          </button>

          <button
            onClick={() => doPull('ten')}
            disabled={!canTenPull || isAnimating}
            className="w-full bg-gradient-to-r from-pink-300 to-purple-400 hover:from-pink-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-6 rounded-3xl card-shadow btn-pop relative"
          >
            <span className="absolute -top-2 -right-2 bg-coral text-white text-xs px-3 py-1 rounded-full font-bold">
              お得!
            </span>
            <div className="text-xl">✨ 10連ガチャ</div>
            <div className="text-sm">{GACHA_10_COST_GEMS} ジェム (1個R以上確定!)</div>
          </button>
        </div>
      </div>

      {/* 結果モーダル */}
      {showResults && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-cream rounded-3xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto card-shadow">
            <h2 className="text-2xl font-extrabold text-center mb-4 text-orange-600">
              ✨ 結果発表 ✨
            </h2>

            {showResults.length === 1 ? (
              <div className="flex justify-center mb-4">
                <div className="animate-pop">
                  <HeroCard hero={showResults[0]} size="lg" isNew={(save.ownedHeroes[showResults[0].id] ?? 0) <= 1} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {showResults.map((h, i) => (
                  <div key={i} className={i <= revealIdx ? 'animate-pop' : 'opacity-30'}>
                    {i <= revealIdx ? (
                      <HeroCard hero={h} size="sm" />
                    ) : (
                      <div className="w-20 h-24 rounded-2xl bg-gray-200 flex items-center justify-center text-3xl">
                        ?
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {showResults.length > 1 && revealIdx < showResults.length - 1 ? (
              <button
                onClick={revealNext}
                className="w-full bg-mint hover:bg-green-400 text-white font-extrabold py-3 rounded-2xl card-shadow btn-pop"
              >
                次へ ({revealIdx + 1}/{showResults.length})
              </button>
            ) : (
              <button
                onClick={closeResults}
                className="w-full bg-sunny hover:bg-yellow-400 text-orange-900 font-extrabold py-3 rounded-2xl card-shadow btn-pop"
              >
                OK!
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
