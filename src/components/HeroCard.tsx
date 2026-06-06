import type { HeroDef } from '../types';
import { RARITY_INFO } from '../types';

interface Props {
  hero: HeroDef;
  count?: number;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  isNew?: boolean;
}

export function HeroCard({ hero, count, selected, onClick, size = 'md', isNew }: Props) {
  const info = RARITY_INFO[hero.rarity];

  const sizeClasses = {
    sm: { card: 'w-20 h-24', emoji: 'text-3xl', name: 'text-xs' },
    md: { card: 'w-24 h-32', emoji: 'text-4xl', name: 'text-sm' },
    lg: { card: 'w-36 h-48', emoji: 'text-6xl', name: 'text-base' },
  }[size];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative ${sizeClasses.card} rounded-2xl card-shadow btn-pop flex flex-col items-center justify-center p-1 ${
        selected ? 'ring-4 ring-orange-400' : ''
      }`}
      style={{
        background: `linear-gradient(160deg, ${info.bg} 0%, #ffffff 100%)`,
        borderWidth: 3,
        borderStyle: 'solid',
        borderColor: info.border,
      }}
    >
      <span
        className="absolute top-1 left-1 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full text-white"
        style={{ background: info.color }}
      >
        {info.label}
      </span>
      {count !== undefined && count > 1 && (
        <span className="absolute top-1 right-1 text-[10px] font-bold bg-white/90 px-1.5 py-0.5 rounded-full text-gray-700">
          ×{count}
        </span>
      )}
      {isNew && (
        <span className="absolute -top-2 -right-2 text-[10px] font-extrabold bg-coral text-white px-2 py-0.5 rounded-full animate-bounce">
          NEW
        </span>
      )}
      <div
        className={`${sizeClasses.emoji} flex items-center justify-center rounded-full mb-1`}
        style={{ background: hero.color, width: size === 'lg' ? 96 : size === 'md' ? 56 : 44, height: size === 'lg' ? 96 : size === 'md' ? 56 : 44 }}
      >
        {hero.emoji}
      </div>
      <div className={`${sizeClasses.name} font-bold text-gray-800 text-center leading-tight`}>{hero.name}</div>
    </button>
  );
}
