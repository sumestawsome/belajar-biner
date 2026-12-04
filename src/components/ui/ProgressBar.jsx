import { cn } from '@/lib/cn';

const BAR_CLASSES = {
  primary: 'bg-[#FF8F00]',
  success: 'bg-[#22C55E]',
  gold: 'bg-[#FACC15]',
  danger: 'bg-[#EF4444]',
};

/**
 * Bilah progres kuis ala Duolingo dengan kilau bagian atas dan angka tabular-nums.
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  label = '',
  showRatio = false,
  variant = 'primary',
  size = 'md',
  className = '',
}) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const resolvedVariant = value >= safeMax && variant === 'primary' ? 'success' : variant;
  const trackHeight = size === 'sm' ? 'h-3' : size === 'lg' ? 'h-5' : 'h-4';

  return (
    <div className={cn('space-y-1.5', className)}>
      {label || showRatio ? (
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-slate-700">
          <span>{label}</span>
          {showRatio ? (
            <span className="font-mono tabular-nums text-[#B45309]">
              {value}/{max} ({pct}%)
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={cn(
          'w-full rounded-full bg-[#F1F5F9] border-2 border-slate-300 overflow-hidden p-0.5',
          trackHeight
        )}
      >
        <div
          className={cn(
            'relative h-full rounded-full transition-all duration-300 ease-out overflow-hidden',
            BAR_CLASSES[resolvedVariant] || BAR_CLASSES.primary
          )}
          style={{ width: `${pct}%` }}
        >
          {pct > 8 ? (
            <span className="absolute inset-x-1.5 top-0.5 h-1 rounded-full bg-white/40" />
          ) : null}
        </div>
      </div>
    </div>
  );
}
