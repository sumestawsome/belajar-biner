import { cn } from '@/lib/cn';

const SIZE_CLASSES = {
  sm: 'w-10 h-11 text-lg rounded-xl border-2',
  md: 'w-12 h-14 text-2xl rounded-2xl border-[3px]',
  lg: 'w-16 h-[72px] text-3xl rounded-2xl border-[3px]',
};

const STATE_CLASSES = {
  on: 'bg-[#FFF7ED] text-[#B45309] border-[#B45309] shadow-[0_4px_0_#B45309]',
  off: 'bg-slate-100 text-[#64748B] border-[#94A3B8] shadow-[0_4px_0_#94A3B8]',
  correct: 'bg-[#DCFCE7] text-[#15803D] border-[#15803D] shadow-[0_4px_0_#15803D]',
  wrong: 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C] shadow-[0_4px_0_#B91C1C]',
};

/**
 * Tampilan angka biner 0 atau 1 berbingkai taktil dengan font monospace.
 */
export default function BinaryDigit({
  value = 0,
  state,
  placeValue,
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  ...props
}) {
  const bit = value ? 1 : 0;
  const resolvedState = state || (bit === 1 ? 'on' : 'off');
  const isInteractive = typeof onClick === 'function' && !disabled;
  const Tag = isInteractive ? 'button' : 'div';

  return (
    <div className={cn('inline-flex flex-col items-center gap-1', className)}>
      {placeValue !== undefined ? (
        <span className="text-[11px] font-extrabold font-mono text-slate-500">
          {placeValue}
        </span>
      ) : null}
      <Tag
        {...(isInteractive ? { type: 'button', onClick, disabled } : {})}
        className={cn(
          'inline-flex items-center justify-center font-mono font-extrabold tabular-nums select-none transition-all duration-100',
          SIZE_CLASSES[size] || SIZE_CLASSES.md,
          STATE_CLASSES[resolvedState] || STATE_CLASSES.off,
          isInteractive && 'cursor-pointer hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_currentColor]',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        {...props}
      >
        {bit}
      </Tag>
    </div>
  );
}
