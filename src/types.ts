export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface HeroDef {
  id: string;
  name: string;
  rarity: Rarity;
  color: string;     // 主色 (Tailwindカラーコードでなく実色)
  accent: string;    // アクセント色
  emoji: string;     // 顔の絵文字
  power: number;     // 攻撃力
  fireRate: number;  // 1秒あたりの発射数
  bulletSpeed: number;
  bulletColor: string;
  description: string;
  // 特殊能力
  multiShot?: number;     // 同時発射数 (デフォルト1)
  spread?: number;        // 弾の広がり角度 (度)
  pierce?: boolean;       // 貫通弾
}

export interface SaveData {
  coins: number;
  gems: number;
  highScore: number;
  totalPops: number;
  ownedHeroes: Record<string, number>; // id -> 所持数
  selectedHeroId: string;
  lastDailyBonus: string; // YYYY-MM-DD
  tutorialSeen: boolean;
  version: number;
}

export const RARITY_INFO: Record<Rarity, { label: string; color: string; bg: string; border: string; rate: number }> = {
  common:    { label: 'N',  color: '#6B7280', bg: '#E5E7EB', border: '#9CA3AF', rate: 0.65 },
  rare:      { label: 'R',  color: '#2563EB', bg: '#DBEAFE', border: '#60A5FA', rate: 0.25 },
  epic:      { label: 'SR', color: '#7C3AED', bg: '#EDE9FE', border: '#A78BFA', rate: 0.085 },
  legendary: { label: 'SSR',color: '#D97706', bg: '#FEF3C7', border: '#FBBF24', rate: 0.015 },
};
