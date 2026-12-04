import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

const CONTAINER_META = {
  8: {
    name: 'Boks',
    detail: '2 Kantong Jambu',
  },
  4: {
    name: 'Kantong',
    detail: '2 Plastik Jambu',
  },
  2: {
    name: 'Plastik',
    detail: '2 Buah Jambu',
  },
  1: {
    name: 'Biji',
    detail: '1 Buah Jambu',
  },
};

const SVG_SIZE_CLASSES = {
  xs: 'w-14 h-10 sm:w-16 sm:h-11',
  sm: 'w-26 h-[72px]',
  md: 'w-32 h-[88px]',
  lg: 'w-36 h-24',
  fluid: 'w-full max-w-[144px] h-auto aspect-[160/112]',
};

export function ContainerIllustration({ bitValue, isOn = true, size = 'md', className = '' }) {
  const toneClass = isOn ? 'opacity-100 scale-100' : 'opacity-45 grayscale-[55%] scale-95';
  const svgSize = SVG_SIZE_CLASSES[size] || SVG_SIZE_CLASSES.md;

  if (bitValue === 8) {
    return (
      <svg viewBox="0 0 160 112" className={cn(svgSize, 'transition-all duration-150', toneClass, className)} aria-hidden="true">
        <polygon points="22,16 138,16 148,36 12,36" fill="#E3B375" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round" />
        <rect x="12" y="36" width="136" height="64" rx="10" fill="#C98E4B" stroke="#854D0E" strokeWidth="4" />
        <rect x="68" y="16" width="24" height="30" rx="2" fill="#FDE68A" opacity="0.92" />
        <text x="80" y="65" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#451A03" fontFamily="Nunito, sans-serif">
          Berisi
        </text>
        <text x="80" y="83" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#451A03" fontFamily="Nunito, sans-serif">
          2 Kantong Jambu
        </text>
      </svg>
    );
  }

  if (bitValue === 4) {
    return (
      <svg viewBox="0 0 160 112" className={cn(svgSize, 'transition-all duration-150', toneClass, className)} aria-hidden="true">
        <path d="M54 34 C54 11, 106 11, 106 34" fill="none" stroke="#854D0E" strokeWidth="4.5" strokeLinecap="round" />
        <polygon points="18,34 142,34 134,100 26,100" fill="#DDA96B" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round" />
        <polygon points="18,34 142,34 140,46 20,46" fill="#C68D4D" stroke="#854D0E" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="80" y="66" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#451A03" fontFamily="Nunito, sans-serif">
          Berisi
        </text>
        <text x="80" y="84" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#451A03" fontFamily="Nunito, sans-serif">
          2 Plastik Jambu
        </text>
      </svg>
    );
  }

  if (bitValue === 2) {
    return (
      <svg viewBox="0 0 160 112" className={cn(svgSize, 'transition-all duration-150', toneClass, className)} aria-hidden="true">
        <polygon points="60,12 100,12 80,32" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="16" y="32" width="128" height="68" rx="30" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="4" />
        <circle cx="54" cy="68" r="19" fill="#86EFAC" stroke="#15803D" strokeWidth="3.2" />
        <path d="M54 49 C58 40, 68 38, 71 45 C65 50, 60 51, 54 49 Z" fill="#15803D" />
        <circle cx="47" cy="61" r="3" fill="#DCFCE7" opacity="0.85" />
        <circle cx="106" cy="68" r="19" fill="#86EFAC" stroke="#15803D" strokeWidth="3.2" />
        <path d="M106 49 C110 40, 120 38, 123 45 C117 50, 112 51, 106 49 Z" fill="#15803D" />
        <circle cx="99" cy="61" r="3" fill="#DCFCE7" opacity="0.85" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 112" className={cn(svgSize, 'transition-all duration-150', toneClass, className)} aria-hidden="true">
      <circle cx="80" cy="64" r="32" fill="#86EFAC" stroke="#15803D" strokeWidth="4" />
      <path d="M80 32 C87 16, 104 14, 110 24 C100 33, 91 34, 80 32 Z" fill="#15803D" />
      <circle cx="67" cy="52" r="5.5" fill="#DCFCE7" opacity="0.85" />
    </svg>
  );
}

const CARD_STATUS_CLASSES = {
  on: 'bg-white border-[#B45309] shadow-[0_5px_0_#B45309]',
  off: 'bg-[#F8FAFC] border-[#94A3B8] shadow-[0_4px_0_#94A3B8]',
  correct: 'bg-[#F0FDF4] border-[#15803D] shadow-[0_5px_0_#15803D]',
  wrong: 'bg-[#FEF2F2] border-[#B91C1C] shadow-[0_5px_0_#B91C1C]',
};

const SIZE_CLASSES = {
  sm: 'p-3 pt-5 w-38 rounded-2xl gap-2',
  md: 'p-4 pt-6 w-46 rounded-3xl gap-2.5',
  lg: 'p-5 pt-7 w-54 rounded-3xl gap-3',
  fluid: 'p-2.5 sm:p-3.5 pt-4 sm:pt-5 w-full rounded-2xl sm:rounded-3xl gap-1.5 sm:gap-2',
};

/**
 * Kartu wadah biner (Boks=8, Kantong=4, Plastik=2, Biji=1) dengan lencana nilai tempat,
 * ilustrasi wadah proporsional, dan opsi mode interaktif (dengan saklar ON/OFF) atau mode display.
 */
export default function ContainerCard({
  bitValue = 8,
  title,
  subtitle,
  isOn = false,
  onToggle,
  disabled = false,
  status = 'default',
  size = 'md',
  mode = 'interactive',
  showToggle,
  illustration = null,
  className = '',
}) {
  const meta = CONTAINER_META[bitValue] || { name: 'Wadah', detail: '' };
  const resolvedTitle = title || meta.name;
  const resolvedSubtitle = subtitle ?? meta.detail;
  const hasToggle = showToggle ?? mode !== 'display';

  const visualState =
    status === 'correct'
      ? 'correct'
      : status === 'wrong'
        ? 'wrong'
        : isOn
          ? 'on'
          : 'off';

  const badgeVariant =
    status === 'correct'
      ? 'success'
      : status === 'wrong'
        ? 'danger'
        : isOn
          ? 'placeValue'
          : 'off';

  const isInteractive = hasToggle && !disabled && typeof onToggle === 'function';
  const WrapperTag = hasToggle ? 'button' : 'div';

  return (
    <div className={cn('relative inline-flex flex-col items-center pt-3.5', size === 'fluid' && 'w-full', className)}>
      {/* Lencana nilai tempat di atas kartu (pakai Nunito) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10">
        <Badge
          variant={badgeVariant}
          size={size === 'sm' ? 'sm' : 'md'}
          className={cn(
            'justify-center font-sans font-black',
            size === 'fluid' ? 'min-w-8 sm:min-w-10 text-xs sm:text-sm' : 'min-w-10 text-sm'
          )}
        >
          {bitValue}
        </Badge>
      </div>

      <WrapperTag
        {...(hasToggle
          ? {
              type: 'button',
              onClick: onToggle,
              disabled,
              'aria-pressed': isOn,
              'aria-label': `${resolvedTitle} nilai ${bitValue}, status ${isOn ? 'ON (1)' : 'OFF (0)'}`,
            }
          : {})}
        className={cn(
          'w-full border-[3px] flex flex-col items-center text-center transition-all duration-100 select-none',
          SIZE_CLASSES[size] || SIZE_CLASSES.md,
          CARD_STATUS_CLASSES[visualState],
          isInteractive && 'cursor-pointer hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_2px_0_currentColor]',
          !hasToggle && 'hover:-translate-y-1',
          disabled && hasToggle && 'opacity-60 cursor-not-allowed'
        )}
      >
        <div className={cn('w-full flex items-center justify-center', size === 'fluid' ? 'min-h-0' : 'min-h-[84px]')}>
          {illustration || <ContainerIllustration bitValue={bitValue} isOn={isOn} size={size} />}
        </div>

        <div className="space-y-0.5">
          <p className={cn('font-black text-slate-900 leading-tight font-sans', size === 'fluid' ? 'text-xs sm:text-sm' : 'text-sm')}>
            {resolvedTitle}
          </p>
          {resolvedSubtitle ? (
            <p className={cn('font-bold text-slate-500 leading-tight font-sans', size === 'fluid' ? 'text-[10px] sm:text-[11px]' : 'text-[11px]')}>
              {resolvedSubtitle}
            </p>
          ) : null}
        </div>

        {/* Saklar Toggle ON (1) / OFF (0) */}
        {hasToggle ? (
          <div
            className={cn(
              'w-full rounded-xl border-2 px-2.5 py-1.5 flex items-center justify-between font-mono text-xs font-black transition-colors',
              isOn
                ? 'bg-[#FF8F00] text-white border-[#B45309]'
                : 'bg-slate-200 text-slate-600 border-[#94A3B8]'
            )}
          >
            <span>{isOn ? 'ON' : 'OFF'}</span>
            <span
              className={cn(
                'inline-flex items-center justify-center w-6 h-5 rounded-md text-xs font-black',
                isOn ? 'bg-white text-[#B45309]' : 'bg-white text-slate-500'
              )}
            >
              {isOn ? '1' : '0'}
            </span>
          </div>
        ) : null}
      </WrapperTag>
    </div>
  );
}
