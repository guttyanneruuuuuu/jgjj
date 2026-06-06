import { useState } from 'react';
import type { SaveData } from '../types';
import { HEROES_BY_ID } from '../data/heroes';
import { HeroCard } from './HeroCard';

interface Props {
  save: SaveData;
  onStart: () => void;
  onGoGacha: () => void;
  onGoCollection: () => void;
  onClaimDaily: () => { claimed: boolean; coins: number; gems: number };
  canClaimDaily: boolean;
}

export function MainMenu({ save, onStart, onGoGacha, onGoCollection, onClaimDaily, canClaimDaily }: Props) {
  const [bonusMsg, setBonusMsg] = useState<string | null>(null);
  const hero = HEROES_BY_ID[save.selectedHeroId] ?? HEROES_BY_ID['h_chick'];

  const handleDaily = () => {
    const res = onClaimDaily();
    if (res.claimed) {
      setBonusMsg(`デイリーボーナス獲得！ 💰+${res.coins} 💎+${res.gems}`);
      setTimeout(() => setBonusMsg(null), 2500);
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto flex flex-col items-center p-4 pb-20">
      <div className="max-w-md w-full mx-auto">
        {/* タイトル */}
        <div className="text-center mt-4 mb-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-orange-500 drop-shadow-sm tracking-tight">
            🫧 Bubble Pop
          </h1>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-pink-500 drop-shadow-sm tracking-tight">
            Hero!
          </h1>
        </div>

        {/* 通貨 */}
        <div className="flex gap-2 justify-center mb-5">
          <div className="bg-white/90 rounded-full px-4 py-2 font-bold card-shadow flex items-center gap-1">
            💰 <span className="text-yellow-700">{save.coins}</span>
          </div>
          <div className="bg-white/90 rounded-full px-4 py-2 font-bold card-shadow flex items-center gap-1">
            💎 <span className="text-purple-700">{save.gems}</span>
          </div>
          <div className="bg-white/90 rounded-full px-4 py-2 font-bold card-shadow flex items-center gap-1">
            🏆 <span className="text-orange-700">{save.highScore}</span>
          </div>
        </div>

        {/* 選択中ヒーロー */}
        <div className="bg-white/80 rounded-3xl p-5 mb-5 card-shadow flex items-center gap-4">
          <div className="animate-float">
            <HeroCard hero={hero} size="md" />
          </div>
          <div className="flex-1">
            <div className="text-xs text-gray-500 font-bold">パートナー</div>
            <div className="text-xl font-extrabold text-gray-800">{hero.name}</div>
            <div className="text-xs text-gray-600 mt-1">{hero.description}</div>
          </div>
        </div>

        {/* デイリーボーナス */}
        {canClaimDaily && (
          <button
            onClick={handleDaily}
            className="w-full bg-gradient-to-r from-mint to-green-400 hover:from-green-400 hover:to-green-500 text-white font-extrabold py-3 rounded-2xl card-shadow btn-pop mb-3 animate-bounce-slow"
          >
            🎁 デイリーボーナスをもらう
          </button>
        )}

        {/* スタートボタン */}
        <button
          onClick={onStart}
          className="w-full bg-gradient-to-r from-orange-400 to-pink-400 hover:from-orange-500 hover:to-pink-500 text-white font-extrabold text-2xl py-5 rounded-3xl card-shadow btn-pop mb-3"
        >
          ▶ プレイ!
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onGoGacha}
            className="bg-gradient-to-br from-purple-300 to-pink-400 hover:from-purple-400 hover:to-pink-500 text-white font-extrabold text-lg py-4 rounded-2xl card-shadow btn-pop"
          >
            🎰 ガチャ
          </button>
          <button
            onClick={onGoCollection}
            className="bg-gradient-to-br from-sky-400 to-blue-400 hover:from-sky-500 hover:to-blue-500 text-white font-extrabold text-lg py-4 rounded-2xl card-shadow btn-pop"
          >
            📖 図鑑
          </button>
        </div>

        {/* ボーナスメッセージ */}
        {bonusMsg && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-mint text-white font-bold px-6 py-3 rounded-full card-shadow animate-pop z-50">
            {bonusMsg}
          </div>
        )}

        {/* フッター */}
        <div className="text-center text-xs text-gray-500 mt-8">
          v0.1.0 • セーブはお使いの端末に自動保存されます
        </div>
      </div>
    </div>
  );
}
