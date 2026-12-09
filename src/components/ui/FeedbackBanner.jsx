import { CheckCircle2, X, XCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const VARIANT_CONFIG = {
  correct: {
    container: 'bg-[#DCFCE7] border-[#22C55E] text-[#14532D] shadow-[0_4px_0_#15803D]',
    iconWrap: 'bg-[#22C55E] text-[#2B1400] border-[#15803D]',
    btnVariant: 'success',
    Icon: CheckCircle2,
    defaultTitle: 'Hebat! Jawaban Kamu Benar!',
  },
  wrong: {
    container: 'bg-[#FEE2E2] border-[#EF4444] text-[#7F1D1D] shadow-[0_4px_0_#B91C1C]',
    iconWrap: 'bg-[#EF4444] text-white border-[#B91C1C]',
    btnVariant: 'danger',
    Icon: XCircle,
    defaultTitle: 'Ups, Coba Cek Hitungannya Lagi!',
  },
};

/**
 * Banner umpan balik kuis ala Duolingo untuk status jawaban benar atau salah.
 */
export default function FeedbackBanner({
  variant = 'correct',
  title,
  message,
  children,
  actionLabel = 'Lanjutkan',
  onAction,
  onClose,
  fixed = false,
  className = '',
}) {
  const normalized = variant === 'danger' || variant === 'wrong' ? 'wrong' : 'correct';
  const cfg = VARIANT_CONFIG[normalized];
  const Icon = cfg.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'w-full rounded-2xl border-2 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5',
        cfg.container,
        fixed && 'fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-3xl w-[calc(100%-2rem)]',
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <span
          className={cn(
            'inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 shrink-0',
            cfg.iconWrap
          )}
        >
          <Icon className="w-6 h-6" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm sm:text-base font-black leading-tight">
            {title || cfg.defaultTitle}
          </p>
          {message || children ? (
            <div className="text-xs sm:text-sm font-semibold opacity-90 leading-snug">
              {message || children}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {onAction ? (
          <Button variant={cfg.btnVariant} size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup banner"
            className="p-1.5 rounded-xl hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
