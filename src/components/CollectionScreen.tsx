import { useState } from 'react';
import type { HeroDef, SaveData } from '../types';
import { RARITY_INFO } from '../types';
import { HEROES } from '../data/heroes';
import { HeroCard } from './HeroCard';

interface Props {
  save: SaveData;
  onSelectHero: (heroId: string) => void;
  onBack: () => void;
}

export function CollectionScreen({ save, onSelectHero, onBack }: Props) {
  const [detail, setDetail] = useState<HeroDef | null>(null);

  const ownedCount = Object.keys(save.ownedHeroes).filter(id => save.ownedHeroes[id] > 0).length;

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
          <h1 className="text-2xl font-extrabold text-orange-600">📖 図鑑</h1>
          <div className="w-20" />
        </div>

        <div className="bg-white/80 rounded-2xl p-3 mb-4 card-shadow text-center">
          <div className="text-sm text-gray-600">コレクション</div>
          <div className="text-xl font-extrabold text-orange-600">
            {ownedCount} / {HEROES.length}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {HEROES.map(h => {
            const owned = (save.ownedHeroes[h.id] ?? 0) > 0;
            return owned ? (
              <HeroCard
                key={h.id}
                hero={h}
                count={save.ownedHeroes[h.id]}
                selected={save.selectedHeroId === h.id}
                onClick={() => setDetail(h)}
                size="md"
              />
            ) : (
              <div
                key={h.id}
                className="w-24 h-32 rounded-2xl bg-gray-200 border-3 border-gray-300 flex flex-col items-center justify-center card-shadow"
                style={{ borderWidth: 3 }}
              >
                <div className="text-4xl text-gray-400">?</div>
                <div className="text-xs text-gray-400 font-bold mt-2">???</div>
              </div>
            );
          })}
        </div>

        {/* 凡例 */}
        <div className="mt-4 bg-white/80 rounded-2xl p-3 card-shadow">
          <div className="text-xs font-bold text-gray-600 mb-2">レアリティ</div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {(Object.keys(RARITY_INFO) as Array<keyof typeof RARITY_INFO>).map(k => (
              <span
                key={k}
                className="px-2 py-1 rounded-full text-white"
                style={{ background: RARITY_INFO[k].color }}
              >
                {RARITY_INFO[k].label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 詳細モーダル */}
      {detail && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
             onClick={() => setDetail(null)}>
          <div className="bg-cream rounded-3xl p-6 max-w-sm w-full card-shadow"
               onClick={e => e.stopPropagation()}>
            <div className="flex justify-center mb-4">
              <HeroCard hero={detail} size="lg" />
            </div>
            <h2 className="text-2xl font-extrabold text-center mb-2" style={{ color: RARITY_INFO[detail.rarity].color }}>
              {detail.name}
            </h2>
            <p className="text-sm text-gray-700 text-center mb-4">{detail.description}</p>

            <div className="bg-white/80 rounded-2xl p-3 mb-4 space-y-1 text-sm">
              <div className="flex justify-between"><span>⚔️ 攻撃力</span><span className="font-bold">{detail.power}</span></div>
              <div className="flex justify-between"><span>🔫 連射速度</span><span className="font-bold">{detail.fireRate}/秒</span></div>
              <div className="flex justify-between"><span>💨 弾速</span><span className="font-bold">{detail.bulletSpeed}</span></div>
              {detail.multiShot && detail.multiShot > 1 && (
                <div className="flex justify-between"><span>✨ 同時発射</span><span className="font-bold">{detail.multiShot}発</span></div>
              )}
              {detail.pierce && (
                <div className="flex justify-between"><span>🌟 特殊</span><span className="font-bold text-purple-600">貫通弾</span></div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setDetail(null)}
                className="flex-1 bg-white/90 hover:bg-white text-gray-700 font-bold py-3 rounded-2xl card-shadow btn-pop"
              >
                とじる
              </button>
              <button
                onClick={() => {
                  onSelectHero(detail.id);
                  setDetail(null);
                }}
                disabled={save.selectedHeroId === detail.id}
                className="flex-1 bg-sunny hover:bg-yellow-400 disabled:opacity-50 text-orange-900 font-extrabold py-3 rounded-2xl card-shadow btn-pop"
              >
                {save.selectedHeroId === detail.id ? '選択中' : 'これにする'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
