import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-[#FF8F00] text-[#2B1400] border-[#B45309] shadow-[0_4px_0_#B45309] hover:bg-[#F97316] active:translate-y-[3px] active:shadow-[0_1px_0_#B45309]',
  success:
    'bg-[#22C55E] text-[#2B1400] border-[#15803D] shadow-[0_4px_0_#15803D] hover:bg-[#16A34A] active:translate-y-[3px] active:shadow-[0_1px_0_#15803D]',
  danger:
    'bg-[#DC2626] text-white border-[#991B1B] shadow-[0_4px_0_#991B1B] hover:bg-[#B91C1C] active:translate-y-[3px] active:shadow-[0_1px_0_#991B1B]',
  outline:
    'bg-white text-[#B45309] border-[#B45309] shadow-[0_4px_0_#B45309] hover:bg-[#FFF7ED] active:translate-y-[3px] active:shadow-[0_1px_0_#B45309]',
  ghost:
    'bg-transparent text-slate-700 border-transparent shadow-none hover:bg-slate-100 hover:text-slate-900 active:translate-y-[1px]',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'h-11 px-5 text-sm rounded-2xl gap-2',
  lg: 'h-14 px-7 text-base rounded-2xl gap-2.5',
};

/**
 * Tombol taktil 3D Rounded Neo-Brutalism ala Duolingo dengan font Dela Gothic.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  fullWidth = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center border-2 font-display font-normal tracking-wide transition-all duration-100 cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8F00]/30 disabled:opacity-55 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-300 disabled:shadow-[0_3px_0_#CBD5E1] disabled:translate-y-0',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : leftIcon ? (
        <span className="inline-flex shrink-0">{leftIcon}</span>
      ) : null}
      <span>{children}</span>
      {!isLoading && rightIcon ? <span className="inline-flex shrink-0">{rightIcon}</span> : null}
    </button>
  );
}
