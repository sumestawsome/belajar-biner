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
    'bg-transparent text-slate-600 border-transparent shadow-none hover:bg-slate-100 hover:text-slate-900 active:translate-y-[1px]',
};

const SIZE_CLASSES = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-11 h-11 rounded-2xl',
  lg: 'w-13 h-13 rounded-2xl',
};

/**
 * Tombol ikon kompak 3D dengan aria-label wajib untuk aksesibilitas.
 */
export default function IconButton({
  icon,
  ariaLabel,
  variant = 'outline',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center border-2 transition-all duration-100 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8F00]/30 disabled:opacity-55 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:border-slate-300 disabled:shadow-[0_3px_0_#CBD5E1]',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.outline,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
    </button>
  );
}
