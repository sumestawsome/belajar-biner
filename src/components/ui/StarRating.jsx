import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

const SIZE_CLASSES = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
};

/**
 * Indikator skor 5 bintang dengan warna kuning emas (#FACC15).
 */
export default function StarRating({
  score = 0,
  max = 5,
  size = 'md',
  showLabel = false,
  className = '',
}) {
  const safeMax = Math.max(1, max);
  const clamped = Math.min(safeMax, Math.max(0, Math.round(score)));
  const iconSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={cn('inline-flex items-center gap-2', className)}
      aria-label={`Skor ${clamped} dari ${safeMax} bintang`}
    >
      <div className="inline-flex items-center gap-1">
        {Array.from({ length: safeMax }, (_, idx) => {
          const filled = idx < clamped;
          return (
            <Star
              key={idx}
              className={cn(
                iconSize,
                'transition-transform duration-150',
                filled
                  ? 'fill-[#FACC15] text-[#B45309] drop-shadow-[0_2px_0_#B45309]'
                  : 'fill-slate-200 text-[#94A3B8]'
              )}
              strokeWidth={2.4}
            />
          );
        })}
      </div>
      {showLabel ? (
        <span className="text-xs font-extrabold font-mono text-slate-700">
          {clamped}/{safeMax}
        </span>
      ) : null}
    </div>
  );
}
