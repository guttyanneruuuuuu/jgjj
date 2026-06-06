# 🫧 Bubble Pop Hero!

明るく親しみやすい、シンプルなブラウザアクションゲーム + ガチャ収集要素。
完全無料運営を前提に GitHub Pages で公開できる、Vite + React + TypeScript + TailwindCSS 製の MVP です。

🎮 **遊べるURL**: https://guttyanneruuuuuu.github.io/jgjj/

---

## 🎯 ゲームコンセプト

降ってくるバブルを撃ち落とすシンプルな縦アクションシューティング。
ヒーローはガチャで集めて、それぞれ攻撃パターンが違います。

- **アクション**: 指/マウスで左右に動かすだけ。発射は自動。
- **ガチャ**: 13種のヒーロー (N / R / SR / SSR の 4 段階レアリティ)
- **収集**: 集めたヒーローは図鑑に追加され、好きなキャラで出撃可能
- **デイリーボーナス**: 毎日 50 コイン + 1 ジェム
- **セーブ**: localStorage に自動保存（クッキー不要・サーバー不要）

### なぜこの構成か（収益化への伏線）

参考にした成功事例:
- **Suika Game / 2048 系**: ワンタップで遊べる手軽さ
- **Crossy Road 系**: 「キャラ収集 + シンプルアクション」モデルで巨大ヒット
- **モバイルガチャゲー**: ガチャ確率・10連保証・通貨2種（コイン/ジェム）

将来的に追加できる収益化要素（コードに改造不要なフックを残してあります）:
- ✅ ジェムを購入する課金（Stripe / Web Payments / アプリストア）
- ✅ リワード広告でジェム獲得（AdMob / Google AdSense）
- ✅ バナー広告枠（フッターに領域を用意できる構造）
- ✅ 期間限定ガチャ・イベント（HEROES データ追加だけで対応）
- ✅ スキン / 背景の追加販売

---

## 🚀 開発

```bash
npm install
npm run dev      # http://localhost:5173/jgjj/
npm run build    # 本番ビルド
npm run preview  # ビルドのプレビュー
```

## 📦 GitHub Pages へのデプロイ

```bash
npm run deploy
```

`gh-pages` ブランチに `dist/` がプッシュされます。GitHub リポジトリの
Settings → Pages で **Source: gh-pages branch / root** を選択してください。

---

## 🛠 技術スタック

- **Vite** + **React 19** + **TypeScript**
- **TailwindCSS 3** (パステル系の明るいテーマ)
- **HTML5 Canvas** (アクション部分の描画)
- **localStorage** (セーブデータ)

---

## 📁 ディレクトリ構成

```
src/
├── App.tsx                     # 画面ルーティング
├── main.tsx                    # エントリーポイント
├── index.css                   # Tailwind + フォント
├── types.ts                    # 型定義 (Rarity, HeroDef, SaveData)
├── data/
│   └── heroes.ts               # ヒーローマスターデータ
├── hooks/
│   └── useGameSave.ts          # localStorageベースのセーブ管理
├── utils/
│   └── gacha.ts                # ガチャ抽選ロジック
└── components/
    ├── MainMenu.tsx            # トップ画面
    ├── GameScreen.tsx          # アクション本体 (Canvas)
    ├── GachaScreen.tsx         # ガチャ画面 (1連 / 10連)
    ├── CollectionScreen.tsx    # 図鑑
    └── HeroCard.tsx            # 共通カードUI
```

## 🎨 デザインポリシー

- 明るいパステル基調 (クリーム / 水色 / コーラル / ミント / サニーイエロー)
- フラットでポップなUI、ネオン・暗色は使わない
- 大きめのボタン (タップしやすい)、押下時にぴょこっと沈む `btn-pop`
- `Baloo 2` フォントで親しみやすさを演出
