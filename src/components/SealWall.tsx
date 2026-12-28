import React from 'react';
import { SCENIC_AREAS, type AreaId } from '../data/dragonPalaceData';

interface SealWallProps {
  unlockedSeals: AreaId[];
  compact?: boolean;
  onSelectArea?: (area: AreaId) => void;
}

export const SealWall: React.FC<SealWallProps> = ({ unlockedSeals, compact = false, onSelectArea }) => {
  return (
    <div className={`grid ${compact ? 'grid-cols-6 gap-2' : 'grid-cols-3 sm:grid-cols-6 gap-3'}`}>
      {SCENIC_AREAS.map((area) => {
        const unlocked = unlockedSeals.includes(area.id);
        return (
          <button
            key={area.id}
            type="button"
            onClick={() => onSelectArea?.(area.id)}
            className={`group flex flex-col items-center justify-center rounded-xl border transition-all cursor-pointer ${
              compact ? 'py-2.5 px-1' : 'py-4 px-2'
            } ${
              unlocked
                ? 'border-gold/55 bg-gold/10 text-gold hover:bg-gold/16'
                : 'border-ice/10 bg-[#071223]/60 text-ink-muted hover:border-ice/25 hover:text-ink-secondary'
            }`}
          >
            <div
              className={`flex items-center justify-center rounded-full border font-serif transition-transform group-hover:scale-105 ${
                compact ? 'h-9 w-9 text-base' : 'h-12 w-12 text-xl'
              } ${
                unlocked
                  ? 'border-gold bg-gold/15 text-gold'
                  : 'border-dashed border-ink-muted/40 text-ink-muted/70'
              }`}
            >
              {area.sealChar}
            </div>
            <span className={`mt-2 font-medium whitespace-nowrap ${compact ? 'text-[11px]' : 'text-xs'}`}>
              {area.short}
            </span>
            {!compact && (
              <span className={`mt-0.5 text-[11px] tabular-nums ${unlocked ? 'text-gold/85' : 'text-ink-muted/70'}`}>
                {unlocked ? '已点亮' : '未获得'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
