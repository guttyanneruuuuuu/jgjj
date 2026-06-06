interface Props {
  onClose: () => void;
}

export function TutorialModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-cream rounded-3xl p-6 max-w-sm w-full card-shadow space-y-4">
        <h2 className="text-2xl font-extrabold text-center text-orange-600">
          🫧 あそびかた
        </h2>
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex gap-3 items-start">
            <span className="text-2xl">👆</span>
            <div>
              <div className="font-bold text-base">画面を左右にドラッグ</div>
              <div>ヒーローが動きます</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-2xl">🔫</span>
            <div>
              <div className="font-bold text-base">自動で発射</div>
              <div>降ってくるバブルを撃ち落とそう！</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-2xl">💰</span>
            <div>
              <div className="font-bold text-base">コインバブル</div>
              <div>金色のバブルは +5 コインのボーナス！</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-2xl">💣</span>
            <div>
              <div className="font-bold text-base">爆弾バブル</div>
              <div>撃つと周囲も巻き込んで吹き飛ばす！</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-2xl">❤️</span>
            <div>
              <div className="font-bold text-base">ライフは3つ</div>
              <div>バブルが下まで届くと1つ減ります</div>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-2xl">🎰</span>
            <div>
              <div className="font-bold text-base">ガチャでヒーローを集めよう</div>
              <div>強い仲間ほど高得点がねらえます！</div>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full bg-sunny hover:bg-yellow-400 text-orange-900 font-extrabold py-3 rounded-2xl card-shadow btn-pop"
        >
          OK!
        </button>
      </div>
    </div>
  );
}
