import { cn } from '@/lib/cn';

const VARIANT_CLASSES = {
  primary: 'bg-[#FFF7ED] text-[#B45309] border-[#FF8F00] shadow-[0_2px_0_#B45309]',
  gold: 'bg-[#FEF08A] text-[#854D0E] border-[#CA8A04] shadow-[0_2px_0_#CA8A04]',
  placeValue:
    'bg-[#FACC15] text-[#422006] border-[#B45309] shadow-[0_3px_0_#B45309] font-black',
  success: 'bg-[#DCFCE7] text-[#15803D] border-[#22C55E] shadow-[0_2px_0_#15803D]',
  danger: 'bg-[#FEE2E2] text-[#B91C1C] border-[#EF4444] shadow-[0_2px_0_#B91C1C]',
  neutral: 'bg-slate-100 text-slate-700 border-slate-300 shadow-[0_2px_0_#CBD5E1]',
  off: 'bg-slate-100 text-[#64748B] border-[#94A3B8] shadow-[0_2px_0_#94A3B8]',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-[11px] gap-1',
  md: 'px-3 py-1 text-xs gap-1.5',
  lg: 'px-4 py-1.5 text-sm gap-2',
};

/**
 * Lencana nilai tempat (8, 4, 2, 1) dan status misi bergaya Rounded Neo-Brutalism dengan font Nunito.
 */
export default function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  icon = null,
  className = '',
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full border-2 font-sans font-extrabold leading-none select-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
